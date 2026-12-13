import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import SizeVariantSelector from '../components/product/SizeVariantSelector';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import Button from '../components/ui/Button';
import { useCart } from '../hooks/useCart';
import * as api from '../services/api';
import type { ProductDetail as ProductDetailType, SizeVariant } from '../services/api';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<ProductDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<SizeVariant | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);
  const [addToCartError, setAddToCartError] = useState<string | null>(null);

  const fetchProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getProduct(id);
      setProduct(data);
      setSelectedVariant(null);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load product details');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Clears itself, and clears the timer if the page unmounts first.
  useEffect(() => {
    if (!addSuccess) return;
    const timer = setTimeout(() => setAddSuccess(false), 2000);
    return () => clearTimeout(timer);
  }, [addSuccess]);

  const handleAddToCart = async () => {
    if (!product || !selectedVariant) return;
    setAddingToCart(true);
    setAddSuccess(false);
    setAddToCartError(null);
    try {
      await addToCart(product.id, selectedVariant.id);
      setAddSuccess(true);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setAddToCartError(err.message);
      } else {
        setAddToCartError('Failed to add item to cart. Please try again.');
      }
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;
  if (error) return <div className="mx-auto max-w-7xl px-4 py-8"><ErrorMessage message={error} onRetry={fetchProduct} /></div>;
  if (!product) return <div className="mx-auto max-w-7xl px-4 py-8"><ErrorMessage message="Product not found" /></div>;

  // Availability is per size now: the button reflects the selected variant,
  // falling back to the product as a whole before one is chosen.
  const outOfStock = selectedVariant ? !selectedVariant.in_stock : !product.in_stock;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-10 flex items-center gap-2 text-sm font-body text-muted">
        <Link to="/products" className="hover:text-gold transition-colors uppercase tracking-wider text-xs font-medium">
          Products
        </Link>
        <span className="text-gold-soft mx-1">/</span>
        <span className="text-cream">{product.name}</span>
      </nav>

      <div className="grid gap-12 md:grid-cols-2">
        {/* Image */}
        <div className="overflow-hidden bg-ink-raised border border-gold-soft/20" style={{ borderRadius: '3px' }}>
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-6xl text-gold-soft/30">◆</div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center">
          <p className="mb-2 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
            Premium Fragrance
          </p>
          <h1 className="mb-4 font-display text-display-1 font-semibold text-cream">
            {product.name}
          </h1>

          <p className="mb-3 text-sm text-muted font-body">
            {selectedVariant
              ? selectedVariant.in_stock
                ? selectedVariant.low_stock
                  ? 'Only a few left in this size'
                  : 'In stock'
                : 'This size is sold out'
              : product.in_stock
                ? 'In stock'
                : 'Out of Stock'}
          </p>

          {product.description && (
            <p className="mb-8 text-base text-muted font-body font-light leading-relaxed">{product.description}</p>
          )}

          <div className="ornament mb-8" />

          {/* Size Variant Selector */}
          <div className="mb-8">
            <SizeVariantSelector
              variants={product.variants}
              selectedVariantId={selectedVariant?.id ?? null}
              onSelect={setSelectedVariant}
            />
          </div>

          {/* Add to Cart */}
          {selectedVariant && (
            <div className="mb-6 border border-gold-soft/30 bg-ink-raised p-5" style={{ borderRadius: '3px' }}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted font-body">
                  {selectedVariant.size_ml}ml — Total
                </span>
                <span className="text-display-3 font-display font-semibold text-gold">
                  Rs. {selectedVariant.price_pkr.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <Button
            onClick={handleAddToCart}
            disabled={!selectedVariant || outOfStock || addingToCart}
            loading={addingToCart}
            size="sm"
            className="w-full md:w-auto px-8 py-4 !text-[10px]"
          >
            {addSuccess
              ? '✓ Added to Cart'
              : outOfStock
                ? 'Out of Stock'
                : 'Add to Cart'}
          </Button>

          {addSuccess && (
            <p className="mt-3 text-sm text-gold">
              ✓ Added to your cart! <Link to="/cart" className="underline hover:text-gold-300">View Cart</Link>
            </p>
          )}

          {addToCartError && (
            <p className="mt-3 text-sm text-red-400">
              {addToCartError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
