<script>
  /**
   * Bloomine Keycap Component
   * Display keyboard shortcuts with a 3D keycap appearance
   * Usage: <Keycap keys={['Ctrl', 'K']} />
   */

  export let keys = [];
  export let label = '';

  let className = '';
  export { className as class };
</script>

<span class="bloomine-keycap {className}" title={label}>
  {#each keys as key, i}
    {#if i > 0}
      <span class="bloomine-keycap-plus">+</span>
    {/if}
    <kbd class="bloomine-key">{key}</kbd>
  {/each}
</span>

<style>
  :global(.bloomine-keycap) {
    /* Styles defined in bloomine-base.css */
  }

  :global(.bloomine-key) {
    /* Styles defined in bloomine-base.css */
  }
</style>
