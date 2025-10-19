<script>
  /**
   * Bloomine TopBar Component
   * Global navigation bar with search and user menu
   */

  export let title = '';
  export let onSearch = (query) => {};
  export let onUserMenuClick = () => {};
  export let userName = 'User';

  let searchQuery = '';

  function handleSearch(e) {
    searchQuery = e.target.value;
    onSearch(searchQuery);
  }

  let className = '';
  export { className as class };
</script>

<header class="bloomine-topbar {className}">
  <div class="bloomine-topbar-left">
    {#if title}
      <h1 class="bloomine-topbar-title">{title}</h1>
    {/if}
  </div>

  <div class="bloomine-topbar-center">
    <input
      type="text"
      class="bloomine-topbar-search"
      placeholder="Search... (Ctrl+K for commands)"
      value={searchQuery}
      on:input={handleSearch}
    />
  </div>

  <div class="bloomine-topbar-right">
    <button class="bloomine-topbar-avatar" on:click={onUserMenuClick} title={userName}>
      {userName.charAt(0).toUpperCase()}
    </button>
  </div>
</header>

<style>
  .bloomine-topbar {
    height: var(--bloomine-topbar-height);
    background-color: var(--bloomine-bg-primary);
    border-bottom: 1px solid var(--bloomine-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--bloomine-space-4);
    padding: 0 var(--bloomine-space-4);
    z-index: var(--bloomine-z-sticky);
  }

  .bloomine-topbar-left {
    flex: 0 0 auto;
    min-width: var(--bloomine-sidebar-width);
    display: flex;
    align-items: center;
  }

  .bloomine-topbar-title {
    font-size: var(--bloomine-font-size-lg);
    font-weight: var(--bloomine-font-weight-bold);
    color: var(--bloomine-text-primary);
    margin: 0;
  }

  .bloomine-topbar-center {
    flex: 1;
    display: flex;
    justify-content: center;
  }

  .bloomine-topbar-search {
    width: 100%;
    max-width: 400px;
    padding: var(--bloomine-space-2) var(--bloomine-space-3);
    font-family: var(--bloomine-font-family-sans);
    font-size: var(--bloomine-font-size-sm);
    background-color: var(--bloomine-bg-secondary);
    color: var(--bloomine-text-primary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-md);
    transition: all var(--bloomine-transition-sm);
  }

  .bloomine-topbar-search:focus {
    outline: none;
    border-color: var(--bloomine-accent);
    background-color: var(--bloomine-input-bg);
  }

  .bloomine-topbar-search::placeholder {
    color: var(--bloomine-text-tertiary);
  }

  .bloomine-topbar-right {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: var(--bloomine-space-3);
  }

  .bloomine-topbar-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background-color: var(--bloomine-accent);
    color: var(--bloomine-text-inverted);
    border: none;
    cursor: pointer;
    font-weight: var(--bloomine-font-weight-bold);
    transition: all var(--bloomine-transition-sm);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .bloomine-topbar-avatar:hover {
    opacity: 0.9;
    transform: scale(1.05);
  }

  @media (max-width: 1024px) {
    .bloomine-topbar-left {
      min-width: auto;
    }

    .bloomine-topbar-search {
      max-width: 300px;
    }
  }

  @media (max-width: 640px) {
    .bloomine-topbar {
      padding: 0 var(--bloomine-space-3);
    }

    .bloomine-topbar-title {
      display: none;
    }

    .bloomine-topbar-search {
      max-width: 100%;
    }
  }
</style>
