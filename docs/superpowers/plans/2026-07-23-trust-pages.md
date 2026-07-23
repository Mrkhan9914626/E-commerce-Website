# Trust & Credibility Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 6 new customer-facing pages (About, Contact, FAQ, Return Policy, Privacy Policy, Terms of Service) and their supporting backend to build trust and credibility for Al-Noor Perfumes.

**Architecture:** Static content pages share the same lazy-loaded route pattern as existing pages. Contact form stores submissions in a new `contact_messages` table via public POST endpoint. Admin panel gets a new messages view. All pages follow the existing warm minimal boutique design language.

**Tech Stack:** React 18 + TypeScript frontend, FastAPI + SQLModel backend, PostgreSQL

**Design ref:** See `docs/superpowers/specs/2026-07-23-trust-pages-design.md` for full design spec.

## Global Constraints

- All new frontend routes must be lazy-loaded (use `React.lazy()`)
- All new pages follow existing brand colors: cream `#F5EFE4` bg, warm off-white `#FFFDF8` cards, gold `#B8923F` accents, deep brown-black `#3A2E1F` text
- All new pages use Playfair Display for headings and Inter for body text
- Static pages are hardcoded (no CMS/dynamic content)
- Contact form uses existing `Input` and `Button` components
- Backend endpoints follow existing structured error envelope pattern `{ error: { code, message } }`

---

## File Structure

### New Files

| File | Purpose |
|---|---|
| `frontend/src/routes/About.tsx` | Brand story page |
| `frontend/src/routes/FAQ.tsx` | Accordion FAQ page |
| `frontend/src/routes/ReturnPolicy.tsx` | 7-day return policy page |
| `frontend/src/routes/Privacy.tsx` | Privacy policy page |
| `frontend/src/routes/Terms.tsx` | Terms of service page |
| `frontend/src/routes/Contact.tsx` | Contact form page |
| `frontend/src/routes/admin/ContactMessages.tsx` | Admin view of contact inquiries |
| `frontend/src/components/ui/Accordion.tsx` | Reusable accordion component for FAQ |
| `backend/app/models/contact.py` | ContactMessage SQLModel |
| `backend/app/schemas/contact.py` | Pydantic schemas for contact |
| `backend/app/services/contact_service.py` | Business logic for contact messages |
| `backend/app/api/contact.py` | Public POST `/api/contact` endpoint |
| `backend/app/api/admin/contact_messages.py` | Admin CRUD endpoints for messages |

### Modified Files

| File | What Changes |
|---|---|
| `frontend/src/App.tsx` | Add 7 new lazy-loaded route imports + Route elements |
| `frontend/src/components/layout/Header.tsx` | Add "About" nav link after "Products" |
| `frontend/src/components/layout/Footer.tsx` | Restructure into 4-column layout with new link groups |
| `frontend/src/components/layout/AdminLayout.tsx` | Add "Messages" nav item |
| `frontend/src/services/api.ts` | Add contact form submit + admin contact message API functions |
| `backend/app/main.py` | Register new routers (public contact + admin contact_messages) |
| `backend/app/models/__init__.py` | Export ContactMessage |
| `backend/app/schemas/__init__.py` | Export contact schemas |

---

### Task 1: Static Trust Pages (About, FAQ, Return Policy, Privacy, Terms)

**Files:**
- Create: `frontend/src/routes/About.tsx`
- Create: `frontend/src/routes/FAQ.tsx`
- Create: `frontend/src/routes/ReturnPolicy.tsx`
- Create: `frontend/src/routes/Privacy.tsx`
- Create: `frontend/src/routes/Terms.tsx`
- Create: `frontend/src/components/ui/Accordion.tsx`
- Modify: `frontend/src/App.tsx` (lines 10-22, 33-63)

**Interfaces:**
- Consumes: Existing `App.tsx` route pattern, existing CSS classes
- Produces: 5 route components ready for lazy import in App.tsx

- [ ] **Step 1: Create `Accordion.tsx` reusable component**

This is used by the FAQ page. A lightweight accordion where only one panel is open at a time.

```tsx
// frontend/src/components/ui/Accordion.tsx
import { useState } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

interface AccordionProps {
  items: AccordionItem[];
}

const Accordion = ({ items }: AccordionProps) => {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  if (!items.length) {
    return (
      <p className="py-12 text-center text-sm text-muted font-body">
        No questions available yet.
      </p>
    );
  }

  return (
    <div className="divide-y divide-gold-soft/30">
      {items.map((item) => (
        <div key={item.id}>
          <button
            onClick={() => toggle(item.id)}
            className="flex w-full items-center justify-between py-5 text-left font-body text-base font-medium text-cream transition-colors hover:text-gold"
          >
            <span>{item.title}</span>
            <span
              className={`ml-4 text-gold text-lg transition-transform duration-200 ${
                openId === item.id ? 'rotate-45' : ''
              }`}
            >
              +
            </span>
          </button>
          <div
            className={`overflow-hidden transition-all duration-200 ${
              openId === item.id ? 'pb-5' : 'max-h-0'
            }`}
          >
            <p className="text-sm text-muted font-body leading-relaxed">
              {item.content}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Accordion;
```

