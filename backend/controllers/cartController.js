import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getEffectivePrice, calculateShipping } from '../utils/pricing.js';

const formatCartResponse = (cart) => {
  const items = (cart?.items || [])
    .filter((i) => i.product && i.product.isActive !== false)
    .map((i) => {
      const unitPrice = getEffectivePrice(i.product);
      return {
        product: i.product,
        quantity: i.quantity,
        unitPrice,
        lineTotal: unitPrice * i.quantity,
      };
    });

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const originalSubtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const productDiscount = Math.max(0, originalSubtotal - subtotal);
  const shippingCharge = calculateShipping(subtotal);
  const total = subtotal + shippingCharge;
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, itemCount, subtotal, productDiscount, shippingCharge, total };
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name slug price discountPrice stock images isActive category'
  );
  res.status(200).json({ success: true, cart: formatCartResponse(cart) });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    throw new ApiError(400, 'Quantity must be at least 1');
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found');
  }
  if (product.stock < 1) {
    throw new ApiError(400, 'This product is currently out of stock');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const idx = cart.items.findIndex((i) => String(i.product) === String(productId));
  const nextQty = idx > -1 ? cart.items[idx].quantity + qty : qty;

  if (nextQty > product.stock) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
  }

  if (idx > -1) {
    cart.items[idx].quantity = nextQty;
  } else {
    cart.items.push({ product: productId, quantity: nextQty });
  }

  await cart.save();
  await cart.populate('items.product', 'name slug price discountPrice stock images isActive category');

  res.status(200).json({
    success: true,
    message: 'Added to cart',
    cart: formatCartResponse(cart),
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const qty = Number(req.body.quantity);

  if (!Number.isInteger(qty) || qty < 1) {
    throw new ApiError(400, 'Quantity must be at least 1');
  }

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (qty > product.stock) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available in stock`);
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = cart.items.find((i) => String(i.product) === String(productId));
  if (!item) throw new ApiError(404, 'Item not in cart');

  item.quantity = qty;
  await cart.save();
  await cart.populate('items.product', 'name slug price discountPrice stock images isActive category');

  res.status(200).json({ success: true, cart: formatCartResponse(cart) });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(200).json({ success: true, cart: formatCartResponse(null) });
  }

  cart.items = cart.items.filter((i) => String(i.product) !== String(productId));
  await cart.save();
  await cart.populate('items.product', 'name slug price discountPrice stock images isActive category');

  res.status(200).json({
    success: true,
    message: 'Item removed from cart',
    cart: formatCartResponse(cart),
  });
});

export const syncGuestCart = asyncHandler(async (req, res) => {
  const { items = [] } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  for (const entry of items) {
    const product = await Product.findById(entry.productId);
    if (!product || !product.isActive || product.stock < 1) continue;
    const qty = Math.min(product.stock, Math.max(1, Number(entry.quantity) || 1));
    const idx = cart.items.findIndex((i) => String(i.product) === String(entry.productId));
    if (idx > -1) {
      cart.items[idx].quantity = Math.min(product.stock, Math.max(cart.items[idx].quantity, qty));
    } else {
      cart.items.push({ product: entry.productId, quantity: qty });
    }
  }

  await cart.save();
  await cart.populate('items.product', 'name slug price discountPrice stock images isActive category');
  res.status(200).json({ success: true, cart: formatCartResponse(cart) });
});
