/**
 * API Endpoint: /api/chats
 * Handles listing all chats and creating new chats
 */

import { json } from '@sveltejs/kit';
import { getAllChats, saveChatSession } from '$lib/db/operations.js';

/**
 * GET /api/chats
 * Returns all saved chats ordered by most recently updated
 */
export async function GET() {
  try {
    const chats = getAllChats();

    return json({
      success: true,
      chats
    });
  } catch (error) {
    console.error('[API /api/chats GET] Error fetching chats:', error);

    return json(
      {
        success: false,
        error: 'Failed to fetch chats'
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/chats
 * Creates a new chat session with messages
 * Body: { title: string, messages: Array }
 */
export async function POST({ request }) {
  try {
    const { title, messages } = await request.json();

    // Validation
    if (!title || typeof title !== 'string') {
      return json(
        {
          success: false,
          error: 'Title is required and must be a string'
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(messages)) {
      return json(
        {
          success: false,
          error: 'Messages must be an array'
        },
        { status: 400 }
      );
    }

    // Save chat session
    const chatId = saveChatSession(title, messages);

    return json({
      success: true,
      chatId
    }, { status: 201 });
  } catch (error) {
    console.error('[API /api/chats POST] Error creating chat:', error);

    return json(
      {
        success: false,
        error: 'Failed to create chat'
      },
      { status: 500 }
    );
  }
}