- [ ] **Step 2: Create `About.tsx`**

```tsx
// frontend/src/routes/About.tsx
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div>
      {/* ─── Hero ──────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-8 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
            <span className="text-gold-soft text-xs uppercase tracking-widest font-body font-medium">Our Story</span>
          </div>
          <h1 className="mb-6 font-display text-4xl md:text-6xl font-semibold text-cream leading-tight">
            Crafted in Tradition.
            <br />
            <span className="text-gold">Worn as Art.</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-base text-muted font-body leading-relaxed">
            Discover the passion behind Al-Noor Perfumes — where centuries-old Middle Eastern perfumery
            meets modern luxury.
          </p>
        </div>
      </section>

      {/* ─── Story ─────────────────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-3xl font-semibold text-cream">Our Story</h2>
          <div className="space-y-4 text-base text-muted font-body leading-relaxed">
            <p>
              Al-Noor Perfumes was born from a deep appreciation for the art of Arabian fragrances —
              a tradition that has thrived for centuries in the bustling bazaars and royal courts of the Middle East.
            </p>
            <p>
              Our founder, inspired by the rich olfactory heritage of the region, set out to create a brand
              that honours these timeless traditions while embracing modern refinement. Each fragrance is
              carefully composed using the finest ingredients sourced from around the world.
            </p>
            <p>
              Based in Lahore, Pakistan, we take pride in bringing you premium perfumes and attars that
              capture the essence of luxury — without the premium price tag. Every bottle we sell is a
              promise of quality, authenticity, and the warmth of true hospitality.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Section Divider ─────────────────────────── */}
      <div className="section-divider" />

      {/* ─── Craftsmanship ─────────────────────────────── */}
      <section className="bg-ink-raised py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-semibold text-cream">The Al-Noor Craft</h2>
          </div>
          <div className="grid gap-px bg-gold-soft/10 md:grid-cols-3">
            <div className="bg-ink-raised p-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center w-12 h-12 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
                <span className="text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-lg font-semibold text-cream">Pure Ingredients</h3>
              <p className="text-sm text-muted leading-relaxed">
                Hand-selected oils and essences from trusted suppliers across the Middle East and beyond.
              </p>
            </div>
            <div className="bg-ink-raised p-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center w-12 h-12 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
                <span className="text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-lg font-semibold text-cream">Traditional Methods</h3>
              <p className="text-sm text-muted leading-relaxed">
                Time-honoured techniques passed down through generations of master perfumers.
              </p>
            </div>
            <div className="bg-ink-raised p-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center w-12 h-12 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
                <span className="text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-lg font-semibold text-cream">Premium Packaging</h3>
              <p className="text-sm text-muted leading-relaxed">
                Each bottle arrives in elegant, gift-ready packaging — because presentation matters.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Call to Action ──────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-4 font-display text-3xl font-semibold text-cream">Experience Al-Noor</h2>
          <p className="mb-8 text-base text-muted font-body">
            Explore our collection and find your signature scent.
          </p>
          <Link to="/products" className="btn-primary py-4 px-10 text-sm">
            Shop the Collection
          </Link>
        </div>
      </section>
    </div>
  );
};

export default About;
```

- [ ] **Step 3: Create `FAQ.tsx`**

