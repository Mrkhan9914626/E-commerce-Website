# WhatsApp Floating Button — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a floating WhatsApp button to every page so visitors can start a chat with a single click.

**Architecture:** A single new React component (`WhatsAppButton`) rendered globally in `App.tsx`. It uses an inline WhatsApp SVG, a CSS `@keyframes` pulse animation, and a `wa.me` link. No backend changes, no new dependencies, no API keys.

**Tech Stack:** React 18 (TypeScript), Tailwind CSS, Vite

## Global Constraints

- WhatsApp number: `+92 314 1945900` → `wa.me/923141945900`
- Button opens in new tab: `target="_blank" rel="noopener noreferrer"`
- Uses existing app palette (ink background, gold accents, cream text)
- Must work on mobile (tap opens WhatsApp app)
- Fixed position in viewport, always on top (`z-50`)
- No external packages — inline SVG only

---

### Task 1: Add pulse animation to `index.css`

**Files:**
- Modify: `frontend/src/styles/index.css` (append before the `@media` block)

- [ ] **Step 1: Add `@keyframes pulse-ring` to the stylesheet**

Append this after the `/* ─── Fade In (admin login, etc.) ────── */` section and before `@media (prefers-reduced-motion: reduce)`:

```css
/* ─── WhatsApp Pulse Ring ────────────────────────────── */

@keyframes pulse-ring {
  0% {
    transform: scale(1);
    opacity: 0.4;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.whatsapp-pulse::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background-color: #25d366;
  animation: pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  pointer-events: none;
}
```

- [ ] **Step 2: Verify file looks correct**

Run: `head -240 frontend/src/styles/index.css` and confirm the new keyframes and `.whatsapp-pulse::before` rules are present before the `@media (prefers-reduced-motion)` block.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/styles/index.css
git commit -m "style: add pulse-ring animation for WhatsApp button"
```

---

### Task 2: Create `WhatsAppButton` component

**Files:**
- Create: `frontend/src/components/layout/WhatsAppButton.tsx`

- [ ] **Step 1: Create the component file**

```tsx
const WhatsAppButton = () => {
  return (
    <div className="fixed bottom-6 right-6 z-50 group">
      {/* Tooltip */}
      <span
        className="pointer-events-none absolute right-20 top-1/2 -translate-y-1/2
                   whitespace-nowrap rounded bg-ink-raised px-3 py-1.5 text-sm text-cream
                   opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100"
        aria-hidden
      >
        Chat with us 💬
      </span>

      {/* Button */}
      <a
        href="https://wa.me/923141945900"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="whatsapp-pulse relative flex h-14 w-14 items-center justify-center
                   rounded-full bg-[#25D366] shadow-lg shadow-[#25D366]/25
                   transition-transform duration-200 hover:scale-110
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
      >
        {/* WhatsApp SVG icon */}
        <svg
          viewBox="0 0 24 24"
          fill="white"
          className="relative h-7 w-7"
          aria-hidden
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>
    </div>
  );
};

export default WhatsAppButton;
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/layout/WhatsAppButton.tsx
git commit -m "feat: add WhatsAppButton component with pulse animation and tooltip"
```

---

### Task 3: Render `WhatsAppButton` in the app shell

**Files:**
- Modify: `frontend/src/App.tsx`

- [ ] **Step 1: Import and render `<WhatsAppButton />`**

Add the import after the `ScrollToTop` import (line 6):

```tsx
import ScrollToTop from './components/layout/ScrollToTop';
import WhatsAppButton from './components/layout/WhatsAppButton';
```

Then add `<WhatsAppButton />` right after `<ScrollToTop />` (after line 40):

```tsx
          <ScrollToTop />
          <WhatsAppButton />
          <Header />
```

- [ ] **Step 2: Verify the app compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No type errors, exit code 0.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/App.tsx
git commit -m "feat: render WhatsAppButton globally in app shell"
```

---

### Task 4: Final verification

- [ ] **Step 1: Run existing tests to confirm nothing broke**

```bash
cd frontend && npx vitest run
```

Expected: All existing tests pass.

- [ ] **Step 2: Verify the dev server builds**

```bash
cd frontend && npx vite build
```

Expected: Build succeeds with no errors or warnings.

- [ ] **Step 3: Mark plan complete**

No commit needed for verification steps.
