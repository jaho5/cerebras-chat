<script>
  import { createEventDispatcher, tick } from "svelte";

  const dispatch = createEventDispatcher();

  export let disabled = false;

  let input = "";
  let textareaEl;
  let selectedLength = "1s"; // default to 1s

  const lengthOptions = [
    { value: "1s", label: "1s", description: "1 second", keys: ["Alt", "1"] },
    {
      value: "10s",
      label: "10s",
      description: "10 second",
      keys: ["Alt", "2"],
    },
    {
      value: "20s",
      label: "20s",
      description: "20 second",
      keys: ["Alt", "3"],
    },
  ];

  /**
   * Handles message submission with optional content length system prompt
   */
  function handleSubmit() {
    if (input.trim() && !disabled) {
      // Dispatch message with selected length metadata
      dispatch("send", {
        message: input,
        selectedLength: selectedLength,
      });
      input = "";
    }
  }

  /**
   * Toggle content length selection
   */
  function toggleLength(length) {
    selectedLength = selectedLength === length ? null : length;
  }

  /**
   * Public method to toggle content length from parent component
   */
  export function toggleContentLength(key) {
    if (key === "1") {
      toggleLength("1s");
    } else if (key === "2") {
      toggleLength("10s");
    } else if (key === "3") {
      toggleLength("20s");
    }
  }

  /**
   * Handles keyboard shortcuts for sending messages
   * Enter sends, Ctrl+Enter (or Cmd+Enter on Mac) creates a new line
   */
  async function handleKeydown(e) {
    // Enter to send
    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
      await tick();
      textareaEl?.focus();
    }
    // Ctrl+Enter or Cmd+Enter creates a new line
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      // Insert newline at cursor position
      const start = textareaEl.selectionStart;
      const end = textareaEl.selectionEnd;
      input = input.substring(0, start) + "\n" + input.substring(end);
      await tick();
      textareaEl.selectionStart = textareaEl.selectionEnd = start + 1;
    }
  }

  /**
   * Restore focus when input becomes re-enabled after message processing
   */
  $: if (!disabled && textareaEl) {
    tick().then(() => textareaEl?.focus());
  }
</script>

<div class="input-container">
  <!-- Content Length Toggles -->
  <div class="length-toggles">
    {#each lengthOptions as option}
      <button
        class="toggle-btn"
        class:active={selectedLength === option.value}
        on:click={() => toggleLength(option.value)}
        {disabled}
        title={`Toggle ${option.description} read time`}
        aria-label={`Toggle ${option.description} read time`}
      >
        {option.label}
      </button>
    {/each}
  </div>

  <!-- Input Area -->
  <div class="input-wrapper">
    <textarea
      bind:this={textareaEl}
      bind:value={input}
      on:keydown={handleKeydown}
      placeholder="Type your message... (Enter to send, Ctrl+Enter for new line)"
      {disabled}
    ></textarea>
    <button
      class="send-button"
      on:click={handleSubmit}
      disabled={disabled || !input.trim()}
      aria-label="Send message"
    >
      {#if disabled}
        <span class="spinner"></span>
      {:else}
        <span>Send</span>
      {/if}
    </button>
  </div>
</div>

<style>
  /* Input Container - Bloomine Styling */
  .input-container {
    position: sticky;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: var(--bloomine-bg-primary);
    z-index: var(--bloomine-z-dropdown);
    /*padding: var(--bloomine-space-3) 0 0 0;*/
  }

  /* Content Length Toggles */
  .length-toggles {
    display: flex;
    gap: var(--bloomine-space-2);
    margin: 0 auto var(--bloomine-space-3) auto;
    max-width: var(--bloomine-card-max-width);
    flex-wrap: wrap;
  }

  .toggle-btn {
    background-color: var(--bloomine-bg-secondary);
    color: var(--bloomine-text-secondary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-md);
    padding: var(--bloomine-space-2) var(--bloomine-space-3);
    font-size: var(--bloomine-font-size-xs);
    font-weight: var(--bloomine-font-weight-medium);
    cursor: pointer;
    transition: all var(--bloomine-transition-sm);
    white-space: nowrap;
    min-width: 4em;
    display: inline-flex;
  }

  .toggle-btn:hover:not(:disabled) {
    background-color: var(--bloomine-bg-tertiary);
    border-color: var(--bloomine-accent-subtle);
    color: var(--bloomine-text-primary);
  }

  .toggle-btn.active {
    background-color: var(--bloomine-accent);
    color: #000;
    border-color: var(--bloomine-accent);
  }

  .toggle-btn.active:hover:not(:disabled) {
    background-color: var(--bloomine-accent-hover);
    border-color: var(--bloomine-accent-hover);
  }

  .toggle-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Input Wrapper - Flex Layout */
  .input-wrapper {
    display: flex;
    gap: var(--bloomine-space-4);
    margin: 0 auto;
    max-width: var(--bloomine-card-max-width);
    height: auto;
    min-height: 120px;
  }

  /* Textarea Styling - Bloomine */
  textarea {
    flex: 1;
    border: 1px solid var(--bloomine-input-border);
    border-radius: var(--bloomine-radius-md);
    padding: var(--bloomine-space-1);
    font-family: var(--bloomine-font-family-sans);
    font-size: var(--bloomine-font-size-base);
    resize: none;
    overflow-y: auto;
    line-height: var(--bloomine-line-height-normal);
    background-color: var(--bloomine-input-bg);
    color: var(--bloomine-text-primary);
    transition: all var(--bloomine-transition-sm);
  }

  textarea::placeholder {
    color: var(--bloomine-text-tertiary);
  }

  textarea:focus {
    outline: none;
    border-color: var(--bloomine-input-border-focus);
    box-shadow: 0 0 0 3px var(--bloomine-accent-subtle);
  }

  textarea:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* Send Button - Bloomine Primary */
  button {
    background-color: var(--bloomine-button-primary-bg);
    color: var(--bloomine-button-primary-text);
    border: none;
    border-radius: var(--bloomine-radius-lg);
    padding: var(--bloomine-space-3) var(--bloomine-space-6);
    font-weight: var(--bloomine-font-weight-medium);
    cursor: pointer;
    transition: all var(--bloomine-transition-sm);
    white-space: nowrap;
    min-width: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--bloomine-space-2);
  }

  button:hover:not(:disabled) {
    background-color: var(--bloomine-accent-hover);
    transform: translateY(-1px);
  }

  button:active:not(:disabled) {
    background-color: var(--bloomine-accent-active);
    transform: translateY(0);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Loading Spinner */
  .spinner {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 2px solid var(--bloomine-button-primary-text);
    border-right-color: transparent;
    border-radius: 50%;
    animation: spin var(--bloomine-duration-md) infinite linear;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
