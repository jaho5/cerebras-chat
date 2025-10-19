# Cerebras Chat UI - Real-time AI Conversation

A modern, real-time chat interface for Cerebras AI models with streaming responses, LaTeX rendering, and markdown support.

## Features

- ✨ **Real-time Streaming**: Token-by-token response streaming for instant feedback
- 📐 **Math Rendering**: Full LaTeX support with KaTeX for beautiful mathematical expressions
- 💻 **Markdown Support**: Rich text formatting including headers, lists, code blocks, and emphasis
- ⚡ **Fast & Responsive**: Optimized for low-latency interactions
- 🎨 **Beautiful UI**: Modern gradient design with intuitive chat interface
- 🛡️ **Error Handling**: Comprehensive error messages and recovery

## Tech Stack

- **Framework**: SvelteKit (Server-Side Rendering + Client Hydration)
- **Frontend**: Svelte 4 with reactive components
- **Math Rendering**: KaTeX (fast, client-side LaTeX rendering)
- **Markdown**: Marked.js for content parsing
- **Styling**: CSS with responsive design
- **API**: Cerebras Inference API with streaming support

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Cerebras API key (get one at [cerebras.ai](https://cerebras.ai))

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

3. Add your Cerebras API key to `.env.local`:
```
CEREBRAS_API_KEY=your_api_key_here
```

### Running Locally

Start the development server:
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production

```bash
npm run build
npm run preview
```

## Usage

1. **Type your message** in the input field at the bottom
2. **Press Ctrl+Enter** (or Cmd+Enter on Mac) to send, or click the Send button
3. **Watch responses stream** in real-time as the AI generates tokens
4. **Use markdown formatting** like `**bold**`, `_italic_`, `[links](url)`, etc.
5. **Include math** with inline LaTeX like `$x = \frac{-b}{2a}$` or block math with `$$...$$`

## Project Structure

```
src/
├── routes/
│   ├── +page.svelte              # Main chat interface
│   ├── +layout.svelte            # Layout wrapper
│   └── api/
│       └── chat/
│           └── +server.js        # Streaming API endpoint
├── lib/
│   └── components/
│       ├── ChatMessage.svelte    # Message display with rendering
│       └── MessageInput.svelte   # Input field and controls
├── app.css                       # Global styles
└── app.js                        # App configuration
```

## API Integration

The app communicates with Cerebras API:
- **Endpoint**: `https://api.cerebras.ai/v1/chat/completions`
- **Model**: `llama-3.1-8b` (configurable)
- **Streaming**: Enabled via SSE (Server-Sent Events)

## Rendering Features

### LaTeX Math

**Inline**: `$y = mx + b$`
**Block**: `$$\int_0^{\infty} e^{-x^2} dx = \frac{\sqrt{\pi}}{2}$$`

### Markdown

Supports headers, lists, bold, italic, code blocks, blockquotes, and links.

## Error Handling

- Invalid API Key: Clear error messaging
- Rate Limiting: User-friendly retry prompts
- Network Errors: Automatic error display
- Parsing Errors: Graceful fallbacks

## Customization

Edit `/src/routes/api/chat/+server.js` to:
- Change model (e.g., `llama-3.1-70b`)
- Adjust temperature, max_tokens, and other parameters
- Modify system prompts

## Troubleshooting

**Responses not streaming**: Check `CEREBRAS_API_KEY` is set and valid
**LaTeX not rendering**: Verify delimiters are correct (`$...$` or `$$...$$`)
**Markdown issues**: Check syntax or review marked.js documentation

## Deployment

Install an adapter for your platform and set `CEREBRAS_API_KEY` in production environment:

```bash
npm install -D @sveltejs/adapter-vercel  # Vercel
npm install -D @sveltejs/adapter-netlify # Netlify
npm install -D @sveltejs/adapter-node    # Node.js
```

## Security

⚠️ **Never commit `.env.local` to version control**
- Add to `.gitignore` (already configured)
- Use environment secrets in production
- Rotate API keys regularly

## License

MIT License - feel free to use for personal or commercial projects

---

Built with ❤️ for the Cerebras community
