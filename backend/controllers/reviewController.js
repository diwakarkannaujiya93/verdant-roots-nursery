import Review from '../models/Review.js';
import Product from '../models/Product.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const recomputeProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Number(stats[0].avgRating.toFixed(1)),
      numReviews: stats[0].numReviews,
    });
  } else {
    await Product.findByIdAndUpdate(productId, { rating: 0, numReviews: 0 });
  }
};

export const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const existing = await Review.findOne({ user: req.user._id, product: productId });
  if (existing) {
    existing.rating = Number(rating);
    existing.title = title || '';
    existing.comment = comment;
    await existing.save();
    await recomputeProductRating(product._id);
    const populated = await existing.populate('user', 'name');
    return res.status(200).json({ success: true, message: 'Review updated', review: populated });
  }

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating: Number(rating),
    title: title || '',
    comment,
  });

  await recomputeProductRating(product._id);
  const populated = await review.populate('user', 'name');
  res.status(201).json({ success: true, message: 'Review submitted', review: populated });
});

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, reviews });
});

export const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('product', 'name slug')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, reviews });
});

export const toggleReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');

  review.isApproved = !review.isApproved;
  await review.save();
  await recomputeProductRating(review.product);

  res.status(200).json({
    success: true,
    message: review.isApproved ? 'Review approved' : 'Review hidden',
    review,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');

  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this review');
  }

  const productId = review.product;
  await review.deleteOne();
  await recomputeProductRating(productId);

  res.status(200).json({ success: true, message: 'Review deleted' });
});