```tsx
// frontend/src/routes/FAQ.tsx
import Accordion from '../components/ui/Accordion';

const FAQ = () => {
  const categories = [
    {
      category: 'Orders',
      items: [
        {
          id: 'orders-1',
          title: 'How does Cash on Delivery work?',
          content: 'You select your items, proceed to checkout, and choose Cash on Delivery. We deliver your order to your doorstep, and you pay the delivery driver in cash. No advance payment needed.',
        },
        {
          id: 'orders-2',
          title: 'When will my order arrive?',
          content: 'Orders are typically processed within 24 hours. Delivery within major cities takes 2–4 business days, while other areas may take 4–7 business days depending on your location.',
        },
        {
          id: 'orders-3',
          title: 'Can I change my shipping address after placing an order?',
          content: 'Please contact us as soon as possible via our Contact page or call us. We can update your address if the order has not yet been dispatched.',
        },
      ],
    },
    {
      category: 'Products',
      items: [
        {
          id: 'products-1',
          title: 'Are your perfumes authentic/original?',
          content: 'Yes, absolutely. We source our products directly from trusted suppliers and guarantee 100% authenticity. Every bottle is genuine and of the highest quality.',
        },
        {
          id: 'products-2',
          title: 'How long does the fragrance last?',
          content: 'Our perfumes are highly concentrated, typically lasting 6–8 hours on skin and longer on clothing. Longevity varies by fragrance composition and individual skin chemistry.',
        },
        {
          id: 'products-3',
          title: 'What sizes are available?',
          content: 'We offer our fragrances in multiple sizes, typically 30ml and 50ml bottles. Check the product detail page for available size options.',
        },
      ],
    },
    {
      category: 'Returns & Exchanges',
      items: [
        {
          id: 'returns-1',
          title: 'Can I return a perfume?',
          content: 'Yes! We offer a 7-day return policy. If you are not satisfied with your purchase, you can return the unused product in its original packaging within 7 days of delivery. See our full Return Policy for details.',
        },
        {
          id: 'returns-2',
          title: 'How long does a refund take?',
          content: 'Refunds are processed within 3–5 business days after we receive and inspect the returned item. The amount is refunded via bank transfer or store credit, as per your preference.',
        },
      ],
    },
    {
      category: 'Payment',
      items: [
        {
          id: 'payment-1',
          title: 'What payment methods do you accept?',
          content: 'We currently offer Cash on Delivery (COD) for all orders across Pakistan. We are working on introducing online payment options in the future.',
        },
        {
          id: 'payment-2',
          title: 'Is COD available everywhere in Pakistan?',
          content: 'Cash on Delivery is available across all major cities and most towns in Pakistan. If you are in a remote area, please contact us to confirm delivery availability.',
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Frequently Asked Questions</h1>
        <p className="text-base text-muted font-body">
          Everything you need to know about shopping at Al-Noor Perfumes.
        </p>
      </div>

      {/* Categories */}
      <div className="space-y-12">
        {categories.map((cat) => (
          <section key={cat.category}>
            <h2 className="mb-2 font-display text-xl font-semibold text-gold">{cat.category}</h2>
            <Accordion items={cat.items} />
          </section>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-16 rounded-sm border border-gold-soft/30 bg-ink-raised p-8 text-center">
        <h2 className="mb-3 font-display text-xl font-semibold text-cream">Still have questions?</h2>
        <p className="mb-6 text-sm text-muted font-body">
          We are here to help. Reach out to us and we will get back to you as soon as possible.
        </p>
        <a href="/contact" className="btn-primary py-3 px-8 text-sm">
          Contact Us
        </a>
      </div>
    </div>
  );
};

export default FAQ;
```

- [ ] **Step 4: Create `ReturnPolicy.tsx`**

```tsx
// frontend/src/routes/ReturnPolicy.tsx
import { Link } from 'react-router-dom';

const ReturnPolicy = () => {
  const steps = [
    { number: '01', title: 'Request a Return', description: 'Contact us within 7 days of delivery via our contact form, phone, or email with your order ID.' },
    { number: '02', title: 'Pack the Item', description: 'Pack the perfume securely in its original packaging with all seals intact.' },
    { number: '03', title: 'We Arrange Pickup', description: 'We will schedule a pickup from your address — no shipping costs for you.' },
    { number: '04', title: 'Refund Processed', description: 'Once inspected, your refund is processed within 3–5 business days.' },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="mb-16 text-center">
        <div className="mb-6 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
          <span className="text-gold-soft text-xs uppercase tracking-widest font-body font-medium">Our Promise</span>
        </div>
        <h1 className="mb-4 font-display text-4xl md:text-5xl font-semibold text-cream leading-tight">
          Love It Or Return It.
          <br />
          <span className="text-gold">7 Days, No Questions Asked.</span>
        </h1>
        <p className="mx-auto max-w-2xl text-base text-muted font-body">
          Your satisfaction is our priority. If you are not completely happy with your purchase,
          return it within 7 days for a full refund.
        </p>
      </div>

      {/* How It Works */}
      <section className="mb-16">
        <h2 className="mb-8 font-display text-2xl font-semibold text-cream">How It Works</h2>
        <div className="space-y-8">
          {steps.map((step) => (
            <div key={step.number} className="flex gap-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/50 text-gold font-display text-sm" style={{ borderRadius: '2px' }}>
                {step.number}
              </span>
              <div>
                <h3 className="mb-1 font-display text-lg font-semibold text-cream">{step.title}</h3>
                <p className="text-sm text-muted font-body leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Conditions */}
      <section className="mb-16 rounded-sm border border-gold-soft/30 bg-ink-raised p-8">
        <h2 className="mb-4 font-display text-xl font-semibold text-cream">Conditions</h2>
        <ul className="space-y-2 text-sm text-muted font-body">
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Perfume must be unused and in its original packaging with all seals intact.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Return request must be made within 7 calendar days of delivery.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Free pickup is arranged by us — no shipping charges for you.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Sale items or discounted products may not be eligible — please check at time of purchase.</span>
          </li>
        </ul>
      </section>

      {/* Exclusions */}
      <section className="mb-16">
        <h2 className="mb-4 font-display text-xl font-semibold text-cream">Exclusions</h2>
        <p className="text-sm text-muted font-body leading-relaxed">
          The following items are not eligible for return: clearance or final-sale items,
          products that have been opened or used, and items returned without original packaging.
        </p>
      </section>

      {/* Refund Process */}
      <section className="mb-16">
        <h2 className="mb-4 font-display text-xl font-semibold text-cream">Refund Process</h2>
        <p className="text-sm text-muted font-body leading-relaxed">
          Once we receive and inspect your return, we will process the refund within 3–5 business days.
          The refund will be issued via bank transfer or store credit, as per your preference.
          We will notify you via email once the refund has been processed.
        </p>
      </section>

      {/* CTA */}
      <div className="text-center">
        <p className="mb-6 text-sm text-muted font-body">
          Have a question about returns? We are happy to help.
        </p>
        <Link to="/contact" className="btn-primary py-3 px-8 text-sm">
          Get in Touch
        </Link>
      </div>
    </div>
  );
};

export default ReturnPolicy;
```

