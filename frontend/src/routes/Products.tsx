import { useState, useEffect, useCallback } from 'react';
import ProductGrid from '../components/product/ProductGrid';
import * as api from '../services/api';
import type { ProductSummary } from '../services/api';

const Products = () => {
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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="mb-1 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
          Al-Noor Perfumes
        </p>
        <h1 className="font-display text-display-2 font-semibold text-cream">Our Collection</h1>
        <p className="mt-3 text-muted font-body font-light leading-relaxed max-w-2xl">
          Explore our range of premium Arabian fragrances. Each scent is crafted with the finest ingredients.
        </p>
      </div>
      <ProductGrid
        products={products}
        loading={loading}
        error={error}
        onRetry={fetchProducts}
      />
    </div>
  );
};

export default Products;
