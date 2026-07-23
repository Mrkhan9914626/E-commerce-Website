import { Link } from 'react-router-dom';
import CartItem from '../components/cart/CartItem';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import { useCart } from '../hooks/useCart';

const Cart = () => {
  const { items, totalPkr, loading, error, updateQuantity, removeItem, fetchCart } = useCart();

  if (loading) return <LoadingSpinner className="py-20" />;

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <ErrorMessage message={error} onRetry={fetchCart} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="mb-8 font-display text-display-2 font-semibold text-cream">Shopping Cart</h1>
        <EmptyState
          icon="◇"
          title="Your cart is empty"
          description="Looks like you haven't added any perfumes yet. Browse our collection and find your signature scent."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="mb-1 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
          Secure Checkout
        </p>
        <h1 className="font-display text-display-2 font-semibold text-cream">Shopping Cart</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="border border-gold-soft/20 bg-ink-raised p-6" style={{ borderRadius: '3px' }}>
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="border border-gold-soft/20 bg-ink-raised p-6" style={{ borderRadius: '3px' }}>
            <h2 className="mb-5 font-display text-lg font-semibold tracking-display text-cream">
              Order Summary
            </h2>

            <div className="mb-5 space-y-3 text-sm font-body">
              <div className="flex justify-between text-muted">
                <span>Subtotal ({items.length} item{items.length !== 1 ? 's' : ''})</span>
                <span className="text-cream">Rs. {totalPkr.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery</span>
                <span className="text-gold">Free</span>
              </div>
            </div>

            <div className="mb-6 border-t border-gold-soft/20 pt-4">
              <div className="flex justify-between text-lg font-display font-semibold text-cream">
                <span>Total</span>
                <span>Rs. {totalPkr.toLocaleString()}</span>
              </div>
            </div>

            <Link to="/checkout" className="btn-primary block text-center w-full py-3 text-sm">
              Proceed to Checkout
            </Link>

            <Link
              to="/products"
              className="mt-3 block text-center text-xs font-body font-medium uppercase tracking-wider text-muted hover:text-gold transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
