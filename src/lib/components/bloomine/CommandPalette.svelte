<script>
  /**
   * Bloomine Command Palette Component
   * Bloomberg Terminal-style global command palette with fuzzy search
   * Triggered by Ctrl+K or Cmd+K
   */

  import { onMount } from 'svelte';

  export let isOpen = false;
  export let commands = [];
  export let onCommand = (cmd) => {};

  let searchQuery = '';
  let selectedIndex = 0;
  let filteredCommands = [];
  let inputElement;

  $: filteredCommands = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cmd.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Focus input when palette opens
  $: if (isOpen && inputElement) {
    setTimeout(() => inputElement?.focus(), 0);
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      isOpen = false;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, filteredCommands.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        executeCommand(filteredCommands[selectedIndex]);
      }
    }
  }

  function executeCommand(cmd) {
    onCommand(cmd);
    searchQuery = '';
    selectedIndex = 0;
    isOpen = false;
  }

  onMount(() => {
    function handleGlobalKeydown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        isOpen = !isOpen;
      }

      if (isOpen && e.key === 'Escape') {
        e.preventDefault();
        isOpen = false;
      }
    }

    window.addEventListener('keydown', handleGlobalKeydown);
    return () => window.removeEventListener('keydown', handleGlobalKeydown);
  });
</script>

{#if isOpen}
  <div class="bloomine-modal-backdrop" on:click={() => (isOpen = false)} role="presentation">
    <div class="bloomine-command-palette" on:click|stopPropagation role="dialog" aria-modal="true">
      <div class="bloomine-command-palette-header">
        <input
          type="text"
          class="bloomine-command-palette-input"
          placeholder="Type a command... (Esc to close)"
          bind:value={searchQuery}
          bind:this={inputElement}
          on:keydown={handleKeyDown}
          autofocus
        />
      </div>

      <div class="bloomine-command-palette-list">
        {#if filteredCommands.length === 0}
          <div class="bloomine-command-palette-empty">No commands found</div>
        {:else}
          {#each filteredCommands as cmd, idx (cmd.id)}
            <button
              class="bloomine-command-palette-item {idx === selectedIndex ? 'active' : ''}"
              on:click={() => executeCommand(cmd)}
            >
              {#if cmd.icon}
                <span class="bloomine-command-palette-icon">{cmd.icon}</span>
              {/if}
              <div class="bloomine-command-palette-item-content">
                <div class="bloomine-command-palette-label">{cmd.label}</div>
                {#if cmd.description}
                  <div class="bloomine-command-palette-description">{cmd.description}</div>
                {/if}
              </div>
              {#if cmd.shortcut}
                <span class="bloomine-command-palette-shortcut">{cmd.shortcut}</span>
              {/if}
            </button>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}

<style>
  .bloomine-command-palette {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: var(--bloomine-command-palette-width);
    background-color: var(--bloomine-bg-primary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-xl);
    box-shadow: var(--bloomine-shadow-xl);
    z-index: var(--bloomine-z-modal);
    display: flex;
    flex-direction: column;
    max-height: 60vh;
    animation: bloomine-slide-up var(--bloomine-transition-md);
  }

  .bloomine-command-palette-header {
    padding: var(--bloomine-space-3);
    border-bottom: 1px solid var(--bloomine-border);
  }

  .bloomine-command-palette-input {
    width: 100%;
    padding: var(--bloomine-space-3);
    font-family: var(--bloomine-font-family-sans);
    font-size: var(--bloomine-font-size-base);
    background-color: var(--bloomine-input-bg);
    color: var(--bloomine-text-primary);
    border: 1px solid transparent;
    border-radius: var(--bloomine-radius-md);
    transition: all var(--bloomine-transition-sm);
  }

  .bloomine-command-palette-input:focus {
    outline: none;
    border-color: var(--bloomine-accent);
    background-color: var(--bloomine-bg-secondary);
  }

  .bloomine-command-palette-input::placeholder {
    color: var(--bloomine-text-tertiary);
  }

  .bloomine-command-palette-list {
    overflow-y: auto;
    flex: 1;
  }

  .bloomine-command-palette-empty {
    padding: var(--bloomine-space-6);
    text-align: center;
    color: var(--bloomine-text-secondary);
    font-size: var(--bloomine-font-size-sm);
  }

  .bloomine-command-palette-item {
    width: 100%;
    padding: var(--bloomine-space-3);
    border: none;
    background: transparent;
    color: var(--bloomine-text-primary);
    display: flex;
    align-items: center;
    gap: var(--bloomine-space-3);
    cursor: pointer;
    transition: background-color var(--bloomine-transition-xs);
    text-align: left;
    border-left: 2px solid transparent;
  }

  .bloomine-command-palette-item:hover,
  .bloomine-command-palette-item.active {
    background-color: var(--bloomine-hover-bg);
    border-left-color: var(--bloomine-accent);
  }

  .bloomine-command-palette-icon {
    font-size: var(--bloomine-font-size-lg);
    min-width: 24px;
  }

  .bloomine-command-palette-item-content {
    flex: 1;
  }

  .bloomine-command-palette-label {
    font-size: var(--bloomine-font-size-sm);
    font-weight: var(--bloomine-font-weight-medium);
    color: var(--bloomine-text-primary);
  }

  .bloomine-command-palette-description {
    font-size: var(--bloomine-font-size-xs);
    color: var(--bloomine-text-secondary);
    margin-top: var(--bloomine-space-1);
  }

  .bloomine-command-palette-shortcut {
    font-size: var(--bloomine-font-size-xs);
    color: var(--bloomine-text-tertiary);
    font-family: var(--bloomine-font-family-mono);
    background-color: var(--bloomine-bg-secondary);
    padding: var(--bloomine-space-1) var(--bloomine-space-2);
    border-radius: var(--bloomine-radius-sm);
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
