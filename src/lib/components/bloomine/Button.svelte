<script>
  /**
   * Bloomine Button Component
   * Versatile button component with multiple variants and sizes
   */

  export let variant = 'primary'; // primary, secondary, ghost, danger
  export let size = 'md'; // sm, md, lg
  export let disabled = false;
  export let type = 'button';
  export let href = undefined;

  let className = '';
  export { className as class };

  const getVariantClass = (v) => {
    const variantMap = {
      primary: 'bloomine-btn-primary',
      secondary: 'bloomine-btn-secondary',
      ghost: 'bloomine-btn-ghost',
      danger: 'bloomine-btn-danger'
    };
    return variantMap[v] || 'bloomine-btn-primary';
  };

  const getSizeClass = (s) => {
    const sizeMap = {
      sm: 'bloomine-btn-sm',
      md: '',
      lg: 'bloomine-btn-lg'
    };
    return sizeMap[s] || '';
  };

  const variantClass = getVariantClass(variant);
  const sizeClass = getSizeClass(size);
  const classes = `bloomine-btn ${variantClass} ${sizeClass} ${className}`.trim();
</script>

{#if href}
  <a {href} class={classes} on:click>
    <slot />
  </a>
{:else}
  <button {type} {disabled} class={classes} on:click>
    <slot />
  </button>
{/if}

<style>
  a {
    text-decoration: none;
    display: inline-flex;
  }
</style>
