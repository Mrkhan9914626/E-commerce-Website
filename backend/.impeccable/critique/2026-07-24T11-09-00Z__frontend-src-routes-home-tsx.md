---
target: What is your take about the listing of products in Our Collection Section and spacing between products?
total_score: 17
max_score: 32
na_heuristics: 7, 10
p0_count: 2
p1_count: 3
timestamp: 2026-07-24T11-09-00Z
slug: frontend-src-routes-home-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Loading spinner present; quick-add feedback limited to button text swap with no persistent cart confirmation |
| 2 | Match System / Real World | 2 | Language fits perfume context, but the 1px-gap grid contradicts luxury browsing expectations |
| 3 | User Control and Freedom | 2 | No undo for quick-add; standard back/forward navigation works but no "remove from cart" affordance from the grid |
| 4 | Consistency and Standards | 2 | Cards consistent, but desktop "View All" link and mobile "View All Products" button are two different patterns for the same action |
| 5 | Error Prevention | 2 | Out-of-stock overlay prevents bad purchases; quick-add disables during API call; empty catch block silently swallows errors |
| 6 | Recognition Rather Than Recall | 2 | Products identified only by name + price; no visual category cues (floral, woody, oriental); no badges |
| 7 | Flexibility and Efficiency | n/a | Persuade surface (homepage) — accelerated paths and shortcuts are not the mode's concern |
| 8 | Aesthetic and Minimalist Design | 2 | Beautiful dark+gold palette, but the dense 1px-gap grid creates visual noise that undercuts the luxury atmosphere |
| 9 | Error Recovery | 2 | Full error state with retry exists for fetch; quick-add errors silently consumed by empty catch block |
| 10 | Help and Documentation | n/a | Persuade surface (homepage) — contextual help is not expected here |
| **Total** | | **17/32** | **Acceptable (53%)** |

> Rating band: 50%+ = Acceptable — significant improvements needed before users are happy.

### Mode applicability
Heuristics 7 and 10 scored `n/a` because this is a **Persuade** surface (homepage/marketing landing), not an Operate surface. Renormalized to 32 as the applicable maximum.

---

## Design Specificity Verdict

**"Generic luxury template, not a perfumery."**

The section reads as a well-executed dark-theme e-commerce grid that any luxury-adjacent brand (jewelry, watches, candles) could drop into unchanged. The three cues that try to signal perfume specificity — Cinzel display font, gold-soft accents, diamond ornamental dividers — are overwhelmed by the generic grid structure. A true fragrance section would create breathing room around each bottle, group by olfactory family (floral, woody, oriental), and never use sub-millimeter gaps that signal commodity density. Nothing here says "pick this up, smell it, imagine wearing it."

**Deterministic scan (detector):** The automated detector found zero markup-level issues (empty result set). All findings below are design-level concerns that HTML structure alone cannot flag — consistent with the report's emphasis on spacing, hierarchy, and interaction patterns.

---

## Overall Impression

The Al-Noor brand language is genuinely elegant — the ink/gold/cream palette, Cinzel display type, and diamond ornaments cohere into a credible luxury identity. But the "Our Collection" section betrays that language the moment products appear. The 1px gap between cards creates a wall of visual noise that erases the value the brand system just established. The hover interactions are delightful (scale, border glow, CTA slide-up), but they're invisible on mobile and hidden until discovery on desktop. This section fights itself: luxurious aspirations executed with marketplace density.

---

## What's Working

1. **Atmosphere system.** The dark ink background, gold-soft accents, Cinzel display font, and diamond ornaments form a coherent, elegant brand language. The section visually belongs on a luxury site.

2. **State handling is comprehensive and on-brand.** Loading spinner, error-with-retry, empty-state with crafted copy ("We're crafting our collection..."), and out-of-stock overlay — all covered gracefully with consistent design language.

3. **Quick-add micro-interaction is polished.** The slide-up CTA with backdrop blur, spinner transition, and checkmark confirmation creates a genuinely satisfying interaction loop — when it works. This is rare care in an e-commerce grid.

---

## Priority Issues

### P0: 1px grid gap destroys visual breathing room and luxury feel

**What:** The `gap-px` between product cards creates a sub-millimeter separator that is functionally invisible at normal viewing distance. On a 5-column desktop layout, products touch each other. The grid reads as a single continuous texture, not as discrete objects with individual value.

**Why it matters:** Luxury brands use whitespace to signal worth. A product that is physically separated from others commands attention; a product crammed against its neighbors reads as commodity. The distance between products communicates their value to the customer more powerfully than any badge or label.

**Fix:** Minimum `gap-4` (16px). For full luxury cadence, `gap-6` (24px) or `gap-8` (32px). The `bg-gold-soft/10` grid background trick (which paints the gap channels) is clever but unnecessary with proper gaps.

**Suggested command:** `$impeccable layout`

### P0: Hover-only quick-add is entirely inaccessible on mobile

