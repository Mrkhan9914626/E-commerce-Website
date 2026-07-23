# Al-Noor Perfumes — Frontend Design Spec (v2)

## Purpose
This document defines the visual direction for the Al-Noor Perfumes storefront redesign. It covers the homepage and product listing/grid pages. Product detail pages, cart, and checkout are out of scope for this pass and should keep current styling until reviewed separately.

## Design direction
**Warm minimal boutique** — inspired by modern luxury fragrance brands (Aesop, Le Labo, Byredo), adapted with a Middle Eastern luxury sensibility via a gold/brass accent rather than the cooler, more austere palettes those brands typically use.

Core principle: **restraint**. Whitespace, product photography, and typography should carry the design. Avoid banners, badges, carousels, and decorative UI chrome. If in doubt, remove an element rather than add one.

## Typography
- **Headings / brand name**: Playfair Display (serif). Use for the logo/wordmark, page titles, section headings, product names on detail views.
- **Body / UI text**: Inter. Use for navigation, buttons, prices, descriptions, form labels, everything else.
- Only these two typefaces. No third font, no decorative script fonts.
- Both available free via Google Fonts:
  ```html
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=Inter:wght@400;500&display=swap" rel="stylesheet">
  ```

## Color palette
| Role | Color | Hex |
|---|---|---|
| Page background | Cream | `#F5EFE4` |
| Card / surface background | Warm off-white | `#FFFDF8` |
| Primary text | Deep warm brown-black | `#3A2E1F` |
| Secondary text | Muted warm gray-brown | `#7A6A50` |
| Accent (buttons, prices, hover states, dividers) | Muted gold/brass | `#B8923F` |
| Accent, darker (hover/active state) | Deeper brass | `#A8863A` |

**Accent usage rule**: gold/brass is used sparingly — CTA buttons, price text, link hover states, thin section dividers. Never as a large fill or background. Never more than one bold accent color per screen.

## Layout principles
- Generous whitespace between sections (min. 64–96px vertical spacing between major homepage sections on desktop).
- Product photography is the dominant visual element — large, well-lit, uncluttered. No overlaid badges or ribbons on product images.
- No gradients, drop shadows, or decorative textures. Flat surfaces only.
- Rounded corners: subtle (6–12px), not pill-shaped, not sharp/square.

## Homepage
### Hero section (replaces current logo + tagline only)
- Large product photograph — either a single hero bottle or a tight arrangement of 2–3 bottles, warmly lit.
- Short, evocative headline (not a generic tagline) — e.g. tone of "Crafted in tradition. Worn as art."
- One clear call-to-action button ("Shop now" or similar), gold/brass fill, white text.
- No carousel, no auto-rotating banners.

### Navigation
- Simple top nav bar, always visible (not hidden/hover-triggered): Home, Shop, About, Cart.
- Cream/off-white background, no border or subtle hairline border only.
- Logo (Playfair Display wordmark) on the left, nav links center or right, cart icon far right.

## Product grid / listing page
- Grid of product cards, consistent sizing.
- Each card shows: product photo, product name (Inter, medium weight), price (Inter, gold/brass color).
- "Add to cart" action is hidden by default and revealed on hover (desktop) — on mobile, show a persistent small icon/button since there's no hover state.
- No extra badges, stock counters, or promotional stickers on cards by default.

## Explicit non-goals for this pass
- No ornate patterns, borders, or "souk" motifs.
- No dark/moody color scheme.
- No changes to product detail page, cart, or checkout flow yet.
- No new photography needed — existing product photos are usable as-is.

## Reference inspiration
Aesop, Le Labo, and Byredo homepage/product-grid layouts — for whitespace usage, photography-led hero sections, and restrained typography pairing. Not for color palette (those brands skew cooler/monochrome; Al-Noor uses cream + gold instead).