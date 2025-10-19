# Setup Guide - Cerebras Chat UI

Complete step-by-step guide to get the Cerebras Chat UI running on your machine.

## Prerequisites Check

Before starting, make sure you have:

```bash
# Check Node.js version (need 18+)
node --version

# Check npm version
npm --version
```

If you don't have Node.js 18+, install it from [nodejs.org](https://nodejs.org)

## Step 1: Get Your Cerebras API Key

1. Go to [cerebras.ai](https://cerebras.ai)
2. Sign up or log in to your account
3. Navigate to API keys section
4. Create a new API key
5. Copy the key (you'll need it in Step 3)

## Step 2: Install Dependencies

Navigate to the project directory:

```bash
cd /home/jasonho/proj/chat
```

Install all required packages:

```bash
npm install
```

This will install:
- SvelteKit framework
- Svelte components library
- KaTeX for math rendering
- Marked for markdown parsing
- And all required dev dependencies

## Step 3: Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Open `.env.local` in your text editor and add your API key:

```
CEREBRAS_API_KEY=your_actual_api_key_here
```

Replace `your_actual_api_key_here` with the key from Step 1.

⚠️ **Important**: Never commit `.env.local` to git. It's already in `.gitignore`.

## Step 4: Start Development Server

Start the development server:

```bash
npm run dev
```

You should see output like:

```
  ➜  Local:   http://localhost:5173/
  ➜  press h for help
```

## Step 5: Open in Browser

Open your browser and go to: [http://localhost:5173](http://localhost:5173)

You should see the Cerebras Chat UI with:
- Purple gradient header with "Cerebras Chat" title
- Welcome screen showing features
- Input field at the bottom

## First Test

1. Type a simple message like "Hello! What is 2+2?"
2. Press Ctrl+Enter (or Cmd+Enter on Mac) or click Send
3. You should see:
   - Your message appear in blue on the right
   - A loading indicator
   - AI response start streaming from the left

If this works, congratulations! Your setup is complete.

## Troubleshooting Setup Issues

### Error: "CEREBRAS_API_KEY is not defined"

**Solution**: Make sure `.env.local` file exists and contains your API key. The key must be on the same line without spaces:

```
CEREBRAS_API_KEY=sk-proj-xxxxxxxxxxxx
```

### Error: "Invalid API Key" when sending message

**Solutions**:
1. Double-check the API key is copied correctly
2. Verify the key hasn't expired or been revoked
3. Ensure you're using a valid Cerebras API key (not another service)

### Port 5173 already in use

**Solution**: Either:
1. Close the application using that port
2. Or specify a different port:
   ```bash
   npm run dev -- --port 3000
   ```

### Slow first response or timeout

**Possible causes**:
- API is cold starting (first request takes longer)
- Network connection issues
- Rate limiting on API

**Solution**: Wait a moment and try again.

## Development Workflow

### Making Changes

The dev server supports hot module reloading. When you edit files:

1. Edit a `.svelte`, `.js`, or `.css` file
2. Save the file
3. Browser automatically reloads with changes
4. No manual restart needed

### Project File Structure

```
src/
├── routes/
│   ├── +page.svelte              # Main chat UI
│   ├── +layout.svelte            # Wrapper layout
│   └── api/chat/
│       └── +server.js            # Streaming API handler
├── lib/
│   └── components/
│       ├── ChatMessage.svelte    # Message display
│       └── MessageInput.svelte   # Input controls
├── app.css                       # Global styles
└── app.js                        # App config
```

### Key Files to Customize

**Change AI Model**:
- Edit: `src/routes/api/chat/+server.js`
- Line: `model: "llama-3.1-8b"`

**Adjust Colors**:
- Edit: `src/app.css` (CSS variables section)
- Edit: `src/routes/+page.svelte` (inline styles)

**Modify Streaming Parameters**:
- Edit: `src/routes/api/chat/+server.js`
- Lines: `temperature`, `max_tokens`, etc.

## Building for Production

### Create Optimized Build

```bash
npm run build
```

This creates:
- Optimized bundles in `.svelte-kit/` directory
- Minified CSS and JavaScript
- Pre-rendered static assets

### Test Production Build

```bash
npm run preview
```

This runs the production build locally for testing.

### Deploy to Production

Choose your hosting platform:

**Vercel** (recommended for SvelteKit):
```bash
npm install -D @sveltejs/adapter-vercel
# Update svelte.config.js with adapter-vercel
npm run build
# Deploy using: vercel deploy
```

**Netlify**:
```bash
npm install -D @sveltejs/adapter-netlify
# Update svelte.config.js with adapter-netlify
npm run build
# Deploy using: netlify deploy --prod
```

**Standard Node.js Server**:
```bash
npm install -D @sveltejs/adapter-node
# Update svelte.config.js with adapter-node
npm run build
# Run using: node build
```

## Important: Production Environment Variables

When deploying:

1. Set `CEREBRAS_API_KEY` in your hosting platform's environment variables
2. Never include `.env.local` in your deployment
3. Rotate API keys periodically
4. Use read-only API keys if possible

**Vercel**: Settings → Environment Variables
**Netlify**: Site settings → Build & deploy → Environment
**Node.js**: Set as OS environment variable or in `.env` file

## Advanced Configuration

### Change Streaming Behavior

In `src/routes/api/chat/+server.js`:

```javascript
temperature: 0.7,      // Lower = more deterministic, Higher = more creative
max_tokens: 2048,      // Longer responses = slower, Shorter = faster
top_p: 0.9,           // Diversity of outputs
top_k: 50             // Number of tokens to consider
```

### Customize Message Rendering

In `src/lib/components/ChatMessage.svelte`:
- Modify colors in the `<style>` section
- Change LaTeX rendering options
- Adjust markdown behavior

### Add Custom Keyboard Shortcuts

In `src/lib/components/MessageInput.svelte`:
- Line: `handleKeydown` function
- Add new key combinations for different actions

## Getting Help

### Common Issues

**Q: Why is the first message slow?**
A: API cold starts are normal. Subsequent messages are faster.

**Q: Can I use a different AI model?**
A: Yes! Edit the model name in `src/routes/api/chat/+server.js`

**Q: How do I save conversations?**
A: Currently not implemented. Messages are only in browser memory.

**Q: Can I run this without an API key?**
A: No, you need a valid Cerebras API key.

### Resources

- [Cerebras Documentation](https://docs.cerebras.ai)
- [SvelteKit Documentation](https://svelte.dev/docs/kit)
- [KaTeX Documentation](https://katex.org/docs/supported.html)
- [Marked Documentation](https://marked.js.org)

## Next Steps

After setup works:

1. Try different prompts and questions
2. Experiment with LaTeX math expressions
3. Test markdown formatting
4. Customize colors and styling
5. Deploy to production

---

Happy chatting with Cerebras! 🚀
