-- SQLite Schema for Cerebras Chat Storage
-- This file defines the database structure for persisting chat sessions

-- Chats table: Stores individual chat sessions
CREATE TABLE IF NOT EXISTS chats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  created_at INTEGER NOT NULL,  -- Unix timestamp in milliseconds
  updated_at INTEGER NOT NULL   -- Unix timestamp in milliseconds
);

-- Messages table: Stores messages belonging to chats
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id INTEGER NOT NULL,
  message_id INTEGER NOT NULL,  -- Original client-side message ID
  role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  timestamp INTEGER NOT NULL,   -- Unix timestamp in milliseconds
  streaming INTEGER DEFAULT 0,  -- SQLite boolean (0 or 1)
  error INTEGER DEFAULT 0,      -- SQLite boolean (0 or 1)
  FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_chats_updated_at ON chats(updated_at DESC);