- [ ] **Step 5: Create `Privacy.tsx`**

```tsx
// frontend/src/routes/Privacy.tsx

const Privacy = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Privacy Policy</h1>
      <p className="mb-12 text-sm text-muted font-body">Last updated: July 2026</p>

      <div className="space-y-8 text-sm text-muted font-body leading-relaxed">
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Information We Collect</h2>
          <p>When you place an order or contact us, we collect the following information:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 pl-4">
            <li>Your full name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>Delivery address</li>
            <li>Order details</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">How We Use Your Information</h2>
          <p>We use your information solely for:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 pl-4">
            <li>Processing and delivering your orders</li>
            <li>Communicating with you about your order</li>
            <li>Responding to your inquiries and support requests</li>
            <li>Improving our products and services</li>
          </ul>
          <p className="mt-2">We do not use your information for marketing purposes without your explicit consent.</p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Data Protection</h2>
          <p>
            We implement appropriate security measures to protect your personal information.
            Your data is stored securely and is not shared with third parties except as necessary
            to fulfill your order (e.g., sharing your address with our delivery partner).
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Cookies</h2>
          <p>
            We use a minimal cookie — specifically, an encrypted cart cookie — to remember the
            items in your shopping cart. This cookie does not track you across other websites.
            No other tracking cookies are used.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 pl-4">
            <li>Request access to the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Withdraw consent at any time where we rely on your consent</li>
          </ul>
          <p className="mt-2">To exercise any of these rights, please contact us via our Contact page.</p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Contact</h2>
          <p>
            If you have any questions about this Privacy Policy, please reach out to us at
            info@alnoorperfumes.com or through our Contact page.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Privacy;
```

- [ ] **Step 6: Create `Terms.tsx`**

```tsx
// frontend/src/routes/Terms.tsx

const Terms = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Terms of Service</h1>
      <p className="mb-12 text-sm text-muted font-body">Last updated: July 2026</p>

      <div className="space-y-8 text-sm text-muted font-body leading-relaxed">
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Acceptance of Terms</h2>
          <p>
            By using the Al-Noor Perfumes website and placing an order, you agree to be bound by
            these Terms of Service. If you do not agree, please do not use our services.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Orders & Pricing</h2>
          <p>
            All prices are listed in Pakistani Rupees (PKR) and are subject to change without notice.
            We reserve the right to refuse or cancel any order. In the event of a pricing error,
            we will contact you to confirm before proceeding.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Payment</h2>
          <p>
            We currently accept Cash on Delivery (COD) as our sole payment method. Payment is collected
            at the time of delivery. No advance payment is required.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Shipping & Delivery</h2>
          <p>
            We deliver across Pakistan. Delivery times vary by location — typically 2–4 business days
            in major cities and 4–7 business days elsewhere. Risk of loss passes to you upon delivery.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Returns & Refunds</h2>
          <p>
            Our 7-day return policy applies to all eligible items. Please see our
            <a href="/return-policy" className="text-gold hover:underline"> Return Policy</a> for full details.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Limitation of Liability</h2>
          <p>
            Al-Noor Perfumes shall not be liable for any indirect, incidental, or consequential damages
            arising from the use of our products or website. Our total liability is limited to the
            purchase price of the product in question.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Governing Law</h2>
          <p>
            These terms are governed by the laws of the Islamic Republic of Pakistan. Any disputes
            shall be subject to the exclusive jurisdiction of the courts in Lahore, Pakistan.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Contact</h2>
          <p>
            For questions about these Terms, please contact us at info@alnoorperfumes.com or
            through our Contact page.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Terms;
```

- [ ] **Step 7: Register routes in `App.tsx`**

Add the lazy imports and Route elements:

