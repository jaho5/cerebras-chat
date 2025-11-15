<script>
  /**
   * Keyboard Shortcuts Panel
   * Displays all available keyboard shortcuts in a clean, organized way
   */

  import { Keycap } from "./bloomine";
  import { onMount } from "svelte";

  export let isOpen = false;

  const shortcuts = [
    {
      name: "Command Palette",
      description: "Open command palette for quick actions",
      keys: ["Ctrl", "K"],
    },
    {
      name: "Show Shortcuts",
      description: "Display this keyboard shortcuts panel",
      keys: ["Ctrl", "Shift", "?"],
    },
    {
      name: "Save Chat",
      description: "Save current conversation to database",
      keys: ["Ctrl", "S"],
    },
    {
      name: "Chat History",
      description: "View and load saved chats",
      keys: ["Ctrl", "H"],
    },
    {
      name: "Clear Chat",
      description: "Delete all messages in current conversation",
      keys: ["Ctrl", "Shift", "C"],
    },
    {
      name: "Toggle Scratchpad",
      description: "Open/close the isolated scratchpad for experimentation",
      keys: ["Ctrl", "Shift", "K"],
    },
    {
      name: "Toggle Rendering",
      description: "Show/hide rendered markdown and math (show raw text)",
      keys: ["Alt", "L"],
    },
    {
      name: "Content Length - 1 second",
      description: "Toggle 1 second read time",
      keys: ["Alt", "1"],
    },
    {
      name: "Content Length - 1 minute",
      description: "Toggle 1 minute read time",
      keys: ["Alt", "2"],
    },
    {
      name: "Content Length - 10 minute",
      description: "Toggle 10 minute read time",
      keys: ["Alt", "3"],
    },
    {
      name: "Paste and Focus",
      description: "Focus input and paste clipboard content",
      keys: ["Ctrl", "V"],
    },
    {
      name: "Close Dialog",
      description: "Close any open modal or sidebar",
      keys: ["Esc"],
    },
  ];

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      isOpen = false;
    }
  }

  onMount(() => {
    function handleGlobalKeydown(e) {
      if (e.key === "Escape" && isOpen) {
        isOpen = false;
      }
    }

    window.addEventListener("keydown", handleGlobalKeydown);
    return () => window.removeEventListener("keydown", handleGlobalKeydown);
  });
</script>

<div class="shortcuts-trigger">
  <button
    class="shortcuts-btn"
    on:click={() => (isOpen = !isOpen)}
    title="Show keyboard shortcuts"
    aria-label="Show keyboard shortcuts"
  >
    ⌨
  </button>
</div>

{#if isOpen}
  <div
    class="shortcuts-backdrop"
    on:click={handleBackdropClick}
    role="presentation"
  >
    <div
      class="shortcuts-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
    >
      <div class="shortcuts-header">
        <h2 id="shortcuts-title" class="shortcuts-title">Keyboard Shortcuts</h2>
        <button
          class="shortcuts-close"
          on:click={() => (isOpen = false)}
          aria-label="Close shortcuts"
        >
          ✕
        </button>
      </div>

      <div class="shortcuts-list">
        {#each shortcuts as shortcut}
          <div class="shortcut-item">
            <div class="shortcut-info">
              <h3 class="shortcut-name">{shortcut.name}</h3>
              <p class="shortcut-description">{shortcut.description}</p>
            </div>
            <div class="shortcut-key">
              <Keycap keys={shortcut.keys} />
            </div>
          </div>
        {/each}
      </div>

      <div class="shortcuts-footer">
        <p class="shortcuts-hint">Press <kbd>Esc</kbd> to close</p>
      </div>
    </div>
  </div>
{/if}

<style>
  .shortcuts-trigger {
    position: fixed;
    bottom: var(--bloomine-space-4);
    right: var(--bloomine-space-4);
    z-index: var(--bloomine-z-fixed);
  }

  .shortcuts-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background-color: var(--bloomine-button-secondary-bg);
    border: 1px solid var(--bloomine-border);
    color: var(--bloomine-text-secondary);
    font-size: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all var(--bloomine-transition-sm);
    box-shadow: var(--bloomine-shadow-sm);
  }

  .shortcuts-btn:hover {
    background-color: var(--bloomine-active-bg);
    border-color: var(--bloomine-accent);
    color: var(--bloomine-accent);
    box-shadow: var(--bloomine-shadow-md);
  }

  .shortcuts-btn:active {
    transform: scale(0.95);
  }

  .shortcuts-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: var(--bloomine-z-modal-bg);
    animation: bloomine-fade-in var(--bloomine-transition-base);
  }

  .shortcuts-panel {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90vw;
    max-width: 500px;
    background-color: var(--bloomine-bg-primary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-xl);
    box-shadow: var(--bloomine-shadow-xl);
    z-index: var(--bloomine-z-modal);
    display: flex;
    flex-direction: column;
    animation: bloomine-slide-up var(--bloomine-transition-md);
  }

  .shortcuts-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--bloomine-space-4);
    background: linear-gradient(
      135deg,
      var(--bloomine-bg-secondary) 0%,
      var(--bloomine-bg-tertiary) 100%
    );
    border-bottom: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-xl) var(--bloomine-radius-xl) 0 0;
  }

  .shortcuts-title {
    font-size: var(--bloomine-font-size-lg);
    font-weight: var(--bloomine-font-weight-bold);
    color: var(--bloomine-text-primary);
    margin: 0;
  }

  .shortcuts-close {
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

  .shortcuts-close:hover {
    background-color: var(--bloomine-hover-bg);
    color: var(--bloomine-text-primary);
  }

  .shortcuts-list {
    flex: 1;
    overflow-y: auto;
    padding: var(--bloomine-space-4);
    display: flex;
    flex-direction: column;
    gap: var(--bloomine-space-3);
  }

  .shortcut-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--bloomine-space-3);
    background-color: var(--bloomine-bg-secondary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-lg);
    transition: all var(--bloomine-transition-sm);
  }

  .shortcut-item:hover {
    background-color: var(--bloomine-bg-tertiary);
    border-color: var(--bloomine-accent-subtle);
  }

  .shortcut-info {
    flex: 1;
  }

  .shortcut-name {
    font-size: var(--bloomine-font-size-sm);
    font-weight: var(--bloomine-font-weight-semibold);
    color: var(--bloomine-text-primary);
    margin: 0 0 var(--bloomine-space-1) 0;
  }

  .shortcut-description {
    font-size: var(--bloomine-font-size-xs);
    color: var(--bloomine-text-secondary);
    margin: 0;
  }

  .shortcut-key {
    margin-left: var(--bloomine-space-4);
    flex-shrink: 0;
  }

  .shortcuts-footer {
    padding: var(--bloomine-space-3) var(--bloomine-space-4);
    border-top: 1px solid var(--bloomine-border);
    text-align: center;
  }

  .shortcuts-hint {
    font-size: var(--bloomine-font-size-xs);
    color: var(--bloomine-text-tertiary);
    margin: 0;
  }

  .shortcuts-hint kbd {
    font-family: var(--bloomine-font-family-mono);
    background-color: var(--bloomine-bg-secondary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-sm);
    padding: var(--bloomine-space-1) var(--bloomine-space-2);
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
</style>