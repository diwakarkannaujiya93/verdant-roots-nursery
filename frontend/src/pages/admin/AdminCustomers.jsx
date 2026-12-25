import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR, formatDate } from '../../utils/format';

export default function AdminCustomers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  const loadUsers = () =>
    api
      .get(`/users${search ? `?search=${encodeURIComponent(search)}` : ''}`)
      .then((res) => setUsers(res.data.users || []))
      .catch(() => {});

  useEffect(() => {
    loadUsers();
  }, [search]);

  const toggleBlock = async (user) => {
    try {
      const { data } = await api.put(`/users/${user._id}/status`, { isBlocked: !user.isBlocked });
      toast.success(data.message);
      loadUsers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-forest-800">Customer Management</h1>
        <input
          placeholder="Search name, email, phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field py-2 text-xs w-64"
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-stone-100 bg-stone-50 text-stone-500">
              <th className="p-3.5 font-semibold">Name</th>
              <th className="p-3.5 font-semibold">Role</th>
              <th className="p-3.5 font-semibold">Orders</th>
              <th className="p-3.5 font-semibold">Spent</th>
              <th className="p-3.5 font-semibold">Joined</th>
              <th className="p-3.5 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-3.5">
                  <p className="font-semibold text-stone-900">{u.name}</p>
                  <p className="text-[11px] text-stone-500">{u.email}</p>
                </td>
                <td className="p-3.5 capitalize">{u.role}</td>
                <td className="p-3.5">{u.orderCount || 0}</td>
                <td className="p-3.5 font-semibold">{formatINR(u.totalSpent || 0)}</td>
                <td className="p-3.5 text-stone-500">{formatDate(u.createdAt)}</td>
                <td className="p-3.5 text-right">
                  {u.role === 'admin' ? (
                    <span className="text-xs font-semibold text-forest">Admin</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleBlock(u)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        u.isBlocked
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                      }`}
                    >
                      {u.isBlocked ? 'Unblock' : 'Block'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
