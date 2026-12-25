import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Droplets,
  Sun,
  Layers,
  Ruler,
  Package,
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  Zap,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../services/api';
import {
  formatINR,
  formatDate,
  getEffectivePrice,
  getDiscountPercent,
  trackRecentlyViewed,
  getRecentlyViewed,
} from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ProductCard from '../components/ProductCard';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [recent, setRecent] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
        setRelated(data.related || []);
        setActiveImg(0);
        setQty(1);
        trackRecentlyViewed(data.product);
        setRecent(getRecentlyViewed().filter((p) => p._id !== data.product._id).slice(0, 4));
        const revRes = await api.get(`/reviews/${data.product._id}`);
        setReviews(revRes.data.reviews || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to write a review');
      return navigate('/login');
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post('/reviews', {
        productId: product._id,
        ...reviewForm,
      });
      toast.success(data.message);
      setReviewForm({ rating: 5, title: '', comment: '' });
      const revRes = await api.get(`/reviews/${product._id}`);
      setReviews(revRes.data.reviews || []);
      const prodRes = await api.get(`/products/${product._id}`);
      setProduct(prodRes.data.product);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted');
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 animate-pulse">
          <div className="aspect-square rounded-3xl bg-stone-200" />
          <div className="space-y-4">
            <div className="h-4 w-24 rounded bg-stone-200" />
            <div className="h-10 w-3/4 rounded bg-stone-200" />
            <div className="h-6 w-1/3 rounded bg-stone-200" />
            <div className="h-24 w-full rounded bg-stone-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-stone-900">Product not found</h2>
        <Link to="/shop" className="btn-primary mt-5">
          Back to Shop
        </Link>
      </div>
    );
  }

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const images = product.images?.length ? product.images : [{ url: '' }];
  const wishlisted = isWishlisted(product._id);

  const specs = [
    { icon: Droplets, label: 'Watering', value: product.specifications?.watering },
    { icon: Sun, label: 'Sunlight', value: product.specifications?.sunlight },
    { icon: Layers, label: 'Soil', value: product.specifications?.soil },
    { icon: Ruler, label: 'Plant Height', value: product.specifications?.height },
    { icon: Package, label: 'Pot Size', value: product.specifications?.potSize },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-stone-500">
        <Link to="/" className="hover:text-forest">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-forest">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {product.category && (
          <>
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-forest">
              {product.category.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="text-stone-800 font-medium">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="card aspect-square overflow-hidden rounded-3xl bg-cream-100">
            <img
              src={resolveImageUrl(images[activeImg]?.url)}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                    activeImg === i ? 'border-forest' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={resolveImageUrl(img.url)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
            {product.category?.name || 'Nursery Collection'}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-forest-800 sm:text-4xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <StarRating rating={product.rating} count={product.numReviews} size="lg" />
            <span className="text-xs text-stone-400">|</span>
            <span
              className={`text-xs font-semibold ${
                product.stock > 5 ? 'text-emerald-700' : product.stock > 0 ? 'text-amber-600' : 'text-rose-600'
              }`}
            >
              {product.stock > 5 ? `In Stock (${product.stock})` : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-forest">{formatINR(effectivePrice)}</span>
            {discountPct > 0 && (
              <>
                <span className="text-lg text-stone-400 line-through">{formatINR(product.price)}</span>
                <span className="rounded-full bg-earth px-3 py-1 text-xs font-semibold text-white">
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-stone-600">{product.description}</p>

          {/* Quantity & Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-stone-200 bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center text-stone-600 hover:text-forest"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="flex h-11 w-11 items-center justify-center text-stone-600 hover:text-forest"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() => addToCart(product, qty)}
              className="btn-primary flex-1 py-3"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              className={`flex h-11 w-11 items-center justify-center rounded-full border bg-white transition ${
                wishlisted ? 'border-rose-200 text-rose-500' : 'border-stone-200 text-stone-600 hover:text-rose-500'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-500' : ''}`} />
            </button>
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={async () => {
              await addToCart(product, qty);
              navigate('/checkout');
            }}
            className="btn-earth mt-3 w-full py-3"
          >
            <Zap className="h-4 w-4" />
            Buy Now
          </button>

          {/* Care Specs */}
          <div className="mt-8 rounded-3xl border border-stone-100 bg-white p-5 shadow-card">
            <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-forest">
              Plant Care & Specifications
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 rounded-2xl bg-cream p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                      {label}
                    </p>
                    <p className="text-xs font-semibold text-stone-800">{value || 'Standard'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="text-2xl font-bold text-forest-800">
            Customer Reviews ({reviews.length})
          </h2>
          <div className="mt-6 space-y-4">
            {reviews.length === 0 ? (
              <div className="card p-6 text-sm text-stone-500">
                No reviews yet. Be the first plant parent to share your experience!
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="card p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <StarRating rating={rev.rating} />
                      {rev.title && (
                        <h3 className="mt-1 font-sans text-sm font-bold text-stone-900">
                          {rev.title}
                        </h3>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-stone-400">{formatDate(rev.createdAt)}</span>
                      {user && (user._id === rev.user?._id || user.role === 'admin') && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev._id)}
                          className="text-stone-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-stone-600">{rev.comment}</p>
                  <p className="mt-3 text-xs font-semibold text-forest">
                    {rev.user?.name || 'Verified Customer'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card h-fit p-6">
          <h3 className="text-xl font-bold text-forest-800">Write a Review</h3>
          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="input-field"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Title (optional)</label>
              <input
                type="text"
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                placeholder="Healthy & gorgeous leaves!"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Your Review</label>
              <textarea
                required
                rows={4}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share packaging, plant health, or care tips..."
                className="input-field"
              />
            </div>
            <button type="submit" disabled={submittingReview} className="btn-primary w-full">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-forest-800">You May Also Like</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recent.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-forest-800">Recently Viewed</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