```tsx
// Add to imports in App.tsx (after line 16's OrderLookup import):
const About = lazy(() => import('./routes/About'));
const FAQ = lazy(() => import('./routes/FAQ'));
const ReturnPolicy = lazy(() => import('./routes/ReturnPolicy'));
const Privacy = lazy(() => import('./routes/Privacy'));
const Terms = lazy(() => import('./routes/Terms'));
const Contact = lazy(() => import('./routes/Contact'));
const ContactMessages = lazy(() => import('./routes/admin/ContactMessages'));

// Add Route elements inside <Routes> (after line 33's Home route):
<Route path="/about" element={<About />} />
<Route path="/faq" element={<FAQ />} />
<Route path="/return-policy" element={<ReturnPolicy />} />
<Route path="/privacy" element={<Privacy />} />
<Route path="/terms" element={<Terms />} />
<Route path="/contact" element={<Contact />} />
<Route path="/admin/contact-messages" element={<ContactMessages />} />
```

- [ ] **Step 8: Verify frontend builds without errors**

Run: `cd frontend && npx tsc --noEmit`
Expected: No TypeScript errors

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add static trust pages (About, FAQ, Return Policy, Privacy, Terms)

Add 5 static content pages for building customer trust:
- About Us with brand story and craftsmanship highlights
- FAQ with accordion-style categorized questions
- Return Policy detailing the 7-day return process
- Privacy Policy and Terms of Service for legal transparency
- Reusable Accordion component for FAQ

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 2: Contact Backend (Model + API)

**Files:**
- Create: `backend/app/models/contact.py`
- Create: `backend/app/schemas/contact.py`
- Create: `backend/app/services/contact_service.py`
- Create: `backend/app/api/contact.py`
- Create: `backend/app/api/admin/contact_messages.py`
- Modify: `backend/app/models/__init__.py` (add ContactMessage)
- Modify: `backend/app/schemas/__init__.py` (add contact schemas)
- Modify: `backend/app/main.py` (register routers)

**Interfaces:**
- Consumes: existing `SessionDep` (from `app.db`), `AdminDep` (from `app.auth.dependencies`)
- Produces: `POST /api/contact` public endpoint, `GET /api/admin/contact-messages`, `GET /api/admin/contact-messages/{id}`, `DELETE /api/admin/contact-messages/{id}` admin endpoints

- [ ] **Step 1: Create `backend/app/models/contact.py`**

```python
import uuid
from datetime import datetime, timezone
from sqlmodel import SQLModel, Field


class ContactMessage(SQLModel, table=True):
    __tablename__ = "contact_messages"

    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    name: str = Field(max_length=100)
    email: str = Field()
    subject: str = Field(max_length=200)
    message: str = Field()
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
```

- [ ] **Step 2: Update `backend/app/models/__init__.py`**

```python
from app.models.product import Product, SizeVariant
from app.models.order import Order, OrderLineItem, OrderStatus
from app.models.admin import Admin
from app.models.contact import ContactMessage

__all__ = [
    "Product",
    "SizeVariant",
    "Order",
    "OrderLineItem",
    "OrderStatus",
    "Admin",
    "ContactMessage",
]
```

- [ ] **Step 3: Create `backend/app/schemas/contact.py`**

```python
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class ContactFormRequest(BaseModel):
    name: str
    email: str
    subject: str
    message: str


class ContactMessageResponse(BaseModel):
    id: str
    name: str
    email: str
    subject: str
    message: str
    created_at: datetime


class ContactMessageSummary(BaseModel):
    id: str
    name: str
    email: str
    subject: str
    created_at: datetime
```

- [ ] **Step 4: Update `backend/app/schemas/__init__.py`**

Add to the existing file:

```python
from app.schemas.contact import (
    ContactFormRequest,
    ContactMessageResponse,
    ContactMessageSummary,
)
```

Add to `__all__`:

```python
    "ContactFormRequest",
    "ContactMessageResponse",
    "ContactMessageSummary",
```

- [ ] **Step 5: Create `backend/app/services/contact_service.py`**

```python
from sqlmodel import Session, select
from app.models.contact import ContactMessage


def create_contact_message(
    session: Session,
    name: str,
    email: str,
    subject: str,
    message: str,
) -> ContactMessage:
    contact_msg = ContactMessage(
        name=name,
        email=email,
        subject=subject,
        message=message,
    )
    session.add(contact_msg)
    session.commit()
    session.refresh(contact_msg)
    return contact_msg


def get_all_messages(session: Session) -> list[ContactMessage]:
    statement = select(ContactMessage).order_by(ContactMessage.created_at.desc())
    return session.exec(statement).all()


def get_message_by_id(session: Session, message_id: str) -> ContactMessage | None:
    return session.get(ContactMessage, message_id)


def delete_message(session: Session, message_id: str) -> bool:
    msg = session.get(ContactMessage, message_id)
    if not msg:
        return False
    session.delete(msg)
    session.commit()
    return True
```

