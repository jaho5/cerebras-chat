<svelte:head>
	<title>About</title>
	<meta name="description" content="About this app" />
</svelte:head>

<div class="text-column">
	<h1>About Cerebras Chat</h1>

	<p>
		This is a modern <a href="https://svelte.dev/docs/kit">SvelteKit</a> chat application powered by
		<a href="https://cerebras.ai">Cerebras AI</a>. It provides real-time streaming responses with
		full markdown and LaTeX support for beautiful formatting and mathematical expressions.
	</p>

	<h2>Features</h2>
	<ul>
		<li>Real-time streaming responses from Cerebras AI</li>
		<li>Full markdown rendering with code syntax highlighting</li>
		<li>LaTeX/mathematical expression support via KaTeX</li>
		<li>Automatic model fallback for reliability</li>
		<li>Clean, responsive user interface</li>
		<li>Keyboard shortcuts for power users</li>
	</ul>

	<h2>Technology</h2>
	<p>
		Built with <a href="https://svelte.dev">Svelte 5</a> and <a href="https://kit.svelte.dev">SvelteKit</a>,
		this application demonstrates modern web development practices including component-based architecture,
		centralized state management, and streaming API integration.
	</p>
</div>

<style>
	.text-column {
		max-width: var(--layout-max-width);
		margin: var(--spacing-8) auto;
		padding: var(--spacing-6);
		line-height: var(--line-height-relaxed);
	}

	h1 {
		font-size: 2rem;
		margin-top: 0;
		margin-bottom: var(--spacing-6);
	}

	h2 {
		font-size: 1.5rem;
		margin-top: var(--spacing-8);
		margin-bottom: var(--spacing-4);
	}

	p {
		margin-bottom: var(--spacing-4);
	}

	ul {
		padding-left: var(--spacing-8);
		margin-bottom: var(--spacing-4);
	}

	li {
		margin-bottom: var(--spacing-3);
	}

	a {
		color: var(--color-text);
		text-decoration: underline;
		transition: opacity var(--transition-fast);
	}

	a:hover {
		opacity: 0.7;
	}
</style>
