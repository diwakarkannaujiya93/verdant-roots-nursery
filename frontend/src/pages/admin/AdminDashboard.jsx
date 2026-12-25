import { useEffect, useState } from 'react';
import {
  IndianRupee,
  Package,
  Users,
  Sprout,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR, formatDate } from '../../utils/format';
import { STATUS_BADGE_MAP } from '../../utils/constants';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sage border-t-forest" />
      </div>
    );
  }

  const stats = data?.stats || {};
  const monthly = data?.monthlyRevenue || [];
  const maxRevenue = Math.max(1, ...monthly.map((m) => m.revenue));

  const kpis = [
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue || 0), icon: IndianRupee, color: 'text-forest bg-forest-50' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: Package, color: 'text-blue-700 bg-blue-50' },
    { label: 'Customers', value: stats.totalCustomers || 0, icon: Users, color: 'text-earth bg-earth-100' },
    { label: 'Products', value: stats.totalProducts || 0, icon: Sprout, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Pending Orders', value: stats.pendingOrders || 0, icon: Clock, color: 'text-amber-700 bg-amber-50' },
    { label: 'Delivered Orders', value: stats.deliveredOrders || 0, icon: CheckCircle2, color: 'text-teal-700 bg-teal-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-800">Dashboard Overview</h1>
        <p className="text-sm text-stone-500">Live store metrics pulled directly from MongoDB</p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-stone-500">{label}</p>
              <p className="font-sans text-2xl font-bold text-stone-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Revenue Chart */}
      <div className="card p-6">
        <h2 className="text-xl font-bold text-forest-800">Monthly Revenue Analytics</h2>
        {monthly.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">No order data yet. Revenue bars will appear as orders come in.</p>
        ) : (
          <div className="mt-6 flex h-56 items-end gap-4 overflow-x-auto pb-2">
            {monthly.map((m) => (
              <div key={m.label} className="flex min-w-[68px] flex-1 flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-forest">{formatINR(m.revenue)}</span>
                <div className="flex h-40 w-full items-end rounded-t-xl bg-stone-100">
                  <div
                    className="w-full rounded-t-xl bg-forest transition-all"
                    style={{ height: `${Math.max(8, (m.revenue / maxRevenue) * 100)}%` }}
                  />
                </div>
                <span className="text-[11px] text-stone-500">{m.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Recent Orders */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-forest-800">Recent Orders</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-100 text-stone-400">
                  <th className="pb-2 font-semibold">Order #</th>
                  <th className="pb-2 font-semibold">Customer</th>
                  <th className="pb-2 font-semibold">Status</th>
                  <th className="pb-2 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {(data?.recentOrders || []).map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 font-semibold text-forest">{o.orderNumber}</td>
                    <td className="py-3">
                      <p className="font-medium text-stone-800">{o.user?.name || o.shippingAddress?.fullName}</p>
                      <p className="text-[11px] text-stone-400">{formatDate(o.createdAt)}</p>
                    </td>
                    <td className="py-3">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_MAP[o.orderStatus] || ''}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold">{formatINR(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-forest-800">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Low-Stock Products
          </h2>
          <div className="mt-4 space-y-3">
            {(data?.lowStockProducts || []).length === 0 ? (
              <p className="text-sm text-stone-500">All active products are well stocked.</p>
            ) : (
              data.lowStockProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between rounded-xl bg-amber-50/60 px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-stone-900">{p.name}</p>
                    <p className="text-stone-500">{p.category?.name}</p>
                  </div>
                  <span className="rounded-full bg-amber-200/70 px-2.5 py-1 font-bold text-amber-900">
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
