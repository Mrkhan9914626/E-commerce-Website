---
target: home page
total_score: 28
max_score: 40
na_heuristics: 7,10
p0_count: 2
p1_count: 2
timestamp: 2026-07-24T09-57-13Z
slug: frontend-src-routes-home-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 4 | Loading, error, and empty states handled with dedicated components |
| 2 | Match System / Real World | 4 | Appropriate terminology: 'Rs.', 'Cash on Delivery', 'attars', 'Royal Edition' |
| 3 | User Control and Freedom | 3 | Navigation allows back/forth, but no 'back to top' on long page |
| 4 | Consistency and Standards | 4 | Colors, typography, border-radius, spacing consistent across components |
| 5 | Error Prevention | 3 | API error handling in place, but no proactive validation on home page |
| 6 | Recognition Rather Than Recall | 4 | Familiar e-commerce layout, clear navigation labels |
| 7 | Flexibility and Efficiency | n/a | Persuade/landing surface — not applicable |
| 8 | Aesthetic and Minimalist Design | 3 | Two competing CTAs in hero split focus |
| 9 | Error Recovery | 3 | Error retry exists but no inline field validation |
| 10 | Help and Documentation | n/a | Persuade/landing page — not expected |
| **Total** | | **28/40** | **Good** |

### Design Specificity Verdict

**Generic luxury more than distinctly Arabian luxury** — the brand name carries the cultural weight.

The color palette (ink, gold, cream) and typography create a sophisticated luxury atmosphere, but Cinzel is a Roman serif with no Arabic or Middle Eastern design roots. The geometric lattice overlay uses a diamond pattern that reads as generic geometric decoration rather than specifically Islamic art or Arabian motifs. The brand name 'Al-Noor Perfumes' and phrases like 'Royal Edition', 'Arabian luxury', and 'attars' do the heavy lifting for cultural specificity. For a true Arabian luxury brand targeting the Persian Gulf aesthetic, I would expect more culturally specific typography (an Arabic font or a typeface with Middle Eastern character forms), more explicit Islamic geometric or calligraphic motifs, and scent/ingredient language that evokes the region. The experience reads 'dark luxury e-commerce' more than 'Arabian perfume house'.

**Deterministic scan**: The bundled detector ran clean across Home.tsx, index.css, and all components — zero anti-patterns detected (`[]` exit code 0). The codebase meets the static baseline for structural quality. No overlap between detector findings and the design review above, so all issues raised are human-assessed design concerns rather than automated catches.

**Visual overlays**: Overlay injection was skipped (first run — no `.impeccable/live/config.json` exists). No user-visible overlay is active in the browser.

### Overall Impression

The home page has a strong foundation: a dramatic hero section, a cohesive dark/gold/cream palette, and production-ready state handling. The single biggest opportunity is **distinctiveness** — this could be any luxury brand's landing page with the name swapped out. The visual language needs to earn its Arabian perfume-house identity rather than relying on the brand name alone. The hero typography also needs scale to match the ambition of the design.

### What's Working

1. **Color palette** (ink, gold, cream) is sophisticated and memorable, with a clear design system carried across all components. The dark background with gold accents creates genuine luxury atmosphere.
2. **Hero section** creates strong visual impact with the background image, dark overlay, and geometric lattice pattern in gold tones. The 'Royal Edition' badge adds exclusivity signaling.
3. **Loading, empty, and error states** are all handled with dedicated components — production-ready polish that many e-commerce sites skip on their home page.
4. **Typography pairing** (Cinzel for display, Jost for body) creates clear hierarchy and a refined luxury tone.

### Priority Issues

#### **[P0] Hero headline font size is too small for a luxury landing page**

**What**: The display-1 font size (~52px) is closer to a subheading than a commanding hero headline.
**Why it matters**: Luxury brands use oversized, commanding typography in hero sections. 52px diminishes the sense of grandeur and scale. On a dark background with a full-bleed image, the text needs to dominate the viewport.
**Fix**: Increase text-display-1 to 4.5rem–5rem (72–80px) with proportional line-height. Consider font-weight 700 for the hero H1.
**Suggested command**: `$impeccable typeset`

#### **[P0] Two competing CTAs in hero — 'Explore Collection' and 'Track Order'**

