import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';
import ReviewCard from '../components/review/ReviewCard';
import * as api from '../services/api';
import type { ProductSummary, ReviewResponse } from '../services/api';

const REVIEWS_PER_PAGE = 6;

const Home = () => {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [topSellers, setTopSellers] = useState<ProductSummary[]>([]);
  const [topSellersLoading, setTopSellersLoading] = useState(true);

  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [reviewPage, setReviewPage] = useState(0);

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

  const fetchTopSellers = useCallback(async () => {
    setTopSellersLoading(true);
    try {
      const data = await api.getTopSellers(5);
      setTopSellers(data);
    } catch {
      // Silent fail — top sellers is a bonus section
      setTopSellers([]);
    } finally {
      setTopSellersLoading(false);
    }
  }, []);

  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    setReviewsError(null);
    try {
      const data = await api.getReviews();
      setReviews(data);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setReviewsError(err.message);
      } else {
        setReviewsError('Failed to load reviews');
      }
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchTopSellers();
    fetchReviews();
  }, [fetchProducts, fetchTopSellers, fetchReviews]);

  const paginatedReviews = reviews.slice(
    0,
    REVIEWS_PER_PAGE * (reviewPage + 1),
  );
  const hasMoreReviews = paginatedReviews.length < reviews.length;

  return (
    <div>
      {/* ─── Hero Section ─────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-32 md:py-44">
        {/* Hero background image */}
        <div className="absolute inset-0">
          <img
            src="https://res.cloudinary.com/nvyfjfhb/image/upload/f_auto,q_auto/al-noor-perfumes/hero-bg.jpg"
            alt=""
            className="h-full w-full object-cover"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/70 to-ink/80" />
        </div>
        {/* Lattice overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E")`,
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-8 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
            <span className="text-gold-soft text-xs uppercase tracking-widest font-body font-medium">Royal Edition</span>
          </div>
          <h1 className="mb-6 font-display text-5xl md:text-display-hero font-bold text-cream leading-none tracking-display">
            Al-Noor
            <br />
            <span className="text-gold">Perfumes</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-base text-muted md:text-lg font-body font-light leading-relaxed">
            Discover the essence of Arabian luxury. Premium fragrances and attars,
            crafted with tradition and passion.
          </p>
          <Link
            to="/products"
            className="btn-primary py-5 px-12 text-sm inline-block"
          >
            Explore Collection
          </Link>
        </div>
      </section>

      {/* ─── Section Divider ──────────────────────────── */}
      <div className="section-divider" />

      {/* ─── Featured Products ────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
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
            className="inline-flex items-center gap-1 text-sm font-body font-medium uppercase tracking-wider text-gold hover:text-gold-300 transition-colors"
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
      </section>

      {/* ─── Section Divider ──────────────────────────── */}
      <div className="section-divider" />

      {/* ─── Features Section ─────────────────────────── */}
      <section className="relative overflow-hidden bg-ink-raised py-24 md:py-32">
        {/* Lattice overlay — connective visual tissue with the hero */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E")`,
            backgroundSize: '60px 60px',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <p className="mb-2 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
              Why Choose Us
            </p>
            <h2 className="font-display text-display-2 font-semibold text-cream">
              The Al-Noor Difference
            </h2>
            <div className="mx-auto mt-5 h-px w-12 bg-gold-soft/40" aria-hidden="true" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="group relative border border-gold-soft/15 bg-ink p-10 text-center transition-all duration-500 hover:border-gold-soft/40 rounded-sharp">
              <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center">
                <div className="absolute inset-0 rotate-45 border border-gold-soft/25 bg-gradient-to-br from-gold-soft/[0.04] to-transparent transition-all duration-500 group-hover:rotate-[135deg] group-hover:scale-110 rounded-sharp" />
                <span className="relative text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-xl font-semibold text-cream tracking-display">
                Pure Ingredients
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Hand-selected ingredients from around the world, sourced directly from trusted suppliers.
              </p>
            </div>

            <div className="group relative border border-gold-soft/15 bg-ink p-10 text-center transition-all duration-500 hover:border-gold-soft/40 rounded-sharp">
              <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center">
                <div className="absolute inset-0 rotate-45 border border-gold-soft/25 bg-gradient-to-br from-gold-soft/[0.04] to-transparent transition-all duration-500 group-hover:rotate-[135deg] group-hover:scale-110 rounded-sharp" />
                <span className="relative text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-xl font-semibold text-cream tracking-display">
                Free Delivery
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Free shipping on all orders over Rs. 5,000 anywhere in Pakistan.
              </p>
            </div>

            <div className="group relative border border-gold-soft/15 bg-ink p-10 text-center transition-all duration-500 hover:border-gold-soft/40 rounded-sharp">
              <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center">
                <div className="absolute inset-0 rotate-45 border border-gold-soft/25 bg-gradient-to-br from-gold-soft/[0.04] to-transparent transition-all duration-500 group-hover:rotate-[135deg] group-hover:scale-110 rounded-sharp" />
                <span className="relative text-gold text-lg">◇</span>
              </div>
              <h3 className="mb-3 font-display text-xl font-semibold text-cream tracking-display">
                Cash on Delivery
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Pay when you receive. No advance payment needed for your convenience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section Divider ──────────────────────────── */}
      <div className="section-divider" />

      {/* ─── Top Sellers Section ────────────────────────── */}
      <section className="bg-ink py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-1 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
                Best of the Best
              </p>
              <h2 className="font-display text-display-2 font-semibold text-cream">
                Top Sellers
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-sm font-body font-medium uppercase tracking-wider text-gold hover:text-gold-300 transition-colors"
            >
              Shop All
              <span className="text-xs ml-1">→</span>
            </Link>
          </div>
          <ProductGrid
            products={topSellers}
            loading={topSellersLoading}
            error={null}
          />
          {!topSellersLoading && topSellers.length === 0 && (
            <p className="py-12 text-center text-sm text-muted">
              Best-selling data is being calculated. Check back soon.
            </p>
          )}
        </div>
      </section>

      {/* ─── Section Divider ──────────────────────────── */}
      <div className="section-divider" />

      {/* ─── Reviews Section ──────────────────────────── */}
      <section className="bg-ink-raised py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <p className="mb-2 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
              Testimonials
            </p>
            <h2 className="font-display text-display-2 font-semibold text-cream">
              What Our Customers Say
            </h2>
            <div className="mx-auto mt-5 h-px w-12 bg-gold-soft/40" aria-hidden="true" />
          </div>

          {reviewsLoading ? (
            <div className="flex items-center justify-center py-16">
              <svg className="h-6 w-6 animate-spin text-gold" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          ) : reviewsError ? (
            <p className="py-12 text-center text-sm text-muted">
              Unable to load reviews at this time.
            </p>
          ) : reviews.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">
              Reviews coming soon. Be the first to share your experience!
            </p>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {paginatedReviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
              {hasMoreReviews && (
                <div className="mt-10 text-center">
                  <button
                    onClick={() => setReviewPage((p) => p + 1)}
                    className="btn-secondary py-3 px-10 text-xs inline-flex items-center gap-2"
                  >
                    Show More Reviews
                    <span className="text-xs">↓</span>
                  </button>
                </div>
              )}
            </>
          )}

          {/* Write a Review CTA */}
          <div className="mt-12 text-center">
            <div className="ornament mb-6" />
            <p className="mb-4 text-sm text-muted">
              Have you tried our fragrances? We'd love to hear from you.
            </p>
            <Link
              to="/review"
              className="btn-primary py-3 px-8 text-xs inline-block"
            >
              Write a Review
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
