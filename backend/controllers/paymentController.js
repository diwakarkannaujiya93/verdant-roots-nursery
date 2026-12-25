import crypto from 'crypto';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildOrderPricingFromDb } from '../utils/pricing.js';
import { getRazorpayInstance, isRazorpayConfigured } from '../config/razorpay.js';

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VR-${datePart}-${randPart}`;
};

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      503,
      'Razorpay payment gateway is not configured on the server. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET or select Cash on Delivery.'
    );
  }

  const { items, shippingAddress, couponCode, idempotencyKey } = req.body;

  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey, user: req.user._id });
    if (existing && existing.paymentInfo.razorpayOrderId) {
      return res.status(200).json({
        success: true,
        orderId: existing._id,
        razorpayOrderId: existing.paymentInfo.razorpayOrderId,
        amount: Math.round(existing.totalAmount * 100),
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
      });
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
  const amountInPaise = Math.round(pricing.totalAmount * 100);

  const razorpay = getRazorpayInstance();
  const rpOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt: `rcpt_${Date.now()}`,
  });

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: pricing.orderItems,
    shippingAddress,
    paymentMethod: 'razorpay',
    paymentInfo: {
      razorpayOrderId: rpOrder.id,
      status: 'pending',
    },
    couponCode: pricing.coupon?.code || '',
    subtotal: pricing.subtotal,
    discountAmount: pricing.discountAmount,
    shippingCharge: pricing.shippingCharge,
    totalAmount: pricing.totalAmount,
    orderStatus: 'Order Placed',
    statusHistory: [{ status: 'Order Placed', note: 'Awaiting online payment verification' }],
    ...(idempotencyKey ? { idempotencyKey } : {}),
  });

  res.status(201).json({
    success: true,
    orderId: order._id,
    orderNumber: order.orderNumber,
    razorpayOrderId: rpOrder.id,
    amount: amountInPaise,
    currency: 'INR',
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(400, 'Missing Razorpay payment verification parameters');
  }

  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');

  if (order.paymentInfo.status === 'paid') {
    return res.status(200).json({
      success: true,
      message: 'Payment already verified',
      order,
    });
  }

  if (order.paymentInfo.razorpayOrderId !== razorpay_order_id) {
    throw new ApiError(400, 'Razorpay order ID mismatch');
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    order.paymentInfo.status = 'failed';
    order.paymentInfo.failureReason = 'Signature verification failed';
    await order.save();
    throw new ApiError(400, 'Payment signature verification failed');
  }

  order.paymentInfo.razorpayPaymentId = razorpay_payment_id;
  order.paymentInfo.razorpaySignature = razorpay_signature;
  order.paymentInfo.status = 'paid';
  order.paymentInfo.paidAt = new Date();
  order.orderStatus = 'Confirmed';
  order.statusHistory.push({ status: 'Confirmed', note: `Razorpay payment verified (${razorpay_payment_id})` });
  await order.save();

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, soldCount: item.quantity },
    });
  }

  if (order.couponCode) {
    await Coupon.findOneAndUpdate({ code: order.couponCode }, { $inc: { usedCount: 1 } });
  }

  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

  res.status(200).json({
    success: true,
    message: 'Payment verified and order confirmed!',
    order,
  });
});

export const markPaymentFailed = asyncHandler(async (req, res) => {
  const { orderId, reason } = req.body;
  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');

  if (order.paymentInfo.status !== 'paid') {
    order.paymentInfo.status = 'failed';
    order.paymentInfo.failureReason = reason || 'Payment cancelled or failed';
    order.orderStatus = 'Cancelled';
    order.statusHistory.push({ status: 'Cancelled', note: order.paymentInfo.failureReason });
    await order.save();
  }

  res.status(200).json({ success: true, message: 'Payment failure recorded' });
});
