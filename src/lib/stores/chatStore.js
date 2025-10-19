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
    renderLatex: true  // Toggle for LaTeX rendering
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
     * Reset store to initial state
     */
    reset: () => {
      set({
        messages: [],
        isLoading: false,
        errorMessage: '',
        renderLatex: true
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
