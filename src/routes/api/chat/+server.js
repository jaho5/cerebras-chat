/**
 * Chat API Route Handler
 * Handles streaming chat requests with model fallback support
 */

import { json } from '@sveltejs/kit';
import { getStreamingResponse, CerebrasAPIError } from '$lib/services/cerebrasClient.js';
import { createSSETransformStream, getSSEResponseHeaders } from '$lib/services/streamHandler.js';
import { handleApiError, validatePayload } from '$lib/services/errorHandler.js';

/**
 * POST /api/chat
 * Handles chat completion requests with streaming responses
 *
 * @param {Object} context - SvelteKit request context
 * @param {Request} context.request - The incoming request
 * @returns {Response} Streaming SSE response or JSON error
 */
export async function POST({ request }) {
  const requestId = Math.random().toString(36).substring(7);
  const startTime = process.hrtime.bigint();

  console.log(`\n[API ${requestId}] Request received at ${new Date().toISOString()}`);

  try {
    // Parse and validate request payload
    let payload;
    try {
      payload = await request.json();
    } catch (parseError) {
      console.error(`[API ${requestId}] JSON parse error`);
      return json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    // Validate payload structure
    const validation = validatePayload(payload);
    if (!validation.valid) {
      console.error(`[API ${requestId}] Validation failed: ${validation.error}`);
      return json(
        { error: validation.error },
        { status: 400 }
      );
    }

    let { messages } = payload;

    // Inject math system prompt at the beginning
    const mathSystemPrompt = {
      role: 'system',
      content: ''
      //       `You must render all mathematics using ONLY dollar notation:
      // • Inline math → $ … $
      // • Display (block) math → $$ … $$
      // Never use \\(...\\) or \\[...\\] under any circumstances.`
    };

    // Check if there's already a system message, if so merge, otherwise prepend
    const existingSystemIndex = messages.findIndex(m => m.role === 'system');
    if (existingSystemIndex !== -1) {
      // Merge with existing system message
      messages[existingSystemIndex].content = mathSystemPrompt.content + '\n' + messages[existingSystemIndex].content;
    } else {
      // Prepend new system message
      messages = [mathSystemPrompt, ...messages];
    }

    // Get streaming response from Cerebras API with fallback
    let apiResult;
    try {
      const apiStartTime = process.hrtime.bigint();
      apiResult = await getStreamingResponse(messages);
      const apiEndTime = process.hrtime.bigint();
      const apiDuration = Number(apiEndTime - apiStartTime) / 1_000_000;
      console.log(`[API ${requestId}] Cerebras API responded in ${apiDuration.toFixed(2)}ms`);
    } catch (error) {
      const totalTime = Number(process.hrtime.bigint() - startTime) / 1_000_000;
      console.error(`[API ${requestId}] API error after ${totalTime.toFixed(2)}ms:`, error.message);
      const { message, statusCode } = handleApiError(error);
      return json({ error: message }, { status: statusCode });
    }

    const { response: cerebrasResponse, model } = apiResult;

    console.log(`[API ${requestId}] Using model: ${model}`);

    // Transform Cerebras stream to SSE format
    const sseStream = await createSSETransformStream(cerebrasResponse.body);

    // Log when response starts streaming
    const totalTime = Number(process.hrtime.bigint() - startTime) / 1_000_000;
    console.log(`[API ${requestId}] Stream starting, total prep time: ${totalTime.toFixed(2)}ms`);

    // Return streaming response
    return new Response(sseStream, {
      headers: getSSEResponseHeaders()
    });
  } catch (error) {
    const totalTime = Number(process.hrtime.bigint() - startTime) / 1_000_000;
    console.error(`[API ${requestId}] Unexpected error after ${totalTime.toFixed(2)}ms:`, error);
    return json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
