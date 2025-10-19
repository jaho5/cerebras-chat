/**
 * Stream Handler Service
 * Converts Cerebras API streams to Server-Sent Events (SSE) format
 */

/**
 * Transforms a ReadableStream from Cerebras API into SSE format
 * Handles parsing of chunked streaming responses and converts them to SSE events
 *
 * @param {ReadableStream} responseBody - The response body stream from Cerebras API
 * @returns {Promise<TransformStream>} A TransformStream that outputs SSE formatted data
 * @throws {Error} If stream reading fails
 */
export async function createSSETransformStream(responseBody) {
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();

  (async () => {
    try {
      await streamCerebrasToSSE(responseBody, writer);
    } catch (error) {
      console.error('[Stream Handler] Streaming error:', error);
      await writer.abort(error);
    }
  })();

  return readable;
}

/**
 * Reads from Cerebras stream and writes SSE format to writer
 * Handles the event stream protocol and error cases
 *
 * @param {ReadableStream} responseBody - The Cerebras API response stream
 * @param {WritableStreamDefaultWriter} writer - The writer to output SSE data
 * @throws {Error} If stream operations fail
 */
async function streamCerebrasToSSE(responseBody, writer) {
  const reader = responseBody.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let firstRead = true;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6);

          // Skip stream completion markers
          if (dataStr === '[DONE]') {
            continue;
          }

          try {
            const parsed = JSON.parse(dataStr);
            const content = parsed.choices?.[0]?.delta?.content || '';

            if (firstRead && content) {
              console.log(`[Stream Handler] First read of ${JSON.stringify({ content })} at ${new Date().toISOString()}`);
              firstRead = false
            }

            if (content) {
              // Send content as SSE
              await writer.write(
                new TextEncoder().encode(
                  `data: ${JSON.stringify({ content })}\n\n`
                )
              );
            }
          } catch (parseError) {
            console.error('[Stream Handler] Error parsing chunk:', parseError);
            // Continue processing remaining chunks
          }
        }
      }
    }

    // Send final completion marker
    await writer.write(new TextEncoder().encode('data: [DONE]\n\n'));
    await writer.close();
  } catch (error) {
    console.error('[Stream Handler] Stream reading failed:', error);
    await writer.abort(error);
    throw error;
  }
}

/**
 * Creates SSE response headers
 * @returns {Object} Headers object for SSE response
 */
export function getSSEResponseHeaders() {
  return {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  };
}
