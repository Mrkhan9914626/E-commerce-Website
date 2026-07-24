import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ProductSummary } from '../../services/api';
import { useCart } from '../../hooks/useCart';

interface ProductCardProps {
  product: ProductSummary;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [addedExiting, setAddedExiting] = useState(false);

  const outOfStock = product.stock_quantity === 0;
  const hasPrice = product.min_price_pkr != null;
  const canQuickAdd = !!product.default_variant_id && !outOfStock;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    if (!product.default_variant_id) return;
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    try {
      await addToCart(product.id, product.default_variant_id);
      setAdded(true);
      setTimeout(() => {
        setAddedExiting(true);
        setTimeout(() => {
          setAdded(false);
          setAddedExiting(false);
        }, 300);
      }, 2000);
    } catch (err) {
      console.error('Quick-add failed:', err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="card group flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-ink-raised">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-3xl text-gold-soft/40">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-gold-soft/40">
              <path d="M12 3c-1.5 0-3 .9-4 2.5C7 3.9 5.5 3 4 3 2.5 3 1 4 1 6c0 3.5 3 6 6 6 1.5 0 3-.5 5-2 2 1.5 3.5 2 5 2 3 0 6-2.5 6-6 0-2-1.5-3-3-3-1.5 0-3 .9-4 2.5C15 3.9 13.5 3 12 3z"/>
              <path d="M12 15v6" />
              <path d="M8 21h8" />
            </svg>
          </div>
        )}

        {/* Top Seller badge */}
        {product.is_top_seller && (
          <div className="absolute left-2.5 top-2.5 z-10">
            <span
              className="inline-flex items-center gap-1 border border-gold-soft/50 bg-ink-raised/90 px-2.5 py-0.5 text-[10px] font-body font-medium uppercase tracking-widest text-gold"
              style={{ borderRadius: '2px' }}
            >
              ★ Top Seller
            </span>
          </div>
        )}

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/60">
            <span
              className="border border-gold-soft bg-ink-raised/80 px-4 py-1 text-xs font-body font-medium uppercase tracking-wider text-cream"
              style={{ borderRadius: '2px' }}
            >
              Out of Stock
            </span>
          </div>
        )}

        {/* Quick-add overlay — hover reveal on desktop, pinned on mobile/touch */}
        {canQuickAdd && (
          <div className="absolute inset-x-0 bottom-0 max-[1024px]:translate-y-0 translate-y-full bg-ink-raised/95 p-3 backdrop-blur-sm transition-transform duration-300 group-hover:translate-y-0">
            <button
              onClick={handleQuickAdd}
              disabled={adding}
              className="btn-secondary w-full py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink-raised"
              style={{ borderRadius: '2px' }}
            >
              {adding ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Adding…
                </span>
              ) : added ? (
                <span className={`inline-flex items-center gap-1.5 transition-opacity duration-300 ${addedExiting ? 'opacity-0' : 'opacity-100'}`}>
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Added
                </span>
              ) : (
                'Add to Cart'
              )}
            </button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="font-display text-base font-semibold tracking-display text-cream transition-colors duration-200 group-hover:text-gold line-clamp-2">
          {product.name}
        </h3>

        {hasPrice && (
          <div className="mt-2">
            <span className="font-display text-sm font-medium text-muted tracking-display">
              Rs. {product.min_price_pkr!.toLocaleString()}
            </span>
            {product.default_variant_id && (
              <span className="ml-1 text-xs font-body text-muted/70">/ piece</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
