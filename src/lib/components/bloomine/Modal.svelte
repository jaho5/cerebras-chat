<script>
  /**
   * Bloomine Modal Component
   * Accessible modal dialog with backdrop
   */

  export let isOpen = false;
  export let title = '';
  export let onClose = () => {};

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      onClose();
    }
  }
</script>

{#if isOpen}
  <div class="bloomine-modal-backdrop" on:click={handleBackdropClick} role="presentation">
    <div class="bloomine-modal" on:keydown={handleKeyDown} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="bloomine-modal-content">
        {#if title}
          <div class="bloomine-modal-header">
            <h2 class="bloomine-modal-title" id="modal-title">{title}</h2>
            <button class="bloomine-modal-close" on:click={onClose} aria-label="Close modal">&times;</button>
          </div>
        {/if}
        <slot />
      </div>
    </div>
  </div>
{/if}

<style>
  :global(.bloomine-modal-backdrop) {
    /* Styles defined in bloomine-base.css */
  }
</style>
