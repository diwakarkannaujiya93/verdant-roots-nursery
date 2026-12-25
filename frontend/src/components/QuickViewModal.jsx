import { X, ShoppingBag, Droplets, Sun, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../services/api';
import { formatINR, getEffectivePrice, getDiscountPercent } from '../utils/format';
import { useCart } from '../context/CartContext';
import StarRating from './StarRating';

export default function QuickViewModal({ product, onClose }) {
  const { addToCart } = useCart();
  if (!product) return null;

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-600 shadow hover:text-stone-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-square bg-cream-100 md:aspect-auto">
          <img
            src={resolveImageUrl(product.images?.[0]?.url)}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col p-6 md:p-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-sage-600">
            {product.category?.name || 'Nursery Pick'}
          </span>
          <h2 className="mt-1 text-2xl font-bold text-stone-900">{product.name}</h2>
          <div className="mt-2">
            <StarRating rating={product.rating} count={product.numReviews} />
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-forest">{formatINR(effectivePrice)}</span>
            {discountPct > 0 && (
              <>
                <span className="text-sm text-stone-400 line-through">{formatINR(product.price)}</span>
                <span className="rounded-full bg-earth-100 px-2 py-0.5 text-xs font-semibold text-earth">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>

          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">
            {product.description}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-cream p-3 text-center text-xs">
            <div className="flex flex-col items-center gap-1">
              <Droplets className="h-4 w-4 text-forest" />
              <span className="line-clamp-1 font-medium text-stone-700">
                {product.specifications?.watering || 'Moderate'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Sun className="h-4 w-4 text-earth" />
              <span className="line-clamp-1 font-medium text-stone-700">
                {product.specifications?.sunlight || 'Indirect'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Ruler className="h-4 w-4 text-forest" />
              <span className="line-clamp-1 font-medium text-stone-700">
                {product.specifications?.height || '1 - 1.5 ft'}
              </span>
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-2.5 pt-6">
            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() => {
                addToCart(product, 1);
                onClose();
              }}
              className="btn-primary w-full py-3"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <Link
              to={`/product/${product.slug || product._id}`}
              onClick={onClose}
              className="btn-secondary w-full py-2.5"
            >
              View Full Care Guide
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
