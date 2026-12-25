import { useEffect, useState } from 'react';
import { Package, MapPin, User, Heart, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { formatDate, formatINR } from '../utils/format';
import { STATUS_BADGE_MAP } from '../utils/constants';
import OrderStatusStepper from '../components/OrderStatusStepper';
import ProductCard from '../components/ProductCard';

export default function AccountDashboard() {
  const { user, setUser } = useAuth();
  const { products: wishlist } = useWishlist();
  const [tab, setTab] = useState('orders');

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
  });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine: '',
    city: '',
    state: '',
    pinCode: '',
    isDefault: false,
  });

  const loadOrders = () =>
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {});

  const loadAddresses = () =>
    api
      .get('/addresses')
      .then((res) => setAddresses(res.data.addresses || []))
      .catch(() => {});

  useEffect(() => {
    loadOrders();
    loadAddresses();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = { name: profile.name, phone: profile.phone };
      if (profile.newPassword) {
        payload.currentPassword = profile.currentPassword;
        payload.newPassword = profile.newPassword;
      }
      const { data } = await api.put('/users/profile', payload);
      setUser(data.user);
      setProfile((p) => ({ ...p, currentPassword: '', newPassword: '' }));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.put(`/orders/${orderId}/cancel`, { reason: 'Cancelled by customer' });
      toast.success('Order cancelled');
      loadOrders();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(addrForm.pinCode)) return toast.error('PIN code must be 6 digits');
    try {
      await api.post('/addresses', addrForm);
      toast.success('Address saved');
      setAddrForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        addressLine: '',
        city: '',
        state: '',
        pinCode: '',
        isDefault: false,
      });
      loadAddresses();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      toast.success('Address removed');
      loadAddresses();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const tabs = [
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'profile', label: 'Profile & Password', icon: User },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">My Account</p>
        <h1 className="mt-1 text-3xl font-bold text-forest-800 sm:text-4xl">
          Hello, {user?.name}
        </h1>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition ${
              tab === id ? 'bg-forest text-white' : 'bg-white text-stone-700 border border-stone-200 hover:border-forest'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-5">
          {orders.length === 0 ? (
            <div className="card p-8 text-center text-sm text-stone-500">
              You haven’t placed any orders yet.
            </div>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <p className="font-sans text-sm font-bold text-forest">{order.orderNumber}</p>
                    <p className="text-xs text-stone-500">Placed on {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        STATUS_BADGE_MAP[order.orderStatus] || 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                    <span className="text-base font-bold text-stone-900">
                      {formatINR(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="py-4">
                  <OrderStatusStepper currentStatus={order.orderStatus} />
                </div>

                <div className="space-y-1.5 border-t border-stone-100 pt-3 text-xs text-stone-600">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{item.name} × {item.quantity}</span>
                      <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {['Order Placed', 'Confirmed', 'Processing'].includes(order.orderStatus) && (
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order._id)}
                      className="rounded-full border border-rose-200 px-4 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleProfileUpdate} className="card max-w-xl space-y-4 p-6">
          <h2 className="text-xl font-bold text-forest-800">Personal Information</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-600">Full Name</label>
            <input
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-600">Email (read-only)</label>
            <input disabled value={user?.email || ''} className="input-field bg-stone-50 text-stone-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-600">Phone</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="border-t border-stone-100 pt-4">
            <h3 className="font-sans text-sm font-bold text-stone-900">Change Password (optional)</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="password"
                placeholder="Current password"
                value={profile.currentPassword}
                onChange={(e) => setProfile({ ...profile, currentPassword: e.target.value })}
                className="input-field"
              />
              <input
                type="password"
                placeholder="New password"
                value={profile.newPassword}
                onChange={(e) => setProfile({ ...profile, newPassword: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Save Changes
          </button>
        </form>
      )}

      {tab === 'addresses' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.length === 0 ? (
              <div className="card p-6 text-sm text-stone-500 sm:col-span-2">
                No saved addresses yet. Add one on the right for faster checkout.
              </div>
            ) : (
              addresses.map((a) => (
                <div key={a._id} className="card relative p-5">
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(a._id)}
                    className="absolute right-4 top-4 text-stone-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                    {a.label} {a.isDefault ? '· Default' : ''}
                  </span>
                  <p className="mt-2 text-sm font-bold text-stone-900">{a.fullName}</p>
                  <p className="mt-1 text-xs text-stone-600">{a.addressLine}</p>
                  <p className="text-xs text-stone-600">{a.city}, {a.state} - {a.pinCode}</p>
                  <p className="mt-1 text-xs text-stone-500">Phone: {a.phone}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddAddress} className="card h-fit space-y-3 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-forest-800">
              <Plus className="h-4 w-4" /> Add New Address
            </h2>
            <select
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              className="input-field"
            >
              <option value="Home">Home</option>
              <option value="Work">Work</option>
              <option value="Garden">Garden</option>
            </select>
            <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="input-field" />
            <input required placeholder="Phone (10 digits)" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="input-field" />
            <textarea required rows={2} placeholder="Street Address & Landmark" value={addrForm.addressLine} onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })} className="input-field" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="input-field" />
              <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="input-field" />
            </div>
            <input required maxLength={6} placeholder="6-digit PIN Code" value={addrForm.pinCode} onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value.replace(/\D/g, '') })} className="input-field" />
            <label className="flex items-center gap-2 text-xs text-stone-600">
              <input type="checkbox" checked={addrForm.isDefault} onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })} />
              Set as default address
            </label>
            <button type="submit" className="btn-primary w-full">Save Address</button>
          </form>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.length === 0 ? (
            <div className="card col-span-full p-8 text-center text-sm text-stone-500">
              Your wishlist is empty.
            </div>
          ) : (
            wishlist.map((p) => <ProductCard key={p._id} product={p} />)
          )}
        </div>
      )}
    </div>
  );
}
