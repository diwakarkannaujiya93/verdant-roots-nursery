import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { ProductGridSkeleton } from '../components/Skeletons';
import EmptyState from '../components/EmptyState';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 12 });
  const [loading, setLoading] = useState(true);
  const [quickView, setQuickView] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const rating = searchParams.get('rating') || '';
  const inStock = searchParams.get('inStock') === 'true';

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category && category !== 'all') params.set('category', category);
        if (search) params.set('search', search);
        if (sort) params.set('sort', sort);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (rating) params.set('rating', rating);
        if (inStock) params.set('inStock', 'true');
        params.set('page', String(page));
        params.set('limit', '12');

        const { data } = await api.get(`/products?${params.toString()}`);
        setProducts(data.products || []);
        setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 12 });
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, search, sort, page, minPrice, maxPrice, rating, inStock]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === 'all' || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => setSearchParams({});

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="font-sans text-sm font-bold text-stone-900">Categories</h3>
        <div className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => updateParam('category', 'all')}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
              category === 'all'
                ? 'bg-forest text-white font-semibold'
                : 'text-stone-700 hover:bg-forest-50'
            }`}
          >
            All Plants & Essentials
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                category === cat.slug
                  ? 'bg-forest text-white font-semibold'
                  : 'text-stone-700 hover:bg-forest-50'
              }`}
            >
              <span>{cat.name}</span>
              <span className={`text-xs ${category === cat.slug ? 'text-sage' : 'text-stone-400'}`}>
                {cat.productCount}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-sans text-sm font-bold text-stone-900">Price Range (₹)</h3>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="input-field px-3 py-2 text-xs"
          />
          <span className="text-stone-400">—</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="input-field px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div>
        <h3 className="font-sans text-sm font-bold text-stone-900">Minimum Rating</h3>
        <div className="mt-3 space-y-1.5">
          {[4.5, 4, 3].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => updateParam('rating', rating === String(r) ? '' : r)}
              className={`block w-full rounded-xl px-3 py-1.5 text-left text-sm transition ${
                rating === String(r)
                  ? 'bg-forest-50 font-semibold text-forest'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {r}★ & above
            </button>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-stone-700">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => updateParam('inStock', e.target.checked)}
          className="h-4 w-4 rounded border-stone-300 text-forest focus:ring-forest"
        />
        In Stock Only
      </label>

      <button type="button" onClick={resetFilters} className="btn-secondary w-full text-xs">
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
            Verdant Roots Store
          </p>
          <h1 className="mt-1 text-3xl font-bold text-forest-800 sm:text-4xl">
            {category === 'all'
              ? 'All Plants & Gardening Products'
              : categories.find((c) => c.slug === category)?.name || 'Shop Catalog'}
          </h1>
          <p className="mt-1 text-sm text-stone-500">{pagination.total} products found</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder="Filter by keyword..."
              className="input-field py-2 pl-9 pr-4 text-xs sm:w-52"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input-field w-auto py-2 text-xs font-medium"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="btn-secondary px-4 py-2 text-xs lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <div className="card sticky top-24 p-5">{FilterPanel}</div>
        </aside>

        {/* Product Grid */}
        <div>
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching plants found"
              description="Try adjusting your filters or clearing your search query to browse our nursery."
              actionLabel="Reset Filters"
              actionTo="/shop"
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} onQuickView={setQuickView} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', page - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 hover:border-forest disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: pagination.pages }).map((_, i) => (
                    <button
                      key={i + 1}
                      type="button"
                      onClick={() => updateParam('page', i + 1)}
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                        page === i + 1
                          ? 'bg-forest text-white'
                          : 'border border-stone-200 bg-white text-stone-700 hover:border-forest'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= pagination.pages}
                    onClick={() => updateParam('page', page + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 hover:border-forest disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-cream p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-forest-800">Filters</h2>
              <button type="button" onClick={() => setFiltersOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
