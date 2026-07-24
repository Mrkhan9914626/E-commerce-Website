---
name: Al-Noor Perfumes
description: Arabian luxury fragrance e-commerce — dark warmth, gold accents, handcrafted refinement
colors:
  royal-ink: "#08090f"
  raised-onyx: "#12141c"
  vault-gold: "#d4af5a"
  gilded-haze: "rgba(212,175,90,0.35)"
  parchment-cream: "#f4ecd8"
  desert-sand: "#9a9488"
typography:
  display:
    fontFamily: "Cinzel, serif"
    fontWeight: 600
    fontSize: "clamp(2.5rem, 5vw, 3.25rem)"
    lineHeight: 1.15
    letterSpacing: "0.04em"
  headline:
    fontFamily: "Cinzel, serif"
    fontWeight: 600
    fontSize: "clamp(1.75rem, 4vw, 2.25rem)"
    lineHeight: 1.2
    letterSpacing: "0.03em"
  title:
    fontFamily: "Cinzel, serif"
    fontWeight: 600
    fontSize: "1.5rem"
    lineHeight: 1.3
    letterSpacing: "0.03em"
  body:
    fontFamily: "Jost, sans-serif"
    fontWeight: 300
    fontSize: "1rem"
    lineHeight: 1.65
  label:
    fontFamily: "Jost, sans-serif"
    fontWeight: 500
    fontSize: "0.75rem"
    letterSpacing: "0.08em"
    textTransform: "uppercase"
rounded:
  container: "3px"
  sharp: "2px"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2rem"
  xl: "3rem"
components:
  button-primary:
    backgroundColor: "{vault-gold}"
    textColor: "{royal-ink}"
    rounded: "3px"
    padding: "12px 24px"
    typography: "label"
  button-primary-hover:
    backgroundColor: "#c4a04a"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{vault-gold}"
    rounded: "3px"
    padding: "12px 24px"
    border: "1px solid {gilded-haze}"
  button-secondary-hover:
    border: "1px solid {vault-gold}"
    backgroundColor: "rgba(212,175,90,0.06)"
  button-danger:
    backgroundColor: "rgba(220, 38, 38, 0.25)"
    textColor: "{parchment-cream}"
    rounded: "3px"
    padding: "12px 24px"
    border: "1px solid #991b1b"
  input-field:
    backgroundColor: "{raised-onyx}"
    textColor: "{parchment-cream}"
    rounded: "3px"
    padding: "12px 16px"
    border: "1px solid {gilded-haze}"
  card:
    backgroundColor: "{raised-onyx}"
    textColor: "{parchment-cream}"
    rounded: "3px"
    border: "1px solid {gilded-haze}"
    padding: "1.5rem"
  badge:
    backgroundColor: "rgba(212,175,90,0.15)"
    textColor: "{vault-gold}"
    rounded: "2px"
    padding: "2px 10px"
---

# Design System: Al-Noor Perfumes

## Overview

**Creative North Star: "The Royal Atelier"**

Al-Noor Perfumes is a master perfumer's atelier translated into digital form — dark, warm, and intimately lit, where every surface has weight and every accent is precious. The background is deep royal ink, not black; raised surfaces catch a fraction more light, like onyx tiles in a candlelit room. Gold appears as deliberately placed treasure — never decorative filler, always vault gold that earns its gleam.

The system is spatial and tactile without relying on shadows: depth comes from tonal layering (ink → raised onyx) and from the way borders soften into view. The prose font (Jost) is clean and quietly refined, letting the display font (Cinzel) carry the ceremonial weight of product names and section titles. Ornamental diamond characters (◇ ◆) punctuate the layout as subtle signifiers of craftsmanship, never as decoration for its own sake.

**Key Characteristics:**
- Dark-warm palette with a single precious accent (gold)
- Tonal layering replaces shadow-based depth
- Architectural geometry — straight lines, right angles, precise gem-like facets (2px and 3px radii only)
- Ornament is structural: diamonds, section dividers, and lattice patterns are built into the layout grid, not overlaid
- Uppercase label typography creates a consistent voice for navigation, badges, and secondary information
- White space is generous but bounded — content breathes within disciplined grid columns

## Colors

The palette is built on three planes: the dark ground (ink), the precious accent (gold), and the warm light (cream). Gold is the only chromatic note — its rarity is the point.

