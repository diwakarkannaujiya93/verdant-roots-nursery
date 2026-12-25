import { useEffect, useState } from 'react';
import { Trash2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import StarRating from '../../components/StarRating';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);

  const load = () =>
    api
      .get('/reviews/admin/all')
      .then((res) => setReviews(res.data.reviews || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const toggle = async (id) => {
    try {
      const { data } = await api.put(`/reviews/${id}/toggle-approval`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Review deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-forest-800">Review Management</h1>
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r._id} className="card flex flex-wrap items-start justify-between gap-4 p-5">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <StarRating rating={r.rating} />
                <span className="text-xs font-semibold text-forest">{r.product?.name}</span>
                <span className="text-[11px] text-stone-400">{formatDate(r.createdAt)}</span>
              </div>
              {r.title && <p className="mt-1 text-sm font-bold text-stone-900">{r.title}</p>}
              <p className="mt-1 text-xs text-stone-600">{r.comment}</p>
              <p className="mt-1 text-[11px] text-stone-400">By {r.user?.name} ({r.user?.email})</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggle(r._id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  r.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                }`}
              >
                {r.isApproved ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {r.isApproved ? 'Approved' : 'Hidden'}
              </button>
              <button type="button" onClick={() => remove(r._id)} className="text-rose-500 hover:text-rose-700">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
