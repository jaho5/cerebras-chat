<script>
  import ChatMessage from "./ChatMessage.svelte";
  import MessageInput from "./MessageInput.svelte";
  import Keycap from "./bloomine/Keycap.svelte";
  import { streamChatMessage } from "$lib/utils/streamClient.js";
  import { onMount } from "svelte";

  /**
   * Scratchpad Modal Component
   * Allows users to explore "what if" scenarios without affecting main chat history
   * Scratchpad history is isolated and disappears on close
   */

  export let isOpen = false;
  export let mainMessages = [];
  export let onClose = () => {};

  let scratchpadMessages = [];
  let isLoading = false;
  let messagesContainer;
  let scratchpadInputComponent;

  // Reset scratchpad when modal closes
  $: if (!isOpen) {
    scratchpadMessages = [];
    isLoading = false;
  }

  function autoScroll() {
    setTimeout(() => {
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 0);
  }

  async function sendMessage(messageData) {
    // Handle both old string format and new object format for backwards compatibility
    const userMessage =
      typeof messageData === "string" ? messageData : messageData?.message;
    const selectedLength =
      typeof messageData === "string" ? null : messageData?.selectedLength;
    if (!userMessage?.trim()) return;

    // Add user message to scratchpad (clean, without system prompt)
    scratchpadMessages = [
      ...scratchpadMessages,
      {
        id: Date.now(),
        role: "user",
        content: userMessage,
        timestamp: new Date(),
      },
    ];

    autoScroll();

    // Add placeholder for assistant message
    const assistantId = Date.now() + 1;
    scratchpadMessages = [
      ...scratchpadMessages,
      {
        id: assistantId,
        role: "assistant",
        content: "",
        timestamp: new Date(),
        streaming: true,
      },
    ];

    isLoading = true;
    autoScroll();

    try {
      // Combine main history + scratchpad for context
      let allMessages = [
        ...mainMessages,
        ...scratchpadMessages.filter((m) => m.id !== assistantId),
      ].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Add content length system prompt if selected
      if (selectedLength) {
        const lengthOptions = [
          { value: "1s", description: "1 second" },
          { value: "10s", description: "10 second" },
          { value: "20s", description: "20 second" },
        ];
        const lengthOption = lengthOptions.find(
          (opt) => opt.value === selectedLength,
        );

        allMessages.unshift({
          role: "system",
          content: `Generate content with a ${lengthOption.description} read time.`,
        });
      }

      // Stream response
      let fullResponse = "";
      await streamChatMessage(
        allMessages,
        (chunk) => {
          fullResponse += chunk;
          // Update assistant message content
          scratchpadMessages = scratchpadMessages.map((m) =>
            m.id === assistantId ? { ...m, content: fullResponse } : m,
          );
          autoScroll();
        },
        (error) => {
          const errorText = error.message || "Failed to get response";
          scratchpadMessages = scratchpadMessages.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: `Error: ${errorText}`,
                  streaming: false,
                  error: true,
                }
              : m,
          );
        },
      );

      // Mark as no longer streaming
      scratchpadMessages = scratchpadMessages.map((m) =>
        m.id === assistantId ? { ...m, streaming: false } : m,
      );
    } catch (error) {
      console.error("Scratchpad error:", error);
      const errorText = error.message || "Failed to get response";
      scratchpadMessages = scratchpadMessages.map((m) =>
        m.id === assistantId
          ? {
              ...m,
              content: `Error: ${errorText}`,
              streaming: false,
              error: true,
            }
          : m,
      );
    } finally {
      isLoading = false;
    }

    autoScroll();
  }

  function handleClose() {
    scratchpadMessages = [];
    isLoading = false;
    onClose();
  }

  function handleKeydown(e) {
    if (e.key === "Escape") {
      handleClose();
    }

    // Alt+1, Alt+2, Alt+3 for content length selection (in scratchpad)
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        e.preventDefault();
        scratchpadInputComponent?.toggleContentLength(e.key);
      }
    }
  }
</script>

