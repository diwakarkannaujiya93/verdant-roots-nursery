import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';
import { formatINR } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  category: '',
  price: '',
  discountPrice: '',
  stock: '',
  description: '',
  watering: '',
  sunlight: '',
  soil: '',
  height: '',
  potSize: '',
  imageUrl: '',
  isFeatured: false,
  isBestseller: false,
  isNewArrival: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        api.get('/products?limit=50&includeInactive=true'),
        api.get('/categories'),
      ]);
      setProducts(pRes.data.products || []);
      setCategories(cRes.data.categories || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setFiles([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category?._id || '',
      price: p.price,
      discountPrice: p.discountPrice || '',
      stock: p.stock,
      description: p.description,
      watering: p.specifications?.watering || '',
      sunlight: p.specifications?.sunlight || '',
      soil: p.specifications?.soil || '',
      height: p.specifications?.height || '',
      potSize: p.specifications?.potSize || '',
      imageUrl: '',
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
      isNewArrival: p.isNewArrival,
    });
    setFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('category', form.category);
      fd.append('price', form.price);
      fd.append('discountPrice', form.discountPrice || 0);
      fd.append('stock', form.stock || 0);
      fd.append('description', form.description);
      fd.append('isFeatured', String(form.isFeatured));
      fd.append('isBestseller', String(form.isBestseller));
      fd.append('isNewArrival', String(form.isNewArrival));
      fd.append(
        'specifications',
        JSON.stringify({
          watering: form.watering,
          sunlight: form.sunlight,
          soil: form.soil,
          height: form.height,
          potSize: form.potSize,
        })
      );
      if (form.imageUrl.trim()) {
        fd.append('imageUrls', JSON.stringify([form.imageUrl.trim()]));
      }
      files.forEach((f) => fd.append('images', f));

      if (editing) {
        await api.put(`/products/${editing._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product updated');
      } else {
        await api.post('/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-forest-800">Product Management</h1>
          <p className="text-sm text-stone-500">{products.length} products in catalog</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-stone-100 bg-stone-50 text-stone-500">
              <th className="p-3.5 font-semibold">Product</th>
              <th className="p-3.5 font-semibold">Category</th>
              <th className="p-3.5 font-semibold">Price</th>
              <th className="p-3.5 font-semibold">Stock</th>
              <th className="p-3.5 font-semibold">Tags</th>
              <th className="p-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-cream/60">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveImageUrl(p.images?.[0]?.url)}
                      alt={p.name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <span className="font-semibold text-stone-900">{p.name}</span>
                  </div>
                </td>
                <td className="p-3.5 text-stone-600">{p.category?.name || '—'}</td>
                <td className="p-3.5">
                  <span className="font-bold text-forest">
                    {formatINR(p.discountPrice > 0 ? p.discountPrice : p.price)}
                  </span>
                  {p.discountPrice > 0 && (
                    <span className="ml-1 text-stone-400 line-through">{formatINR(p.price)}</span>
                  )}
                </td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      p.stock <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="p-3.5 space-x-1">
                  {p.isFeatured && <span className="rounded bg-forest-50 px-1.5 py-0.5 text-[10px] font-semibold text-forest">Featured</span>}
                  {p.isBestseller && <span className="rounded bg-earth-100 px-1.5 py-0.5 text-[10px] font-semibold text-earth">Best</span>}
                </td>
                <td className="p-3.5 text-right space-x-2">
                  <button type="button" onClick={() => openEdit(p)} className="text-forest hover:underline">
                    <Pencil className="inline h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(p._id)} className="text-rose-500 hover:underline">
                    <Trash2 className="inline h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <button type="button" onClick={() => setModalOpen(false)} className="absolute right-5 top-5 text-stone-500">
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-2xl font-bold text-forest-800">
              {editing ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSave} className="mt-5 space-y-4 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <input required placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
                <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                <input required type="number" min="0" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
                <input type="number" min="0" placeholder="Discount Price (₹)" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="input-field" />
                <input required type="number" min="0" placeholder="Stock Qty" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" />
                <input placeholder="Or paste Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="input-field" />
              </div>

              <textarea required rows={3} placeholder="Product description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />

              <div className="grid gap-2 sm:grid-cols-3">
                <input placeholder="Watering" value={form.watering} onChange={(e) => setForm({ ...form, watering: e.target.value })} className="input-field" />
                <input placeholder="Sunlight" value={form.sunlight} onChange={(e) => setForm({ ...form, sunlight: e.target.value })} className="input-field" />
                <input placeholder="Soil" value={form.soil} onChange={(e) => setForm({ ...form, soil: e.target.value })} className="input-field" />
                <input placeholder="Height" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} className="input-field" />
                <input placeholder="Pot Size" value={form.potSize} onChange={(e) => setForm({ ...form, potSize: e.target.value })} className="input-field" />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-stone-600">Upload Images (up to 6)</label>
                <input type="file" multiple accept="image/*" onChange={(e) => setFiles(Array.from(e.target.files || []))} className="text-xs" />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="flex items-center gap-2 font-medium">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                  Featured
                </label>
                <label className="flex items-center gap-2 font-medium">
                  <input type="checkbox" checked={form.isBestseller} onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })} />
                  Bestseller
                </label>
                <label className="flex items-center gap-2 font-medium">
                  <input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} />
                  New Arrival
                </label>
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full py-3">
                {saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
