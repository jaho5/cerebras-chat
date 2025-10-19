<script>
	import { sandboxStore } from '$lib/stores/sandboxStore';
	import { onMount } from 'svelte';

	let iframeElement;

	$: isOpen = $sandboxStore.isOpen;
	$: content = $sandboxStore.content;
	$: viewMode = $sandboxStore.viewMode;

	function handleClose() {
		sandboxStore.close();
	}

	function handleToggleView() {
		sandboxStore.toggleView();
	}

	function handleKeydown(event) {
		if (event.key === 'Escape') {
			handleClose();
		}
	}

	// Update iframe content when content changes
	$: if (iframeElement && content) {
		try {
			const doc = iframeElement.contentDocument || iframeElement.contentWindow?.document;
			if (doc) {
				doc.open();
				doc.write(content);
				doc.close();
			}
		} catch (error) {
			console.error('[SandboxModal] Failed to write to iframe:', error);
		}
	}

	onMount(() => {
		if (isOpen) {
			document.addEventListener('keydown', handleKeydown);
			return () => {
				document.removeEventListener('keydown', handleKeydown);
			};
		}
	});
</script>

{#if isOpen}
	<div class="sandbox-overlay" on:click={handleClose} role="presentation">
		<div class="sandbox-container" on:click|stopPropagation role="dialog" aria-modal="true">
			<!-- Header -->
			<div class="sandbox-header">
				<div class="sandbox-title">
					<span>HTML Sandbox</span>
				</div>
				<div class="sandbox-controls">
					<button class="view-toggle" on:click={handleToggleView}>
						{viewMode === 'preview' ? 'Code' : 'Preview'}
					</button>
					<button class="close-button" on:click={handleClose} aria-label="Close sandbox">
						×
					</button>
				</div>
			</div>

			<!-- Content Area -->
			<div class="sandbox-content">
				{#if viewMode === 'preview'}
					<iframe
						bind:this={iframeElement}
						class="sandbox-iframe"
						sandbox="allow-scripts allow-same-origin"
						title="HTML Preview"
					></iframe>
				{:else}
					<pre class="sandbox-code"><code>{content}</code></pre>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.sandbox-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.95);
		z-index: 9999;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sandbox-container {
		background-color: var(--bloomine-bg-primary);
		border: 1px solid var(--bloomine-border);
		box-shadow: var(--bloomine-shadow-xl);
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.sandbox-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: var(--bloomine-space-4);
		border-bottom: 1px solid var(--bloomine-border);
		background-color: var(--bloomine-bg-secondary);
	}

	.sandbox-title {
		display: flex;
		align-items: center;
		gap: var(--bloomine-space-2);
		font-family: var(--bloomine-font-family-sans);
		font-size: var(--bloomine-font-size-lg);
		font-weight: 600;
		color: var(--bloomine-text-primary);
	}

	.sandbox-controls {
		display: flex;
		gap: var(--bloomine-space-2);
	}

	.view-toggle {
		padding: var(--bloomine-space-2) var(--bloomine-space-4);
		background-color: var(--bloomine-bg-tertiary);
		border: 1px solid var(--bloomine-border);
		border-radius: var(--bloomine-radius-md);
		color: var(--bloomine-text-primary);
		font-family: var(--bloomine-font-family-sans);
		font-size: var(--bloomine-font-size-sm);
		font-weight: 500;
		cursor: pointer;
		transition: all var(--bloomine-transition-base);
	}

	.view-toggle:hover {
		background-color: var(--bloomine-bg-hover);
		border-color: var(--bloomine-accent);
	}

	.close-button {
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: transparent;
		border: 1px solid var(--bloomine-border);
		border-radius: var(--bloomine-radius-md);
		color: var(--bloomine-text-secondary);
		font-size: 24px;
		line-height: 1;
		cursor: pointer;
		transition: all var(--bloomine-transition-base);
	}

	.close-button:hover {
		background-color: var(--bloomine-danger);
		border-color: var(--bloomine-danger);
		color: white;
	}

	.sandbox-content {
		flex: 1;
		overflow: hidden;
		position: relative;
	}

	.sandbox-iframe {
		width: 100%;
		height: 100%;
		border: none;
		background-color: white;
	}

	.sandbox-code {
		width: 100%;
		height: 100%;
		margin: 0;
		padding: var(--bloomine-space-4);
		background-color: var(--bloomine-bg-secondary);
		color: var(--bloomine-text-primary);
		font-family: var(--bloomine-font-family-mono);
		font-size: var(--bloomine-font-size-sm);
		overflow: auto;
		white-space: pre-wrap;
		word-wrap: break-word;
	}

	.sandbox-code code {
		font-family: inherit;
	}

	/* Custom scrollbar for code view */
	.sandbox-code::-webkit-scrollbar {
		width: 8px;
		height: 8px;
	}

	.sandbox-code::-webkit-scrollbar-track {
		background: var(--bloomine-bg-tertiary);
	}

	.sandbox-code::-webkit-scrollbar-thumb {
		background: var(--bloomine-border);
		border-radius: var(--bloomine-radius-sm);
	}

	.sandbox-code::-webkit-scrollbar-thumb:hover {
		background: var(--bloomine-text-tertiary);
	}
</style>
