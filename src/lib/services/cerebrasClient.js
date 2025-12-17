/**
 * Cerebras API Client
 * Handles communication with the Cerebras AI API with model fallback support
 */

import { CEREBRAS_API_KEY } from '$env/static/private';

const CEREBRAS_API_URL = 'https://api.cerebras.ai/v1/chat/completions';

/**
 * Model fallback order - when a model errors, try the next one
 * Listed by performance priority for optimal response times
 */
const MODEL_FALLBACK_ORDER = [
  // 'zai-glm-4.6',
  'gpt-oss-120b',
  'qwen-3-235b-a22b-thinking-2507',
  'llama-3.3-70b',
  'qwen-3-32b',
  'llama3.1-8b',
  'llama-4-scout-17b-16e-instruct',
  'qwen-3-235b-a22b-instruct-2507',
  'qwen-3-coder-480b'
];

/**
 * API request configuration with defaults
 */
const DEFAULT_REQUEST_CONFIG = {
  temperature: 0.7,
  max_completion_tokens: -1,  // Use -1 for maximum length, as per Cerebras API spec
  stream: true,
  top_p: 1
};

/**
 * Custom error class for API failures
 */
class CerebrasAPIError extends Error {
  constructor(message, statusCode, model) {
    super(message);
    this.name = 'CerebrasAPIError';
    this.statusCode = statusCode;
    this.model = model;
  }
}

/**
 * Validates environment and API key
 * @throws {Error} If API key is not configured
 */
function validateConfiguration() {
  if (!CEREBRAS_API_KEY || CEREBRAS_API_KEY.trim() === '') {
    throw new Error('Cerebras API key not configured. Please set CEREBRAS_API_KEY in .env.local');
  }
}

/**
 * Creates a preview of messages for logging (truncated if long)
 * @param {Array} messages - Message history
 * @returns {string} Preview string
 */
function getMessagesPreview(messages) {
  const maxCharsPerMessage = 80;
  const maxMessages = 3;

  let preview = '';

  // Log full system message if present
  if (messages[0]?.role === 'system') {
    const systemContent = messages[0].content || '';
    preview += `[SYSTEM: ${systemContent}]\n`;
  }

  // Show last N messages
  const previews = messages.slice(-maxMessages).map(msg => {
    const content = msg.content || '';
    const truncated = content.length > maxCharsPerMessage
      ? content.substring(0, maxCharsPerMessage) + '...'
      : content;
    return `${msg.role}: ${truncated}`;
  });

  preview += previews.join(' | ');

  const totalCount = messages.length;
  const countInfo = totalCount > maxMessages ? ` (+${totalCount - maxMessages} more)` : '';

  return preview + countInfo;
}

/**
 * Attempts a single API call with the specified model
 * @param {string} model - Model identifier
 * @param {Array} messages - Message history
 * @returns {Promise<Response>} API response
 */
async function attemptModelCall(model, messages) {
  const messagesPreview = getMessagesPreview(messages);
  console.log(`[Cerebras Client] Sending messages to ${model}`);
  console.log(`  Messages:\n  ${messagesPreview.split('\n').join('\n  ')}`);

  const response = await fetch(CEREBRAS_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CEREBRAS_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      ...DEFAULT_REQUEST_CONFIG
    })
  });

  return response;
}

/**
 * Determines if an error should allow fallback to the next model
 * @param {number} statusCode - HTTP status code
 * @returns {boolean} True if fallback should continue, false if error is fatal
 */
function shouldContinueFallback(statusCode) {
  // Don't fallback on auth errors or bad request - these won't change with model
  return statusCode !== 401 && statusCode !== 400;
}

/**
 * Attempts to get a response from the API, trying models in fallback order
 * @param {Array} messages - Message history
 * @returns {Promise<{response: Response, model: string, attemptedModels: Array}>}
 * @throws {CerebrasAPIError} If all models fail
 */
async function tryModelsWithFallback(messages) {
  const attemptedModels = [];
  let lastError = null;

  for (const model of MODEL_FALLBACK_ORDER) {
    try {
      console.log(`[Cerebras Client] Attempting model: ${model}`);
      attemptedModels.push(model);

      const response = await attemptModelCall(model, messages);

      if (response.ok) {
        console.log(`[Cerebras Client] Success with model: ${model}`);
        return { response, model, attemptedModels };
      }

      // Handle non-successful responses
      const errorText = await response.text();
      lastError = {
        model,
        statusCode: response.status,
        errorText
      };

      console.warn(`[Cerebras Client] Model ${model} failed with status ${response.status}:`, errorText);

      if (!shouldContinueFallback(response.status)) {
        console.error(`[Cerebras Client] Fatal error on model ${model}, stopping fallback`);
        throw new CerebrasAPIError(
          `API returned ${response.status}: ${errorText}`,
          response.status,
          model
        );
      }
    } catch (error) {
      // Network errors or other exceptions
      if (error instanceof CerebrasAPIError) {
        throw error; // Re-throw fatal errors
      }

      console.warn(`[Cerebras Client] Network error trying model ${model}:`, error.message);
      lastError = { model, error: error.message };
    }
  }

  // All models exhausted
  if (lastError) {
    throw new CerebrasAPIError(
      `All models failed. Last attempted: ${attemptedModels.join(', ')}. ` +
      `Last error: ${lastError.errorText || lastError.error}`,
      500,
      'FALLBACK_EXHAUSTED'
    );
  }

  throw new CerebrasAPIError(
    'Unable to reach any model',
    500,
    'FALLBACK_EXHAUSTED'
  );
}

/**
 * Public API to get a streaming response from Cerebras
 * Validates configuration and handles model fallback
 * @param {Array} messages - Message history
 * @returns {Promise<{response: Response, model: string, attemptedModels: Array}>}
 * @throws {Error} If configuration is invalid or all models fail
 */
export async function getStreamingResponse(messages) {
  validateConfiguration();

  if (!messages || !Array.isArray(messages)) {
    throw new Error('Invalid request: messages array required');
  }

  return tryModelsWithFallback(messages);
}

export { CerebrasAPIError, MODEL_FALLBACK_ORDER };
