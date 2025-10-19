<script>
  /**
   * Bloomine Confirmation Modal Component
   * Accessible confirmation dialog with Bloomine design tokens
   */

  import { onMount } from 'svelte';

  export let isOpen = false;
  export let title = '';
  export let message = '';
  export let confirmLabel = 'Confirm';
  export let cancelLabel = 'Cancel';
  export let onConfirm = () => {};
  export let onCancel = () => {};
  export let isDangerous = false;

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  }

  onMount(() => {
    function handleGlobalKeydown(e) {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      }
    }

    window.addEventListener('keydown', handleGlobalKeydown);
    return () => window.removeEventListener('keydown', handleGlobalKeydown);
  });
</script>

{#if isOpen}
  <div
    class="confirmation-backdrop"
    on:click={handleBackdropClick}
    role="presentation"
  >
    <div
      class="confirmation-modal"
      on:keydown={handleKeyDown}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirmation-title"
      aria-describedby="confirmation-message"
    >
      <div class="confirmation-header">
        <h2 id="confirmation-title" class="confirmation-title">{title}</h2>
      </div>

      <div class="confirmation-content">
        <p id="confirmation-message" class="confirmation-message">{message}</p>
      </div>

      <div class="confirmation-actions">
        <button
          class="confirmation-btn confirmation-cancel"
          on:click={onCancel}
          autofocus
        >
          {cancelLabel}
        </button>
        <button
          class="confirmation-btn confirmation-confirm"
          class:dangerous={isDangerous}
          on:click={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .confirmation-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: var(--bloomine-z-modal-bg);
    animation: bloomine-fade-in var(--bloomine-transition-base);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .confirmation-modal {
    background-color: var(--bloomine-bg-primary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-xl);
    box-shadow: var(--bloomine-shadow-xl);
    z-index: var(--bloomine-z-modal);
    width: 90vw;
    max-width: 400px;
    animation: bloomine-slide-up var(--bloomine-transition-md);
  }

  .confirmation-header {
    padding: var(--bloomine-space-4);
    background: linear-gradient(
      135deg,
      var(--bloomine-bg-secondary) 0%,
      var(--bloomine-bg-tertiary) 100%
    );
    border-bottom: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-xl) var(--bloomine-radius-xl) 0 0;
  }

  .confirmation-title {
    font-size: var(--bloomine-font-size-lg);
    font-weight: var(--bloomine-font-weight-bold);
    color: var(--bloomine-text-primary);
    margin: 0;
  }

  .confirmation-content {
    padding: var(--bloomine-space-4);
  }

  .confirmation-message {
    font-size: var(--bloomine-font-size-base);
    color: var(--bloomine-text-primary);
    margin: 0;
    line-height: var(--bloomine-line-height-normal);
  }

  .confirmation-actions {
    display: flex;
    gap: var(--bloomine-space-2);
    padding: var(--bloomine-space-3) var(--bloomine-space-4);
    border-top: 1px solid var(--bloomine-border);
    justify-content: flex-end;
    background-color: var(--bloomine-bg-secondary);
    border-radius: 0 0 var(--bloomine-radius-xl) var(--bloomine-radius-xl);
  }

  .confirmation-btn {
    padding: var(--bloomine-space-2) var(--bloomine-space-4);
    border-radius: var(--bloomine-radius-md);
    font-size: var(--bloomine-font-size-sm);
    font-weight: var(--bloomine-font-weight-medium);
    cursor: pointer;
    transition: all var(--bloomine-transition-sm);
    border: 1px solid var(--bloomine-border);
  }

  .confirmation-cancel {
    background-color: var(--bloomine-bg-tertiary);
    color: var(--bloomine-text-primary);
  }

  .confirmation-cancel:hover {
    background-color: var(--bloomine-hover-bg);
    border-color: var(--bloomine-accent-subtle);
  }

  .confirmation-cancel:active {
    transform: translateY(1px);
  }

  .confirmation-confirm {
    background-color: var(--bloomine-accent);
    color: #000;
    border-color: var(--bloomine-accent);
  }

  .confirmation-confirm:hover {
    background-color: var(--bloomine-accent-hover);
    border-color: var(--bloomine-accent-hover);
  }

  .confirmation-confirm:active {
    transform: translateY(1px);
  }

  .confirmation-confirm.dangerous {
    background-color: var(--bloomine-error);
    border-color: var(--bloomine-error);
  }

  .confirmation-confirm.dangerous:hover {
    background-color: var(--bloomine-error);
    opacity: 0.9;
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
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
