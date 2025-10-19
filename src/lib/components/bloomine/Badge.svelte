<script>
  /**
   * Bloomine Badge Component
   * Small label component for tags, status indicators, etc.
   */

  export let variant = 'primary'; // primary, success, warning, error, neutral

  let className = '';
  export { className as class };

  const getVariantClass = (v) => {
    const variantMap = {
      primary: 'bloomine-badge-primary',
      success: 'bloomine-badge-success',
      warning: 'bloomine-badge-warning',
      error: 'bloomine-badge-error',
      neutral: 'bloomine-badge-neutral'
    };
    return variantMap[v] || 'bloomine-badge-primary';
  };

  const variantClass = getVariantClass(variant);
  const classes = `bloomine-badge ${variantClass} ${className}`.trim();
</script>

<span class={classes}>
  <slot />
</span>

<style>
  :global(.bloomine-badge) {
    /* Styles defined in bloomine-base.css */
  }
</style>
