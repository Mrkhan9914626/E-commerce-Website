import { useScrollReveal } from '../hooks/useScrollReveal';
import { Link } from 'react-router-dom';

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

function ContentSection({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <RevealSection>
        <div className="group relative border-l border-gold-soft/20 pl-8 transition-all duration-500 hover:border-gold-soft/50 md:pl-12">
          {/* Floating number */}
          <span className="font-display absolute -left-3 -top-1 text-[0.625rem] font-semibold text-gold-soft/40 transition-all duration-500 group-hover:text-gold-soft/70 md:-left-4 md:text-xs">
            {number}
          </span>

          <h2 className="mb-6 font-display text-2xl font-semibold text-cream transition-colors duration-300 group-hover:text-gold md:text-3xl">
            {title}
          </h2>

          <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-muted font-body md:text-base">
            {children}
          </div>
        </div>
      </RevealSection>
    </section>
  );
}

const SECTIONS = [
  {
    id: 'information',
    number: '01',
    title: 'Information We Collect',
    description: 'What personal data we gather and why it is necessary for your orders.',
    content: (
      <>
        <p>When you place an order or interact with us, we collect only what is necessary to serve you:</p>
        <ul className="mt-3 list-inside list-disc space-y-1.5 pl-4 marker:text-gold-soft/60">
          <li>Your full name</li>
          <li>Email address</li>
          <li>Phone number</li>
          <li>Delivery address</li>
          <li>Order details</li>
        </ul>
        <p className="mt-4">
          We never request sensitive information such as your CNIC, banking credentials,
          or payment card details. All payments are collected in cash upon delivery.
        </p>
      </>
    ),
  },
  {
    id: 'usage',
    number: '02',
    title: 'How We Use Your Data',
    description: 'How your information serves your orders and experience with us.',
    content: (
      <>
        <p>Your information serves a single purpose: fulfilling your order and ensuring you have the best experience with us.</p>
        <ul className="mt-3 list-inside list-disc space-y-1.5 pl-4 marker:text-gold-soft/60">
          <li>Processing and delivering your orders</li>
          <li>Communicating with you about your order status</li>
          <li>Responding to your inquiries and support requests</li>
          <li>Improving our products and services</li>
        </ul>
        <p className="mt-4">
          We do not use your information for marketing purposes without your explicit consent.
          Your data is never sold, rented, or traded to third parties.
        </p>
      </>
    ),
  },
  {
    id: 'protection',
    number: '03',
    title: 'Data Protection',
    description: 'Security measures we take to safeguard your personal information.',
    content: (
      <>
        <p>
          We implement appropriate security measures to protect your personal information.
          Your data is stored securely and is only accessible to authorised personnel
          directly involved in processing your order.
        </p>
        <p className="mt-4">
          Information is shared with third parties only as necessary to fulfil your
          order — for example, sharing your delivery address with our courier partner.
          In such cases, we ensure the recipient handles your data with the same
          level of care we do.
        </p>
      </>
    ),
  },
  {
    id: 'rights',
    number: '04',
    title: 'Your Rights',
    description: 'Your full control over the data we hold about you.',
    content: (
      <>
        <p>You retain full control over your personal data at all times. Under applicable law, you have the right to:</p>
        <ul className="mt-3 list-inside list-disc space-y-1.5 pl-4 marker:text-gold-soft/60">
          <li>Request access to the personal data we hold about you</li>
          <li>Request correction of any inaccurate or incomplete data</li>
          <li>Request deletion of your data from our records</li>
          <li>Withdraw consent at any time where processing relies on your consent</li>
        </ul>
        <p className="mt-4">
          To exercise any of these rights, reach out to us through our{' '}
          <Link to="/contact" className="text-gold underline decoration-gold-soft/30 underline-offset-2 transition-colors duration-200 hover:decoration-gold-soft/70">
            Contact page
          </Link>
          . We will respond promptly and without unnecessary delay.
        </p>
      </>
    ),
  },
  {
    id: 'contact',
    number: '05',
    title: 'Get in Touch',
    description: 'Ways to reach us with questions or requests about your data.',
    content: (
      <>
        <p>
          If you have any questions, concerns, or requests regarding this Privacy Policy
          or how we handle your data, we welcome you to reach out.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <a
            href="mailto:alnoorperfume9@gmail.com"
            className="flex items-center gap-3 border border-gold-soft/20 bg-ink-raised px-5 py-4 text-sm transition-all duration-300 hover:border-gold-soft/50 hover:bg-ink"
            style={{ borderRadius: '2px' }}
          >
            <span className="text-gold-soft text-xs" aria-hidden="true">◆</span>
            <span className="text-muted hover:text-gold transition-colors duration-200">
              alnoorperfume9@gmail.com
            </span>
          </a>
          <Link
            to="/contact"
            className="flex items-center gap-3 border border-gold-soft/20 bg-ink-raised px-5 py-4 text-sm transition-all duration-300 hover:border-gold-soft/50 hover:bg-ink"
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

const Privacy = () => {
  return (
    <main className="w-full max-w-full overflow-x-hidden">
      {/* ─── Hero: Artistic Asymmetry ─────────────────── */}
      <section className="relative min-h-[80dvh] overflow-hidden bg-ink">
        {/* Diamond lattice pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          aria-hidden="true"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E\")",
            backgroundSize: '60px 60px',
          }}
        />

        {/* Right-side atmospheric glow */}
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-40" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-l from-gold/[0.08] via-transparent to-transparent" />
          <div className="absolute right-16 top-1/4 h-72 w-72 rounded-full bg-gold/[0.04] blur-3xl" />
          <div className="absolute right-32 bottom-1/4 h-56 w-56 rounded-full bg-gold/[0.03] blur-2xl" />
        </div>

        <div className="relative mx-auto flex min-h-[80dvh] max-w-7xl flex-col items-start justify-center px-4 pt-32 pb-20 sm:px-6 lg:px-8">
          {/* Legal badge */}
          <div className="mb-8 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
            <span className="text-xs font-body font-medium uppercase tracking-widest text-gold-soft">
              Legal
            </span>
          </div>

          {/* H1 — ultra-wide container, guaranteed 2-3 line flow */}
          <div className="max-w-4xl">
            <h1 className="font-display text-5xl font-semibold leading-tight text-cream md:text-6xl lg:text-7xl">
              Your Privacy,{' '}
              <span className="text-gold">Our Commitment.</span>
            </h1>
          </div>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted font-body">
            We believe in transparency. Read on to understand how we collect, use,
            and protect your personal information when you interact with Al-Noor Perfumes.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <span className="text-xs font-body uppercase tracking-widest text-muted">
              Last updated: July 2026
            </span>
            <span className="h-px w-8 bg-gold-soft/30" aria-hidden="true" />
            <span className="text-xs font-body text-muted">
              Reading time: 3 minutes
            </span>
          </div>
        </div>
      </section>

      {/* ─── Bento TOC Grid ───────────────────────────── */}
      <section className="relative overflow-hidden bg-ink-raised py-32 md:py-48">
        {/* Background shear */}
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

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="mb-16">
              <span className="text-xs font-body font-medium uppercase tracking-widest text-gold-soft">
                Overview
              </span>
              <h2 className="mt-3 font-display text-3xl font-semibold text-cream md:text-4xl">
                What This Policy Covers
              </h2>
            </div>
          </RevealSection>

          {/* Bento grid: 3 cols, grid-flow-dense, zero empty cells */}
          <div
            className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3"
            style={{ gridAutoFlow: 'dense' }}
          >
            {SECTIONS.map((section, i) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`group relative overflow-hidden bg-ink p-8 transition-all duration-500 hover:bg-ink-raised hover:z-10
                  ${i === 0 ? 'lg:col-span-2' : ''}
                  ${i === 4 ? 'lg:col-span-3' : ''}`}
              >
                {/* Hover glow */}
                <div className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true">
                  <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 0 1px rgba(212,175,90,0.25)' }} />
                </div>

                {/* Large numeral backdrop */}
                <span className="font-display absolute -right-4 -top-4 text-[5rem] font-bold leading-none text-gold/10 transition-all duration-500 group-hover:text-gold/20 md:text-[7rem]">
                  {section.number}
                </span>

                {/* Connector line */}
                <div className="mb-6 h-px w-12 bg-gold-soft/20 transition-all duration-500 group-hover:w-20 group-hover:bg-gold-soft/50" aria-hidden="true" />

                <h3 className="relative font-display text-xl font-semibold text-cream transition-colors duration-300 group-hover:text-gold">
                  {section.title}
                </h3>

                <p className="relative mt-3 text-sm leading-relaxed text-muted font-body">
                  {section.description}
                </p>

                {/* Arrow indicator */}
                <span className="relative mt-5 inline-flex items-center gap-2 text-xs font-body font-medium uppercase tracking-wider text-gold-soft opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-1">
                  Read section
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Content Sections ─────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-32 md:py-48">
        {/* Top gradient fade */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-ink-raised to-transparent" aria-hidden="true" />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-32 md:space-y-48">
            {SECTIONS.map((section) => (
              <ContentSection key={section.id} id={section.id} number={section.number} title={section.title}>
                {section.content}
              </ContentSection>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Trust / CTA ──────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink-raised py-24 md:py-32">
        <div className="pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3C/svg%3E\")",
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <RevealSection>
            <div className="mx-auto mb-8 h-px w-16 bg-gold-soft/40" aria-hidden="true" />

            <h2 className="font-display text-3xl font-semibold text-cream md:text-4xl">
              Your Data Matters to Us
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted font-body">
              We treat your personal information with the same care we put into crafting
              every fragrance. If you ever have questions, we are just a message away.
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

            {/* Trust indicators */}
            <div className="mx-auto mt-16 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="text-center">
                <p className="font-display text-2xl font-semibold text-gold">Encrypted</p>
                <p className="text-xs uppercase tracking-wider text-muted font-body">Cart Data</p>
              </div>
              <div className="text-center">
                <p className="font-display text-2xl font-semibold text-gold">No Tracking</p>
                <p className="text-xs uppercase tracking-wider text-muted font-body">Third-Party</p>
              </div>
              <div className="text-center">
                <p className="font-display text-2xl font-semibold text-gold">Your Data</p>
                <p className="text-xs uppercase tracking-wider text-muted font-body">Stays Yours</p>
              </div>
              <div className="text-center">
                <p className="font-display text-2xl font-semibold text-gold">Total</p>
                <p className="text-xs uppercase tracking-wider text-muted font-body">Transparency</p>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </main>
  );
};

export default Privacy;
