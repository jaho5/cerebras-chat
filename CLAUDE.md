# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Cerebras Chat UI** - A real-time streaming chat interface built with SvelteKit that communicates with the Cerebras AI API. The application features token-by-token response streaming, LaTeX math rendering via KaTeX, markdown support via remark/rehype, and implements the Bloomine design system (a hybrid of Bloomberg Terminal's data-dense dark theme with Linear's modern UI aesthetics). Uses Playfair Display as the primary typeface for elegant serif typography.

**Key Technologies**: SvelteKit, Svelte 5, Vite, Cerebras API (streaming), KaTeX, remark/rehype (unified markdown processor), Playfair Display (font), CSS custom properties

## Development Commands

```bash
# Install dependencies
npm install

# Development server with hot reload (port 5173)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

### Environment Setup
```bash
# Copy environment template
cp .env.example .env.local

# Add your Cerebras API key to .env.local
CEREBRAS_API_KEY=your_key_here
```

## Architecture Overview

### High-Level Structure

The application uses a **client-side store + server-side streaming** pattern:

1. **Frontend (SvelteKit Routes & Components)**
   - `src/routes/+page.svelte`: Main chat UI - manages message rendering and input orchestration
   - `src/routes/+layout.svelte`: Layout wrapper with theme switcher from Bloomine design system
   - `src/routes/about/+page.svelte`: About page

2. **Server-Side API**
   - `src/routes/api/chat/+server.js`: POST endpoint that streams responses from Cerebras API as Server-Sent Events (SSE)
   - Implements **model fallback logic**: tries multiple Cerebras models if the primary fails
   - Automatically injects **math notation system prompt** requiring dollar notation (`$...$` and `$$...$$`) instead of LaTeX parentheses/brackets
   - Includes comprehensive error handling and request validation

3. **State Management (Svelte Stores)**
   - `src/lib/stores/chatStore.js`: Centralized store for messages, loading state, and errors
   - `src/lib/stores/sandboxStore.js`: Manages HTML sandbox modal state (open/closed, content, view mode)
   - Exports reactive derived stores (messageCount, lastMessage, isEmpty, isStreaming, userMessages, assistantMessages)

4. **Services Layer**
   - `src/lib/services/cerebrasClient.js`: Handles API communication with model fallback and configuration validation
   - `src/lib/services/streamHandler.js`: Transforms Cerebras API streaming responses into SSE format
   - `src/lib/services/errorHandler.js`: Centralized error handling and payload validation

5. **Utilities**
   - `src/lib/utils/streamClient.js`: Client-side streaming consumption (converts SSE to chunks)
   - `src/lib/utils/markdown.js`: Markdown and LaTeX rendering using unified/remark/rehype pipeline with KaTeX integration

6. **Components**
   - `src/lib/components/ChatMessage.svelte`: Renders individual messages with markdown and LaTeX support, includes HTML sandbox trigger
   - `src/lib/components/MessageInput.svelte`: Text input with keyboard shortcuts (Ctrl+Enter to send)
   - `src/lib/components/ScratchpadModal.svelte`: Scratchpad feature (Ctrl+Shift+K)
   - `src/lib/components/SandboxModal.svelte`: HTML preview sandbox with code/preview toggle for rendering HTML snippets safely
   - `src/lib/components/KeyboardShortcuts.svelte`: Shortcuts reference (Ctrl+Shift+?)
   - `src/lib/components/bloomine/`: Bloomine design system components (Button, Card, Badge, Input, Modal, CommandPalette, Sidebar, TopBar, ThemeSwitcher)

7. **Design System**
   - `src/styles/bloomine-tokens.css`: CSS custom properties (colors, spacing, typography, shadows, animations)
   - `src/styles/bloomine-base.css`: Base component styles and utilities
   - `src/app.css`: Global styles importing Bloomine tokens

### Data Flow: Message Sending

1. User types and presses Ctrl+Enter in MessageInput
2. `+page.svelte` receives `send` event and calls `sendMessage()`
3. User message is added to `chatStore` and rendered
4. POST request to `/api/chat` with message history (may include content length system prompt)
5. Backend (`+server.js`) validates, **injects math system prompt** + **content length prompt** (if selected), attempts API call with model fallback
6. `cerebrasClient.js` attempts models in fallback order; logs messages preview with full system message and last N user/assistant messages
7. Cerebras API streams response as SSE
8. `streamHandler.js` transforms to SSE format, logs first read timestamp
9. Client-side `streamClient.js` listens to SSE and emits chunks
10. Chunks update local UI state with immediate reactivity (avoids store subscription delays during streaming)
11. When complete, final message synced to `chatStore`
12. ChatMessage component detects thinking sections (`</think>` tags) and renders them as collapsible sections

**Key optimizations**:
- During streaming, local message state is updated directly to avoid Svelte store subscription callbacks interfering with rapid updates
- Math notation system prompt is injected on the backend to ensure consistent LaTeX rendering across all requests
- Scratchpad inherits content length selection from MessageInput and passes it to API
- Thinking content automatically extracted and collapsed to reduce visual noise while keeping full content accessible

## Model Fallback Strategy

Located in `src/lib/services/cerebrasClient.js`, line 14-23:

```
MODEL_FALLBACK_ORDER = [
  'gpt-oss-120b',
  'llama-3.3-70b',
  'qwen-3-32b',
  'llama3.1-8b',
  'llama-4-scout-17b-16e-instruct',
  'qwen-3-235b-a22b-instruct-2507',
  'qwen-3-235b-a22b-thinking-2507',
  'qwen-3-coder-480b'
]
```

- Tries models in order if previous one fails
- **Does NOT fallback on**: 401 (auth error), 400 (bad request) - these won't change with model
- **Logs all attempts** for debugging

## Important Files for Common Tasks

### Changing the Default Model or Parameters
- Edit: `src/routes/api/chat/+server.js` (primary model selection happens via fallback list in `cerebrasClient.js`)
- Adjust: temperature, max_tokens, top_p in `DEFAULT_REQUEST_CONFIG` in `src/lib/services/cerebrasClient.js:28-32`

### Customizing UI Colors/Theme
- Edit: `src/styles/bloomine-tokens.css` for design tokens (colors, spacing, shadows, typography)
- All components use CSS custom properties (e.g., `--bloomine-bg-primary`, `--bloomine-accent`)
- **Typography**: Uses Playfair Display serif font globally (`--bloomine-font-family-sans`), Fira Mono for code
- Theme switching is in `src/lib/components/bloomine/ThemeSwitcher.svelte`

### Modifying Chat Message Rendering
- `src/lib/components/ChatMessage.svelte`: Handles markdown and LaTeX rendering with overflow handling
  - Display math (block): Horizontally scrollable with styled scrollbar
  - Inline math: Renders inline without overflow (may wrap naturally)
  - **Thinking model support**: Automatically detects and collapses `</think>` sections in responses. Content up to `</think>` is rendered in a collapsible details element with "Thinking" header
  - HTML code detection: Automatically detects HTML blocks and adds "Copy" and "Open in Sandbox" buttons
- Markdown + LaTeX rendering: `src/lib/utils/markdown.js` (uses unified processor with remarkGfm, remarkMath, and rehypeKatex)

### Adding New Keyboard Shortcuts
- Global shortcuts: `src/routes/+page.svelte:109-142` includes:
  - **Ctrl+Shift+K**: Toggle scratchpad modal
  - **Ctrl+Shift+?**: Show keyboard shortcuts reference
  - **Alt+L**: Toggle rendering on/off (show raw vs rendered markdown/math)
  - **Alt+1/2/3**: Toggle content length selection (1s/10s/20s read time)
  - **Ctrl+V**: Focus input and paste from clipboard
  - Auto-focus on typing: Any printable character automatically focuses the appropriate input
- Input-specific shortcuts: `src/lib/components/MessageInput.svelte` (Ctrl+Enter to send)
- Command palette (Ctrl+K): `src/routes/+page.svelte:21-57` - add new commands by extending the `commands` array

### API Error Handling
- Centralized error mapping: `src/lib/services/errorHandler.js`
- API client errors: `src/lib/services/cerebrasClient.js:37-44` (CerebrasAPIError class)

## Design System: Bloomine

The project uses the custom Bloomine design system (documented in `BLOOMINE_DESIGN_SYSTEM.md`).

**Key Principles**:
- Data-dense Bloomberg Terminal aesthetic combined with Linear's modern UI
- Dark mode by default, light mode via ThemeSwitcher
- Keyboard-first power user workflows
- 12-column grid layout, 4px base spacing unit
- Playfair Display serif typography for elegance and readability

**Using Design Tokens**:
```css
/* Always use tokens instead of hardcoded values */
background-color: var(--bloomine-bg-primary);
color: var(--bloomine-text-primary);
padding: var(--bloomine-space-4);
border-radius: var(--bloomine-radius-lg);
box-shadow: var(--bloomine-shadow-md);
transition: all var(--bloomine-transition-base);
```

**Common Bloomine Components**:
- Button, Card, Badge, Input, Modal, CommandPalette, Sidebar, TopBar, ThemeSwitcher
- Located in: `src/lib/components/bloomine/`
- Imported via: `import { Button, Card, Badge } from '$lib/components/bloomine';`

**UI Styling Guidelines**:
- **NO EMOJIS IN BUTTONS**: Never use emoji icons in buttons or UI controls. Use text labels only. Emojis reduce professional aesthetic and accessibility.
- Always position action buttons contextually (e.g., inside code blocks for code actions)
- Use subtle opacity (0.8) for overlay buttons, full opacity on hover
- Prefer small, unobtrusive buttons that don't interfere with content

## Configuration & Environment

- **SvelteKit Adapter**: `@sveltejs/adapter-auto` (in `svelte.config.js`)
- **Vite Config**: `vite.config.js` - sets dev server to `0.0.0.0:5173`
- **Node.js**: Requires 18+
- **Environment Variables**: Managed via `.env.local` (not committed to git, use `.env.example` as template)

## Common Gotchas & Patterns

1. **Streaming Updates**: Don't update `chatStore` during streaming to avoid reactive callback interference. Update local component state instead, then sync final message to store.

2. **Model Fallback**: The API automatically tries multiple models before failing. Check logs with prefix `[Cerebras Client]` for detailed debugging:
   - Full system message is logged (indented on separate lines for clarity)
   - Shows last N user/assistant messages with character limits
   - Logs first response time in `streamHandler.js` with `[Stream Handler]` prefix

3. **Error Handling**: All API errors go through `errorHandler.js` for consistent user-facing messages. Backend errors are logged with `[API <requestId>]` prefix for debugging.

4. **AutoScroll**: `+page.svelte` implements auto-scroll to bottom on message updates using `scrollHeight`.

5. **API Warm-up**: On page load, the app makes a silent warm-up request to pre-load the connection (`+page.svelte:31-51`). This is non-blocking and doesn't affect user experience.

6. **CSS Variables**: All styling uses Bloomine tokens via CSS custom properties. Avoid hardcoding colors, spacing, or typography values.

7. **Math Notation**:
   - Backend injects a system prompt requiring dollar notation (`+server.js:50-67`)
   - **Fallback preprocessing**: Since system prompts aren't 100% reliable, `markdown.js:32-40` automatically converts `\(...\)` → `$...$` and `\[...\]` → `$$...$$` before rendering
   - **Toggle rendering**: Press **Alt+L** to toggle between rendered and raw text display (affects both markdown and LaTeX - useful for debugging or copying raw code)
   - This triple approach (prompt + preprocessing + toggle) ensures math always renders correctly via remark-math/rehype-katex

8. **Command Palette**: Press **Ctrl+K** to access the command palette for quick actions like toggling rendering, opening scratchpad, clearing chat, etc. Commands are searchable and show keyboard shortcuts.

9. **HTML Sandbox**: When assistant generates HTML code (in ```html blocks or full documents), an "Open in Sandbox" button appears inside the code block. Clicking it opens a full-screen modal with:
   - **Preview mode**: Renders HTML in a sandboxed iframe
   - **Code mode**: Shows raw HTML source
   - Toggle between modes with the view button
   - Close with X button or Escape key