- [ ] **Step 6: Create `backend/app/api/contact.py`**

```python
from fastapi import APIRouter, status
from app.db import SessionDep
from app.schemas.contact import ContactFormRequest, ContactMessageResponse
from app.services import contact_service

router = APIRouter(tags=["Contact"])


@router.post(
    "/api/contact",
    response_model=ContactMessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_contact_form(
    form_data: ContactFormRequest,
    session: SessionDep,
):
    """Submit a contact form message."""
    msg = contact_service.create_contact_message(
        session=session,
        name=form_data.name,
        email=form_data.email,
        subject=form_data.subject,
        message=form_data.message,
    )
    return ContactMessageResponse(
        id=msg.id,
        name=msg.name,
        email=msg.email,
        subject=msg.subject,
        message=msg.message,
        created_at=msg.created_at,
    )
```

- [ ] **Step 7: Create `backend/app/api/admin/contact_messages.py`**

```python
from fastapi import APIRouter, HTTPException, status
from app.db import SessionDep
from app.auth.dependencies import AdminDep
from app.schemas.contact import ContactMessageSummary, ContactMessageResponse
from app.schemas.error import ErrorResponse
from app.services import contact_service

router = APIRouter(tags=["Admin Contact Messages"])


@router.get(
    "/api/admin/contact-messages",
    response_model=list[ContactMessageSummary],
)
def admin_list_messages(
    session: SessionDep,
    admin: AdminDep,
):
    """List all contact messages (newest first)."""
    messages = contact_service.get_all_messages(session)
    return [
        ContactMessageSummary(
            id=m.id,
            name=m.name,
            email=m.email,
            subject=m.subject,
            created_at=m.created_at,
        )
        for m in messages
    ]


@router.get(
    "/api/admin/contact-messages/{message_id}",
    response_model=ContactMessageResponse,
    responses={
        404: {"model": ErrorResponse, "description": "Message not found"},
    },
)
def admin_get_message(
    message_id: str,
    session: SessionDep,
    admin: AdminDep,
):
    """Get full contact message details."""
    msg = contact_service.get_message_by_id(session, message_id)
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Contact message with id={message_id} not found",
                }
            },
        )
    return ContactMessageResponse(
        id=msg.id,
        name=msg.name,
        email=msg.email,
        subject=msg.subject,
        message=msg.message,
        created_at=msg.created_at,
    )


@router.delete(
    "/api/admin/contact-messages/{message_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={
        404: {"model": ErrorResponse, "description": "Message not found"},
    },
)
def admin_delete_message(
    message_id: str,
    session: SessionDep,
    admin: AdminDep,
):
    """Delete a contact message."""
    deleted = contact_service.delete_message(session, message_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Contact message with id={message_id} not found",
                }
            },
        )
```

- [ ] **Step 8: Register routers in `backend/app/main.py`**

Add imports:
```python
from app.api import contact as contact_router
from app.api.admin import contact_messages as admin_contact_messages
```

Add after existing `app.include_router(admin_orders.router)`:
```python
app.include_router(contact_router.router)
app.include_router(admin_contact_messages.router)
```

- [ ] **Step 9: Run backend to verify tables and endpoints**

Run: `cd backend && python -c "from app.models.contact import ContactMessage; from app.db import create_db_and_tables; create_db_and_tables(); print('OK')"`
Expected: `OK` — table created without errors

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: add contact message backend (model, API, admin endpoints)

Add ContactMessage SQLModel, public POST /api/contact endpoint,
admin GET/DELETE endpoints for managing contact inquiries.

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 3: Contact Page + Admin Messages UI

**Files:**
- Create: `frontend/src/routes/Contact.tsx`
- Create: `frontend/src/routes/admin/ContactMessages.tsx`
- Modify: `frontend/src/services/api.ts` (add contact + admin contact functions)

**Interfaces:**
- Consumes: `POST /api/contact` (created in Task 2), `GET /api/admin/contact-messages`, `DELETE /api/admin/contact-messages/{id}`
- Produces: Contact form page, admin messages page, API service functions

- [ ] **Step 1: Add API functions to `frontend/src/services/api.ts`**

Add after the existing `Admin Products` section (around line 233):

```typescript
// Contact
export const submitContactForm = (data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) => request<{ id: string; name: string; email: string; subject: string; message: string; created_at: string }>(
  '/contact', { method: 'POST', body: data }
);

// Admin Contact Messages
export const adminGetContactMessages = () =>
  request<Array<{ id: string; name: string; email: string; subject: string; created_at: string }>>('/admin/contact-messages');

export const adminGetContactMessage = (id: string) =>
  request<{ id: string; name: string; email: string; subject: string; message: string; created_at: string }>(`/admin/contact-messages/${id}`);

export const adminDeleteContactMessage = (id: string) =>
  request<void>(`/admin/contact-messages/${id}`, { method: 'DELETE' });
```

