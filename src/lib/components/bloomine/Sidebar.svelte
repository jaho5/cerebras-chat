<script>
  /**
   * Bloomine Sidebar Component
   * Persistent or collapsible sidebar for navigation and watchlists
   */

  export let isCollapsed = false;
  export let items = [];
  export let onItemClick = (item) => {};

  let className = '';
  export { className as class };
</script>

<aside class="bloomine-sidebar {isCollapsed ? 'collapsed' : ''} {className}">
  <nav class="bloomine-sidebar-nav">
    {#each items as item (item.id)}
      <button
        class="bloomine-sidebar-item {item.active ? 'active' : ''}"
        on:click={() => onItemClick(item)}
      >
        {#if item.icon}
          <span class="bloomine-sidebar-icon">{item.icon}</span>
        {/if}
        {#if !isCollapsed}
          <span class="bloomine-sidebar-label">{item.label}</span>
        {/if}
      </button>
    {/each}
  </nav>

  <slot />
</aside>

<style>
  .bloomine-sidebar {
    width: var(--bloomine-sidebar-width);
    background-color: var(--bloomine-bg-secondary);
    border-right: 1px solid var(--bloomine-border);
    display: flex;
    flex-direction: column;
    transition: all var(--bloomine-transition-base);
    overflow-y: auto;
  }

  .bloomine-sidebar.collapsed {
    width: var(--bloomine-sidebar-width-compact);
  }

  .bloomine-sidebar-nav {
    padding: var(--bloomine-space-2);
    display: flex;
    flex-direction: column;
    gap: var(--bloomine-space-2);
  }

  .bloomine-sidebar-item {
    display: flex;
    align-items: center;
    gap: var(--bloomine-space-2);
    padding: var(--bloomine-space-2) var(--bloomine-space-3);
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--bloomine-radius-md);
    color: var(--bloomine-text-secondary);
    cursor: pointer;
    transition: all var(--bloomine-transition-sm);
    text-align: left;
    min-height: 36px;
  }

  .bloomine-sidebar-item:hover {
    background-color: var(--bloomine-hover-bg);
    color: var(--bloomine-text-primary);
  }

  .bloomine-sidebar-item.active {
    background-color: var(--bloomine-accent-subtle);
    color: var(--bloomine-accent);
    border-color: var(--bloomine-accent);
  }

  .bloomine-sidebar-icon {
    font-size: var(--bloomine-font-size-lg);
    min-width: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .bloomine-sidebar-label {
    font-size: var(--bloomine-font-size-sm);
    font-weight: var(--bloomine-font-weight-medium);
    flex: 1;
  }

  .bloomine-sidebar.collapsed .bloomine-sidebar-label {
    display: none;
  }
</style>
