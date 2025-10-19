# Bloomine Design System

A hybrid design system merging Bloomberg Terminal's data-dense, keyboard-first dark-theme experience with Linear's clean, modern, task-oriented interface. Bloomine empowers power users to monitor market-grade data while managing their work pipelines in a single, high-performance interface.

## Vision Statement

"Bloomine empowers power users to monitor market-grade data while managing their work pipelines, delivering a single, high-performance interface that feels both familiar to Bloomberg veterans and delightfully modern to Linear fans."

## Table of Contents

1. [Core Principles](#core-principles)
2. [Design Tokens](#design-tokens)
3. [Components](#components)
4. [Layout System](#layout-system)
5. [Responsive Breakpoints](#responsive-breakpoints)
6. [Installation & Setup](#installation--setup)
7. [Usage Examples](#usage-examples)
8. [Theming](#theming)

---

## Core Principles

### Data First
- Dense tables, real-time updates, minimal visual fluff
- Minimize cognitive load through progressive disclosure
- Prioritize data visibility with collapsibles and hover-states

### Keyboard Efficiency
- Global hot-keys (Ctrl+K/Cmd+K for command palette)
- Contextual shortcuts displayed on UI elements
- Optimized for power-user workflows

### Clarity & Speed
- Instant feedback with optimistic UI updates
- Subtle easing on card movements and transitions
- Low-latency interactions

### Consistency
- Strict typography hierarchy
- Fixed 12-column grid layout
- Design tokens for spacing, colors, and typography

### Trust & Security
- Secure data handling patterns
- Clear status indicators (Live, Stale, In Review)
- Transparent workflow states

### Human-Centric
- User-configurable watchlists
- Emoji support for issues and tasks
- Accessible dark/light mode switching

---

## Design Tokens

All design tokens are defined in `/src/styles/bloomine-tokens.css`. Tokens are organized into categories:

### Color Palette

#### Dark Mode (Default)
```css
--bloomine-bg-primary: #0a0b0d;      /* Main background */
--bloomine-bg-secondary: #1a1a1e;    /* Elevated backgrounds */
--bloomine-text-primary: #e1e1e3;    /* Primary text */
--bloomine-text-secondary: #a0a0a3;  /* Secondary text */
--bloomine-accent: #00b5ff;          /* Bloomberg cyan */
--bloomine-success: #00c853;         /* Success state */
--bloomine-warning: #ffab00;         /* Warning state */
--bloomine-error: #ff5252;           /* Error state */
```

#### Light Mode
Automatically applied when `prefers-color-scheme: light` is detected.

### Typography

```css
--bloomine-font-family-sans: Inter, -apple-system, ...;
--bloomine-font-family-mono: "Fira Mono", Menlo, ...;

--bloomine-font-size-xs: 0.75rem;    /* 12px */
--bloomine-font-size-sm: 0.875rem;   /* 14px */
--bloomine-font-size-base: 1rem;     /* 16px */
--bloomine-font-size-lg: 1.125rem;   /* 18px */

--bloomine-font-weight-normal: 400;
--bloomine-font-weight-medium: 500;
--bloomine-font-weight-bold: 700;
```

### Spacing Scale

All spacing values are multiples of 4px:

```css
--bloomine-space-1: 0.25rem;   /* 4px */
--bloomine-space-2: 0.5rem;    /* 8px */
--bloomine-space-3: 0.75rem;   /* 12px */
--bloomine-space-4: 1rem;      /* 16px */
--bloomine-space-6: 1.5rem;    /* 24px */
--bloomine-space-8: 2rem;      /* 32px */
```

### Border Radius

```css
--bloomine-radius-sm: 2px;       /* Sharp corners (data grids) */
--bloomine-radius-md: 4px;       /* Balanced */
--bloomine-radius-lg: 6px;       /* Cards, buttons */
--bloomine-radius-full: 9999px;  /* Fully rounded (badges) */
```

### Shadows

```css
--bloomine-shadow-sm: 0 2px 6px rgba(0, 0, 0, 0.4);   /* Hover states */
--bloomine-shadow-md: 0 4px 12px rgba(0, 0, 0, 0.5);  /* Cards */
--bloomine-shadow-lg: 0 12px 24px rgba(0, 0, 0, 0.6); /* Dialogs */
--bloomine-shadow-xl: 0 20px 40px rgba(0, 0, 0, 0.7); /* Modals */
```

### Animations

```css
--bloomine-duration-xs: 75ms;
--bloomine-duration-sm: 120ms;
--bloomine-duration-base: 200ms;
--bloomine-duration-md: 300ms;
--bloomine-duration-lg: 500ms;

--bloomine-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

---

## Components

### Available Bloomine Components

All components are located in `/src/lib/components/bloomine/`.

#### Button Component

```svelte
<script>
  import { Button } from '$lib/components/bloomine';
</script>

<Button variant="primary" size="md">Primary Button</Button>
<Button variant="secondary">Secondary Button</Button>
<Button variant="ghost">Ghost Button</Button>
<Button variant="danger">Delete</Button>
```

**Props:**
- `variant`: "primary" | "secondary" | "ghost" | "danger"
- `size`: "sm" | "md" | "lg"
- `disabled`: boolean
- `type`: "button" | "submit" | "reset"
- `href`: string (renders as anchor tag)

#### Card Component

```svelte
<Card class="custom-class">
  <div class="bloomine-card-header">
    <h3 class="bloomine-card-title">Card Title</h3>
  </div>
  <div class="bloomine-card-content">
    Card content goes here
  </div>
</Card>
```

#### Badge Component

```svelte
<Badge variant="primary">New</Badge>
<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Failed</Badge>
```

#### Input Component

```svelte
<Input
  type="text"
  placeholder="Enter text..."
  bind:value={inputValue}
/>
```

#### Modal Component

```svelte
<Modal isOpen={showModal} title="Confirm Action" onClose={() => showModal = false}>
  <p>Are you sure?</p>
  <div class="bloomine-modal-footer">
    <Button variant="secondary">Cancel</Button>
    <Button variant="danger">Confirm</Button>
  </div>
</Modal>
```

#### CommandPalette Component

Bloomberg-style global command palette with keyboard shortcuts.

```svelte
<script>
  import { CommandPalette } from '$lib/components/bloomine';

  let isOpen = false;
  const commands = [
    { id: 1, label: 'Create Issue', category: 'Issues', shortcut: '⌘+N', icon: '✚' },
    { id: 2, label: 'Search', category: 'Search', shortcut: '⌘+K', icon: '🔍' },
  ];

  function handleCommand(cmd) {
    console.log('Command executed:', cmd);
  }
</script>

<CommandPalette {isOpen} {commands} onCommand={handleCommand} />
```

**Keyboard Shortcuts:**
- `Ctrl+K` or `Cmd+K`: Toggle command palette
- `Arrow Up/Down`: Navigate commands
- `Enter`: Execute selected command
- `Escape`: Close palette

#### Sidebar Component

```svelte
<Sidebar
  isCollapsed={false}
  items={navItems}
  onItemClick={handleNavClick}
/>
```

#### TopBar Component

```svelte
<TopBar
  title="Chat App"
  onSearch={handleSearch}
  onUserMenuClick={handleUserMenu}
  userName="John"
/>
```

#### ThemeSwitcher Component

```svelte
<ThemeSwitcher onThemeChange={newTheme => console.log(newTheme)} />
```

---

## Layout System

### Sidebar Layout

```
┌─────────────────────────────────────────┐
│ ☀️  Light                               │ (TopBar - 48px fixed)
├──────────┬──────────────────────────────┤
│          │                              │
│ Sidebar  │                              │
│ 280px    │      Main Content            │
│ fixed    │      calc(100% - 280px)      │
│          │                              │
│          │                              │
├──────────┴──────────────────────────────┤
│ [Textarea input area]                   │ (MessageInput - sticky)
└─────────────────────────────────────────┘
```

### Layout Dimensions

```css
--bloomine-sidebar-width: 280px;
--bloomine-sidebar-width-compact: 64px;
--bloomine-topbar-height: 48px;
--bloomine-command-palette-width: 720px;
--bloomine-data-grid-row-height: 32px;
--bloomine-card-max-width: 700px;
```

---

## Responsive Breakpoints

Bloomine uses mobile-first responsive design with power-user desktop focus:

```css
/* Extra small (mobile) */
@media (max-width: 640px) {
  Sidebar hidden (drawer on demand)
  Command palette width: calc(100vw - 32px)
  Reduced padding and spacing
}

/* Small (tablet) */
@media (max-width: 1024px) {
  Sidebar compact (icons only) - 64px
  Command palette: 600px
  Reduced font sizes
}

/* Medium/Large (desktop) */
@media (min-width: 1024px) {
  Full layout with 280px sidebar
  Command palette: 720px
  Full spacing and typography
}

/* Extra large */
@media (min-width: 1440px) {
  Extra padding on cards
  Optional right-hand insights pane
}
```

---

## Installation & Setup

### Step 1: Already Integrated ✅

The Bloomine design system is already integrated into your project:

- Design tokens: `/src/styles/bloomine-tokens.css`
- Base components: `/src/styles/bloomine-base.css`
- Svelte components: `/src/lib/components/bloomine/`
- Imported in: `/src/app.css`

### Step 2: Import Components

```svelte
import { Button, Card, Badge, Input, Modal } from '$lib/components/bloomine';
// or
import Button from '$lib/components/bloomine/Button.svelte';
```

### Step 3: Use Design Tokens in Custom CSS

```css
.custom-element {
  background-color: var(--bloomine-bg-primary);
  color: var(--bloomine-text-primary);
  padding: var(--bloomine-space-4);
  border-radius: var(--bloomine-radius-lg);
  box-shadow: var(--bloomine-shadow-md);
  transition: all var(--bloomine-transition-base);
}
```

---

## Usage Examples

### Example 1: Simple Form

```svelte
<script>
  import { Card, Button, Input, Badge } from '$lib/components/bloomine';

  let email = '';
  let submitted = false;
</script>

<Card class="form-card">
  <div class="bloomine-card-header">
    <h3 class="bloomine-card-title">Subscribe</h3>
  </div>

  <div class="bloomine-card-content">
    <Input
      type="email"
      placeholder="Enter your email"
      bind:value={email}
    />
  </div>

  <div class="bloomine-card-footer">
    <Button variant="primary">Subscribe</Button>
  </div>
</Card>

{#if submitted}
  <Badge variant="success">Subscription successful!</Badge>
{/if}

<style>
  .form-card {
    max-width: 400px;
    margin: var(--bloomine-space-4);
  }
</style>
```

### Example 2: Status Display

```svelte
<div class="status-container">
  <Badge variant="success">Live</Badge>
  <Badge variant="warning">Pending Review</Badge>
  <Badge variant="error">Failed</Badge>
  <Badge variant="neutral">Archived</Badge>
</div>

<style>
  .status-container {
    display: flex;
    gap: var(--bloomine-space-2);
  }
</style>
```

### Example 3: Data Grid

```svelte
<table class="bloomine-table">
  <thead>
    <tr>
      <th>Symbol</th>
      <th>Price</th>
      <th>Change</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>AAPL</td>
      <td>$150.25</td>
      <td class="positive">+2.3%</td>
    </tr>
  </tbody>
</table>

<style>
  .positive {
    color: var(--bloomine-success);
  }
</style>
```

---

## Theming

### Dark Mode (Default)

Dark mode is the default theme, optimized for the Bloomberg Terminal aesthetic:

```css
prefers-color-scheme: dark
```

### Light Mode

Light mode is available via the ThemeSwitcher component. Preference is persisted in localStorage.

### Manual Theme Application

```js
// Set theme manually
localStorage.setItem('bloomine-theme', 'light');
document.documentElement.style.colorScheme = 'light';

// Read current theme
const theme = localStorage.getItem('bloomine-theme') || 'dark';
```

### Theme Persistence

The ThemeSwitcher component automatically:
1. Detects system preference (`prefers-color-scheme`)
2. Loads user's saved preference from localStorage
3. Applies theme to `document.documentElement.style.colorScheme`
4. Persists choice for future sessions

---

## Files Structure

```
/src/
├── styles/
│   ├── variables.css              # Legacy variables (kept for compatibility)
│   ├── bloomine-tokens.css        # Design tokens (CSS variables)
│   └── bloomine-base.css          # Base component styles
├── lib/components/
│   ├── bloomine/
│   │   ├── index.js               # Component exports
│   │   ├── Button.svelte          # Button component
│   │   ├── Card.svelte            # Card component
│   │   ├── Badge.svelte           # Badge component
│   │   ├── Input.svelte           # Input component
│   │   ├── Modal.svelte           # Modal dialog
│   │   ├── CommandPalette.svelte  # Command palette (Ctrl+K)
│   │   ├── Sidebar.svelte         # Navigation sidebar
│   │   ├── TopBar.svelte          # Top navigation bar
│   │   └── ThemeSwitcher.svelte   # Theme toggle
│   ├── ChatMessage.svelte         # Updated with Bloomine tokens
│   └── MessageInput.svelte        # Updated with Bloomine tokens
├── app.css                        # Imports Bloomine tokens & base
└── routes/
    └── +layout.svelte             # Updated with ThemeSwitcher
```

---

## Best Practices

### 1. Use Design Tokens

Always use design tokens instead of hardcoded values:

```css
/* ✅ Good */
padding: var(--bloomine-space-4);
color: var(--bloomine-text-primary);

/* ❌ Bad */
padding: 16px;
color: #e1e1e3;
```

### 2. Semantic Color Usage

- `--bloomine-accent`: Interactive elements (links, buttons)
- `--bloomine-success`: Positive states (completed, active)
- `--bloomine-warning`: Cautionary states (pending, review)
- `--bloomine-error`: Negative states (failed, error)

### 3. Responsive Design

Always consider mobile-first approach and test at breakpoints:

```css
/* Mobile first */
.element { width: 100%; }

/* Tablet and up */
@media (min-width: 640px) {
  .element { width: 50%; }
}

/* Desktop and up */
@media (min-width: 1024px) {
  .element { width: 33%; }
}
```

### 4. Accessibility

- Use semantic HTML elements
- Provide ARIA labels for interactive elements
- Ensure focus indicators are visible (using `--bloomine-focus-ring`)
- Maintain sufficient color contrast

### 5. Performance

- Use CSS custom properties (variables) for theming
- Leverage hardware acceleration with `transform` and `opacity`
- Avoid expensive shadow calculations in loops
- Use `will-change` sparingly for performance-critical elements

---

## Customization

### Adding New Color Variants

Edit `/src/styles/bloomine-tokens.css`:

```css
:root {
  --bloomine-custom-color: #your-hex-value;
}

@media (prefers-color-scheme: light) {
  :root {
    --bloomine-custom-color: #your-light-hex-value;
  }
}
```

### Extending Components

Create new component variants in `/src/lib/components/bloomine/`:

```svelte
<!-- YourComponent.svelte -->
<script>
  import { Button } from '$lib/components/bloomine';
  export let customProp = false;
</script>

<div class="your-component">
  <Button variant="primary">Custom Component</Button>
</div>

<style>
  .your-component {
    /* Your styles using Bloomine tokens */
  }
</style>
```

---

## Resources

- [Bloomberg Terminal Design Language](https://www.bloomberg.com/company/press/bloomberg-terminal/)
- [Linear Design System](https://linear.app/design)
- [CSS Custom Properties Reference](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)
- [Svelte Component Documentation](https://svelte.dev/docs/introduction)

---

## Version

**Bloomine v1.0.0** - Initial release with core components and design tokens

## License

This design system is part of the Chat application project.
