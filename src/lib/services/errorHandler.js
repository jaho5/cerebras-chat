/**
 * Error Handler Service
 * Centralized error handling and user-friendly error messages
 */

import { CerebrasAPIError } from './cerebrasClient.js';

/**
 * Maps HTTP status codes to user-friendly error messages
 */
const STATUS_CODE_MESSAGES = {
  400: 'Invalid request. Please check your input and try again.',
  401: 'Authentication failed. Please verify your API key is correctly configured.',
  429: 'Rate limit exceeded. Please wait a moment and try again.',
  500: 'Cerebras API server error. Please try again later.',
  503: 'Cerebras API is temporarily unavailable. Please try again later.'
};

/**
 * Handles API errors and returns appropriate user messages and status codes
 * @param {Error|CerebrasAPIError} error - The error object
 * @returns {{message: string, statusCode: number}} User-friendly message and HTTP status
 */
export function handleApiError(error) {
  // Handle Cerebras-specific errors
  if (error instanceof CerebrasAPIError) {
    const message = STATUS_CODE_MESSAGES[error.statusCode] || error.message;
    return {
      message,
      statusCode: error.statusCode
    };
  }

  // Handle generic errors
  if (error instanceof Error) {
    return {
      message: error.message || 'An unexpected error occurred',
      statusCode: 500
    };
  }

  return {
    message: 'An unexpected error occurred',
    statusCode: 500
  };
}

/**
 * Handles streaming errors and sends appropriate SSE error event
 * @param {WritableStreamDefaultWriter} writer - The SSE writer
 * @param {Error} error - The error that occurred
 */
export async function handleStreamingError(writer, error) {
  try {
    const errorMessage = error.message || 'Stream processing failed';
    await writer.write(
      new TextEncoder().encode(
        `data: ${JSON.stringify({ error: errorMessage })}\n\n`
      )
    );
    await writer.write(new TextEncoder().encode('data: [ERROR]\n\n'));
    await writer.close();
  } catch (e) {
    console.error('[Error Handler] Failed to send error event:', e);
    await writer.abort(e);
  }
}

/**
 * Validates request payload
 * @param {Object} payload - The request payload
 * @returns {{valid: boolean, error?: string}}
 */
export function validatePayload(payload) {
  if (!payload) {
    return { valid: false, error: 'Request body is required' };
  }

  const { messages } = payload;

  if (!messages) {
    return { valid: false, error: 'Messages array is required' };
  }

  if (!Array.isArray(messages)) {
    return { valid: false, error: 'Messages must be an array' };
  }

  if (messages.length === 0) {
    return { valid: false, error: 'Messages array cannot be empty' };
  }

  return { valid: true };
}
