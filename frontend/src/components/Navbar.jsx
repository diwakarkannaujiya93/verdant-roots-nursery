import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatINR, getEffectivePrice } from '../utils/format';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const { products: wishlist } = useWishlist();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSug, setShowSug] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSug(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/products/suggestions?q=${encodeURIComponent(query.trim())}`);
        setSuggestions(data.suggestions || []);
        setShowSug(true);
      } catch {
        setSuggestions([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    setShowSug(false);
    setMobileOpen(false);
    navigate(`/shop${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Shop All', to: '/shop' },
    { label: 'Indoor', to: '/shop?category=indoor-plants' },
    { label: 'Outdoor', to: '/shop?category=outdoor-plants' },
    { label: 'Flowering', to: '/shop?category=flowering-plants' },
    { label: 'Planters', to: '/shop?category=pots-and-planters' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest text-cream shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-xl font-bold tracking-tight text-forest">
              Verdant Roots
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-earth sm:block">
              Botanical Nursery
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm font-medium text-stone-700 transition hover:text-forest"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search */}
        <div ref={searchRef} className="relative hidden max-w-xs flex-1 md:block">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onFocus={() => suggestions.length > 0 && setShowSug(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plants, pots, seeds..."
              className="w-full rounded-full border border-stone-200 bg-white py-2 pl-10 pr-4 text-sm text-stone-800 placeholder-stone-400 transition focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
            />
          </form>

          {showSug && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-xl">
              {suggestions.map((item) => (
                <Link
                  key={item._id}
                  to={`/product/${item.slug || item._id}`}
                  onClick={() => {
                    setShowSug(false);
                    setQuery('');
                  }}
                  className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-forest-50"
                >
                  <img
                    src={resolveImageUrl(item.images?.[0]?.url)}
                    alt={item.name}
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-stone-800">{item.name}</p>
                    <p className="text-xs text-forest font-semibold">
                      {formatINR(getEffectivePrice(item))}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-full bg-earth-100 px-3 py-1.5 text-xs font-semibold text-earth transition hover:bg-earth hover:text-white sm:inline-flex"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-forest-50 hover:text-forest"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-earth px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-forest-50 hover:text-forest"
          >
            <ShoppingBag className="h-5 w-5" />
            {cart.itemCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white">
                {cart.itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                to="/account"
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-forest hover:text-forest"
              >
                <User className="h-3.5 w-3.5" />
                {user.name.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="text-sm font-semibold text-stone-700 hover:text-forest px-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2 text-xs">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-700 hover:bg-forest-50 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-cream-200 bg-cream px-4 pb-5 pt-3 lg:hidden">
          <form onSubmit={handleSearch} className="relative mb-4">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plants, pots, seeds..."
              className="input-field rounded-full pl-10"
            />
          </form>
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-forest-50 hover:text-forest"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-cream-200" />
            {isAuthenticated ? (
              <>
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-forest-50"
                >
                  My Account ({user.name})
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-earth hover:bg-earth-100"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
