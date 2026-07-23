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

  const handleAddToCart = async () => {
    if (!product || !selectedVariant) return;
    setAddingToCart(true);
    setAddSuccess(false);
    try {
      await addToCart(product.id, selectedVariant.id);
      setAddSuccess(true);
      setTimeout(() => setAddSuccess(false), 2000);
    } catch {
      // Error is handled by context
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;
  if (error) return <div className="mx-auto max-w-7xl px-4 py-8"><ErrorMessage message={error} onRetry={fetchProduct} /></div>;
  if (!product) return <div className="mx-auto max-w-7xl px-4 py-8"><ErrorMessage message="Product not found" /></div>;

  const outOfStock = product.stock_quantity === 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-charcoal-500">
        <Link to="/products" className="hover:text-gold-600">Products</Link>
        <span className="mx-2">/</span>
        <span className="text-charcoal-800">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Image */}
        <div className="overflow-hidden rounded-xl bg-cream-100">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-8xl">🪔</div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="mb-2 font-display text-3xl font-bold text-charcoal-800">
            {product.name}
          </h1>

          <p className="mb-6 text-sm text-charcoal-500">
            Stock: {product.stock_quantity > 0 ? `${product.stock_quantity} units` : 'Out of Stock'}
          </p>

          {product.description && (
            <p className="mb-6 text-charcoal-600 leading-relaxed">{product.description}</p>
          )}

          {/* Size Variant Selector */}
          <div className="mb-8">
            <SizeVariantSelector
              variants={product.variants}
              selectedVariantId={selectedVariant?.id ?? null}
              stockQuantity={product.stock_quantity}
              onSelect={setSelectedVariant}
            />
          </div>

          {/* Add to Cart */}
          {selectedVariant && (
            <div className="mb-4 rounded-lg bg-cream-100 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-base text-charcoal-700">
                  {selectedVariant.size_ml}ml
                </span>
                <span className="text-2xl font-bold text-gold-600">
                  Rs. {selectedVariant.price_pkr.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <Button
            onClick={handleAddToCart}
            disabled={!selectedVariant || outOfStock || addingToCart}
            loading={addingToCart}
            size="lg"
            className="w-full md:w-auto"
          >
            {addSuccess
              ? '✓ Added to Cart!'
              : outOfStock
                ? 'Out of Stock'
                : 'Add to Cart'}
          </Button>

          {addSuccess && (
            <p className="mt-2 text-sm text-green-600">
              Added to cart! <Link to="/cart" className="underline">View Cart</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
