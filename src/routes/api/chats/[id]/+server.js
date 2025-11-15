/**
 * API Endpoint: /api/chats/[id]
 * Handles operations on individual chats
 */

import { json } from '@sveltejs/kit';
import { loadChatSession, updateChatTitle, deleteChat } from '$lib/db/operations.js';

/**
 * GET /api/chats/[id]
 * Returns a specific chat with all its messages
 */
export async function GET({ params }) {
  try {
    const chatId = parseInt(params.id, 10);

    if (isNaN(chatId)) {
      return json(
        {
          success: false,
          error: 'Invalid chat ID'
        },
        { status: 400 }
      );
    }

    const session = loadChatSession(chatId);

    if (!session) {
      return json(
        {
          success: false,
          error: 'Chat not found'
        },
        { status: 404 }
      );
    }

    return json({
      success: true,
      ...session
    });
  } catch (error) {
    console.error(`[API /api/chats/${params.id} GET] Error loading chat:`, error);

    return json(
      {
        success: false,
        error: 'Failed to load chat'
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/chats/[id]
 * Updates a chat's title
 * Body: { title: string }
 */
export async function PUT({ params, request }) {
  try {
    const chatId = parseInt(params.id, 10);

    if (isNaN(chatId)) {
      return json(
        {
          success: false,
          error: 'Invalid chat ID'
        },
        { status: 400 }
      );
    }

    const { title } = await request.json();

    if (!title || typeof title !== 'string') {
      return json(
        {
          success: false,
          error: 'Title is required and must be a string'
        },
        { status: 400 }
      );
    }

    const updated = updateChatTitle(chatId, title);

    if (!updated) {
      return json(
        {
          success: false,
          error: 'Chat not found or title unchanged'
        },
        { status: 404 }
      );
    }

    return json({
      success: true
    });
  } catch (error) {
    console.error(`[API /api/chats/${params.id} PUT] Error updating chat:`, error);

    return json(
      {
        success: false,
        error: 'Failed to update chat'
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/chats/[id]
 * Deletes a chat and all its messages
 */
export async function DELETE({ params }) {
  try {
    const chatId = parseInt(params.id, 10);

    if (isNaN(chatId)) {
      return json(
        {
          success: false,
          error: 'Invalid chat ID'
        },
        { status: 400 }
      );
    }

    const deleted = deleteChat(chatId);

    if (!deleted) {
      return json(
        {
          success: false,
          error: 'Chat not found'
        },
        { status: 404 }
      );
    }

    return json({
      success: true
    });
  } catch (error) {
    console.error(`[API /api/chats/${params.id} DELETE] Error deleting chat:`, error);

    return json(
      {
        success: false,
        error: 'Failed to delete chat'
      },
      { status: 500 }
    );
  }
}
