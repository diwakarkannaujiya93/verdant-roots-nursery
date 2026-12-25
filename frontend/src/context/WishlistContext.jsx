import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProducts([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setProducts(data.products || []);
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isWishlisted = (productId) => products.some((p) => p._id === productId);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please log in to save items to your wishlist');
      return;
    }
    try {
      const { data } = await api.post(`/wishlist/${productId}`);
      setProducts(data.products || []);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <WishlistContext.Provider value={{ products, isWishlisted, toggleWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
};
