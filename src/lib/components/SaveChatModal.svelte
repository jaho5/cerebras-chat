<script>
  import Modal from "./bloomine/Modal.svelte";
  import Input from "./bloomine/Input.svelte";
  import Button from "./bloomine/Button.svelte";
  import { chatStore } from "$lib/stores/chatStore.js";

  export let isOpen = false;
  export let onClose = () => {};
  export let onSave = () => {};

  let title = "";
  let isSaving = false;
  let error = "";

  // Generate default title from first user message or timestamp
  function generateDefaultTitle(messages) {
    const firstUserMessage = messages.find((m) => m.role === "user");
    if (firstUserMessage) {
      // Take first 50 characters of first message
      return firstUserMessage.content.substring(0, 50).trim() + "...";
    }
    return `Chat ${new Date().toLocaleString()}`;
  }

  // Reset form when modal opens
  $: if (isOpen) {
    const messages = $chatStore.messages;
    title = generateDefaultTitle(messages);
    error = "";
    isSaving = false;
  }

  async function handleSave() {
    if (!title.trim()) {
      error = "Please enter a title";
      return;
    }

    if ($chatStore.messages.length === 0) {
      error = "No messages to save";
      return;
    }

    isSaving = true;
    error = "";

    try {
      const chatId = await chatStore.saveCurrentChat(title.trim());
      onSave(chatId);
      onClose();
    } catch (err) {
      error = err.message || "Failed to save chat";
    } finally {
      isSaving = false;
    }
  }

  function handleKeydown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
  }
</script>

<Modal {isOpen} {onClose} title="Save Chat">
  <div class="save-chat-content">
    <p class="description">
      Save this conversation to load it later. You can continue the
      conversation after loading.
    </p>

    <Input
      bind:value={title}
      placeholder="Enter chat title..."
      label="Chat Title"
      on:keydown={handleKeydown}
      autofocus={isOpen}
    />

    {#if error}
      <div class="error-message">{error}</div>
    {/if}

    <div class="actions">
      <Button variant="secondary" on:click={onClose} disabled={isSaving}>
        Cancel
      </Button>
      <Button variant="primary" on:click={handleSave} disabled={isSaving}>
        {isSaving ? "Saving..." : "Save Chat"}
      </Button>
    </div>
  </div>
</Modal>

<style>
  .save-chat-content {
    display: flex;
    flex-direction: column;
    gap: var(--bloomine-space-4);
  }

  .description {
    color: var(--bloomine-text-secondary);
    font-size: var(--bloomine-font-size-sm);
    line-height: 1.5;
    margin: 0;
  }

  .error-message {
    color: var(--bloomine-error);
    font-size: var(--bloomine-font-size-sm);
    padding: var(--bloomine-space-2) var(--bloomine-space-3);
    background-color: var(--bloomine-error-bg);
    border-radius: var(--bloomine-radius-sm);
    border: 1px solid var(--bloomine-error);
  }

  .actions {
    display: flex;
    gap: var(--bloomine-space-3);
    justify-content: flex-end;
    margin-top: var(--bloomine-space-2);
  }
</style>
