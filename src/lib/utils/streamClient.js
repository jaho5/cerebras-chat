/**
 * Stream Client Utility
 * Handles client-side streaming for chat messages
 */

/**
 * Sends a message and handles streaming response
 * @param {Array} messages - Message history to send
 * @param {Function} onChunk - Callback for each streamed chunk
 * @param {Function} onError - Callback for errors
 * @returns {Promise<void>}
 */
export async function streamChatMessage(messages, onChunk, onError) {
  const startTime = performance.now();
  console.log('[Stream Client] Fetch starting');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });

    const fetchTime = performance.now() - startTime;
    console.log(`[Stream Client] Fetch response received in ${fetchTime.toFixed(0)}ms`);

    if (!response.ok) {
      let errorMsg = 'Failed to get response from API';
      try {
        const error = await response.json();
        errorMsg = error.error || errorMsg;
      } catch (e) {
        // Use default error message
      }
      throw new Error(errorMsg);
    }

    if (!response.body) {
      throw new Error('Response body is not available');
    }

    console.log('[Stream Client] Starting stream read');
    await readStream(response.body, onChunk);
    const totalTime = performance.now() - startTime;
    console.log(`[Stream Client] Stream completed in ${totalTime.toFixed(0)}ms`);
  } catch (error) {
    onError(error);
  }
}

/**
 * Reads from a ReadableStream and parses SSE events
 * @param {ReadableStream} body - Response body stream
 * @param {Function} onChunk - Callback for each content chunk
 * @throws {Error} If stream reading fails
 */
async function readStream(body, onChunk) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let chunkCount = 0;
  const readStartTime = performance.now();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        console.log(`[Stream Client] Stream done. Received ${chunkCount} content chunks`);
        break;
      }

      const readTime = performance.now() - readStartTime;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6);

          // Skip stream completion markers
          if (dataStr === '[DONE]' || dataStr === '[ERROR]') {
            continue;
          }

          try {
            const parsed = JSON.parse(dataStr);

            // Handle error events
            if (parsed.error) {
              throw new Error(parsed.error);
            }

            // Handle content chunks
            if (parsed.content) {
              chunkCount++;
              // console.log(`[Stream Client] Chunk ${chunkCount}: "${parsed.content.substring(0, 50)}..."`);
              onChunk(parsed.content);
            }
          } catch (parseError) {
            console.error('[Stream Client] Error parsing chunk:', parseError);
            // Continue processing remaining chunks
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