**What:** The quick-add button lives in a container using `translate-y-full` + `group-hover:translate-y-0`. On touch devices (where hover states don't persist), the button remains permanently off-screen at the bottom of the card. Mobile users see no quick-add option at all.

**Why it matters:** Mobile traffic dominates e-commerce. By hiding the primary conversion action behind a desktop-only interaction, this section creates a two-tier experience: desktop users get express checkout, mobile users are forced to navigate to a detail page and add from there — doubling the steps.

**Fix:** Use `@media (hover: hover)` to conditionally reveal the quick-add on hover. On touch devices, render it always-visible as a compact icon button or a small "Add" label at the bottom of the card.

**Suggested command:** `$impeccable adapt`

### P1: Inverted typographic hierarchy — price dominates product name

**What:** Product name is `text-sm` (14px) in cream. Price is `text-base` (16px) in gold — larger and more visually prominent than the product identity.

**Why it matters:** In a luxury context, the product identity should lead and the price should recede. Making cost the most prominent text on each card signals "this is about money" rather than "this is about desire." Customers notice the price first, not the product.

**Fix:** Product name → `text-base` in cream. Price → `text-sm` in muted gold or cream/50% opacity. The name should anchor the card; the price should be discovered.

**Suggested command:** `$impeccable typeset`

### P1: "View All" discoverability is inverted on mobile

**What:** On mobile, the "View All Products" button is placed *below* the grid. Users must scroll past potentially dozens of products before they can navigate to the full catalog. Compare with desktop where "View All" sits right next to the heading.

**Why it matters:** The mobile experience feels trapped — the only exit from the section is hidden at its end. Users who want to browse the full catalog must first scroll through every product on the homepage.

**Fix:** Place a mobile "View All" link between the heading and the grid on small screens. Keep the bottom CTA as a secondary reinforcement, not the primary navigation exit.

**Suggested command:** `$impeccable layout`

### P1: Color contrast — gold text on dark backgrounds

**What:** Gold (#d4af5a) on ink-raised (#12141c) and ink (#08090f) likely fails WCAG AA for normal text (4.5:1 ratio). This affects prices, "Out of Stock" badge text, the "View All" link, and button copy.

**Why it matters:** Affects readability for all users in low-light conditions, on lower-quality screens, or at small text sizes. For Sam (accessibility-dependent user), this is a hard barrier.

**Fix:** Use cream (#f4ecd8) or gold-50 for body-level text. Reserve pure gold for display headings and decorative elements. Audit text/background pairs with a contrast tool.

**Suggested command:** `$impeccable audit`

---

## Persona Red Flags

### Sam (Accessibility-Dependent User)
- **Gold-on-dark text contrast** likely fails WCAG AA 4.5:1 for body text (prices, badge, links)
- **Hover-only quick-add** is completely inaccessible: keyboard focus lands on a visually hidden button (`translate-y-full` off-screen) with no visible indicator
- **`focus-visible:outline-none`** on the quick-add button suppresses the native focus ring, and the `focus-gold` utility class is never applied to product card links

### Casey (Distracted Mobile User)
- **Tiny tap targets in 2-column grid with `gap-px`**: cards are ~45% viewport width with a 1px hairline between them — tapping the wrong product is easy one-handed
- **No mobile quick-add** — the convenience feature most valuable to on-the-go shoppers is entirely missing
- **No search or filter** to find products quickly; must scroll through the entire grid

### Riley (Stress Tester)
- **20+ products with no pagination, categories, or "load more"** — the grid becomes a visually impenetrable wall
- **Empty catch block on quick-add** silently swallows API errors; failures are hidden from the user
- **No `text-ellipsis` or `line-clamp`** on product names; long names will overflow the card layout

---

## Minor Observations

- The diamond `◆` placeholder for missing images is ambiguous — could be decorative or a broken-image indicator. Consider a subtle perfume bottle SVG or brand monogram.
- `mb-10` on the heading container has no matching top-padding on the grid — visual rhythm feels abrupt between heading and products.
- The desktop "View All" link uses `hidden sm:inline-flex` — at the `sm` breakpoint both the desktop link and mobile button briefly coexist, creating a confusing intermediate state.
- The section has `pb-20` but no explicit top padding on the `<section>` — the `section-divider` above provides spacing via `my-12`, which is fragile if the divider is removed or changed.
- Quick-add "Added" state auto-reverts after 2000ms with no animation — if the user is distracted, they may think the add failed and add again (duplicate call risk).
- The grid background `bg-gold-soft/10` paints a subtle gold color through the 1px gaps — a nice detail that becomes invisible once proper gaps are introduced.

---

## Questions to Consider

1. **Would a luxury boutique stack its perfume bottles physically touching on the shelf?** The 1px gap between cards communicates the same density — what does that say about how you value your products?

2. **If you replaced every "Add to Cart" with "Discover" or "Explore",** how would the section's emotional temperature change? What does that tell you about whether this section is designed for conversion or brand-building?

3. **What if this grid were not a grid at all?** A fragrance collection on a luxury site could be a horizontal carousel with generous negative space, a cinematic hero with product stories, or an editorial layout grouped by scent mood. By choosing a flat responsive grid, what possibilities were foreclosed?
