import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';

function RevealSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const { ref, isRevealed } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  return (
    <div
      ref={ref}
      className={`reveal transition-all duration-700 ease-out ${
        isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* ─── Horizontal Accordion Card ───────────────────── */
type AccordionState = Record<string, boolean>;

function AccordionCard({
  id,
  number,
  title,
  expanded,
  onToggle,
  children,
}: {
  id: string;
  number: string;
  title: string;
  expanded: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`group border-l-2 transition-all duration-500 ease-out ${
        expanded
          ? 'border-gold bg-ink-raised'
          : 'border-gold-soft/15 bg-ink hover:border-gold-soft/40'
      }`}
      style={{ borderRadius: '2px' }}
    >
      <button
        onClick={() => onToggle(id)}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left md:px-10 md:py-6"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-5 md:gap-8">
          <span className="font-display text-sm font-semibold text-gold-soft/50 transition-colors duration-300 group-hover:text-gold-soft/80">
            {number}
          </span>
          <h3 className="font-display text-lg font-semibold text-cream transition-colors duration-300 group-hover:text-gold md:text-xl">
            {title}
          </h3>
        </div>

        {/* Chevron */}
        <svg
          className={`h-4 w-4 shrink-0 text-gold-soft transition-transform duration-500 ease-out ${
            expanded ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Expanded content */}
      <div
        className={`overflow-hidden transition-all duration-500 ease-out ${
          expanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="border-t border-gold-soft/10 px-6 pb-6 pt-5 md:px-10 md:pb-8 md:pt-6">
          <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-muted font-body md:text-base">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Data ─────────────────────────────────────────── */
const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    number: '01',
    title: 'Acceptance of Terms',
    content: (
      <>
        <p>
          By accessing or using the Al-Noor Perfumes website, you acknowledge that you have
          read, understood, and agree to be bound by these Terms of Service. If you do not
          agree with any part of these terms, please discontinue use of our services immediately.
        </p>
        <p className="mt-3">
          We reserve the right to update these terms at any time. Continued use of the site
          after changes constitutes acceptance of the new terms.
        </p>
      </>
    ),
  },
  {
    id: 'pricing',
    number: '02',
    title: 'Orders & Pricing',
    content: (
      <>
        <p>
          All prices displayed on our website are listed in Pakistani Rupees (PKR) and are
          inclusive of all applicable taxes. Prices are subject to change without prior notice.
        </p>
        <p className="mt-3">
          We reserve the right to refuse or cancel any order. In the event of a pricing error,
          we will contact you to confirm the correct price before proceeding with your order.
        </p>
      </>
    ),
  },
  {
    id: 'payment',
    number: '03',
    title: 'Payment',
    content: (
      <>
        <p>
          We currently accept Cash on Delivery (COD) as our sole payment method. Full payment
          is collected at the time of delivery. No advance payment or digital transaction is
          required to place an order.
        </p>
        <p className="mt-3">
          All payments are processed securely at your doorstep. We do not store or transmit
          any payment card or banking information through our website.
        </p>
      </>
    ),
  },
  {
    id: 'shipping',
    number: '04',
    title: 'Shipping & Delivery',
    content: (
      <>
        <p>
          We deliver across Pakistan. Delivery timelines vary by location:
        </p>
        <ul className="mt-2 list-inside list-disc space-y-1 pl-4 marker:text-gold-soft/60">
          <li>Major cities: 2–4 business days</li>
          <li>Regional areas: 4–7 business days</li>
          <li>Remote locations: may vary</li>
        </ul>
        <p className="mt-3">
          Risk of loss and title for products pass to you upon delivery. We are not
          responsible for delays caused by circumstances beyond our control.
        </p>
      </>
    ),
  },
  {
    id: 'returns',
    number: '05',
    title: 'Returns & Refunds',
    content: (
      <>
        <p>
          Our 7-day return policy applies to all eligible items. Products must be unused
          and in their original packaging to qualify for a return or exchange.
        </p>
        <p className="mt-3">
          Please see our{' '}
          <a href="/return-policy" className="text-gold underline decoration-gold-soft/30 underline-offset-2 transition-colors hover:decoration-gold-soft/70">
            Return Policy
          </a>{' '}
          for full details on eligibility, process, and timelines.
        </p>
      </>
    ),
  },
  {
    id: 'liability',
    number: '06',
    title: 'Limitation of Liability',
    content: (
      <>
        <p>
          Al-Noor Perfumes shall not be liable for any indirect, incidental, special,
          consequential, or punitive damages arising out of or relating to the use of our
          products or website, whether based on warranty, contract, tort, or any other legal theory.
        </p>
        <p className="mt-3">
          Our total liability is limited to the purchase price of the product in question.
          This limitation applies to the fullest extent permitted by applicable law.
        </p>
      </>
    ),
  },
  {
    id: 'governing',
    number: '07',
    title: 'Governing Law',
    content: (
      <>
        <p>
          These Terms of Service are governed by and construed in accordance with the laws
          of the Islamic Republic of Pakistan.
        </p>
        <p className="mt-3">
          Any disputes arising from these terms shall be subject to the exclusive jurisdiction
          of the courts in Charsadda, Khyber Pakhtunkhwa, Pakistan.
        </p>
      </>
    ),
  },
  {
    id: 'contact',
    number: '08',
    title: 'Contact',
    content: (
      <>
        <p>
          If you have any questions, concerns, or requests regarding these Terms of Service,
          we welcome you to reach out to us directly.
        </p>
        <div className="mt-5 flex flex-wrap gap-4">
          <a
            href="mailto:alnoorperfume9@gmail.com"
            className="inline-flex items-center gap-2 border border-gold-soft/20 px-5 py-3 text-sm transition-all duration-300 hover:border-gold-soft/50"
            style={{ borderRadius: '2px' }}
          >
            <span className="text-gold-soft text-xs" aria-hidden="true">◆</span>
            <span className="text-muted hover:text-gold transition-colors duration-200">
              alnoorperfume9@gmail.com
            </span>
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 border border-gold-soft/20 px-5 py-3 text-sm transition-all duration-300 hover:border-gold-soft/50"
            style={{ borderRadius: '2px' }}
          >
            <span className="text-gold-soft text-xs" aria-hidden="true">◆</span>
            <span className="text-muted hover:text-gold transition-colors duration-200">
              Contact Form
            </span>
          </Link>
        </div>
      </>
    ),
  },
];

const Terms = () => {
  const [openSections, setOpenSections] = useState<AccordionState>({});

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="w-full max-w-full overflow-x-hidden">
      {/* ─── Hero: Editorial Split ────────────────────── */}
      <section className="relative min-h-[85dvh] overflow-hidden bg-ink">
        {/* Diamond lattice */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          aria-hidden="true"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E\")",
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative mx-auto grid min-h-[85dvh] max-w-7xl grid-cols-1 items-center gap-12 px-4 pt-32 pb-20 sm:px-6 lg:px-8 lg:grid-cols-2">
          {/* Left: Copy */}
          <div className="z-10 max-w-xl">
            <div className="mb-8 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
              <span className="text-xs font-body font-medium uppercase tracking-widest text-gold-soft">
                Legal
              </span>
            </div>

            {/* H1 — wide container guarantees 2-3 line flow */}
            <div className="max-w-4xl">
              <h1 className="font-display text-5xl font-semibold leading-tight text-cream md:text-6xl lg:text-7xl">
                Our{' '}
                <span className="text-gold">Terms,</span>{' '}
                Made Clear.
              </h1>
            </div>

            <p className="mt-6 text-base leading-relaxed text-muted font-body">
              We believe in straightforward agreements. Read on to understand the terms
              that govern your use of Al-Noor Perfumes and our services.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <span className="text-xs font-body uppercase tracking-widest text-muted">
                Last updated: July 2026
              </span>
              <span className="h-px w-8 bg-gold-soft/30" aria-hidden="true" />
              <span className="text-xs font-body text-muted">
                8 sections
              </span>
            </div>
          </div>

          {/* Right: Atmospheric visual with negative space */}
          <div className="relative hidden h-full min-h-[60dvh] items-center justify-center lg:flex">
            {/* Ambient glow */}
            <div className="absolute inset-0" aria-hidden="true">
              <div className="absolute left-1/4 top-1/3 h-96 w-96 rounded-full bg-gold/[0.04] blur-3xl" />
              <div className="absolute right-0 bottom-1/4 h-64 w-64 rounded-full bg-gold/[0.03] blur-2xl" />
            </div>

            {/* Large numeral art */}
            <div className="relative flex items-center justify-center" aria-hidden="true">
              <span className="font-display text-[16rem] font-bold leading-none text-cream/[0.02] select-none">
                T
              </span>
              {/* Floating legal icons */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="grid grid-cols-2 gap-8 opacity-40">
                  <span className="font-display text-2xl text-gold-soft/30 rotate-[-8deg]">§</span>
                  <span className="font-display text-3xl text-gold-soft/20 rotate-[4deg] mt-12">⚖</span>
                  <span className="font-display text-2xl text-gold-soft/25 rotate-[6deg] -mt-8">¶</span>
                  <span className="font-display text-3xl text-gold-soft/20 rotate-[-4deg] mt-4">©</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Interest: Horizontal Accordion Stack ──────── */}
      <section className="relative overflow-hidden bg-ink-raised py-32 md:py-48">
        {/* Background micro-texture */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.03]" aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0L40 20L20 40L0 20Z' stroke='rgba(212,175,90,0.06)' fill='none' stroke-width='0.4'/%3E%3C/svg%3E\")",
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="mb-16">
              <span className="text-xs font-body font-medium uppercase tracking-widest text-gold-soft">
                The Agreement
              </span>
              <h2 className="mt-3 font-display text-3xl font-semibold text-cream md:text-4xl">
                Everything You Need to Know
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted font-body">
                Tap each section to expand. We have written every clause in plain language
                so there are no surprises.
              </p>
            </div>
          </RevealSection>

          <div className="space-y-px">
            {TERMS_SECTIONS.map((section) => (
              <RevealSection key={section.id}>
                <AccordionCard
                  id={section.id}
                  number={section.number}
                  title={section.title}
                  expanded={!!openSections[section.id]}
                  onToggle={toggleSection}
                >
                  {section.content}
                </AccordionCard>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Desire: Quote / Philosophy ────────────────── */}
      <section className="relative overflow-hidden bg-ink py-24 md:py-36">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          aria-hidden="true"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3C/svg%3E\")",
            backgroundSize: '60px 60px',
          }}
        />

        <RevealSection className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 h-px w-16 bg-gold-soft/40" aria-hidden="true" />

          <span className="font-display text-6xl leading-none text-gold-soft/20 select-none" aria-hidden="true">
            &ldquo;
          </span>

          <blockquote className="-mt-6 font-display text-2xl leading-relaxed text-cream md:text-3xl">
            Trust is built on clarity. Every word in our terms exists to protect
            both you and the quality of the experience we deliver.
          </blockquote>

          <div className="mx-auto mt-8 h-px w-12 bg-gold-soft/30" aria-hidden="true" />

          <cite className="mt-6 block not-italic">
            <span className="block text-sm font-semibold text-gold font-display">
              Al-Noor Perfumes
            </span>
            <span className="block text-xs text-muted font-body mt-1">
              Charsadda, Pakistan
            </span>
          </cite>
        </RevealSection>
      </section>

      {/* ─── Infinite Marquee (Trust Pillars) ──────────── */}
      <section className="relative overflow-hidden border-y border-gold-soft/10 bg-ink-raised py-12">
        <div className="flex animate-marquee gap-14 whitespace-nowrap">
          {[...Array(2)].flatMap((_, i) =>
            ['Fair Pricing', 'COD Available', 'Free Delivery', '7-Day Returns', 'Authentic', 'Handcrafted', 'Secure', 'Pakistani Roots'].map(
              (item) => (
                <span
                  key={`${item}-${i}`}
                  className="font-display text-lg font-semibold tracking-wide text-cream/25 transition-colors duration-300 hover:text-gold-soft/60 md:text-xl"
                >
                  {item}
                </span>
              ),
            ),
          )}
        </div>
      </section>

      {/* ─── Action: CTA ────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-24 md:py-32">
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <RevealSection>
            <h2 className="font-display text-3xl font-semibold text-cream md:text-4xl">
              Questions About Our Terms?
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted font-body">
              We are here to help. Whether it is a question about an order or
              clarification on a policy, do not hesitate to reach out.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/contact"
                className="btn-primary py-4 px-8 text-sm"
              >
                Contact Us
              </Link>
              <Link
                to="/products"
                className="btn-secondary py-4 px-8 text-sm"
              >
                Shop Collection
              </Link>
            </div>

            {/* Quick links */}
            <div className="mx-auto mt-16 flex max-w-md flex-wrap justify-center gap-x-8 gap-y-3 text-xs text-muted font-body">
              <Link to="/privacy" className="uppercase tracking-wider transition-colors hover:text-gold">
                Privacy Policy
              </Link>
              <Link to="/return-policy" className="uppercase tracking-wider transition-colors hover:text-gold">
                Return Policy
              </Link>
              <Link to="/faq" className="uppercase tracking-wider transition-colors hover:text-gold">
                FAQ
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>
    </main>
  );
};

export default Terms;
