import crypto from 'crypto';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildOrderPricingFromDb } from '../utils/pricing.js';

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VR-${datePart}-${randPart}`;
};

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode, idempotencyKey } = req.body;

  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey, user: req.user._id });
    if (existing) {
      return res.status(200).json({ success: true, order: existing, duplicate: true });
    }
  }

  let sourceItems = items;
  if (!Array.isArray(sourceItems) || sourceItems.length === 0) {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) {
      throw new ApiError(400, 'Your cart is empty');
    }
    sourceItems = cart.items.map((i) => ({ productId: i.product, quantity: i.quantity }));
  }

  const pricing = await buildOrderPricingFromDb(sourceItems, couponCode);

  if (paymentMethod === 'cod') {
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: pricing.orderItems,
      shippingAddress,
      paymentMethod: 'cod',
      paymentInfo: { status: 'pending' },
      couponCode: pricing.coupon?.code || '',
      subtotal: pricing.subtotal,
      discountAmount: pricing.discountAmount,
      shippingCharge: pricing.shippingCharge,
      totalAmount: pricing.totalAmount,
      orderStatus: 'Order Placed',
      statusHistory: [{ status: 'Order Placed', note: 'Cash on Delivery order placed' }],
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    for (const item of pricing.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, soldCount: item.quantity },
      });
    }

    if (pricing.coupon) {
      await Coupon.findByIdAndUpdate(pricing.coupon._id, { $inc: { usedCount: 1 } });
    }

    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order,
    });
  }

  throw new ApiError(400, 'Use /api/payments/razorpay/create-order for Razorpay payments');
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found');

  const isOwner = String(order.user._id) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this order');
  }

  res.status(200).json({ success: true, order });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');

  const cancellable = ['Order Placed', 'Confirmed', 'Processing'];
  if (!cancellable.includes(order.orderStatus)) {
    throw new ApiError(400, `Order cannot be cancelled once it is "${order.orderStatus}"`);
  }

  order.orderStatus = 'Cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.statusHistory.push({ status: 'Cancelled', note: order.cancelReason });

  if (order.paymentInfo.status === 'paid') {
    order.paymentInfo.status = 'refunded';
  }

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, soldCount: -item.quantity },
    });
  }

  await order.save();
  res.status(200).json({ success: true, message: 'Order cancelled successfully', order });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.orderStatus = status;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'shippingAddress.fullName': regex },
      { 'shippingAddress.phone': regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [total, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
  ]);

  res.status(200).json({
    success: true,
    orders,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (status && !ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid order status');
  }

  if (status && status !== order.orderStatus) {
    if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, soldCount: -item.quantity },
        });
      }
    }
    order.orderStatus = status;
    order.statusHistory.push({ status, note: note || `Status updated to ${status}` });
    if (status === 'Delivered') {
      order.deliveredAt = new Date();
      if (order.paymentMethod === 'cod') {
        order.paymentInfo.status = 'paid';
        order.paymentInfo.paidAt = new Date();
      }
    }
  }

  if (paymentStatus && ['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
    order.paymentInfo.status = paymentStatus;
  }

  await order.save();
  res.status(200).json({ success: true, message: 'Order status updated', order });
});
