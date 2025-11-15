/**
 * Database CRUD Operations
 * Provides methods for creating, reading, updating, and deleting chats and messages
 */

import { getDatabase, executeTransaction } from './database.js';

// ==================== CHAT OPERATIONS ====================

/**
 * Create a new chat
 * @param {string} title - Chat title
 * @returns {number} The ID of the newly created chat
 */
export function createChat(title = 'New Chat') {
  const db = getDatabase();
  const now = Date.now();

  const stmt = db.prepare(`
    INSERT INTO chats (title, created_at, updated_at)
    VALUES (?, ?, ?)
  `);

  const result = stmt.run(title, now, now);
  return result.lastInsertRowid;
}

/**
 * Get all chats ordered by most recently updated
 * @returns {Array} Array of chat objects
 */
export function getAllChats() {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT
      id,
      title,
      created_at,
      updated_at,
      (SELECT COUNT(*) FROM messages WHERE chat_id = chats.id) as message_count
    FROM chats
    ORDER BY updated_at DESC
  `);

  return stmt.all();
}

/**
 * Get a single chat by ID
 * @param {number} chatId - Chat ID
 * @returns {object|null} Chat object or null if not found
 */
export function getChatById(chatId) {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT id, title, created_at, updated_at
    FROM chats
    WHERE id = ?
  `);

  return stmt.get(chatId);
}

/**
 * Update chat title and updated_at timestamp
 * @param {number} chatId - Chat ID
 * @param {string} title - New title
 * @returns {boolean} True if updated, false otherwise
 */
export function updateChatTitle(chatId, title) {
  const db = getDatabase();
  const now = Date.now();

  const stmt = db.prepare(`
    UPDATE chats
    SET title = ?, updated_at = ?
    WHERE id = ?
  `);

  const result = stmt.run(title, now, chatId);
  return result.changes > 0;
}

/**
 * Update chat's updated_at timestamp
 * @param {number} chatId - Chat ID
 */
export function touchChat(chatId) {
  const db = getDatabase();
  const now = Date.now();

  const stmt = db.prepare(`
    UPDATE chats
    SET updated_at = ?
    WHERE id = ?
  `);

  stmt.run(now, chatId);
}

/**
 * Delete a chat and all its messages (CASCADE)
 * @param {number} chatId - Chat ID
 * @returns {boolean} True if deleted, false otherwise
 */
export function deleteChat(chatId) {
  const db = getDatabase();

  const stmt = db.prepare(`
    DELETE FROM chats
    WHERE id = ?
  `);

  const result = stmt.run(chatId);
  return result.changes > 0;
}

// ==================== MESSAGE OPERATIONS ====================

/**
 * Add a message to a chat
 * @param {number} chatId - Chat ID
 * @param {object} message - Message object { id, role, content, timestamp, streaming?, error? }
 * @returns {number} The database ID of the inserted message
 */
export function addMessage(chatId, message) {
  const db = getDatabase();

  const stmt = db.prepare(`
    INSERT INTO messages (chat_id, message_id, role, content, timestamp, streaming, error)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    chatId,
    message.id,
    message.role,
    message.content,
    message.timestamp instanceof Date ? message.timestamp.getTime() : message.timestamp,
    message.streaming ? 1 : 0,
    message.error ? 1 : 0
  );

  // Update chat's updated_at
  touchChat(chatId);

  return result.lastInsertRowid;
}

/**
 * Get all messages for a chat
 * @param {number} chatId - Chat ID
 * @returns {Array} Array of message objects
 */
export function getMessagesByChatId(chatId) {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT id, message_id, role, content, timestamp, streaming, error
    FROM messages
    WHERE chat_id = ?
    ORDER BY timestamp ASC
  `);

  const rows = stmt.all(chatId);

  // Convert SQLite booleans (0/1) back to JavaScript booleans
  // and timestamps to Date objects for consistency with the store
  return rows.map(row => ({
    id: row.message_id,  // Use original message_id as the client-side ID
    role: row.role,
    content: row.content,
    timestamp: new Date(row.timestamp),
    streaming: row.streaming === 1,
    error: row.error === 1
  }));
}

/**
 * Update a message
 * @param {number} chatId - Chat ID
 * @param {number} messageId - Original message ID
 * @param {object} updates - Object with fields to update
 * @returns {boolean} True if updated, false otherwise
 */
export function updateMessage(chatId, messageId, updates) {
  const db = getDatabase();

  // Build dynamic UPDATE query
  const fields = [];
  const values = [];

  if (updates.content !== undefined) {
    fields.push('content = ?');
    values.push(updates.content);
  }
  if (updates.streaming !== undefined) {
    fields.push('streaming = ?');
    values.push(updates.streaming ? 1 : 0);
  }
  if (updates.error !== undefined) {
    fields.push('error = ?');
    values.push(updates.error ? 1 : 0);
  }

  if (fields.length === 0) {
    return false; // Nothing to update
  }

  values.push(chatId, messageId);

  const stmt = db.prepare(`
    UPDATE messages
    SET ${fields.join(', ')}
    WHERE chat_id = ? AND message_id = ?
  `);

  const result = stmt.run(...values);

  if (result.changes > 0) {
    touchChat(chatId);
  }

  return result.changes > 0;
}

/**
 * Delete all messages for a chat
 * @param {number} chatId - Chat ID
 * @returns {number} Number of messages deleted
 */
export function deleteMessagesByChatId(chatId) {
  const db = getDatabase();

  const stmt = db.prepare(`
    DELETE FROM messages
    WHERE chat_id = ?
  `);

  const result = stmt.run(chatId);
  return result.changes;
}

// ==================== BULK OPERATIONS ====================

/**
 * Save an entire chat session (chat + messages) in a transaction
 * @param {string} title - Chat title
 * @param {Array} messages - Array of message objects
 * @returns {number} The ID of the created chat
 */
export function saveChatSession(title, messages) {
  return executeTransaction(() => {
    const chatId = createChat(title);

    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO messages (chat_id, message_id, role, content, timestamp, streaming, error)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const message of messages) {
      stmt.run(
        chatId,
        message.id,
        message.role,
        message.content,
        message.timestamp instanceof Date ? message.timestamp.getTime() : message.timestamp,
        message.streaming ? 1 : 0,
        message.error ? 1 : 0
      );
    }

    return chatId;
  });
}

/**
 * Load a complete chat session (chat + messages)
 * @param {number} chatId - Chat ID
 * @returns {object|null} Object with chat info and messages, or null if not found
 */
export function loadChatSession(chatId) {
  const chat = getChatById(chatId);

  if (!chat) {
    return null;
  }

  const messages = getMessagesByChatId(chatId);

  return {
    chat,
    messages
  };
}