**What**: The hero presents two equally styled buttons: the primary conversion action and a utility action.
**Why it matters**: Persuade pages need a single, unambiguous primary action. 'Track Order' is a post-purchase utility that should not compete with the primary conversion goal. It splits user focus, adds cognitive load, and dilutes the conversion message.
**Fix**: Remove 'Track Order' from the hero. Move it to navigation or footer where utility actions belong. Keep only 'Explore Collection' in the hero.
**Suggested command**: `$impeccable clarify`

#### **[P1] No social proof or trust signals on the home page**

**What**: Zero testimonials, ratings, reviews, awards, or customer count indicators anywhere on the page.
**Why it matters**: A new e-commerce brand selling luxury goods needs trust-building elements early in the funnel. The current page has nothing to reassure first-time visitors that Al-Noor is a reputable, established brand.
**Fix**: Add a testimonial carousel or quote strip between hero and products. Consider trust badges (secure checkout, customer count) in the features section.
**Suggested command**: `$impeccable onboard`

#### **[P1] Design identity reads as generic luxury rather than distinctly Arabian**

**What**: The typography (Cinzel), iconography (diamond shapes), and layout follow Western luxury conventions.
**Why it matters**: For an Arabian perfume brand targeting the Gulf/Pakistan market, the cultural disconnect undermines authenticity. The brand name does all the cultural work; the visual language contradicts it.
**Fix**: Introduce an Arabic or Arabic-inspired typeface for select display elements. Incorporate Islamic geometric patterns or Arabesque motifs. Use scent-specific Arabian terminology in copy.
**Suggested command**: `$impeccable distill`

#### **[P2] No closing call-to-action — the page fades out**

**What**: After the features section, the page transitions directly into the footer with no re-engagement opportunity.
**Why it matters**: Users who scroll past the hero and products but don't click have no final nudge. This misses a peak-end opportunity — the emotional journey ends with an anti-climax.
**Fix**: Add a closing CTA strip above the footer ('Ready to experience Al-Noor? Shop the collection') with a prominent gold button.
**Suggested command**: `$impeccable polish`

#### **[P2] Product grid may show 'Coming Soon' with no fallback experience**

**What**: If the product catalog is empty, the empty state shows 'Coming Soon' — an emotional dead-end.
**Why it matters**: Users who arrive at the landing page expecting to shop may find a blank catalog with no engagement path. Trust earned by the hero is immediately lost.
**Fix**: Replace the empty state with a richer placeholder: brand story, newsletter signup, or pre-order mechanism.
**Suggested command**: `$impeccable optimize`

### Persona Red Flags

**Alex (Luxury Connoisseur)** — Hero typography lacks commanding presence. No social proof, awards, or 'master perfumer' narrative. The brand identity reads as generic rather than authentically Arabian — a connoisseur of Arabian fragrances will notice the cultural disconnect immediately.

**Jordan (First-Time Visitor)** — Two competing CTAs create decision friction; 'Track Order' is confusing for a first visit. Product grid may show 'Coming Soon' — a dead-end with no guidance. No clear next-step after scrolling the page.

**Casey (Mobile User)** — Hero background image is 1.9MB — very heavy on mobile networks. No mobile-specific optimizations beyond responsive layout. Product grid loads all items simultaneously, which could be slow on 3G.

### Minor Observations

- Section dividers use ◇ diamond ornament — nice, but could be more culturally specific
- Logo is a 1.35MB PNG — should be optimized to SVG/WebP
- 'Royal Edition' badge in hero is decorative-only with no link — may confuse users looking for the collection
- Product cards show only product name with no pricing, ratings, or quick-add — reduces browsing experience
- LoadingSpinner uses fragment-based width/height extraction that breaks if Tailwind class order changes
- Gold-soft border color defined as `rgba(212,175,90,0.35)` in CSS but used as inline style in some components
- EmptyState icon defaults to ◇ — same as the product image fallback, creating repetition

### Questions to Consider

- If Al-Noor Perfumes were a scent, would this page smell like Arabian oud or like a generic designer fragrance counter?
- Does the hero image evoke a specific place in the Arabian world, or could it be any luxury brand's mood board?
- Should the page reassure the user with a master perfumer's story before asking them to browse products?
- When the product grid shows 'Coming Soon', does the brand lose all the trust earned by the hero?
- Is Cinzel doing enough work to signal 'Arabian' — or is it accidentally signaling 'European luxury'?
