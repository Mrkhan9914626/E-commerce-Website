import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';
import LoadingSpinner from '../components/ui/LoadingSpinner';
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
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-gold-900 py-24">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.15\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        }} />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-6 text-6xl">🪔</div>
          <h1 className="mb-4 font-display text-4xl font-bold text-cream-50 md:text-6xl">
            Al-Noor Perfumes
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-cream-200 md:text-xl">
            Discover the essence of Arabian luxury. Premium fragrances and attars,
            crafted with tradition and passion.
          </p>
          <Link to="/products" className="btn-primary inline-block text-lg">
            Explore Collection
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-charcoal-800">Our Collection</h2>
          <Link to="/products" className="text-sm font-medium text-gold-600 hover:text-gold-700">
            View All →
          </Link>
        </div>
        <ProductGrid
          products={products}
          loading={loading}
          error={error}
          onRetry={fetchProducts}
        />
      </section>

      {/* Features Section */}
      <section className="bg-cream-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-3 text-3xl">🌿</div>
              <h3 className="mb-2 font-display text-lg font-semibold text-charcoal-800">
                Pure Ingredients
              </h3>
              <p className="text-sm text-charcoal-500">
                Hand-selected ingredients from around the world.
              </p>
            </div>
            <div className="text-center">
              <div className="mb-3 text-3xl">📦</div>
              <h3 className="mb-2 font-display text-lg font-semibold text-charcoal-800">
                Free Delivery
              </h3>
              <p className="text-sm text-charcoal-500">
                Free shipping on orders over Rs. 5,000.
              </p>
            </div>
            <div className="text-center">
              <div className="mb-3 text-3xl">💳</div>
              <h3 className="mb-2 font-display text-lg font-semibold text-charcoal-800">
                Cash on Delivery
              </h3>
              <p className="text-sm text-charcoal-500">
                Pay when you receive your order.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
