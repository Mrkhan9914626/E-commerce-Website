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
      <div className="relative aspect-square overflow-hidden bg-cream-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">🪔</div>
        )}

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-charcoal-800 px-4 py-1 text-sm font-medium text-white">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="font-display text-base font-semibold text-charcoal-800 group-hover:text-gold-600 transition-colors">
          {product.name}
        </h3>
      </div>
    </Link>
  );
};

export default ProductCard;
