import type { ProductSummary } from '../../services/api';
import ProductCard from './ProductCard';
import EmptyState from '../ui/EmptyState';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';

interface ProductGridProps {
  products: ProductSummary[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

const ProductGrid = ({ products, loading, error, onRetry }: ProductGridProps) => {
  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon="◇"
        title="Coming Soon"
        description="We're crafting our collection of premium fragrances. Check back soon!"
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-5 sm:gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
