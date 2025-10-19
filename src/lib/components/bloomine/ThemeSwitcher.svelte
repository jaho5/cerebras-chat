<script>
  /**
   * Bloomine Theme Switcher Component
   * Dark/Light mode toggle with persistent preference storage
   */

  import { onMount } from 'svelte';

  export let onThemeChange = (theme) => {};

  let theme = 'dark'; // dark or light
  let isMounted = false;

  onMount(() => {
    // Load persisted theme preference
    const saved = localStorage.getItem('bloomine-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (saved) {
      theme = saved;
    } else {
      theme = prefersDark ? 'dark' : 'light';
    }

    applyTheme();
    isMounted = true;
  });

  function applyTheme() {
    const isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.style.colorScheme = 'light';
    }
    localStorage.setItem('bloomine-theme', theme);
    onThemeChange(theme);
  }

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  }
</script>

{#if isMounted}
  <button class="bloomine-theme-switcher" on:click={toggleTheme} title="Toggle theme">
    {#if theme === 'dark'}
      <span class="bloomine-theme-label">Light</span>
    {:else}
      <span class="bloomine-theme-label">Dark</span>
    {/if}
  </button>
{/if}

<style>
  .bloomine-theme-switcher {
    display: inline-flex;
    align-items: center;
    gap: var(--bloomine-space-2);
    padding: var(--bloomine-space-2) var(--bloomine-space-3);
    background-color: var(--bloomine-button-secondary-bg);
    color: var(--bloomine-button-secondary-text);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-lg);
    cursor: pointer;
    transition: all var(--bloomine-transition-sm);
    font-size: var(--bloomine-font-size-sm);
    font-weight: var(--bloomine-font-weight-medium);
  }

  .bloomine-theme-switcher:hover {
    background-color: var(--bloomine-active-bg);
    border-color: var(--bloomine-accent);
  }

  .bloomine-theme-label {
    display: inline;
  }

  @media (min-width: 640px) {
    .bloomine-theme-label {
      display: inline;
    }
  }
</style>