### Primary
- **Vault Gold** (#d4af5a / gold 400): The sole accent. Used for primary buttons, active navigation, price displays, section ornament diamonds, and any element that demands attention. Never applied as a background behind body text — its contrast ratio against ink (1.7:1) is deliberately low; it signals, it does not illuminate.

### Neutral
- **Royal Ink** (#08090f): Primary background. A near-black with subtle cool depth — never pure #000. Sits behind all content.
- **Raised Onyx** (#12141c): Elevated surface background. Cards, input fields, sidebars, footer. One step lighter than ink, creating depth through luminance rather than shadow.
- **Parchment Cream** (#f4ecd8): Primary text color. A warm off-white that reads softer than pure white against the dark ground. Also used for secondary headings and body copy.
- **Desert Sand** (#9a9488): Secondary/muted text. Labels, metadata, placeholder text, and any information that should recede.
- **Gilded Haze** (rgba(212,175,90,0.35)): Border color for cards, inputs, buttons, dividers. Translucent gold that suggests rather than declares — borders exist but do not compete.

### Named Rules
**The Treasury Rule.** Gold appears on no more than ~10% of any given screen. Its scarcity is the mechanism of its power. When everything is gold, nothing is.

**The No-White Rule.** Pure white (#fff) is never used. All light surfaces pass through Parchment Cream; all dark surfaces pass through Royal Ink. This preserves the warm, analog atmosphere.

## Typography

**Display Font:** Cinzel (serif) — a contemporary serif with geometric proportions and subtle contrast. Its Roman inscriptional character evokes marble plinths and gilded lettering.
**Body Font:** Jost (sans-serif) — a humanist sans-serif with open apertures and warm proportions, descended in spirit from Futura but softened for reading comfort.

**Character:** Cinzel carries the ceremonial weight — it appears in product names, section titles, and the brand signature. Jost provides quiet, legible structure for everything the visitor reads and fills out. The pairing is classic: monument + scribe.

### Hierarchy
- **Display** (600, clamp(2.5rem, 5vw, 3.25rem), 1.15, 0.04em letter-spacing): Hero headlines on landing pages. Cinzel, full weight. Use once per page.
- **Headline** (600, clamp(1.75rem, 4vw, 2.25rem), 1.2, 0.03em): Section headings. Cinzel. Can appear multiple times per page.
- **Title** (600, 1.5rem, 1.3, 0.03em): Card titles, component headings, empty-state messages. Cinzel.
- **Body** (300, 1rem, 1.65): All reading text. Jost. Max line length 70ch. The light weight (300) keeps text from feeling dense against the dark background.
- **Label** (500, 0.75rem, 0.08em letter-spacing, uppercase): Navigation links, category labels, badges, button text, section pre-headers. Jost. The upper-case + wide tracking is the system's organizing voice.

### Named Rules
**The One-Face Rule.** Display text (heroes, section headings) uses Cinzel exclusively. Body text uses Jost exclusively. Never mix a third face. The two-family diet is deliberate restraint.

## Layout

The layout follows a disciplined 12-column grid rendered as a single max-w-7xl container (1280px). Content padding steps are 1rem on mobile (px-4), 1.5rem at sm (px-6), and 2rem at lg (px-8).

**Spacing rhythm** follows a base-1rem scale: 1rem (sm), 1.5rem (md), 2rem (lg), 3rem (xl). Section spacing uses multiples of this scale. Section dividers (diamond ornament) appear at consistent intervals to create rhythmic breathing room.

**The diamond grid** in product grids uses `gap-px` with a gold-soft/10 background, creating hairline separators between items — a subtle nod to a jeweler's setting tray.

**Responsive behavior:**
- Single-column on mobile, expanding to 2-column (sm), 3-column (lg), and 4–5-column (xl) for product grids
- Cart/checkout pages shift from stacked to 2/3 + 1/3 sidebar layout at lg
- Admin panels use a 256px sidebar on desktop, collapsing to a horizontal tab bar on mobile
- Hero sections use generous vertical padding (py-28 on mobile, py-36 on desktop)

## Elevation & Depth

The system is **flat by design** — no box-shadows exist anywhere. Depth is achieved entirely through tonal layering:

- **Level 0 (ground):** Royal Ink background
- **Level 1 (surface):** Raised Onyx for cards, inputs, sidebars, footer
- **Level 2 (overlay):** Raised Onyx with gold-soft border for prominent containers (checkout summary, admin panels)
- **Level 3 (transient):** Mobile menu, backdrop-blur-sm on the sticky header (ink/95)

The header uses `backdrop-filter: blur(4px)` over the page content, creating the only translucent surface — like a gauze veil over the atelier window.

### Named Rules
**The Flat-By-Default Rule.** No element casts a shadow at rest. Elevated surfaces are communicated exclusively through background luminance (Royal Ink → Raised Onyx). Shadows would introduce a light-source metaphor that contradicts the ambient, self-lit atmosphere of the atelier.

## Shapes

The form language is **architectural and planar** — straight lines, precise angles, and minimal radii. There is nothing organic or rounded.

- **Container radius (3px):** The standard for all interactive elements — buttons, inputs, cards, containers, admin panels. A barely-perceptible softening that keeps edges from feeling surgical without introducing softness.
- **Sharp radius (2px):** Used for badges, inline action buttons, size variant selectors, navigation items, and quantity controls. Elements that are small, numerous, or part of a dense cluster.
- **No radius:** Section dividers, the diamond grid separators, the hero content area — elements that span full width or carry structural geometry.

Borders are always `1px solid` using the Gilded Haze token, describing a shape rather than framing it.

The diamond motif (◇ ◆) serves as the system's recurring geometric signature, appearing in:
- Section dividers (◆ centered on a hairline)
- Empty states (large, faint)
- Product image placeholders
- Footer contact items
- The hero lattice overlay (rhombus grid pattern)

## Components

### Buttons
- **Shape:** 3px radius, uppercase label typography, 0.08em letter-spacing, medium weight.
- **Primary (Gold):** Vault Gold background, Royal Ink text. Hover deepens to #c4a04a. 200ms smooth transition. The gold fill is reserved for the single most important action on a given surface — never used for secondary or tertiary actions.
- **Secondary (Outlined):** Transparent background, Vault Gold text, 1px Gilded Haze border. Hover adds a faint gold tint (rgba 6%) and solidifies the border to Vault Gold.
- **Danger (Red):** Dark red background (25% opacity), Parchment Cream text, 1px #991b1b border. Hover deepens the fill to 35% opacity.
- **Disabled:** 40% opacity on all variants, cursor not-allowed.

### Inputs / Fields
- **Style:** Raised Onyx background, 1px Gilded Haze border, 3px radius. Parchment Cream text with Desert Sand placeholder.
- **Focus:** Border transitions to Vault Gold, a 1px gold ring appears (no box-shadow glow — the treasury rule applies to focus indicators too).
- **Error:** Border shifts to red-500, text color shifts to red-400, red error message appears below in the label typography.
- **Textarea:** Same styling, minimum 100px height.

### Cards / Containers
- **Corner Style:** 3px radius.
- **Background:** Raised Onyx.
- **Border:** 1px Gilded Haze.
- **Shadow Strategy:** None — flat-by-default (see Elevation & Depth).
- **Internal Padding:** 1.5rem (p-6 on standard, p-4 on product cards).
- **Hover:** Border transitions to a more visible gold (~55% opacity) over 200ms.

### Navigation
- **Header Nav:** Uppercase label typography, Desert Sand resting → Vault Gold hover. Active state adds a gold 1px underline pseudo-element. Sticky header with blur backdrop (ink/95). Logo is 36px high, scales 1.05× on hover.
- **Footer Nav:** Section headers in Vault Gold (label type), links in Desert Sand → Vault Gold hover. Three-column product info + two-column legal on larger screens, single-column on mobile.
- **Admin Sidebar:** Vault Gold section header, Desert Sand links → Vault Gold hover. Active state gets a gold background at 10% opacity. 2px radius on nav items. Collapses to horizontal tab bar on mobile.

### Badges
- **Shape:** 2px radius, label typography, uppercase, tracking-wider.
- **Style:** Translucent gold background (15% opacity), Vault Gold text.
- **Status variants:** Placed/Shipped use gold tones; Delivered uses green (bg-green-900/30, text-green-400, 1px green-800 border); Cancelled uses red (bg-red-900/30, text-red-400, 1px red-800 border).

### Accordion
- No outer container border; items separated by Gilded Haze dividers at 30% opacity.
- Title row: Body base, medium weight, Parchment Cream → Vault Gold on hover. Toggle indicator is a `+` character that rotates 45° on open.
- Content panel: Collapses/expands with 200ms transition. Body text in Desert Sand, light weight.

### Size Variant Selector
- **Default:** Raised Onyx background, 1px Gilded Haze border at 30%, Parchment Cream text, 2px radius. Flex basis share at 100px min.
- **Selected:** Vault Gold border, gold background at 10% opacity, gold text.
- **Disabled (out of stock):** 40% opacity, cursor not-allowed, muted text.
- Size label in body medium, price display in title/semibold/gold below.

### Cart Item
- Horizontal layout: product info (flex-1), quantity controls (decrement/count/increment), subtotal, remove button.
- Separated by Gilded Haze dividers at 20% opacity.
- Quantity buttons: 1px Gilded Haze border at 30%, 2px radius, Desert Sand → Vault Gold on hover.
- Remove button: 2px radius, Desert Sand → red-400 on hover with 30% red background.

## Do's and Don'ts

### Do:
- **Do** use Vault Gold as the single accent — it must be the only saturated chromatic element on the page.
- **Do** prefer tonal layering (ink → raised onyx) over box-shadows for depth.
- **Do** use the diamond ornament (◆ / ◇) as a structural element — dividers, placeholders, section markers.
- **Do** keep body text in Jost light (300) weight; it reads as refined, not fragile, against the dark ground.
- **Do** respect the 3px/2px radius vocabulary — no 4px, 6px, or 8px radii.
- **Do** let content breathe: generous padding (1.5rem+) on all card surfaces.
- **Do** use uppercase + wide tracking for all navigation and label elements — it creates a consistent institutional voice.

### Don't:
- **Don't** use pure white (#fff) anywhere — always use Parchment Cream.
- **Don't** use box-shadows; depth comes from background color, not from simulated light.
- **Don't** overuse gold — The Treasury Rule: no more than ~10% of any viewport.
- **Don't** add a third typeface — Cinzel + Jost is the complete diet.
- **Don't** use rounded/circular elements — the system is architectural and planar.
- **Don't** place body text directly on gold backgrounds — contrast is too low for readability.
- **Don't** use gradient backgrounds — the palette is solid, flat, and deliberate.
