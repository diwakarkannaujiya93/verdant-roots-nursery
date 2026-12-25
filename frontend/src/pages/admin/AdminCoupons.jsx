import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 499,
    expiryDate: '',
    usageLimit: 100,
  });

  const load = () =>
    api
      .get('/coupons')
      .then((res) => setCoupons(res.data.coupons || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      toast.success('Coupon created');
      setForm({ code: '', description: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 499, expiryDate: '', usageLimit: 100 });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggle = async (id) => {
    try {
      await api.put(`/coupons/${id}/toggle`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/coupons/${id}`);
      toast.success('Coupon deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-forest-800">Coupon Management</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {coupons.map((c) => (
            <div key={c._id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-sans text-base font-bold text-forest">{c.code}</p>
                <p className="text-xs text-stone-500">
                  {c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} flat off`} · Min ₹{c.minOrderAmount} · Expires {formatDate(c.expiryDate)}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-400">Used {c.usedCount} / {c.usageLimit || '∞'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggle(c._id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {c.isActive ? 'Active' : 'Inactive'}
                </button>
                <button type="button" onClick={() => handleDelete(c._id)} className="text-rose-500 hover:text-rose-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleCreate} className="card h-fit space-y-3 p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-800">
            <Plus className="h-4 w-4" /> Create Coupon
          </h2>
          <input required placeholder="CODE (e.g. MONSOON20)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-field uppercase" />
          <input placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="input-field">
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
          <input required type="number" min="1" placeholder="Discount Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="input-field" />
          <input type="number" min="0" placeholder="Min Order Amount (₹)" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="input-field" />
          <input required type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="input-field" />
          <input type="number" min="0" placeholder="Usage Limit" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary w-full">Save Coupon</button>
        </form>
      </div>
    </div>
  );
}
