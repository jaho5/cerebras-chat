<script>
  /**
   * Bloomine Card Component
   * Versatile card container with optional header and footer
   */

  let className = '';
  export { className as class };
</script>

<div class="bloomine-card {className}">
  <slot />
</div>

<style>
  :global(.bloomine-card) {
    /* Styles defined in bloomine-base.css */
  }
</style>