10. **Thinking Models**: Responses containing `</think>` tags are automatically detected and split:
    - Content before `</think>` is rendered as a collapsible "Thinking" section
    - Content after is the main response
    - The thinking section uses a native `<details>` element styled with Bloomine tokens
    - Works for models like `qwen-3-235b-a22b-thinking-2507` that use this format

11. **Scratchpad Content Length**: The scratchpad modal now respects content length selection (Alt+1/2/3) just like the main chat
    - Content length prompt is merged with math system prompt on backend
    - Scratchpad messages are isolated; closing the modal clears them

## Debugging Tips

- **API Issues**: Check browser Network tab for `/api/chat` SSE response and look for `[API <requestId>]` logs in server console
- **Streaming Issues**: Verify `streamClient.js` is properly converting SSE chunks
- **Model Fallback**: Enable detailed logging in `cerebrasClient.js` (already has console.log statements)
- **Rendering**: Check markdown/LaTeX output in ChatMessage component; verify unified/remark/rehype pipeline and KaTeX are loaded
- **Store Issues**: Check Svelte stores DevTools or manually subscribe to `chatStore` to see state changes

## Build & Deployment

- Production build: `npm run build` → outputs to `.svelte-kit/` with optimized bundles
- Preview locally: `npm run preview`
- Adapters available: Vercel, Netlify, Node.js (see `SETUP.md` for detailed deployment steps)
- **Critical**: Set `CEREBRAS_API_KEY` in production environment variables, never commit `.env.local`

## Content Length Selection

The app supports content length hints to guide response generation:
- **Alt+1**: 1 second read time (concise)
- **Alt+2**: 10 second read time (moderate)
- **Alt+3**: 20 second read time (detailed)

This adds a system prompt to the API request suggesting the desired response length:
- **Main chat**: Implemented in `+page.svelte:256-270`
- **Scratchpad**: Implemented in `ScratchpadModal.svelte:84-99` (same pattern as main chat)
- Both compose the prompt as: `Generate content with a X second read time.`
- Backend merges this with the math system prompt before sending to API

---

**Last Updated**: October 2025
