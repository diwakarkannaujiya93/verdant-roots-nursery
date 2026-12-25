import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Sprout,
  Truck,
  HeadphonesIcon,
  Instagram,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { ProductGridSkeleton } from '../components/Skeletons';
import StarRating from '../components/StarRating';

const TESTIMONIALS = [
  {
    name: 'Priya Nair',
    city: 'Bengaluru',
    rating: 5,
    quote:
      'Every plant arrived lush and completely undamaged. The Monstera and ceramic planter transformed my living room corner!',
  },
  {
    name: 'Rohan Mehta',
    city: 'New Delhi',
    rating: 5,
    quote:
      'Loved the clear care instructions included with each pot. My grafted Kagzi lemon already has fresh blossoms.',
  },
  {
    name: 'Ananya Verma',
    city: 'Pune',
    rating: 5,
    quote:
      'Best nursery experience online. Quick delivery, eco-friendly breathable packaging, and genuine nursery-grown quality.',
  },
];

const GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?auto=format&fit=crop&w=600&q=80',
];

function SectionHeader({ eyebrow, title, linkTo, linkText = 'View All' }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">{eyebrow}</p>
        )}
        <h2 className="mt-1 text-3xl font-bold text-forest-800 sm:text-4xl">{title}</h2>
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition hover:gap-2.5"
        >
          {linkText}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [indoor, setIndoor] = useState([]);
  const [outdoor, setOutdoor] = useState([]);
  const [flowering, setFlowering] = useState([]);
  const [essentials, setEssentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickView, setQuickView] = useState(null);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [catRes, bestRes, newRes, inRes, outRes, flwRes, essRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?bestseller=true&limit=4'),
          api.get('/products?newArrival=true&limit=4'),
          api.get('/products?category=indoor-plants&limit=4'),
          api.get('/products?category=outdoor-plants&limit=4'),
          api.get('/products?category=flowering-plants&limit=4'),
          api.get('/products?category=gardening-tools&limit=4'),
        ]);
        setCategories(catRes.data.categories || []);
        setBestsellers(bestRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
        setIndoor(inRes.data.products || []);
        setOutdoor(outRes.data.products || []);
        setFlowering(flwRes.data.products || []);
        setEssentials(essRes.data.products || []);
      } catch (err) {
        toast.error('Could not load nursery catalog. Ensure backend is running.');
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter', { email });
      toast.success(data.message);
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-800">
        <img
          src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1800&q=80"
          alt="Lush greenhouse nursery plants"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-800/90 via-forest-800/65 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 md:py-32 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-sage/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-sage backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Hand-picked Greenhouse Quality
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-5xl md:text-6xl">
              Bring Nature Closer to Your Home
            </h1>
            <p className="mt-5 text-base leading-relaxed text-cream/90 sm:text-lg">
              Discover healthy indoor foliage, fragrant blooms, heirloom seeds, and handcrafted terracotta planters — delivered fresh with safe, breathable packaging across India.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary bg-sage text-forest-800 hover:bg-white px-8 py-3.5 text-sm">
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?category=indoor-plants"
                className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Explore Indoor Plants
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Browse By Type" title="Featured Categories" linkTo="/shop" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.slice(0, 10).map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group card overflow-hidden transition hover:-translate-y-1 hover:shadow-soft"
            >
              <div className="aspect-square overflow-hidden bg-cream-100">
                <img
                  src={resolveImageUrl(cat.image?.url)}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>
              <div className="p-3 text-center">
                <p className="font-sans text-sm font-semibold text-stone-900 group-hover:text-forest">
                  {cat.name}
                </p>
                <p className="text-[11px] text-stone-500">{cat.productCount || 0} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Customer Favorites"
          title="Best-Selling Plants"
          linkTo="/shop?sort=popular"
        />
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((p) => (
              <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
            ))}
          </div>
        )}
      </section>

      {/* Special Offers Banner */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-forest to-forest-700 p-8 text-white shadow-soft md:p-12">
          <div className="relative z-10 max-w-xl">
            <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-sage">
              Seasonal Offer
            </span>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Save 15% on Your First Home Jungle
            </h2>
            <p className="mt-3 text-sm text-cream/85 sm:text-base">
              Use coupon code <strong className="rounded bg-white/15 px-2 py-0.5 text-sage">GREEN15</strong> on orders above ₹999, or <strong className="rounded bg-white/15 px-2 py-0.5 text-sage">FIRST100</strong> for flat ₹100 off.
            </p>
            <Link to="/shop" className="btn-primary mt-6 bg-sage text-forest-800 hover:bg-white">
              Claim Offer
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-sage/20 blur-3xl" />
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Fresh From The Nursery" title="New Arrivals" linkTo="/shop?sort=newest" />
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((p) => (
              <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
            ))}
          </div>
        )}
      </section>

      {/* Indoor, Outdoor, Flowering & Tools */}
      <section className="bg-white/70 py-14">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          <div>
            <SectionHeader
              eyebrow="Purify & Style"
              title="Popular Indoor Plants"
              linkTo="/shop?category=indoor-plants"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {indoor.map((p) => (
                <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              eyebrow="Balcony & Garden"
              title="Outdoor Plants"
              linkTo="/shop?category=outdoor-plants"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {outdoor.map((p) => (
                <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              eyebrow="Fragrant & Colorful"
              title="Flowering Plants"
              linkTo="/shop?category=flowering-plants"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {flowering.map((p) => (
                <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              eyebrow="Grow Like A Pro"
              title="Seeds & Gardening Tools"
              linkTo="/shop?category=gardening-tools"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {essentials.map((p) => (
                <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">Our Promise</p>
          <h2 className="mt-1 text-3xl font-bold text-forest-800 sm:text-4xl">Why Choose Verdant Roots</h2>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Sprout, title: 'Nursery-Grown Health', desc: 'Every plant is rooted, acclimatized, and inspected before dispatch.' },
            { icon: Truck, title: 'Safe Plant Delivery', desc: 'Custom ventilated boxes keep soil moist and foliage upright in transit.' },
            { icon: ShieldCheck, title: '100% Organic Care', desc: 'Pesticide-free nourishment with vermicompost and neem protection.' },
            { icon: HeadphonesIcon, title: 'Lifetime Plant Support', desc: 'Get practical watering, repotting, and sunlight guidance anytime.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-sans text-base font-bold text-stone-900">{title}</h3>
              <p className="mt-2 text-sm text-stone-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-forest-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">Happy Plant Parents</p>
            <h2 className="mt-1 text-3xl font-bold text-forest-800 sm:text-4xl">Customer Testimonials</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card p-6">
                <StarRating rating={t.rating} />
                <p className="mt-4 text-sm leading-relaxed text-stone-700">“{t.quote}”</p>
                <div className="mt-5 border-t border-stone-100 pt-3">
                  <p className="font-sans text-sm font-bold text-forest-800">{t.name}</p>
                  <p className="text-xs text-stone-500">{t.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">@verdantroots.in</p>
            <h2 className="mt-1 text-3xl font-bold text-forest-800">Homes We’ve Styled</h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary hidden sm:inline-flex"
          >
            <Instagram className="h-4 w-4" />
            Follow Us
          </a>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {GALLERY_IMAGES.map((src, i) => (
            <div key={i} className="group aspect-square overflow-hidden rounded-2xl bg-cream-100">
              <img
                src={src}
                alt={`Nursery gallery ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="card bg-cream-100 p-8 text-center md:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">Stay Rooted</p>
          <h2 className="mt-2 text-3xl font-bold text-forest-800">
            Get Plant Care Tips & Exclusive Offers
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            Join 12,000+ home gardeners receiving weekly seasonal guides and early access to rare arrivals.
          </p>
          <form onSubmit={handleSubscribe} className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="input-field rounded-full flex-1"
            />
            <button type="submit" disabled={submitting} className="btn-primary shrink-0 px-7">
              {submitting ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
