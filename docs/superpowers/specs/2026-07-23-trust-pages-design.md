# Al-Noor Perfumes — Trust & Credibility Pages Design

**Date:** 2026-07-23
**Status:** Approved Design

## Overview

Add 6 new customer-facing pages to build trust and legitimacy for Al-Noor Perfumes online store. The primary goal is to reduce purchase anxiety — since perfume cannot be sampled before buying online, these pages reassure customers that the business is real, reachable, and stands behind its products with a 7-day return policy.

## Design & Brand Alignment

All pages follow the existing **warm minimal boutique** direction (defined in `prompt.md`):
- **Colors:** Cream (`#F5EFE4`) backgrounds, warm off-white (`#FFFDF8`) cards, gold/brass (`#B8923F`) accents, deep warm brown-black (`#3A2E1F`) text
- **Typography:** Playfair Display (headings), Inter (body/UI)
- **Tone:** Restrained, generous whitespace, no decorative chrome
- **Layout:** Subtle 6–12px rounded corners, flat surfaces, no drop shadows

## Pages

### 1. About Us (`/about`)

**Purpose:** Humanize the brand — tell the story behind Al-Noor Perfumes.

**Sections:**
- **Hero:** Full-width product photography (warmly-lit bottles) with short evocative headline and "Shop our collection" CTA
- **Our Story:** 150–250 word narrative about Al-Noor's heritage, inspiration from Middle Eastern perfumery tradition, and commitment to quality. Uses Playfair Display heading, Inter body text.
- **Craftsmanship highlights:** 3-column card row (on-brand cream cards on cream page bg, subtle distinction) — "Pure Ingredients," "Traditional Methods," "Premium Packaging." Each card has a small gold icon, heading, and 1–2 sentence description.
- **Trust footer line:** Brief tagline about being a Pakistan-based business.

**Components needed:** None new — uses existing `Button`, `ProductGrid`-like card layout, standard typography.

### 2. Contact Us (`/contact`)

**Purpose:** Prove the business is real and reachable; provide a channel for inquiries, returns, and support.

**Layout:** Two-column on desktop, stacked on mobile.

**Left — Contact form:**
- Fields: Name, Email, Subject, Message (textarea)
- Uses existing `Input` component and `Button` (gold fill)
- Client-side validation (required fields, email format)
- On success: show a confirmation toast/message, clear form

**Right — Business details:**
- Phone number
- Email address
- Physical address (Lahore, Pakistan)
- Working hours (if applicable)

**Backend:**
- New table `contact_messages` with fields: `id`, `name`, `email`, `subject`, `message`, `created_at`
- New endpoint `POST /api/contact` — validates input, stores message, returns 201
- Admin panel addition: view contact messages (quick link in admin sidebar or on Dashboard)

### 3. FAQ (`/faq`)

**Purpose:** Preempt common questions that cause hesitation at checkout.

**Layout:** Single-page accordion — all questions visible, click to expand answer. Only one answer open at a time.

**Categories & Questions:**
- **Orders:** How does Cash on Delivery work? When will my order arrive? Can I change my shipping address after placing an order?
- **Products:** Are your perfumes authentic/original? How long does the fragrance last? What sizes are available?
- **Returns & Exchanges:** Can I return a perfume? (links to full Return Policy) How long does a refund take?
- **Payment:** What payment methods do you accept? Is COD available everywhere in Pakistan?

**Components needed:** Simple accordion component — can be a lightweight custom component using `useState` to toggle open/close. No external library needed.

**Content:** All FAQ content is hardcoded (static page). Editable in source for now.

### 4. Return Policy (`/return-policy`)

**Purpose:** The strongest trust signal — clearly explain the 7-day return policy to remove purchase risk.

**Sections:**
- **Hero banner:** Bold statement — "Love It Or Return It — 7 Days, No Questions Asked." Gold accent text.
- **How It Works (numbered steps):**
  1. Request a return within 7 days of delivery (via contact form, phone, or email)
  2. Pack the item securely in original packaging
  3. We arrange pickup from your address
  4. Refund processed within 3–5 business days after inspection
- **Conditions:** Perfume must be unused, in original packaging with all seals intact.
- **Exclusions:** Any exclusions clearly listed (e.g., sale items if applicable).
- **Refund Process:** Explanation of refund timing and method (bank transfer or store credit option).

**Content:** Hardcoded (static page). Easy to update.

### 5. Privacy Policy (`/privacy`)

**Purpose:** Legal compliance and transparency about data handling.

**Sections (readable, not wall-of-text legalese):**
- Information we collect (name, email, phone, delivery address)
- How we use your information (order fulfillment, customer support)
- Data protection (encryption, no unauthorized sharing)
- Third-party services (payment processors, delivery partners — minimal)
- Cookies (explain cart cookie usage)
- Your rights (access, correction, deletion)
- Contact for privacy concerns

### 6. Terms of Service (`/terms`)

**Purpose:** Standard legal terms for operating an e-commerce store.

**Sections:**
- Order acceptance and pricing
- Payment terms (COD)
- Shipping and delivery
- Returns and refunds (references Return Policy)
- Limitation of liability
- Governing law (Pakistan)

## Navigation Updates

**Header** (`Header.tsx`):
- Add "About" link after "Products": `/about`
- Add mobile menu remains consistent

**Footer** (`Footer.tsx`):
- Restructure into clearer columns:
  - **Quick Links:** Home, All Products, Track Order
  - **Customer Service:** Contact Us, FAQ, Return Policy, About Us
  - **Legal:** Privacy Policy, Terms of Service
  - **Contact:** Phone, Email, Address (existing)

## Backend Changes

### New Model: ContactMessage

```python
class ContactMessage(SQLModel, table=True):
    __tablename__ = "contact_messages"
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    name: str = Field(max_length=100)
    email: str = Field()
    subject: str = Field(max_length=200)
    message: str = Field()
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
```

### New Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/contact` | Submit contact form message (public) |
| `GET` | `/api/admin/contact-messages` | List all messages (admin only) |
| `GET` | `/api/admin/contact-messages/{id}` | Get single message detail (admin only) |
| `DELETE` | `/api/admin/contact-messages/{id}` | Delete a message (admin only) |

### New Admin Route

- `/admin/contact-messages` — Table view of all inquiries with name, email, subject, date
- Link in admin sidebar

## Frontend Routes

| Route | Component | Lazy-loaded | Auth |
|---|---|---|---|
| `/about` | About.tsx | Yes | Public |
| `/contact` | Contact.tsx | Yes | Public |
| `/faq` | FAQ.tsx | Yes | Public |
| `/return-policy` | ReturnPolicy.tsx | Yes | Public |
| `/privacy` | Privacy.tsx | Yes | Public |
| `/terms` | Terms.tsx | Yes | Public |
| `/admin/contact-messages` | ContactMessages.tsx | Yes | Admin |

## Implementation Order

1. Static pages first (FAQ, Return Policy, Privacy, Terms, About) — no backend needed, fast to ship
2. Contact page + backend (model, endpoint, admin view)
3. Header + Footer navigation updates
4. Admin contact messages view

## Error States

All pages follow existing patterns:
- **Loading:** `LoadingSpinner` from existing component library (suspense fallback during lazy load)
- **Error:** `ErrorMessage` component for any API-dependent sections (contact form submission)
- **Empty/Not found:** Already handled by the 404 route

## Future Considerations (Out of Scope)

- Blog/journal for fragrance content
- Customer testimonials / reviews page
- Social media feed integration
- Multi-language support
