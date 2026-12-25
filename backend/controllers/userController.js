import User from '../models/User.js';
import Order from '../models/Order.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.status(200).json({ success: true, user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  if (req.body.name) user.name = req.body.name.trim();
  if (req.body.phone !== undefined) user.phone = req.body.phone.trim();

  if (req.body.newPassword) {
    if (!req.body.currentPassword) {
      throw new ApiError(400, 'Current password is required to change your password');
    }
    const isMatch = await user.matchPassword(req.body.currentPassword);
    if (!isMatch) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    if (req.body.newPassword.length < 6) {
      throw new ApiError(400, 'New password must be at least 6 characters');
    }
    user.password = req.body.newPassword;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
    },
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
  const orderStats = await Order.aggregate([
    { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$totalAmount' } } },
  ]);
  const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));

  const data = users.map((u) => {
    const stat = statsMap.get(String(u._id)) || { orderCount: 0, totalSpent: 0 };
    return { ...u.toObject(), ...stat };
  });

  res.status(200).json({ success: true, users: data });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') {
    throw new ApiError(400, 'Admin accounts cannot be blocked');
  }

  user.isBlocked = Boolean(req.body.isBlocked);
  await user.save();

  res.status(200).json({
    success: true,
    message: user.isBlocked ? 'Customer account blocked' : 'Customer account unblocked',
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      isBlocked: user.isBlocked,
    },
  });
});
