/**
 * Chat Store
 * Centralized state management for chat application using Svelte stores
 */

import { writable, derived } from 'svelte/store';

/**
 * Message object structure:
 * {
 *   id: number,
 *   role: 'user' | 'assistant',
 *   content: string,
 *   timestamp: Date,
 *   streaming?: boolean,
 *   error?: boolean
 * }
 */

/**
 * Creates the initial state for the chat store
 */
function createChatStore() {
  const { subscribe, set, update } = writable({
    messages: [],
    isLoading: false,
    errorMessage: '',
    renderLatex: true,  // Toggle for LaTeX rendering
    currentChatId: null,  // ID of currently loaded chat (null for unsaved)
    currentChatTitle: null  // Title of currently loaded chat
  });

  return {
    subscribe,

    /**
     * Add a message to the chat
     */
    addMessage: (message) => {
      update(state => ({
        ...state,
        messages: [...state.messages, message]
      }));
    },

    /**
     * Update an existing message by ID
     */
    updateMessage: (messageId, updates) => {
      update(state => ({
        ...state,
        messages: state.messages.map(m =>
          m.id === messageId ? { ...m, ...updates } : m
        )
      }));
    },

    /**
     * Clear all messages
     */
    clearMessages: () => {
      update(state => ({
        ...state,
        messages: []
      }));
    },

    /**
     * Set loading state
     */
    setLoading: (isLoading) => {
      update(state => ({
        ...state,
        isLoading
      }));
    },

    /**
     * Set error message
     */
    setError: (errorMessage) => {
      update(state => ({
        ...state,
        errorMessage
      }));
    },

    /**
     * Clear error message
     */
    clearError: () => {
      update(state => ({
        ...state,
        errorMessage: ''
      }));
    },

    /**
     * Toggle LaTeX rendering
     */
    toggleLatexRendering: () => {
      update(state => ({
        ...state,
        renderLatex: !state.renderLatex
      }));
    },

    /**
     * Save current chat to database
     * @param {string} title - Chat title
     * @returns {Promise<number>} Chat ID
     */
    saveCurrentChat: async (title) => {
      let messages = [];
      update(state => {
        messages = state.messages;
        return state;
      });

      try {
        const response = await fetch('/api/chats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, messages })
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to save chat');
        }

        // Update currentChatId and title
        update(state => ({
          ...state,
          currentChatId: data.chatId,
          currentChatTitle: title
        }));

        return data.chatId;
      } catch (error) {
        console.error('[ChatStore] Error saving chat:', error);
        throw error;
      }
    },

    /**
     * Load a chat from database
     * @param {number} chatId - Chat ID
     */
    loadChat: async (chatId) => {
      try {
        const response = await fetch(`/api/chats/${chatId}`);
        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to load chat');
        }

        // Replace current messages with loaded ones
        set({
          messages: data.messages,
          isLoading: false,
          errorMessage: '',
          renderLatex: true,
          currentChatId: data.chat.id,
          currentChatTitle: data.chat.title
        });
      } catch (error) {
        console.error('[ChatStore] Error loading chat:', error);
        throw error;
      }
    },

    /**
     * Start a new chat (clear messages and reset chat ID)
     */
    startNewChat: () => {
      set({
        messages: [],
        isLoading: false,
        errorMessage: '',
        renderLatex: true,
        currentChatId: null,
        currentChatTitle: null
      });
    },

    /**
     * Update current chat title
     * @param {string} title - New title
     */
    updateChatTitle: async (title) => {
      let chatId = null;
      update(state => {
        chatId = state.currentChatId;
        return state;
      });

      if (!chatId) {
        throw new Error('No chat loaded');
      }

      try {
        const response = await fetch(`/api/chats/${chatId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title })
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to update title');
        }

        update(state => ({
          ...state,
          currentChatTitle: title
        }));
      } catch (error) {
        console.error('[ChatStore] Error updating title:', error);
        throw error;
      }
    },

    /**
     * Reset store to initial state
     */
    reset: () => {
      set({
        messages: [],
        isLoading: false,
        errorMessage: '',
        renderLatex: true,
        currentChatId: null,
        currentChatTitle: null
      });
    }
  };
}

// Create and export the main chat store
export const chatStore = createChatStore();

/**
 * Derived store for message count
 */
export const messageCount = derived(
  chatStore,
  $chatStore => $chatStore.messages.length
);

/**
 * Derived store for the last message
 */
export const lastMessage = derived(
  chatStore,
  $chatStore => $chatStore.messages[$chatStore.messages.length - 1] || null
);

/**
 * Derived store to check if chat is empty
 */
export const isEmpty = derived(
  chatStore,
  $chatStore => $chatStore.messages.length === 0
);

/**
 * Derived store to check if currently streaming
 */
export const isStreaming = derived(
  chatStore,
  $chatStore => $chatStore.isLoading
);

/**
 * Derived store for user messages only
 */
export const userMessages = derived(
  chatStore,
  $chatStore => $chatStore.messages.filter(m => m.role === 'user')
);

/**
 * Derived store for assistant messages only
 */
export const assistantMessages = derived(
  chatStore,
  $chatStore => $chatStore.messages.filter(m => m.role === 'assistant')
);
