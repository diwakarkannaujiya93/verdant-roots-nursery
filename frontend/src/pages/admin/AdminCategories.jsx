import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', imageUrl: '' });
  const [file, setFile] = useState(null);

  const load = () =>
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      if (form.imageUrl) fd.append('imageUrl', form.imageUrl);
      if (file) fd.append('image', file);
      await api.post('/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Category created');
      setForm({ name: '', description: '', imageUrl: '' });
      setFile(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-forest-800">Category Management</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {categories.map((c) => (
            <div key={c._id} className="card flex items-center gap-4 p-4">
              <img src={resolveImageUrl(c.image?.url)} alt={c.name} className="h-16 w-16 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-stone-900">{c.name}</p>
                <p className="text-xs text-stone-500">{c.productCount} products</p>
              </div>
              <button type="button" onClick={() => handleDelete(c._id)} className="text-rose-500 hover:text-rose-700">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="card h-fit space-y-3 p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-800">
            <Plus className="h-4 w-4" /> Add Category
          </h2>
          <input required placeholder="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          <textarea rows={2} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          <input placeholder="Image URL (optional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="input-field" />
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-xs" />
          <button type="submit" className="btn-primary w-full">Create Category</button>
        </form>
      </div>
    </div>
  );
}
