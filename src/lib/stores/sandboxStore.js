import { writable, derived } from 'svelte/store';

function createSandboxStore() {
	const { subscribe, set, update } = writable({
		isOpen: false,
		content: '',
		viewMode: 'preview' // 'preview' or 'code'
	});

	return {
		subscribe,
		open: (htmlContent) => {
			update(state => ({
				...state,
				isOpen: true,
				content: htmlContent,
				viewMode: 'preview'
			}));
		},
		close: () => {
			update(state => ({
				...state,
				isOpen: false
			}));
		},
		toggleView: () => {
			update(state => ({
				...state,
				viewMode: state.viewMode === 'preview' ? 'code' : 'preview'
			}));
		},
		setViewMode: (mode) => {
			update(state => ({
				...state,
				viewMode: mode
			}));
		}
	};
}

export const sandboxStore = createSandboxStore();

// Derived stores for convenience
export const isOpen = derived(sandboxStore, $store => $store.isOpen);
export const viewMode = derived(sandboxStore, $store => $store.viewMode);
