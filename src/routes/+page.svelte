<script>
  import ChatMessage from "$lib/components/ChatMessage.svelte";
  import MessageInput from "$lib/components/MessageInput.svelte";
  import ScratchpadModal from "$lib/components/ScratchpadModal.svelte";
  import SandboxModal from "$lib/components/SandboxModal.svelte";
  import KeyboardShortcuts from "$lib/components/KeyboardShortcuts.svelte";
  import CommandPalette from "$lib/components/bloomine/CommandPalette.svelte";
  import ConfirmationModal from "$lib/components/bloomine/ConfirmationModal.svelte";
  import SaveChatModal from "$lib/components/SaveChatModal.svelte";
  import ChatHistory from "$lib/components/ChatHistory.svelte";
  import { onMount } from "svelte";
  import { chatStore } from "$lib/stores/chatStore.js";
  import { streamChatMessage } from "$lib/utils/streamClient.js";

  let messagesContainer;
  let messageInputComponent;
  let scratchpadOpen = false;
  let shortcutsOpen = false;
  let commandPaletteOpen = false;
  let renderLatex = true;
  let clearChatConfirmationOpen = false;
  let saveChatModalOpen = false;
  let chatHistoryOpen = false;

  // Command palette commands
  const commands = [
    {
      id: "save-chat",
      label: "Save Chat",
      description: "Save current conversation to database",
      shortcut: "Ctrl+S",
      category: "Actions",
      action: () => {
        saveChatModalOpen = true;
      },
    },
    {
      id: "open-history",
      label: "Open Chat History",
      description: "View and load saved chats",
      shortcut: "Ctrl+H",
      category: "Actions",
      action: () => {
        chatHistoryOpen = true;
      },
    },
    {
      id: "new-chat",
      label: "New Chat",
      description: "Start a new conversation",
      shortcut: "Ctrl+N",
      category: "Actions",
      action: () => chatStore.startNewChat(),
    },
    {
      id: "toggle-rendering",
      label: "Toggle Rendering",
      description: "Show/hide rendered markdown and math",
      shortcut: "Alt+L",
      category: "View",
      action: () => chatStore.toggleLatexRendering(),
    },
    {
      id: "open-scratchpad",
      label: "Toggle Scratchpad",
      description: "Open/close the isolated scratchpad for experimentation",
      shortcut: "Ctrl+Shift+K",
      category: "View",
      action: () => (scratchpadOpen = !scratchpadOpen),
    },
    {
      id: "show-shortcuts",
      label: "Show Keyboard Shortcuts",
      description: "Display all available shortcuts",
      shortcut: "Ctrl+Shift+?",
      category: "Help",
      action: () => (shortcutsOpen = true),
    },
    {
      id: "content-length-1s",
      label: "Content Length - 1 second",
      description: "Toggle 1 second read time",
      shortcut: "Alt+1",
      category: "Response",
      action: () => messageInputComponent?.toggleContentLength("1"),
    },
    {
      id: "content-length-1m",
      label: "Content Length - 1 minute",
      description: "Toggle 1 minute read time",
      shortcut: "Alt+2",
      category: "Response",
      action: () => messageInputComponent?.toggleContentLength("2"),
    },
    {
      id: "content-length-10m",
      label: "Content Length - 10 minute",
      description: "Toggle 10 minute read time",
      shortcut: "Alt+3",
      category: "Response",
      action: () => messageInputComponent?.toggleContentLength("3"),
    },
    {
      id: "clear-chat",
      label: "Clear Chat",
      description: "Delete all messages",
      shortcut: "Ctrl+Shift+C",
      category: "Actions",
      action: () => {
        clearChatConfirmationOpen = true;
      },
    },
  ];

  // Subscribe to store
  let messages = [];
  let isLoading = false;
  let errorMessage = "";

  const unsubscribe = chatStore.subscribe((state) => {
    messages = state.messages;
    isLoading = state.isLoading;
    errorMessage = state.errorMessage;
    renderLatex = state.renderLatex;
  });

  onMount(() => {

    // Global keyboard shortcuts
    function handleKeydown(e) {
      // Ctrl+S or Cmd+S to save chat
      if ((e.ctrlKey || e.metaKey) && e.key === "s" && !e.shiftKey) {
        e.preventDefault();
        saveChatModalOpen = true;
      }

      // Ctrl+H or Cmd+H to open chat history
      if ((e.ctrlKey || e.metaKey) && e.key === "h" && !e.shiftKey) {
        e.preventDefault();
        chatHistoryOpen = true;
      }

      // Ctrl+N or Cmd+N to start new chat
      if ((e.ctrlKey || e.metaKey) && e.key === "n" && !e.shiftKey) {
        e.preventDefault();
        chatStore.startNewChat();
      }

      // Ctrl+Shift+K or Cmd+Shift+K for scratchpad
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "K") {
        e.preventDefault();
        scratchpadOpen = !scratchpadOpen;
      }

      // Ctrl+? or Cmd+? to open shortcuts
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "?") {
        e.preventDefault();
        shortcutsOpen = !shortcutsOpen;
      }

      // Alt+L to toggle LaTeX rendering
      if (
        e.altKey &&
        e.key === "l" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey
      ) {
        e.preventDefault();
        chatStore.toggleLatexRendering();
      }

      // Alt+1, Alt+2, Alt+3 for content length selection (only when scratchpad is NOT open)
      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !scratchpadOpen
      ) {
        if (e.key === "1" || e.key === "2" || e.key === "3") {
          e.preventDefault();
          messageInputComponent?.toggleContentLength(e.key);
        }
      }

      // Ctrl+V or Cmd+V to focus and paste into input (when scratchpad is not open)
      if ((e.ctrlKey || e.metaKey) && e.key === "v" && !scratchpadOpen) {
        const activeElement = document.activeElement;
        const isAlreadyInInput =
          activeElement?.tagName === "TEXTAREA" ||
          activeElement?.tagName === "INPUT";

        if (!isAlreadyInInput) {
          e.preventDefault();
          const textarea = document.querySelector("textarea");
          if (textarea) {
            textarea.focus();
            // Use Clipboard API to paste
            navigator.clipboard
              .readText()
              .then((text) => {
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const before = textarea.value.substring(0, start);
                const after = textarea.value.substring(end);
                textarea.value = before + text + after;
                textarea.selectionStart = textarea.selectionEnd =
                  start + text.length;
                // Trigger input event to update bound value
                textarea.dispatchEvent(new Event("input", { bubbles: true }));
              })
              .catch((err) => {
                console.error("Failed to read clipboard:", err);
              });
          }
        }
      }

      // Ctrl+Shift+C or Cmd+Shift+C to clear chat
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "C") {
        e.preventDefault();
        clearChatConfirmationOpen = true;
      }

      // Auto-focus on printable character input or backspace (just start typing)
      // Only focus if: not already in an input, no modifiers, and a regular character key or backspace
      const currentElement = document.activeElement;
      const isAlreadyInTextarea =
        currentElement?.tagName === "TEXTAREA" ||
        currentElement?.tagName === "INPUT";
      const isPrintableCharacter = e.key.length === 1;
      const isBackspace = e.key === "Backspace";
      const hasModifier = e.ctrlKey || e.metaKey || e.altKey;

      if (!isAlreadyInTextarea && (isPrintableCharacter || isBackspace) && !hasModifier) {
        // Focus the scratchpad textarea if scratchpad is open, otherwise focus main input
        const targetTextarea = scratchpadOpen
          ? document.querySelector(".scratchpad-input-wrapper textarea")
          : document.querySelector("textarea");

        if (targetTextarea) {
          targetTextarea.focus();
          // Character will be typed naturally (backspace will delete)
        }
      }
    }

    window.addEventListener("keydown", handleKeydown);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      unsubscribe();
    };
  });

  /**
   * Auto-scroll to bottom when messages update
   */
  function autoScroll() {
    setTimeout(() => {
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 0);
  }

  /**
   * Handle error response - updates message and store with error state
   */
  function handleStreamError(error, assistantMessageId) {
    const errorText = error.message || "Failed to get response";
    chatStore.setError(errorText);
    messages = messages.map((m) =>
      m.id === assistantMessageId
        ? {
            ...m,
            content: `Error: ${errorText}`,
            streaming: false,
            error: true,
          }
        : m,
    );
    // Sync to store
    chatStore.updateMessage(assistantMessageId, {
      content: `Error: ${errorText}`,
      streaming: false,
      error: true,
    });
  }

  /**
   * Handles sending a user message and streaming the response
   */
  async function sendMessage(userMessage, selectedLength) {
    if (!userMessage.trim()) return;

    // Clear any previous errors
    chatStore.clearError();

    // Add user message (clean, without system prompt)
    const userMessageId = Date.now();
    chatStore.addMessage({
      id: userMessageId,
      role: "user",
      content: userMessage,
      timestamp: new Date(),
    });

    autoScroll();

    // Add placeholder for assistant message
    const assistantMessageId = Date.now() + 1;
    chatStore.addMessage({
      id: assistantMessageId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
      streaming: true,
    });

    chatStore.setLoading(true);
    autoScroll();

    // Track accumulated content locally to avoid store lookup delays
    let accumulatedContent = "";

    try {
      // Prepare message history for API
      let apiMessages = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Add content length system prompt if selected
      if (selectedLength) {
        const lengthOptions = [
          { value: "1s", description: "1 second" },
          { value: "1m", description: "1 minute" },
          { value: "10m", description: "10 minute" },
        ];
        const lengthOption = lengthOptions.find(
          (opt) => opt.value === selectedLength,
        );

        if (lengthOption) {
          apiMessages.unshift({
            role: "system",
            content: `Generate content with a ${lengthOption.description} read time.`,
          });
        }
      }

      // Stream the response
      await streamChatMessage(
        apiMessages,
        // On chunk received
        (chunk) => {
          accumulatedContent += chunk;
          // Update local messages for immediate reactivity
          // DON'T update store during streaming to avoid subscription callback interference
          messages = messages.map((m) =>
            m.id === assistantMessageId
              ? { ...m, content: accumulatedContent }
              : m,
          );
          autoScroll();
        },
        // On error
        (error) => {
          handleStreamError(error, assistantMessageId);
        },
      );

      // Mark message as no longer streaming and sync to store
      const finalMessage = messages.find((m) => m.id === assistantMessageId);
      messages = messages.map((m) =>
        m.id === assistantMessageId ? { ...m, streaming: false } : m,
      );

      // Sync the COMPLETE final message to store
      chatStore.updateMessage(assistantMessageId, {
        content: finalMessage?.content || accumulatedContent,
        streaming: false,
      });
    } catch (error) {
      console.error("Error:", error);
      handleStreamError(error, assistantMessageId);
    } finally {
      chatStore.setLoading(false);
    }

    autoScroll();
  }
</script>

<svelte:head>
  <title>Cerebras Chat</title>
  <meta name="description" content="Real-time chat with Cerebras AI" />
</svelte:head>

<div class="chat-container">
  {#if errorMessage}
    <div class="error-banner">
      <span>{errorMessage}</span>
      <button class="close-btn" on:click={() => chatStore.clearError()}
        >×</button
      >
    </div>
  {/if}

  <div class="messages-container" bind:this={messagesContainer}>
    {#each messages as message (message.id)}
      <ChatMessage {message} />
    {/each}
  </div>

  <div class="input-footer">
    <div class="input-container-wrapper">
      <MessageInput
        bind:this={messageInputComponent}
        on:send={(e) => sendMessage(e.detail.message, e.detail.selectedLength)}
        disabled={isLoading}
      />
    </div>
  </div>
</div>

<KeyboardShortcuts bind:isOpen={shortcutsOpen} />

<ScratchpadModal
  isOpen={scratchpadOpen}
  mainMessages={messages}
  onClose={() => (scratchpadOpen = false)}
/>

<SandboxModal />

<CommandPalette
  bind:isOpen={commandPaletteOpen}
  {commands}
  onCommand={(cmd) => cmd.action()}
/>

<ConfirmationModal
  isOpen={clearChatConfirmationOpen}
  title="Clear Chat"
  message="Delete all messages? This action cannot be undone."
  confirmLabel="Clear"
  cancelLabel="Cancel"
  isDangerous={true}
  onConfirm={() => {
    chatStore.clearMessages();
    clearChatConfirmationOpen = false;
  }}
  onCancel={() => {
    clearChatConfirmationOpen = false;
  }}
/>

<SaveChatModal
  isOpen={saveChatModalOpen}
  onClose={() => {
    saveChatModalOpen = false;
  }}
  onSave={() => {
    saveChatModalOpen = false;
  }}
/>

<ChatHistory
  isOpen={chatHistoryOpen}
  onClose={() => {
    chatHistoryOpen = false;
  }}
/>

<style>
  /* Main Chat Container - Bloomine */
  .chat-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background-color: var(--bloomine-bg-primary);
  }

  /* Error Banner - Bloomine */
  .error-banner {
    background-color: var(--bloomine-error-bg);
    border-bottom: 1px solid var(--bloomine-border);
    padding: var(--bloomine-space-4) var(--bloomine-space-6);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--bloomine-space-4);
  }

  .error-banner span {
    color: var(--bloomine-error);
    font-size: var(--bloomine-font-size-sm);
  }

  .close-btn {
    background-color: transparent;
    color: var(--bloomine-error);
    padding: var(--bloomine-space-1) var(--bloomine-space-3);
    border: 1px solid var(--bloomine-error);
    border-radius: var(--bloomine-radius-sm);
    cursor: pointer;
    font-weight: var(--bloomine-font-weight-medium);
    transition: all var(--bloomine-transition-sm);
  }

  .close-btn:hover {
    background-color: var(--bloomine-error);
    color: var(--bloomine-bg-primary);
  }

  /* Messages Container - Bloomine */
  .messages-container {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    background-color: var(--bloomine-bg-primary);
    max-width: var(--bloomine-card-max-width);
    margin: 0 auto;
    width: 100%;
    padding: 0 var(--bloomine-space-4);
  }

  .messages-container:empty {
    justify-content: center;
    align-items: center;
    color: var(--bloomine-text-secondary);
  }

  /* Scrollbar Styling */
  .messages-container::-webkit-scrollbar {
    width: 8px;
  }

  .messages-container::-webkit-scrollbar-track {
    background: transparent;
  }

  .messages-container::-webkit-scrollbar-thumb {
    background: var(--bloomine-border);
    border-radius: var(--bloomine-radius-sm);
  }

  .messages-container::-webkit-scrollbar-thumb:hover {
    background: var(--bloomine-text-secondary);
  }

  /* Input Footer */
  .input-footer {
    border-top: 1px solid var(--bloomine-border);
    background-color: var(--bloomine-bg-primary);
    padding: var(--bloomine-space-3);
    display: flex;
    gap: var(--bloomine-space-3);
    align-items: flex-end;
    position: sticky;
    bottom: 0;
    z-index: var(--bloomine-z-dropdown);
  }

  .input-container-wrapper {
    flex: 1;
  }

</style>