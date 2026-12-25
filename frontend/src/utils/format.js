export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const getEffectivePrice = (product) => {
  if (!product) return 0;
  if (product.discountPrice > 0 && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
};

export const getDiscountPercent = (product) => {
  if (!product || !(product.discountPrice > 0 && product.discountPrice < product.price)) {
    return 0;
  }
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const trackRecentlyViewed = (product) => {
  if (!product?._id) return;
  try {
    const key = 'vr_recently_viewed';
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const filtered = existing.filter((p) => p._id !== product._id);
    const next = [
      {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        discountPrice: product.discountPrice,
        images: product.images?.slice(0, 1) || [],
        rating: product.rating,
        numReviews: product.numReviews,
        stock: product.stock,
      },
      ...filtered,
    ].slice(0, 8);
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
};

export const getRecentlyViewed = () => {
  try {
    return JSON.parse(localStorage.getItem('vr_recently_viewed') || '[]');
  } catch {
    return [];
  }
};
