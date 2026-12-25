import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { resolveImageUrl } from '../services/api';
import { formatINR, getEffectivePrice, getDiscountPercent } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import StarRating from './StarRating';

export default function ProductCard({ product, onQuickView }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const wishlisted = isWishlisted(product._id);
  const imgUrl = resolveImageUrl(product.images?.[0]?.url);

  return (
    <article className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-100">
        <Link to={`/product/${product.slug || product._id}`} className="block h-full w-full">
          <img
            src={imgUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-full bg-earth px-2.5 py-1 text-[11px] font-semibold text-white">
              {discountPct}% OFF
            </span>
          )}
          {product.isBestseller && (
            <span className="rounded-full bg-forest px-2.5 py-1 text-[11px] font-semibold text-white">
              Bestseller
            </span>
          )}
          {product.stock === 0 && (
            <span className="rounded-full bg-stone-800 px-2.5 py-1 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          )}
        </div>

        {/* Hover Actions */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product._id)}
            aria-label="Toggle wishlist"
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 ${
              wishlisted ? 'text-rose-500' : 'text-stone-600 hover:text-rose-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label="Quick view"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-stone-600 shadow-sm opacity-0 transition hover:scale-105 hover:text-forest group-hover:opacity-100"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-medium uppercase tracking-wider text-sage-600">
          {product.category?.name || 'Nursery Pick'}
        </span>
        <Link
          to={`/product/${product.slug || product._id}`}
          className="mt-1 line-clamp-1 font-sans text-base font-semibold text-stone-900 transition hover:text-forest"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center justify-between">
          <StarRating rating={product.rating} count={product.numReviews} />
          <span
            className={`text-[11px] font-medium ${
              product.stock > 5
                ? 'text-emerald-700'
                : product.stock > 0
                ? 'text-amber-600'
                : 'text-rose-600'
            }`}
          >
            {product.stock > 5 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Sold out'}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-forest">{formatINR(effectivePrice)}</span>
            {discountPct > 0 && (
              <span className="text-xs text-stone-400 line-through">{formatINR(product.price)}</span>
            )}
          </div>
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => addToCart(product, 1)}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3.5 py-2 text-xs font-semibold text-forest transition hover:bg-forest hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
