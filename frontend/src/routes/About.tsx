import { Link } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';

function RevealSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const { ref, isRevealed } = useScrollReveal<HTMLDivElement>();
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

function StatCard({ label, value }: { label: string; value: string }) {
  const { ref, isRevealed } = useScrollReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`reveal border border-gold-soft/20 bg-ink-raised p-6 text-center transition-all duration-500 hover:border-gold-soft/40`}
      style={{ borderRadius: '2px' }}
    >
      <p
        className={`font-display text-2xl font-semibold text-gold transition-all duration-700 delay-100 md:text-3xl ${
          isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs uppercase tracking-wider text-muted font-body">
        {label}
      </p>
    </div>
  );
}

const About = () => {
  return (
    <div>
      {/* ─── Hero / Asymmetric Split ───────────────────── */}
      <section className="relative min-h-[100dvh] overflow-hidden bg-ink">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://picsum.photos/seed/al-noor-perfume-oud-arabian/1600/900"
            alt=""
            className="h-full w-full object-cover opacity-60"
            aria-hidden="true"
          />
          {/* Deep gradient overlay — dark on hero for readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/70" />
        </div>

        {/* Diamond lattice pattern */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E")`,
            backgroundSize: '60px 60px',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto flex min-h-[100dvh] max-w-7xl flex-col items-start justify-center px-4 pt-24 pb-20 sm:px-6 lg:px-8 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Content */}
          <div className="max-w-xl lg:mr-12">
            <div className="mb-8 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
              <span className="text-xs font-body font-medium uppercase tracking-widest text-gold-soft">
                Our Story
              </span>
            </div>
            <h1 className="mb-6 font-display text-5xl font-semibold leading-tight text-cream md:text-6xl lg:text-7xl">
              Crafted in Tradition.{' '}
              <span className="text-gold">Worn as Art.</span>
            </h1>
            <p className="mb-10 max-w-lg text-base leading-relaxed text-muted font-body">
              Discover the passion behind Al-Noor Perfumes, where centuries-old
              Middle Eastern perfumery meets modern luxury.
            </p>
            <Link
              to="/products"
              className="btn-primary inline-block py-5 px-12 text-sm"
            >
              Shop Collection
            </Link>
          </div>

        </div>
      </section>

      {/* ─── Heritage + Stats / Split ─────────────────── */}
      <section className="relative overflow-hidden bg-ink-raised py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-5">
            {/* Left: Story */}
            <RevealSection className="lg:col-span-3">
              <h2 className="mb-6 font-display text-3xl font-semibold text-cream md:text-4xl">
                Our Heritage
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-muted font-body">
                <p>
                  Al-Noor Perfumes was born from a deep appreciation for the art
                  of Arabian fragrances. A tradition that has thrived for
                  centuries in the bustling bazaars and royal courts of the
                  Middle East.
                </p>
                <p>
                  Our founder, inspired by the rich olfactory heritage of the
                  region, set out to create a brand that honours these timeless
                  traditions while embracing modern refinement. Each fragrance is
                  carefully composed using the finest ingredients sourced from
                  around the world.
                </p>
                <p>
                  Based in Charsadda, Pakistan, we take pride in bringing you
                  premium perfumes and attars that capture the essence of luxury
                  without the premium price tag. Every bottle we sell is a
                  promise of quality, authenticity, and warmth.
                </p>
              </div>
            </RevealSection>

            {/* Right: Stats */}
            <div className="grid grid-cols-2 gap-4 lg:col-span-2">
              <StatCard label="Established" value="2024" />
              <StatCard label="Based In" value="Charsadda" />
              <StatCard label="Fragrances" value="50+" />
              <StatCard label="Delivery" value="All Pakistan" />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Craft / Visual Collage Spread ────────────── */}
      <section className="relative overflow-hidden bg-ink py-20 md:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left: Story + inline image typography */}
            <RevealSection>
              <h2 className="mb-6 font-display text-3xl font-semibold leading-tight text-cream md:text-4xl lg:text-5xl">
                The Art of{' '}
                <span className="text-gold">Perfumery</span>{' '}
                <span className="inline-block h-8 w-20 rounded-full align-middle bg-cover bg-center md:h-10 md:w-24" style={{ backgroundImage: 'url(https://res.cloudinary.com/nvyfjfhb/image/upload/f_auto,q_auto/al-noor-perfumes/combined-pic.png)' }} />
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-muted font-body">
                <p>
                  Every fragrance born in our atelier is a tribute to the
                  ancient craft of Arabian perfumery. From the sun-scorched
                  frankincense groves of Oman to the rose fields of Taif.
                </p>
                <p>
                  We source the world&rsquo;s finest ingredients &mdash; pure
                  Oud, delicate saffron, amber-aged for decades &mdash; and
                  blend them using techniques perfected over centuries.
                </p>
              </div>
              {/* Trust marquee */}
              <div className="mt-10 overflow-hidden">
                <p className="text-xs font-body font-medium uppercase tracking-widest text-muted">
                  Ingredients sourced from
                </p>
                <div className="mt-3 flex animate-marquee gap-10 whitespace-nowrap">
                  {[...Array(2)].flatMap((_, i) =>
                    ['Oman', 'India', 'France', 'Morocco', 'Türkiye', 'Somalia', 'Bhutan'].map((place) => (
                      <span
                        key={`${place}-${i}`}
                        className="font-display text-lg font-semibold tracking-wide text-cream/30 md:text-xl"
                      >
                        {place}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </RevealSection>

            {/* Right: Full-bleed collage image with scroll-reveal */}
            <RevealSection>
              <div className="group relative overflow-hidden" style={{ borderRadius: '2px' }}>
                <img
                  src="https://res.cloudinary.com/nvyfjfhb/image/upload/f_auto,q_auto/al-noor-perfumes/combined-pic.png"
                  alt="Al-Noor Perfumes collage of ingredients, bottles, and Arabian artistry"
                  loading="lazy"
                  className="h-full w-full scale-100 object-cover transition-all duration-700 ease-out group-hover:scale-105"
                />
                {/* Diamond-lattice overlay */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.15)' fill='none' stroke-width='0.5'/%3E%3C/svg%3E")`,
                    backgroundSize: '60px 60px',
                  }}
                  aria-hidden="true"
                />
                {/* Bottom gradient fade */}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-xs font-body font-medium uppercase tracking-widest text-gold-soft">
                    Hand-curated ingredients from around the globe
                  </p>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ─── Founder Philosophy / Full-width Quote ────── */}
      <section className="relative overflow-hidden bg-ink-raised py-24 md:py-32">
        {/* Diamond lattice */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E")`,
            backgroundSize: '60px 60px',
          }}
          aria-hidden="true"
        />

        <RevealSection className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto mb-8 h-px w-16 bg-gold-soft/40" aria-hidden="true" />
          <blockquote className="mb-8 font-display text-2xl leading-relaxed text-cream md:text-3xl">
            &ldquo;Every bottle holds a story. Of spice routes and royal courts,
            of sandalwood aged for decades and roses picked at dawn. We are not
            makers of perfume. We are keepers of tradition.&rdquo;
          </blockquote>
          <div className="mx-auto mb-2 h-px w-12 bg-gold-soft/30" aria-hidden="true" />
          <cite className="not-italic">
            <span className="block text-sm font-semibold text-gold font-display">
              Al-Noor Perfumes
            </span>
            <span className="block text-xs text-muted font-body">
              Charsadda, Pakistan
            </span>
          </cite>
        </RevealSection>
      </section>

      {/* ─── CTA ──────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <RevealSection>
            <h2 className="mb-4 font-display text-3xl font-semibold text-cream md:text-4xl">
              Experience Al-Noor
            </h2>
            <p className="mb-8 text-base text-muted font-body">
              Explore our collection and find your signature scent.
            </p>
            <Link
              to="/products"
              className="btn-primary inline-block py-4 px-10 text-sm"
            >
              Shop Collection
            </Link>
          </RevealSection>

          {/* Trust pillars */}
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-gold">100%</p>
              <p className="text-xs uppercase tracking-wider text-muted font-body">Authentic</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-gold">Free</p>
              <p className="text-xs uppercase tracking-wider text-muted font-body">Delivery</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-gold">COD</p>
              <p className="text-xs uppercase tracking-wider text-muted font-body">Available</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-gold">Easy</p>
              <p className="text-xs uppercase tracking-wider text-muted font-body">Returns</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
