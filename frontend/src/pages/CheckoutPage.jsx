import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, TicketPercent } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR, loadRazorpayScript } from '../utils/format';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_CHARGE } from '../utils/constants';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, clearLocalCart } = useCart();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    api
      .get('/addresses')
      .then((res) => {
        const list = res.data.addresses || [];
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setForm({
            fullName: def.fullName,
            phone: def.phone,
            addressLine: def.addressLine,
            city: def.city,
            state: def.state,
            pinCode: def.pinCode,
          });
        }
      })
      .catch(() => {});
  }, []);

  if (!cart.items || cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  const taxableSubtotal = Math.max(0, cart.subtotal - discountAmount);
  const shippingCharge = taxableSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_CHARGE;
  const finalTotal = taxableSubtotal + shippingCharge;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        subtotal: cart.subtotal,
      });
      setAppliedCoupon(data.coupon);
      setDiscountAmount(data.discountAmount);
      toast.success(data.message);
    } catch (err) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      toast.error(err.message);
    }
  };

  const validateForm = () => {
    if (!form.fullName.trim() || !form.addressLine.trim() || !form.city.trim() || !form.state.trim()) {
      toast.error('Please fill in all required delivery address fields');
      return false;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      toast.error('Please enter a valid 10-digit Indian phone number');
      return false;
    }
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      toast.error('Please enter a valid 6-digit PIN code');
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setPlacing(true);
    const idempotencyKey = `${user._id}-${Date.now()}`;
    const orderItemsPayload = cart.items.map((i) => ({
      productId: i.product._id,
      quantity: i.quantity,
    }));

    try {
      if (paymentMethod === 'cod') {
        const { data } = await api.post('/orders', {
          items: orderItemsPayload,
          shippingAddress: { ...form, country: 'India' },
          paymentMethod: 'cod',
          couponCode: appliedCoupon?.code || '',
          idempotencyKey,
        });
        clearLocalCart();
        toast.success('Order placed with Cash on Delivery!');
        navigate(`/order-success/${data.order._id}`, { state: { order: data.order } });
        return;
      }

      // Razorpay online flow
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Could not load Razorpay checkout. Check your internet connection.');
      }

      const { data } = await api.post('/payments/razorpay/create-order', {
        items: orderItemsPayload,
        shippingAddress: { ...form, country: 'India' },
        couponCode: appliedCoupon?.code || '',
        idempotencyKey,
      });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Verdant Roots Nursery',
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: form.fullName,
          email: user.email,
          contact: form.phone,
        },
        theme: { color: '#245C3A' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payments/razorpay/verify', {
              orderId: data.orderId,
              ...response,
            });
            clearLocalCart();
            toast.success('Payment verified! Order confirmed.');
            navigate(`/order-success/${verifyRes.data.order._id}`, {
              state: { order: verifyRes.data.order },
            });
          } catch (err) {
            toast.error(err.message);
          }
        },
        modal: {
          ondismiss: async () => {
            await api.post('/payments/razorpay/failed', {
              orderId: data.orderId,
              reason: 'Payment window closed by customer',
            }).catch(() => {});
            toast.error('Payment cancelled');
            setPlacing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.message);
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-forest-800 sm:text-4xl">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {/* Saved Addresses */}
          {savedAddresses.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-forest-800">Saved Addresses</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() =>
                      setForm({
                        fullName: addr.fullName,
                        phone: addr.phone,
                        addressLine: addr.addressLine,
                        city: addr.city,
                        state: addr.state,
                        pinCode: addr.pinCode,
                      })
                    }
                    className="rounded-2xl border border-stone-200 p-3.5 text-left text-xs transition hover:border-forest hover:bg-forest-50"
                  >
                    <p className="font-bold text-stone-900">{addr.label} · {addr.fullName}</p>
                    <p className="mt-1 text-stone-600">{addr.addressLine}</p>
                    <p className="text-stone-600">{addr.city}, {addr.state} - {addr.pinCode}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Details */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-forest-800">Delivery Address</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Full Name *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Phone Number *</label>
                <input
                  required
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-600">Full Delivery Address *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="House/Flat No., Street, Landmark"
                  value={form.addressLine}
                  onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">City *</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">State *</label>
                <input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">PIN Code *</label>
                <input
                  required
                  maxLength={6}
                  placeholder="6-digit PIN"
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '') })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-forest-800">Payment Method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === 'razorpay' ? 'border-forest bg-forest-50' : 'border-stone-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1 text-forest focus:ring-forest"
                />
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                    <CreditCard className="h-4 w-4 text-forest" />
                    Razorpay Online
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">UPI, Cards, NetBanking & Wallets</p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === 'cod' ? 'border-forest bg-forest-50' : 'border-stone-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 text-forest focus:ring-forest"
                />
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                    <Truck className="h-4 w-4 text-earth" />
                    Cash on Delivery
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">Pay when your plants arrive</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="card h-fit p-6">
          <h2 className="text-xl font-bold text-forest-800">Order Summary</h2>
          <div className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div key={product._id} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-stone-700">
                  {product.name} <strong className="text-stone-400">× {quantity}</strong>
                </span>
                <span className="font-semibold text-stone-900">{formatINR(lineTotal)}</span>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="mt-5 border-t border-stone-100 pt-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-stone-600">
              <TicketPercent className="h-4 w-4 text-earth" />
              Coupon Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="GREEN15"
                className="input-field py-2 text-xs uppercase"
              />
              <button type="button" onClick={handleApplyCoupon} className="btn-secondary shrink-0 px-4 py-2 text-xs">
                Apply
              </button>
            </div>
            {appliedCoupon && (
              <p className="mt-1.5 text-xs font-medium text-emerald-700">
                Applied {appliedCoupon.code}: saving {formatINR(discountAmount)}
              </p>
            )}
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-stone-100 pt-4 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotal</dt>
              <dd>{formatINR(cart.subtotal)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Coupon Discount</dt>
                <dd>- {formatINR(discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <dt>Shipping</dt>
              <dd>{shippingCharge === 0 ? 'FREE' : formatINR(shippingCharge)}</dd>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-3 text-base font-bold text-forest-800">
              <dt>Final Total</dt>
              <dd>{formatINR(finalTotal)}</dd>
            </div>
          </dl>

          <button type="submit" disabled={placing} className="btn-primary mt-6 w-full py-3.5">
            <ShieldCheck className="h-4 w-4" />
            {placing ? 'Processing...' : paymentMethod === 'cod' ? 'Place Order (COD)' : `Pay ${formatINR(finalTotal)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
