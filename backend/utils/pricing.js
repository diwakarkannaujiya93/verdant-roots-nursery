import Coupon from '../models/Coupon.js';
import Product from '../models/Product.js';
import ApiError from './apiError.js';

export const getEffectivePrice = (product) => {
  if (
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
};

export const calculateShipping = (amountAfterDiscount) => {
  const threshold = Number(process.env.FREE_SHIPPING_THRESHOLD || 999);
  const standard = Number(process.env.STANDARD_SHIPPING_CHARGE || 79);
  if (amountAfterDiscount <= 0) return 0;
  return amountAfterDiscount >= threshold ? 0 : standard;
};

export const evaluateCoupon = async (code, subtotal) => {
  if (!code || !code.trim()) {
    return { coupon: null, discountAmount: 0 };
  }
  const normalized = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized });
  if (!coupon) {
    throw new ApiError(404, `Coupon "${normalized}" not found`);
  }
  if (!coupon.isActive) {
    throw new ApiError(400, `Coupon "${normalized}" is no longer active`);
  }
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    throw new ApiError(400, `Coupon "${normalized}" has expired`);
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, `Coupon "${normalized}" usage limit has been reached`);
  }
  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `Minimum order amount of ₹${coupon.minOrderAmount} required for "${normalized}"`
    );
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
      discountAmount = coupon.maxDiscountAmount;
    }
  } else {
    discountAmount = coupon.discountValue;
  }

  if (discountAmount > subtotal) {
    discountAmount = subtotal;
  }

  return { coupon, discountAmount };
};

export const buildOrderPricingFromDb = async (items, couponCode = '') => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item');
  }

  const productIds = items.map((i) => i.productId || i.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const id = String(item.productId || item.product);
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new ApiError(400, 'Invalid item quantity');
    }
    const product = productMap.get(id);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'One or more products in your cart are unavailable');
    }
    if (product.stock < qty) {
      throw new ApiError(400, `Insufficient stock for "${product.name}". Only ${product.stock} left.`);
    }

    const unitPrice = getEffectivePrice(product);
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      price: unitPrice,
      originalPrice: product.price,
      quantity: qty,
    });
  }

  const { coupon, discountAmount } = await evaluateCoupon(couponCode, subtotal);
  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingCharge = calculateShipping(taxableSubtotal);
  const totalAmount = taxableSubtotal + shippingCharge;

  return {
    orderItems,
    subtotal,
    discountAmount,
    shippingCharge,
    totalAmount,
    coupon,
  };
};
