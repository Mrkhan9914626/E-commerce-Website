import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';
import * as api from '../services/api';
import type { ProductSummary } from '../services/api';

const Home = () => {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load products');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div>
      {/* ─── Hero Section ─────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-28 md:py-36">
        {/* Lattice background pattern — marketing surface only */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E")`,
            backgroundSize: '60px 60px',
          }}
        />
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gold/3 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          {/* Hero Image */}
          <div className="mb-8 flex justify-center">
            <img
              src="/hero-logo.png"
              alt="Al-Noor Perfumes"
              className="h-32 w-auto object-contain drop-shadow-[0_0_30px_rgba(212,175,90,0.3)]"
            />
          </div>
          <div className="mb-8 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
            <span className="text-gold-soft text-xs uppercase tracking-widest font-body font-medium">Royal Edition</span>
          </div>
          <h1 className="mb-6 font-display text-display-1 md:text-7xl font-semibold text-cream leading-tight">
            Al-Noor
            <br />
            <span className="text-gold">Perfumes</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-base text-muted md:text-lg font-body font-light leading-relaxed">
            Discover the essence of Arabian luxury. Premium fragrances and attars,
            crafted with tradition and passion.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              to="/products"
              className="btn-primary py-4 px-10 text-sm"
            >
              Explore Collection
            </Link>
            <Link
              to="/order-lookup"
              className="btn-secondary py-4 px-10 text-sm"
            >
              Track Order
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Section Divider ──────────────────────────── */}
      <div className="section-divider" />

      {/* ─── Featured Products ────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-1 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
              The Collection
            </p>
            <h2 className="font-display text-display-2 font-semibold text-cream">
              Our Fragrances
            </h2>
          </div>
          <Link
            to="/products"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-body font-medium uppercase tracking-wider text-gold hover:text-gold-300 transition-colors"
          >
            View All
            <span className="text-xs ml-1">→</span>
          </Link>
        </div>
        <ProductGrid
          products={products}
          loading={loading}
          error={error}
          onRetry={fetchProducts}
        />
        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/products"
            className="btn-secondary py-3 px-8 text-sm"
          >
            View All Products
          </Link>
        </div>
      </section>

      {/* ─── Section Divider ──────────────────────────── */}
      <div className="section-divider" />

      {/* ─── Features Section ─────────────────────────── */}
      <section className="bg-ink-raised py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="mb-1 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
              Why Choose Us
            </p>
            <h2 className="font-display text-display-2 font-semibold text-cream">
              The Al-Noor Difference
            </h2>
          </div>
          <div className="grid gap-px bg-gold-soft/10 md:grid-cols-3">
            <div className="bg-ink-raised p-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center w-12 h-12 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
                <span className="text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-lg font-semibold text-cream tracking-display">
                Pure Ingredients
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Hand-selected ingredients from around the world, sourced directly from trusted suppliers.
              </p>
            </div>
            <div className="bg-ink-raised p-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center w-12 h-12 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
                <span className="text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-lg font-semibold text-cream tracking-display">
                Free Delivery
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Free shipping on all orders over Rs. 5,000 anywhere in Pakistan.
              </p>
            </div>
            <div className="bg-ink-raised p-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center w-12 h-12 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
                <span className="text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-lg font-semibold text-cream tracking-display">
                Cash on Delivery
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Pay when you receive. No advance payment needed for your convenience.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
