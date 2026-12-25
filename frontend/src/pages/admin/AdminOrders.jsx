import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR, formatDate } from '../../utils/format';
import { ALL_ORDER_STATUSES, STATUS_BADGE_MAP } from '../../utils/constants';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const loadOrders = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/orders?${params.toString()}`);
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, search]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: nextStatus });
      toast.success(`Updated to ${nextStatus}`);
      loadOrders();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-forest-800">Order Management</h1>
        <div className="flex gap-2">
          <input
            placeholder="Search order # or customer"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field py-2 text-xs w-52"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field py-2 text-xs w-auto"
          >
            <option value="all">All Statuses</option>
            {ALL_ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-stone-100 bg-stone-50 text-stone-500">
              <th className="p-3.5 font-semibold">Order</th>
              <th className="p-3.5 font-semibold">Customer</th>
              <th className="p-3.5 font-semibold">Payment</th>
              <th className="p-3.5 font-semibold">Total</th>
              <th className="p-3.5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="p-3.5">
                  <p className="font-bold text-forest">{o.orderNumber}</p>
                  <p className="text-[11px] text-stone-400">{formatDate(o.createdAt)}</p>
                </td>
                <td className="p-3.5">
                  <p className="font-semibold text-stone-900">{o.shippingAddress?.fullName}</p>
                  <p className="text-[11px] text-stone-500">{o.shippingAddress?.city} · {o.shippingAddress?.phone}</p>
                </td>
                <td className="p-3.5 capitalize">
                  {o.paymentMethod} <span className="text-stone-400">({o.paymentInfo?.status})</span>
                </td>
                <td className="p-3.5 font-bold">{formatINR(o.totalAmount)}</td>
                <td className="p-3.5">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => handleStatusChange(o._id, e.target.value)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${STATUS_BADGE_MAP[o.orderStatus] || ''}`}
                  >
                    {ALL_ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