{#if isOpen}
  <div class="scratchpad-backdrop" on:click={handleClose} role="presentation">
    <div
      class="scratchpad-modal"
      on:click|stopPropagation
      on:keydown={handleKeydown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="scratchpad-title"
    >
      <!-- Header -->
      <div class="scratchpad-header">
        <div class="scratchpad-header-content">
          <div class="scratchpad-header-top">
            <h2 id="scratchpad-title" class="scratchpad-title">Scratchpad</h2>
            <Keycap keys={["Ctrl", "Shift", "K"]} label="Toggle scratchpad" />
          </div>
          <span class="scratchpad-badge">Isolated • No History</span>
        </div>
        <button
          class="scratchpad-close"
          on:click={handleClose}
          aria-label="Close scratchpad"
        >
          ✕
        </button>
      </div>

      <!-- Messages - Show main history + scratchpad -->
      <div class="scratchpad-messages" bind:this={messagesContainer}>
        <!-- Main chat history (read-only context) -->
        {#if mainMessages.length > 0}
          <div class="scratchpad-context-label">
            <span class="label-text">Context from main chat</span>
          </div>
        {/if}

        {#each mainMessages as message (message.id)}
          <div class="scratchpad-history-message">
            <ChatMessage {message} />
          </div>
        {/each}

        <!-- Scratchpad messages separator -->
        {#if mainMessages.length > 0 && scratchpadMessages.length > 0}
          <div class="scratchpad-separator"></div>
        {/if}

        <!-- Scratchpad messages -->
        {#each scratchpadMessages as message (message.id)}
          <ChatMessage {message} />
        {/each}

        {#if scratchpadMessages.length === 0 && mainMessages.length > 0}
          <div class="scratchpad-empty">
            <p>Try a different approach or prompt...</p>
          </div>
        {/if}
      </div>

      <!-- Input -->
      <div class="scratchpad-input-wrapper">
        <MessageInput
          bind:this={scratchpadInputComponent}
          on:send={(e) => sendMessage(e.detail)}
          disabled={isLoading}
        />
      </div>
    </div>
  </div>
{/if}

<style>
  .scratchpad-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: var(--bloomine-z-modal-bg);
    animation: bloomine-fade-in var(--bloomine-transition-base);
  }

  .scratchpad-modal {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90vw;
    max-width: 900px;
    height: 80vh;
    background-color: var(--bloomine-bg-primary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-xl);
    box-shadow: var(--bloomine-shadow-xl);
    z-index: var(--bloomine-z-modal);
    display: flex;
    flex-direction: column;
    animation: bloomine-slide-up var(--bloomine-transition-md);
  }

  .scratchpad-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--bloomine-space-2) var(--bloomine-space-2);
    background: linear-gradient(
      135deg,
      var(--bloomine-bg-secondary) 0%,
      var(--bloomine-bg-tertiary) 100%
    );
    border-bottom: 1px solid var(--bloomine-border);
    flex-shrink: 0;
  }

  .scratchpad-header-content {
    display: flex;
    flex-direction: column;
    gap: var(--bloomine-space-2);
    flex: 1;
  }

  .scratchpad-header-top {
    display: flex;
    align-items: center;
    gap: var(--bloomine-space-3);
  }

  .scratchpad-title {
    font-size: var(--bloomine-font-size-xl);
    font-weight: var(--bloomine-font-weight-bold);
    color: var(--bloomine-text-primary);
    margin: 0;
  }

  .scratchpad-badge {
    font-size: var(--bloomine-font-size-xs);
    color: var(--bloomine-accent);
    font-weight: var(--bloomine-font-weight-medium);
    letter-spacing: var(--bloomine-letter-spacing-wide);
    text-transform: uppercase;
  }

  .scratchpad-close {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--bloomine-text-secondary);
    font-size: 24px;
    padding: 0;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all var(--bloomine-transition-sm);
    border-radius: var(--bloomine-radius-md);
  }

  .scratchpad-close:hover {
    background-color: var(--bloomine-hover-bg);
    color: var(--bloomine-text-primary);
  }

  .scratchpad-close:active {
    background-color: var(--bloomine-active-bg);
  }

  .scratchpad-messages {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    padding: var(--bloomine-space-3);
    gap: var(--bloomine-space-3);
  }

  .scratchpad-context-label {
    display: flex;
    align-items: center;
    gap: var(--bloomine-space-3);
    padding: var(--bloomine-space-3) var(--bloomine-space-4);
    margin: var(--bloomine-space-2) 0;
  }

  .label-text {
    font-size: var(--bloomine-font-size-xs);
    color: var(--bloomine-text-tertiary);
    font-weight: var(--bloomine-font-weight-medium);
    text-transform: uppercase;
    letter-spacing: var(--bloomine-letter-spacing-wide);
  }

  .scratchpad-context-label::after {
    content: "";
    flex: 1;
    height: 1px;
    background: linear-gradient(to right, var(--bloomine-border), transparent);
  }

  .scratchpad-history-message {
    opacity: 0.8;
    border-left: 2px solid var(--bloomine-border);
    padding-left: var(--bloomine-space-3);
  }

  .scratchpad-separator {
    height: 1px;
    background: linear-gradient(
      to right,
      transparent,
      var(--bloomine-accent-subtle),
      transparent
    );
    margin: var(--bloomine-space-3) 0;
  }

  .scratchpad-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 150px;
    color: var(--bloomine-text-secondary);
    text-align: center;
    font-style: italic;
  }

  .scratchpad-empty p {
    margin: 0;
    font-size: var(--bloomine-font-size-sm);
  }

  .scratchpad-input-wrapper {
    padding-top: var(--bloomine-space-2);
    border-top: 1px solid var(--bloomine-border);
    flex-shrink: 0;
  }

  @keyframes bloomine-fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes bloomine-slide-up {
    from {
      opacity: 0;
      transform: translate(-50%, -40%);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%);
    }
  }

  /* Scrollbar */
  .scratchpad-messages::-webkit-scrollbar {
    width: 8px;
  }

  .scratchpad-messages::-webkit-scrollbar-track {
    background: transparent;
  }

  .scratchpad-messages::-webkit-scrollbar-thumb {
    background: var(--bloomine-border);
    border-radius: var(--bloomine-radius-sm);
  }

  .scratchpad-messages::-webkit-scrollbar-thumb:hover {
    background: var(--bloomine-text-secondary);
  }
</style>
