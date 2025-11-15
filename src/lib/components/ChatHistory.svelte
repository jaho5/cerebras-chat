<script>
  import { onMount } from "svelte";
  import { chatStore } from "$lib/stores/chatStore.js";
  import Button from "./bloomine/Button.svelte";
  import ConfirmationModal from "./bloomine/ConfirmationModal.svelte";

  export let isOpen = false;
  export let onClose = () => {};

  let chats = [];
  let isLoading = true;
  let error = "";
  let deleteConfirmationOpen = false;
  let chatToDelete = null;

  // Load chats when sidebar opens
  $: if (isOpen) {
    loadChats();
  }

  async function loadChats() {
    isLoading = true;
    error = "";

    try {
      const response = await fetch("/api/chats");
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to load chats");
      }

      chats = data.chats;
    } catch (err) {
      error = err.message || "Failed to load chats";
      console.error("[ChatHistory] Error loading chats:", err);
    } finally {
      isLoading = false;
    }
  }

  async function handleLoadChat(chatId) {
    try {
      await chatStore.loadChat(chatId);
      onClose();
    } catch (err) {
      error = err.message || "Failed to load chat";
      console.error("[ChatHistory] Error loading chat:", err);
    }
  }

  function confirmDelete(chat) {
    chatToDelete = chat;
    deleteConfirmationOpen = true;
  }

  async function handleDeleteChat() {
    if (!chatToDelete) return;

    try {
      const response = await fetch(`/api/chats/${chatToDelete.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to delete chat");
      }

      // Remove from list
      chats = chats.filter((c) => c.id !== chatToDelete.id);

      // If deleted chat is currently loaded, start a new chat
      if ($chatStore.currentChatId === chatToDelete.id) {
        chatStore.startNewChat();
      }

      deleteConfirmationOpen = false;
      chatToDelete = null;
    } catch (err) {
      error = err.message || "Failed to delete chat";
      console.error("[ChatHistory] Error deleting chat:", err);
      deleteConfirmationOpen = false;
    }
  }

  function handleNewChat() {
    chatStore.startNewChat();
    onClose();
  }

  function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  onMount(() => {
    function handleKeydown(e) {
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  });
</script>

{#if isOpen}
  <div class="sidebar-overlay" on:click={onClose}></div>
  <div class="sidebar">
    <div class="sidebar-header">
      <h2>Chat History</h2>
      <button class="close-btn" on:click={onClose}>×</button>
    </div>

    <div class="sidebar-actions">
      <Button variant="primary" on:click={handleNewChat} fullWidth>
        New Chat
      </Button>
    </div>

    <div class="sidebar-content">
      {#if isLoading}
        <div class="loading">Loading chats...</div>
      {:else if error}
        <div class="error">{error}</div>
        <Button variant="secondary" on:click={loadChats}>Retry</Button>
      {:else if chats.length === 0}
        <div class="empty">
          <p>No saved chats yet</p>
          <p class="hint">
            Save your current conversation using Ctrl+S or the command palette
          </p>
        </div>
      {:else}
        <div class="chat-list">
          {#each chats as chat (chat.id)}
            <div
              class="chat-item"
              class:active={$chatStore.currentChatId === chat.id}
            >
              <button
                class="chat-item-content"
                on:click={() => handleLoadChat(chat.id)}
              >
                <div class="chat-title">{chat.title}</div>
                <div class="chat-meta">
                  <span class="chat-date">{formatDate(chat.updated_at)}</span>
                  <span class="chat-count">{chat.message_count} messages</span>
                </div>
              </button>
              <button
                class="delete-btn"
                on:click={() => confirmDelete(chat)}
                title="Delete chat"
              >
                ×
              </button>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<ConfirmationModal
  isOpen={deleteConfirmationOpen}
  title="Delete Chat"
  message="Delete '{chatToDelete?.title}'? This action cannot be undone."
  confirmLabel="Delete"
  cancelLabel="Cancel"
  isDangerous={true}
  onConfirm={handleDeleteChat}
  onCancel={() => {
    deleteConfirmationOpen = false;
    chatToDelete = null;
  }}
/>

<style>
  .sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 998;
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 320px;
    background-color: var(--bloomine-bg-primary);
    border-right: 1px solid var(--bloomine-border);
    z-index: 999;
    display: flex;
    flex-direction: column;
    box-shadow: var(--bloomine-shadow-lg);
  }

  .sidebar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--bloomine-space-4);
    border-bottom: 1px solid var(--bloomine-border);
  }

  .sidebar-header h2 {
    margin: 0;
    font-size: var(--bloomine-font-size-lg);
    font-weight: var(--bloomine-font-weight-semibold);
    color: var(--bloomine-text-primary);
  }

  .close-btn {
    background: none;
    border: none;
    color: var(--bloomine-text-secondary);
    font-size: 24px;
    cursor: pointer;
    padding: var(--bloomine-space-2);
    line-height: 1;
    transition: color var(--bloomine-transition-sm);
  }

  .close-btn:hover {
    color: var(--bloomine-text-primary);
  }

  .sidebar-actions {
    padding: var(--bloomine-space-4);
    border-bottom: 1px solid var(--bloomine-border);
  }

  .sidebar-content {
    flex: 1;
    overflow-y: auto;
    padding: var(--bloomine-space-4);
  }

  .loading,
  .error,
  .empty {
    text-align: center;
    color: var(--bloomine-text-secondary);
    padding: var(--bloomine-space-6);
  }

  .empty .hint {
    font-size: var(--bloomine-font-size-sm);
    margin-top: var(--bloomine-space-2);
  }

  .error {
    color: var(--bloomine-error);
  }

  .chat-list {
    display: flex;
    flex-direction: column;
    gap: var(--bloomine-space-2);
  }

  .chat-item {
    display: flex;
    align-items: stretch;
    background-color: var(--bloomine-bg-secondary);
    border: 1px solid var(--bloomine-border);
    border-radius: var(--bloomine-radius-md);
    overflow: hidden;
    transition: all var(--bloomine-transition-base);
  }

  .chat-item:hover {
    border-color: var(--bloomine-accent);
    box-shadow: var(--bloomine-shadow-sm);
  }

  .chat-item.active {
    border-color: var(--bloomine-accent);
    background-color: var(--bloomine-accent-bg);
  }

  .chat-item-content {
    flex: 1;
    background: none;
    border: none;
    padding: var(--bloomine-space-3);
    text-align: left;
    cursor: pointer;
    color: var(--bloomine-text-primary);
  }

  .chat-title {
    font-weight: var(--bloomine-font-weight-medium);
    margin-bottom: var(--bloomine-space-1);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chat-meta {
    display: flex;
    gap: var(--bloomine-space-3);
    font-size: var(--bloomine-font-size-xs);
    color: var(--bloomine-text-secondary);
  }

  .delete-btn {
    background: none;
    border: none;
    border-left: 1px solid var(--bloomine-border);
    color: var(--bloomine-text-secondary);
    font-size: 20px;
    cursor: pointer;
    padding: 0 var(--bloomine-space-3);
    transition: all var(--bloomine-transition-sm);
  }

  .delete-btn:hover {
    background-color: var(--bloomine-error-bg);
    color: var(--bloomine-error);
  }

  /* Scrollbar styling */
  .sidebar-content::-webkit-scrollbar {
    width: 8px;
  }

  .sidebar-content::-webkit-scrollbar-track {
    background: transparent;
  }

  .sidebar-content::-webkit-scrollbar-thumb {
    background: var(--bloomine-border);
    border-radius: var(--bloomine-radius-sm);
  }

  .sidebar-content::-webkit-scrollbar-thumb:hover {
    background: var(--bloomine-text-secondary);
  }
</style>
