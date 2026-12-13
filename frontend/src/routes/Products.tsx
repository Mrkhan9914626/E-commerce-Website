import { useState, useEffect, useCallback } from 'react';
import ProductGrid from '../components/product/ProductGrid';
import * as api from '../services/api';
import type { ProductSummary } from '../services/api';

const PAGE_SIZE = 100;

const Products = () => {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getProducts(0, PAGE_SIZE);
      setProducts(data);
      setHasMore(data.length === PAGE_SIZE);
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

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = await api.getProducts(products.length, PAGE_SIZE);
      setProducts((current) => [...current, ...next]);
      setHasMore(next.length === PAGE_SIZE);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : 'Failed to load products');
    } finally {
      setLoadingMore(false);
    }
  };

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
      {hasMore && !loading && <button onClick={loadMore} disabled={loadingMore} className="btn-secondary mt-8 px-6 py-3">Load more products</button>}
    </div>
  );
};

export default Products;
