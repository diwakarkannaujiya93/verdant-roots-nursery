import crypto from 'crypto';
import User from '../models/User.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken, attachAuthCookie, clearAuthCookie } from '../utils/generateToken.js';
import { sendEmail } from '../utils/sendEmail.js';

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    phone: phone || '',
    role: 'customer',
  });

  const token = signToken(user._id, user.role);
  attachAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    user: formatUser(user),
    token,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.isBlocked) {
    throw new ApiError(403, 'Your account has been suspended. Please contact support.');
  }

  const token = signToken(user._id, user.role);
  attachAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    user: formatUser(user),
    token,
  });
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: formatUser(req.user) });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If that email is registered, a password reset link has been sent.',
    });
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

  await sendEmail({
    to: user.email,
    subject: 'Verdant Roots - Password Reset Request',
    text: `Reset your password using this link (valid for 15 minutes): ${resetUrl}`,
    html: `<p>You requested a password reset for your Verdant Roots account.</p><p><a href="${resetUrl}">Click here to reset your password</a> (expires in 15 minutes).</p>`,
  });

  res.status(200).json({
    success: true,
    message: 'If that email is registered, a password reset link has been sent.',
    ...(process.env.NODE_ENV !== 'production' ? { devResetToken: resetToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    throw new ApiError(400, 'Reset token and new password are required');
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or has expired');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const authToken = signToken(user._id, user.role);
  attachAuthCookie(res, authToken);

  res.status(200).json({
    success: true,
    message: 'Password reset successful',
    user: formatUser(user),
    token: authToken,
  });
});