- [ ] **Step 2: Create `frontend/src/routes/Contact.tsx`**

```tsx
import { useState } from 'react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import * as api from '../services/api';
import { ApiError } from '../services/api';

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.submitContactForm(formData);
      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Something went wrong. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mb-6 inline-flex items-center justify-center w-16 h-16 border border-gold-soft/50" style={{ borderRadius: '2px' }}>
          <span className="text-gold text-2xl">✓</span>
        </div>
        <h1 className="mb-4 font-display text-3xl font-semibold text-cream">Message Sent!</h1>
        <p className="mb-8 text-base text-muted font-body">
          Thank you for reaching out. We have received your message and will get back to you within 24 hours.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="btn-secondary py-3 px-8 text-sm"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Get in Touch</h1>
        <p className="text-base text-muted font-body">
          Have a question, feedback, or need assistance? We are here to help.
        </p>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        {/* ─── Contact Form ─────────────────────────── */}
        <div>
          {submitError && (
            <div className="mb-6 rounded-sm border border-red-800 bg-red-900/20 p-4">
              <p className="text-sm text-red-400 font-body">{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Name"
              name="name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name}
              placeholder="Your full name"
              required
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              error={errors.email}
              placeholder="your@email.com"
              required
            />

            <Input
              label="Subject"
              name="subject"
              value={formData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              error={errors.subject}
              placeholder="How can we help?"
              required
            />

            <div>
              <label className="mb-1.5 block text-xs font-body font-medium uppercase tracking-wider text-muted">
                Message *
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Tell us more about your inquiry..."
                rows={5}
                className={`input-field resize-y ${errors.message ? 'text-red-400 border-red-500' : ''}`}
                aria-invalid={!!errors.message}
                required
              />
              {errors.message && (
                <p className="mt-1 text-xs text-red-400 font-body">{errors.message}</p>
              )}
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Sending...' : 'Send Message'}
            </Button>
          </form>
        </div>

        {/* ─── Contact Details ─────────────────────────── */}
        <div>
          <h2 className="mb-6 font-display text-xl font-semibold text-cream">Contact Information</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Address</h3>
                <p className="text-sm text-muted font-body">Lahore, Pakistan</p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Phone</h3>
                <p className="text-sm text-muted font-body">+92 300 1234567</p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Email</h3>
                <p className="text-sm text-muted font-body">info@alnoorperfumes.com</p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Hours</h3>
                <p className="text-sm text-muted font-body">Monday – Saturday, 10 AM – 7 PM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
```

- [ ] **Step 3: Create `frontend/src/routes/admin/ContactMessages.tsx`**

