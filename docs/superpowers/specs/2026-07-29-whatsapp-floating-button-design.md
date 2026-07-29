# WhatsApp Floating Button — Design Spec

**Date:** 2026-07-29
**Project:** Al-Noor Perfumes E-commerce Website
**Status:** Approved for implementation

## Overview

Add a floating WhatsApp button to the e-commerce website that allows visitors to start a direct chat with the store owner via WhatsApp with one click.

## Requirements

- Floating button visible on **all pages** (global)
- Opens `https://wa.me/923141945900` in a new tab on click
- No pre-filled message — just opens the chat
- WhatsApp number: **+92 314 1945900**
- Button stays visible on scroll

## Design

### Placement & Position
- Fixed to the **bottom-right** corner of the viewport
- `bottom-6 right-6 z-50` — 24px offset, high z-index to stay above all content
- Positioned in `App.tsx` so it renders globally (after `<ScrollToTop />`, before `<Header />`)

### Visual
- **Size:** 56×56px circular button
- **Background:** WhatsApp green `#25D366` with white WhatsApp logo SVG
- **Shadow:** Soft drop shadow for depth against the dark background
- **Hover effect:** Scale up slightly (`scale-110`), tooltip "Chat with us 💬" fades in to the left
- **Pulse animation:** A translucent ring expands outward from the button on a loop (2s cycle) to subtly draw attention

### Behavior
| Trigger | Action |
|---------|--------|
| Click | Opens `https://wa.me/923141945900` in `target="_blank" rel="noopener noreferrer"` |
| Hover | Tooltip appears to the left of the button |
| Mobile tap | Directly opens WhatsApp app via `wa.me` URL |

### Pulse Animation Details
- Keyframe: a ring that scales from `scale-100` to `scale-150` with opacity fading from `0.4` to `0`, using the WhatsApp green color
- Duration: 2s infinite loop with `ease-out`
- Applied via a `::before` pseudo-element on the button

## Files Changed

| File | Action | Description |
|------|--------|-------------|
| `frontend/src/components/layout/WhatsAppButton.tsx` | **Create** | New WhatsApp floating button component |
| `frontend/src/styles/index.css` | **Edit** | Add `@keyframes pulse-ring` animation |
| `frontend/src/App.tsx` | **Edit** | Import and render `<WhatsAppButton />` |

## Component Code Outline

```tsx
// WhatsAppButton.tsx
const WhatsAppButton = () => {
  return (
    <div className="fixed bottom-6 right-6 z-50 group">
      {/* Tooltip */}
      <span className="absolute right-16 top-1/2 -translate-y-1/2 ...">
        Chat with us 💬
      </span>
      {/* Button */}
      <a
        href="https://wa.me/923141945900"
        target="_blank"
        rel="noopener noreferrer"
        className="... pulse-ring"
      >
        {/* WhatsApp SVG icon */}
      </a>
    </div>
  );
};
```

## Dependencies

None. This feature uses:
- Inline SVG for the WhatsApp icon (no icon library needed)
- Native `wa.me` URL scheme (no API key or third-party service)
- Tailwind CSS utility classes (already available)
- A small custom `@keyframes` animation in `index.css`

## Accessibility
- The link has `aria-label="Chat with us on WhatsApp"` for screen readers
- Tooltip is hidden from screen readers (`aria-hidden`) since the label covers it
- Button is focusable via keyboard (native `<a>` behavior)
- `focus-visible` ring matches the app's existing `focus-gold` style

## Mobile Considerations
- 56×56px meets the 48px minimum touch target guideline
- `wa.me` link automatically opens the WhatsApp app on iOS/Android
- No extra tap delay needed — standard `<a>` tag behavior
