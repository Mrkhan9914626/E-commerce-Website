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
