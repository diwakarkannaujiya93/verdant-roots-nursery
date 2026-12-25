import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { getEffectivePrice } from '../utils/format';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_CHARGE } from '../utils/constants';

const CartContext = createContext(null);
const GUEST_KEY = 'vr_guest_cart';

const computeGuestCart = (rawItems) => {
  const items = rawItems.map((i) => {
    const unitPrice = getEffectivePrice(i.product);
    return { ...i, unitPrice, lineTotal: unitPrice * i.quantity };
  });
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const originalSubtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const productDiscount = Math.max(0, originalSubtotal - subtotal);
  const shippingCharge =
    subtotal <= 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_CHARGE;
  const total = subtotal + shippingCharge;
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  return { items, itemCount, subtotal, productDiscount, shippingCharge, total };
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState({
    items: [],
    itemCount: 0,
    subtotal: 0,
    productDiscount: 0,
    shippingCharge: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(false);

  const readGuestItems = () => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const writeGuestItems = (items) => {
    localStorage.setItem(GUEST_KEY, JSON.stringify(items));
    setCart(computeGuestCart(items));
  };

  const fetchCart = useCallback(async () => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setCart(computeGuestCart(readGuestItems()));
      return;
    }

    setLoading(true);
    try {
      const guest = readGuestItems();
      if (guest.length > 0) {
        const { data } = await api.post('/cart/sync', {
          items: guest.map((g) => ({ productId: g.product._id, quantity: g.quantity })),
        });
        localStorage.removeItem(GUEST_KEY);
        setCart(data.cart);
      } else {
        const { data } = await api.get('/cart');
        setCart(data.cart);
      }
    } catch {
      // ignore initial cart errors
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!product?._id) return;
    if (product.stock < 1) {
      toast.error('This product is out of stock');
      return;
    }

    if (!isAuthenticated) {
      const existing = readGuestItems();
      const idx = existing.findIndex((i) => i.product._id === product._id);
      if (idx > -1) {
        existing[idx].quantity = Math.min(product.stock, existing[idx].quantity + quantity);
      } else {
        existing.push({ product, quantity: Math.min(product.stock, quantity) });
      }
      writeGuestItems(existing);
      toast.success(`${product.name} added to cart`);
      return;
    }

    try {
      const { data } = await api.post('/cart', { productId: product._id, quantity });
      setCart(data.cart);
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    if (!isAuthenticated) {
      const next = readGuestItems().map((i) =>
        i.product._id === productId
          ? { ...i, quantity: Math.min(i.product.stock || quantity, quantity) }
          : i
      );
      writeGuestItems(next);
      return;
    }

    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) {
      const next = readGuestItems().filter((i) => i.product._id !== productId);
      writeGuestItems(next);
      toast.success('Removed from cart');
      return;
    }

    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data.cart);
      toast.success('Removed from cart');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const clearLocalCart = () => {
    localStorage.removeItem(GUEST_KEY);
    setCart({
      items: [],
      itemCount: 0,
      subtotal: 0,
      productDiscount: 0,
      shippingCharge: 0,
      total: 0,
    });
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearLocalCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
