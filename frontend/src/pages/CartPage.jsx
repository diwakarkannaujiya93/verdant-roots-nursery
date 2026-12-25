import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../services/api';
import { formatINR } from '../utils/format';
import { FREE_SHIPPING_THRESHOLD } from '../utils/constants';
import EmptyState from '../components/EmptyState';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={ShoppingBag}
          title="Your garden cart is empty"
          description="Explore our collection of indoor plants, flowers, seeds, and planters to start growing."
          actionLabel="Explore Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cart.subtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-forest-800 sm:text-4xl">Shopping Cart</h1>
      <p className="mt-1 text-sm text-stone-500">{cart.itemCount} item(s) in your cart</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {remainingForFree > 0 ? (
            <div className="flex items-center gap-2 rounded-2xl border border-sage/50 bg-sage-100 px-4 py-3 text-xs font-medium text-forest">
              <Truck className="h-4 w-4" />
              Add {formatINR(remainingForFree)} more to unlock FREE delivery!
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
              <Truck className="h-4 w-4" />
              Congratulations! You unlocked FREE delivery on this order.
            </div>
          )}

          {cart.items.map(({ product, quantity, unitPrice, lineTotal }) => (
            <div key={product._id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <Link
                to={`/product/${product.slug || product._id}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-cream-100"
              >
                <img
                  src={resolveImageUrl(product.images?.[0]?.url)}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${product.slug || product._id}`}
                  className="font-sans text-base font-semibold text-stone-900 hover:text-forest"
                >
                  {product.name}
                </Link>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-sm font-bold text-forest">{formatINR(unitPrice)}</span>
                  {product.price > unitPrice && (
                    <span className="text-xs text-stone-400 line-through">{formatINR(product.price)}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-full border border-stone-200 bg-cream">
                  <button
                    type="button"
                    onClick={() => updateQuantity(product._id, quantity - 1)}
                    className="flex h-9 w-9 items-center justify-center hover:text-forest"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(product._id, quantity + 1)}
                    className="flex h-9 w-9 items-center justify-center hover:text-forest"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="w-20 text-right text-sm font-bold text-stone-900">
                  {formatINR(lineTotal)}
                </span>

                <button
                  type="button"
                  onClick={() => removeFromCart(product._id)}
                  className="text-stone-400 hover:text-rose-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="card h-fit p-6">
          <h2 className="text-xl font-bold text-forest-800">Order Summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-stone-900">{formatINR(cart.subtotal)}</dd>
            </div>
            {cart.productDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Product Savings</dt>
                <dd className="font-semibold">- {formatINR(cart.productDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <dt>Delivery Charges</dt>
              <dd className="font-semibold text-stone-900">
                {cart.shippingCharge === 0 ? 'FREE' : formatINR(cart.shippingCharge)}
              </dd>
            </div>
            <div className="border-t border-stone-100 pt-3 flex justify-between text-base font-bold text-forest-800">
              <dt>Total</dt>
              <dd>{formatINR(cart.total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="btn-primary mt-6 w-full py-3"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link to="/shop" className="btn-secondary mt-2.5 w-full py-2.5">
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
