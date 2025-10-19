<script>
  /**
   * Bloomine Input Component
   * Text input with consistent styling and state management
   */

  export let value = '';
  export let placeholder = '';
  export let disabled = false;
  export let type = 'text';
  export let readonly = false;

  let className = '';
  export { className as class };
</script>

<input
  {type}
  {value}
  {placeholder}
  {disabled}
  {readonly}
  class="bloomine-input {className}"
  on:input
  on:change
  on:focus
  on:blur
/>

<style>
  :global(.bloomine-input) {
    /* Styles defined in bloomine-base.css */
  }
</style>
