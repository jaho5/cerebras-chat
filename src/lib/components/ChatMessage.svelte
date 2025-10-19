<script>
  import { onMount } from "svelte";
  import { renderMarkdown } from "$lib/utils/markdown.js";
  import { chatStore } from "$lib/stores/chatStore.js";
  import { sandboxStore } from "$lib/stores/sandboxStore.js";

  export let message;

  let htmlContent = "";
  let messageDiv;
  let renderLatex = true;
  let detectedHtmlCode = null;
  let thinkingContent = null;
  let mainContent = null;

  // Subscribe to LaTeX rendering state
  const unsubscribe = chatStore.subscribe((state) => {
    renderLatex = state.renderLatex;
  });

  /**
   * Extracts thinking content from message (for thinking models)
   * Captures content up to and including </think> tag
   * Returns { thinking, main } where both are strings or null
   */
  function extractThinkingContent(content) {
    if (!content) return { thinking: null, main: content };

    // Match from start (or from <think> if present) up to </think>
    const thinkRegex = /([\s\S]*?)<\/think>/;
    const match = content.match(thinkRegex);

    if (!match) {
      return { thinking: null, main: content };
    }

    const thinking = match[1].trim();
    const main = content.substring(match[0].length).trim();

    return { thinking, main };
  }

  /**
   * Detects HTML code blocks in message content
   */
  function detectHtmlCode(content) {
    if (!content) return null;

    // Match HTML code blocks: ```html or ```HTML
    const htmlBlockRegex = /```(?:html|HTML)\n([\s\S]*?)```/;
    const match = content.match(htmlBlockRegex);

    if (match && match[1]) {
      return match[1].trim();
    }

    // Also check for standalone HTML-like content (contains DOCTYPE or <html>)
    if (content.includes("<!DOCTYPE") || content.includes("<html")) {
      return content;
    }

    return null;
  }

  /**
   * Opens the HTML sandbox with detected code
   */
  function openSandbox(code) {
    sandboxStore.open(code);
  }

  /**
   * Copies code to clipboard and shows feedback
   */
  async function copyToClipboard(code, button) {
    try {
      await navigator.clipboard.writeText(code);
      const originalText = button.textContent;
      button.textContent = "Copied!";
      button.classList.add("copied");
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove("copied");
      }, 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }

  /**
   * Adds copy and sandbox buttons to code blocks after rendering
   */
  function enhanceCodeBlocks() {
    if (!messageDiv) return;

    const preElements = messageDiv.querySelectorAll("pre");
    preElements.forEach((pre) => {
      // Skip if already enhanced
      if (pre.parentElement?.classList.contains("code-block-wrapper")) return;

      const code = pre.querySelector("code");
      if (!code) return;

      const codeText = code.textContent || "";

      // Check if this is an HTML code block
      const isHtmlBlock =
        code.className.includes("language-html") ||
        codeText.includes("<!DOCTYPE") ||
        codeText.includes("<html");

      // Create wrapper
      const wrapper = document.createElement("div");
      wrapper.className = "code-block-wrapper";
      pre.parentNode.insertBefore(wrapper, pre);

      // Create button container (add BEFORE pre so it can be sticky)
      const buttonContainer = document.createElement("div");
      buttonContainer.className = "code-block-buttons";

      // Add copy button
      const copyBtn = document.createElement("button");
      copyBtn.className = "code-action-button copy-button";
      copyBtn.textContent = "Copy";
      copyBtn.onclick = () => copyToClipboard(codeText, copyBtn);
      buttonContainer.appendChild(copyBtn);

      // Add sandbox button for HTML blocks
      if (isHtmlBlock) {
        const sandboxBtn = document.createElement("button");
        sandboxBtn.className = "code-action-button sandbox-button";
        sandboxBtn.textContent = "Open in Sandbox";
        sandboxBtn.onclick = () => openSandbox(codeText);
        buttonContainer.appendChild(sandboxBtn);
      }

      // Insert buttons first, then pre
      wrapper.appendChild(buttonContainer);
      wrapper.appendChild(pre);
    });
  }

  /**
   * Renders markdown content with LaTeX math support
   */
  async function renderContent(content, shouldRenderLatex) {
    if (!shouldRenderLatex) {
      // Return escaped HTML without rendering
      const escaped = content
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br>");
      return `<p>${escaped}</p>`;
    }
    return await renderMarkdown(content);
  }

  /**
   * Renders message with optional thinking section
   */
  async function renderMessageWithThinking(content, shouldRenderLatex) {
    const { thinking, main } = extractThinkingContent(content);

    if (!thinking) {
      // No thinking section, render normally
      return await renderContent(main || content, shouldRenderLatex);
    }

    // Render thinking and main separately
    const thinkingHtml = await renderContent(thinking, shouldRenderLatex);
    const mainHtml = main ? await renderContent(main, shouldRenderLatex) : "";

    // Create collapsible thinking section
    const thinkingId = `thinking-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return `
      <details class="thinking-section" id="${thinkingId}">
        <summary class="thinking-summary">
          <span class="thinking-label">Thinking</span>
        </summary>
        <div class="thinking-content">${thinkingHtml}</div>
      </details>
      ${mainHtml ? `<div class="main-response">${mainHtml}</div>` : ""}
    `;
  }

  onMount(async () => {
    try {
      if (message?.content && !message?.streaming) {
        htmlContent = await renderMessageWithThinking(
          message.content,
          renderLatex,
        );
      }
    } catch (error) {
      console.error("[ChatMessage] Failed to render in onMount:", error);
      htmlContent = `<p style="color: red;">Error rendering content: ${error.message}</p>`;
    }

    return () => {
      unsubscribe();
    };
  });

  // Re-render when message object changes OR when renderLatex changes
  // Only render after streaming is complete
  $: if (message && !message.streaming) {
    (async () => {
      try {
        htmlContent = await renderMessageWithThinking(
          message.content ?? "",
          renderLatex,
        );
        // Extract thinking for state tracking
        const { thinking, main } = extractThinkingContent(
          message.content ?? "",
        );
        thinkingContent = thinking;
        mainContent = main;
        // Detect HTML code for sandbox
        detectedHtmlCode = detectHtmlCode(mainContent ?? "");
        // Wait for DOM update then enhance code blocks
        setTimeout(() => enhanceCodeBlocks(), 0);
      } catch (e) {
        console.error("[ChatMessage] renderContent failed:", e);
        htmlContent = `<p style="color: red;">Error rendering content: ${e.message}</p>`;
      }
    })();
  }

  // Enhance code blocks whenever htmlContent changes
  $: if (htmlContent && messageDiv) {
    setTimeout(() => enhanceCodeBlocks(), 0);
  }

  // During streaming, show raw content without rendering
  $: if (message && message.streaming) {
    const escaped = (message.content ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br>");
    htmlContent = `<p>${escaped}</p>`;
  }
</script>

<div class="message message-{message.role}" class:error={message.error}>
  <div
    class="message-content"
    class:error-content={message.error}
    bind:this={messageDiv}
  >
    {@html htmlContent}
    {#if message.streaming}
      <span class="cursor"></span>
    {/if}
  </div>
</div>

<style>
  /* Message Container - Bloomine Styling */
  .message {
    scroll-margin-top: var(--bloomine-space-6);
    margin: 0;
    padding: var(--bloomine-space-3) var(--bloomine-space-4);
  }

  .message-user {
    text-align: right;
    background-color: var(--bloomine-accent-subtle);
  }

  .message-assistant {
    background-color: var(--bloomine-bg-primary);
  }

  /* Error State */
  .message.error {
    background-color: var(--bloomine-error-bg);
  }

  .message-content {
    line-height: var(--bloomine-line-height-relaxed);
    color: var(--bloomine-text-primary);
  }

  .error-content {
    color: var(--bloomine-error);
  }

  /* Streaming Cursor */
  .cursor {
    display: inline-block;
    width: 0.2em;
    height: 1em;
    background: currentColor;
    margin-left: 0.2em;
    animation: blink var(--bloomine-duration-md) infinite;
  }

  @keyframes blink {
    0%,
    49% {
      opacity: 1;
    }
    50%,
    100% {
      opacity: 0;
    }
  }

  /* Markdown Elements */
  :global(.message-content h1),
  :global(.message-content h2),
  :global(.message-content h3),
  :global(.message-content h4),
  :global(.message-content h5),
  :global(.message-content h6) {
    margin-top: var(--bloomine-space-6);
    margin-bottom: var(--bloomine-space-3);
    font-weight: var(--bloomine-font-weight-bold);
  }

  :global(.message-content p) {
    margin-bottom: var(--bloomine-space-3);
  }

  :global(.message-content code) {
    background-color: var(--bloomine-bg-secondary);
    color: var(--bloomine-text-primary);
    padding: 0.125em 0.25em;
    border-radius: var(--bloomine-radius-sm);
    font-family: var(--bloomine-font-family-mono);
    font-size: 0.9em;
  }

  /* Code Block Wrapper */
  :global(.message-content .code-block-wrapper) {
    position: relative;
    background-color: var(--bloomine-bg-secondary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-md);
    margin: var(--bloomine-space-4) 0;
  }

  /* Pre elements inside wrapper - has padding since wrapper doesn't */
  :global(.message-content .code-block-wrapper pre) {
    overflow-x: auto;
    margin: 0;
    margin-top: -32px; /* Pull up to overlay buttons */
    background-color: transparent;
    border: none;
    padding: var(--bloomine-space-4);
    padding-top: calc(
      var(--bloomine-space-4) + 32px
    ); /* Add back space for buttons */
    border-radius: 0;
  }

  /* Fallback for pre elements not yet wrapped */
  :global(.message-content pre) {
    background-color: var(--bloomine-bg-secondary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-md);
    padding: var(--bloomine-space-4);
    overflow-x: auto;
    margin: var(--bloomine-space-4) 0;
  }

  :global(.message-content pre code) {
    background-color: transparent;
    padding: 0;
    border-radius: 0;
  }

  :global(.message-content blockquote) {
    border-left: 3px solid var(--bloomine-accent);
    padding-left: var(--bloomine-space-4);
    margin-left: 0;
    margin-bottom: var(--bloomine-space-3);
    color: var(--bloomine-text-secondary);
  }

  :global(.message-content ul),
  :global(.message-content ol) {
    margin-left: var(--bloomine-space-8);
    margin-bottom: var(--bloomine-space-3);
  }

  :global(.message-content li) {
    margin-bottom: var(--bloomine-space-2);
  }

  :global(.message-content a) {
    color: var(--bloomine-accent);
    text-decoration: underline;
    transition: opacity var(--bloomine-transition-sm);
  }

  :global(.message-content a:hover) {
    opacity: 0.7;
  }

  /* KaTeX Math Rendering */
  :global(.message-content .math-display) {
    display: block;
    margin: var(--bloomine-space-4) 0;
    text-align: center;
    overflow-x: auto;
    overflow-y: hidden;
  }

  :global(.message-content .math-inline) {
    display: inline;
  }

  :global(.message-content .katex) {
    font-size: 1em;
  }

  :global(.message-content .katex-display) {
    margin: var(--bloomine-space-4) 0;
    text-align: center;
    overflow-x: auto;
    overflow-y: hidden;
    padding: var(--bloomine-space-2) 0;
  }

  /* Scrollbar styling for math overflow */
  :global(.message-content .katex-display::-webkit-scrollbar) {
    height: 6px;
  }

  :global(.message-content .katex-display::-webkit-scrollbar-track) {
    background: transparent;
  }

  :global(.message-content .katex-display::-webkit-scrollbar-thumb) {
    background: var(--bloomine-border);
    border-radius: var(--bloomine-radius-sm);
  }

  :global(.message-content .katex-display::-webkit-scrollbar-thumb:hover) {
    background: var(--bloomine-text-secondary);
  }

  /* Horizontal Rule */
  :global(.message-content hr) {
    border: none;
    border-top: 1px solid var(--bloomine-border);
    margin: var(--bloomine-space-6) 0;
  }

  /* Tables */
  :global(.message-content table) {
    border-collapse: collapse;
    margin: var(--bloomine-space-4) 0;
    width: 100%;
  }

  :global(.message-content th),
  :global(.message-content td) {
    border: 1px solid var(--bloomine-border);
    padding: var(--bloomine-space-2) var(--bloomine-space-3);
    text-align: left;
  }

  :global(.message-content th) {
    background-color: var(--bloomine-bg-secondary);
    font-weight: var(--bloomine-font-weight-bold);
  }

  /* Code Action Buttons - Sticky positioned inside code blocks */
  :global(.message-content .code-block-buttons) {
    position: sticky;
    top: var(--bloomine-space-2);
    display: flex;
    gap: var(--bloomine-space-2);
    padding: var(--bloomine-space-2) var(--bloomine-space-2) 0 0;
    margin-left: auto;
    width: fit-content;
    z-index: 10;
  }

  :global(.message-content .code-action-button) {
    padding: var(--bloomine-space-1) var(--bloomine-space-3);
    background-color: var(--bloomine-bg-tertiary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-sm);
    color: var(--bloomine-text-primary);
    font-family: var(--bloomine-font-family-sans);
    font-size: var(--bloomine-font-size-xs);
    font-weight: 500;
    cursor: pointer;
    transition: all var(--bloomine-transition-base);
    opacity: 0.6;
    white-space: nowrap;
  }

  :global(.message-content .code-action-button:hover) {
    opacity: 1;
    background-color: var(--bloomine-bg-hover);
    border-color: var(--bloomine-accent);
  }

  :global(.message-content .code-action-button:active) {
    transform: translateY(1px);
  }

  :global(.message-content .code-action-button.sandbox-button) {
    background-color: var(--bloomine-accent);
    border-color: var(--bloomine-accent);
    color: white;
  }

  :global(.message-content .code-action-button.sandbox-button:hover) {
    background-color: var(--bloomine-accent-hover);
    border-color: var(--bloomine-accent-hover);
  }

  /* Thinking Section Collapsible */
  :global(.thinking-section) {
    background-color: var(--bloomine-bg-secondary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-md);
    padding-left: var(--bloomine-space-3);
    padding-right: var(--bloomine-space-3);
    margin-bottom: var(--bloomine-space-4);
  }

  :global(.thinking-summary) {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: var(--bloomine-space-2);
    font-weight: var(--bloomine-font-weight-medium);
    color: var(--bloomine-text-secondary);
    user-select: none;
    transition: color var(--bloomine-transition-sm);
  }

  :global(.thinking-summary:hover) {
    color: var(--bloomine-text-primary);
  }

  :global(.thinking-icon) {
    font-size: 1.1em;
    display: inline-block;
  }

  :global(.thinking-label) {
    font-size: var(--bloomine-font-size-sm);
    text-transform: uppercase;
    letter-spacing: var(--bloomine-letter-spacing-wide);
  }

  :global(.thinking-content) {
    padding-top: var(--bloomine-space-2);
    border-top: 1px solid var(--bloomine-border);
    color: var(--bloomine-text-secondary);
    font-size: var(--bloomine-font-size-sm);
  }

  :global(.thinking-content p) {
    margin-bottom: var(--bloomine-space-2);
  }

  :global(.main-response) {
    margin-top: var(--bloomine-space-4);
  }
</style>
