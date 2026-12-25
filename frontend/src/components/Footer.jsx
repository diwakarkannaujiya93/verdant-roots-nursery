import { Link } from 'react-router-dom';
import { Leaf, Mail, MapPin, Phone, Instagram, Facebook, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 bg-forest-800 text-cream/90">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage/20 text-sage">
              <Leaf className="h-5 w-5" />
            </div>
            <span className="font-serif text-xl font-bold text-white">Verdant Roots</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-cream/75">
            Cultivating healthy, nursery-acclimatized plants, heirloom seeds, and handcrafted planters delivered carefully from our greenhouse to your home.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="https://www.instagram.com/verdantroots/" target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-sage hover:text-forest-800">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-sage hover:text-forest-800">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="https://www.youtube.com/verdantroots" target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-sage hover:text-forest-800">
              <Youtube className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-sans text-sm font-semibold uppercase tracking-wider text-sage">
            Shop Categories
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
            <li><Link to="/shop?category=indoor-plants" className="hover:text-white">Indoor Plants</Link></li>
            <li><Link to="/shop?category=outdoor-plants" className="hover:text-white">Outdoor Plants</Link></li>
            <li><Link to="/shop?category=flowering-plants" className="hover:text-white">Flowering Plants</Link></li>
            <li><Link to="/shop?category=fruit-plants" className="hover:text-white">Fruit Plants</Link></li>
            <li><Link to="/shop?category=pots-and-planters" className="hover:text-white">Pots & Planters</Link></li>
            <li><Link to="/shop?category=gardening-tools" className="hover:text-white">Gardening Tools</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-sm font-semibold uppercase tracking-wider text-sage">
            Quick Links
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
            <li><Link to="/shop" className="hover:text-white">All Products</Link></li>
            <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
            <li><Link to="/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link to="/account" className="hover:text-white">Track Orders</Link></li>
            <li><Link to="/login" className="hover:text-white">Customer Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-sm font-semibold uppercase tracking-wider text-sage">
            Contact Us
          </h4>
          <ul className="mt-4 space-y-3 text-sm text-cream/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
              <span>Gorakhpur, Uttar Pradesh</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-sage" />
              <span>+91 8429876815</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-sage" />
              <span>diwakarkannaujiya84@gmail.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-cream/60">
        © {new Date().getFullYear()} Diwakar Kannaujiya. All rights reserved.
      </div>
    </footer>
  );
}
