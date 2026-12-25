import Newsletter from '../models/Newsletter.js';
import asyncHandler from '../utils/asyncHandler.js';

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const email = req.body.email?.toLowerCase().trim();
  const existing = await Newsletter.findOne({ email });
  if (existing) {
    if (!existing.isSubscribed) {
      existing.isSubscribed = true;
      await existing.save();
    }
    return res.status(200).json({
      success: true,
      message: 'You are subscribed to Verdant Roots seasonal updates!',
    });
  }

  await Newsletter.create({ email });
  res.status(201).json({
    success: true,
    message: 'Welcome to Verdant Roots! Check your inbox for plant care tips & offers.',
  });
});