```tsx
import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import * as api from '../../services/api';
import { ApiError } from '../../services/api';

interface MessageSummary {
  id: string;
  name: string;
  email: string;
  subject: string;
  created_at: string;
}

interface MessageDetail extends MessageSummary {
  message: string;
}

const ContactMessages = () => {
  const [messages, setMessages] = useState<MessageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMsg, setSelectedMsg] = useState<MessageDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.adminGetContactMessages();
      setMessages(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load messages');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleView = async (id: string) => {
    setDetailLoading(true);
    try {
      const data = await api.adminGetContactMessage(id);
      setSelectedMsg(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load message details');
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      await api.adminDeleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMsg?.id === id) setSelectedMsg(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to delete message');
      }
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-semibold text-cream">Contact Messages</h1>
        </div>

        {error && (
          <div className="rounded-sm border border-red-800 bg-red-900/20 p-4">
            <p className="text-sm text-red-400 font-body">{error}</p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Messages List */}
          <div>
            {loading ? (
              <LoadingSpinner />
            ) : messages.length === 0 ? (
              <EmptyState message="No contact messages yet." />
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => handleView(msg.id)}
                    className={`w-full rounded-sm border p-4 text-left transition-colors ${
                      selectedMsg?.id === msg.id
                        ? 'border-gold bg-gold-soft/10'
                        : 'border-gold-soft/30 bg-ink-raised hover:border-gold-soft/60'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium text-cream font-body">{msg.name}</span>
                      <span className="text-xs text-muted font-body">{formatDate(msg.created_at)}</span>
                    </div>
                    <p className="text-xs text-muted font-body mb-1">{msg.email}</p>
                    <p className="text-sm text-gold font-body truncate">{msg.subject}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Message Detail */}
          <div>
            {detailLoading ? (
              <LoadingSpinner />
            ) : selectedMsg ? (
              <div className="rounded-sm border border-gold-soft/30 bg-ink-raised p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-cream">Message Details</h2>
                  <button
                    onClick={() => handleDelete(selectedMsg.id)}
                    className="btn-danger py-1.5 px-3 text-xs"
                  >
                    Delete
                  </button>
                </div>

                <div className="mb-4 space-y-2 text-sm">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted font-body">From</span>
                    <p className="text-cream font-body">{selectedMsg.name}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted font-body">Email</span>
                    <p className="text-cream font-body">{selectedMsg.email}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted font-body">Subject</span>
                    <p className="text-gold font-body">{selectedMsg.subject}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted font-body">Date</span>
                    <p className="text-cream font-body">{formatDate(selectedMsg.created_at)}</p>
                  </div>
                </div>

                <div className="border-t border-gold-soft/30 pt-4">
                  <span className="mb-2 block text-xs uppercase tracking-wider text-muted font-body">Message</span>
                  <p className="text-sm text-muted font-body leading-relaxed whitespace-pre-wrap">
                    {selectedMsg.message}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-sm border border-gold-soft/30 bg-ink-raised p-6">
                <p className="text-center text-sm text-muted font-body">
                  Select a message to view its details.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ContactMessages;
```

- [ ] **Step 4: Verify frontend builds**

Run: `cd frontend && npx tsc --noEmit`
Expected: No TypeScript errors

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add contact form page and admin messages view

Add Contact.tsx page with validated form and success state.
Add admin ContactMessages.tsx with list/detail/delete functionality.
Add API functions for contact submission and admin message management.

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 4: Navigation Updates (Header + Footer + Admin Sidebar)

**Files:**
- Modify: `frontend/src/components/layout/Header.tsx` (add About link)
- Modify: `frontend/src/components/layout/Footer.tsx` (restructure into 4 columns)
- Modify: `frontend/src/components/layout/AdminLayout.tsx` (add Messages)

- [ ] **Step 1: Update `Header.tsx` — add "About" link after "Products"**

In the `navLinks` array (line 10-14), add `{ to: '/about', label: 'About' }` after Products:

```tsx
const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About' },
  { to: '/order-lookup', label: 'Track Order' },
];
```

- [ ] **Step 2: Update `Footer.tsx` — restructure into 4 columns**

Replace the existing grid with a 4-column layout:

```tsx
const Footer = () => {
  return (
    <footer className="border-t border-gold-soft bg-ink-raised">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div>
            <h3 className="mb-4 font-display text-lg tracking-display font-semibold text-gold">
              Al-Noor Perfumes
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Premium Arabian fragrances crafted with tradition and passion since 2024.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-xs font-body font-medium uppercase tracking-wider text-gold">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm text-muted">
              <li><a href="/" className="transition-colors hover:text-gold">Home</a></li>
              <li><a href="/products" className="transition-colors hover:text-gold">All Products</a></li>
              <li><a href="/order-lookup" className="transition-colors hover:text-gold">Track Order</a></li>
              <li><a href="/cart" className="transition-colors hover:text-gold">Shopping Cart</a></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="mb-4 text-xs font-body font-medium uppercase tracking-wider text-gold">
              Customer Service
            </h4>
            <ul className="space-y-3 text-sm text-muted">
              <li><a href="/about" className="transition-colors hover:text-gold">About Us</a></li>
              <li><a href="/contact" className="transition-colors hover:text-gold">Contact Us</a></li>
              <li><a href="/faq" className="transition-colors hover:text-gold">FAQ</a></li>
              <li><a href="/return-policy" className="transition-colors hover:text-gold">Return Policy</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mb-4 text-xs font-body font-medium uppercase tracking-wider text-gold">
              Legal
            </h4>
            <ul className="space-y-3 text-sm text-muted">
              <li><a href="/privacy" className="transition-colors hover:text-gold">Privacy Policy</a></li>
              <li><a href="/terms" className="transition-colors hover:text-gold">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Contact row */}
        <div className="mt-12 border-t border-gold-soft/30 pt-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-6 text-sm text-muted">
              <span className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                Lahore, Pakistan
              </span>
              <span className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                +92 300 1234567
              </span>
              <span className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                info@alnoorperfumes.com
              </span>
            </div>
          </div>
        </div>

        <div className="ornament mt-12 mb-6" />

        <p className="text-center text-xs text-muted">
          &copy; {new Date().getFullYear()} Al-Noor Perfumes. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
```

- [ ] **Step 3: Update `AdminLayout.tsx` — add "Messages" nav item**

Add to the `navItems` array (around line 10), after Orders:

```tsx
const navItems = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/contact-messages', label: 'Messages' },
  { to: '/admin/change-password', label: 'Settings' },
];
```

- [ ] **Step 4: Verify frontend builds**

Run: `cd frontend && npx tsc --noEmit`
Expected: No TypeScript errors

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: update navigation with trust pages links

Add About link to header nav. Restructure footer into 4-column
layout with Quick Links, Customer Service, Legal, and Contact info.
Add Messages link to admin sidebar.

Co-Authored-By: Claude <noreply@anthropic.com>"
```
