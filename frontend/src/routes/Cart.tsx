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
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-8 font-display text-3xl font-bold text-charcoal-800">Shopping Cart</h1>
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Looks like you haven't added any perfumes yet. Browse our collection and find your signature scent."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-bold text-charcoal-800">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-cream-200 bg-white p-6">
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
          <div className="rounded-xl border border-cream-200 bg-white p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-charcoal-800">
              Order Summary
            </h2>

            <div className="mb-4 space-y-2 text-sm">
              <div className="flex justify-between text-charcoal-600">
                <span>Subtotal ({items.length} items)</span>
                <span>Rs. {totalPkr.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Delivery</span>
                <span className="text-green-600">Free</span>
              </div>
            </div>

            <div className="mb-6 border-t border-cream-200 pt-4">
              <div className="flex justify-between text-lg font-bold text-charcoal-800">
                <span>Total</span>
                <span>Rs. {totalPkr.toLocaleString()}</span>
              </div>
            </div>

            <Link to="/checkout" className="btn-primary block text-center">
              Proceed to Checkout
            </Link>

            <Link
              to="/products"
              className="mt-3 block text-center text-sm text-charcoal-500 hover:text-gold-600"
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
