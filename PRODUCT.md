# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Individual buyers in Pakistan purchasing authentic Arabian luxury perfumes for personal use or gifting. The customer values tradition, quality, and the prestige of Arabian perfumery and seeks a trustworthy online source.

## Product Purpose

Al-Noor Perfumes is an e-commerce platform that lets customers in Pakistan browse, learn about, and purchase Arabian luxury fragrances and attars online with cash-on-delivery convenience.

## Positioning

An authentic Arabian perfume house offering premium, traditionally-crafted fragrances with hand-selected ingredients from around the world — distinct from general perfume retailers or imported brands.

## Operating Context

- Customers browse and shop via a web browser (desktop and mobile)
- Payment is Cash on Delivery (COD) only — no advance payment needed
- Delivery within Pakistan; free shipping on orders over Rs. 5,000
- Customers can return products within 7 days of delivery
- Order tracking is available via an order lookup page using display order ID
- Business has real customers and an existing social media presence

## Capabilities and Constraints

**Confirmed functionality:**
- Product catalog with multiple size variants (ml) and PKR pricing per variant
- Shopping cart (encrypted client-side)
- Order placement with name, email, phone, delivery address, and optional notes
- Order status lifecycle: Placed → Confirmed → Shipped → Delivered (or Cancelled)
- Order lookup by display ID
- Admin authentication (JWT with access + refresh tokens)
- Admin dashboard for managing products, orders, and viewing contact messages
- Admin must change default password on first login
- Contact form with name, email, subject, and message
- Static trust pages: About, FAQ, Return Policy, Privacy Policy, Terms of Service
- Rate limiting on API endpoints

**Technical constraints:**
- PostgreSQL database via SQLModel ORM
- Product images hosted on Cloudinary
- Image upload is admin-only (Cloudinary API)

**Undecided / not yet implemented:**
- No user accounts or registration (guest checkout only)
- No order history beyond lookup by ID
- No newsletter or marketing features
- No product reviews or ratings
- No multi-language support
- No payment gateway integration (COD-only by design)

## Brand Commitments

- **Name:** Al-Noor Perfumes
- **Tagline:** "Discover the essence of Arabian luxury"
- **Logo:** Exists at `frontend/public/logo.png` (also at repo root `logo.png`)
- **Visual identity:** Dark/ink background with gold accents, cream text — a premium Arabian luxury aesthetic
- **Voice:** Refined, warm, and evocative — emphasizing tradition, quality, and sensory experience
- **Social media:** The business has an existing presence (platform undetermined)
- **Domain:** No custom domain confirmed (currently localhost in development)

## Evidence on Hand

- Product hero background image: `frontend/public/hero-bg.jpeg`
- Brand logo: `frontend/public/logo.png`
- Product images managed via Cloudinary integration
- Static content: About, FAQ, Return Policy, Privacy, Terms pages written with factual copy
- Sample product images in repo root (`image-1.jpeg` through `image-6.jpeg`)

## Product Principles

1. **Trust through transparency** — Every policy (returns, shipping, payment) is stated clearly and accessibly. No hidden terms.
2. **Luxury without pretension** — The experience feels premium and considered but remains straightforward and welcoming to any buyer.
3. **Mobile-first, Pakistan-first** — The primary shopping device is a phone, and every design decision respects the local context (COD, Urdu-friendly typography where needed, lightweight pages).
4. **Content is the storefront** — Product copy, ingredient stories, and brand narrative do the selling. The interface steps back and lets the product speak.
5. **Conservative with customer data** — No accounts required, minimal data collected, clear privacy practices. Trust is earned by asking for less.

## Accessibility & Inclusion

- Standard web accessibility practices apply (semantic HTML, focus indicators, color contrast)
- No product-specific accessibility requirements confirmed beyond standard compliance
- Pakistani context implies varying levels of digital literacy — the UI should be forgiving and straightforward
