import { Link } from 'react-router-dom';
import type { ProductSummary } from '../../services/api';

interface ProductCardProps {
  product: ProductSummary;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const outOfStock = product.stock_quantity === 0;

  return (
    <Link
      to={`/products/${product.id}`}
      className="card group flex flex-col"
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
            ◆
          </div>
        )}

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/60">
            <span className="border border-gold-soft bg-ink-raised/80 px-4 py-1 text-xs font-body font-medium uppercase tracking-wider text-gold" style={{ borderRadius: '2px' }}>
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="font-display text-sm font-medium tracking-display text-cream group-hover:text-gold transition-colors duration-200">
          {product.name}
        </h3>
      </div>
    </Link>
  );
};

export default ProductCard;
