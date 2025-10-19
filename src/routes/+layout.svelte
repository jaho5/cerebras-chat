<script>
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<!-- Preconnect to Cerebras API for faster first request -->
	<link rel="preconnect" href="https://api.cerebras.ai" crossorigin>
	<meta name="color-scheme" content="dark" />
</svelte:head>

<div class="app bloomine-app">
	{@render children()}
</div>

<style>
	:global(.bloomine-app) {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		width: 100%;
		margin: 0;
		padding: 0;
		background-color: var(--bloomine-bg-primary);
		color: var(--bloomine-text-primary);
	}

	:global(.app) {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		width: 100%;
		margin: 0;
		padding: 0;
	}
</style>
