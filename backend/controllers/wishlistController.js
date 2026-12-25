import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name slug price discountPrice images rating numReviews stock isBestseller category'
  );
  res.status(200).json({ success: true, products: wishlist?.products || [] });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  const exists = wishlist.products.some((id) => String(id) === String(productId));
  if (exists) {
    wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
  } else {
    wishlist.products.push(productId);
  }

  await wishlist.save();
  await wishlist.populate(
    'products',
    'name slug price discountPrice images rating numReviews stock isBestseller category'
  );

  res.status(200).json({
    success: true,
    added: !exists,
    message: exists ? 'Removed from wishlist' : 'Added to wishlist',
    products: wishlist.products,
  });
});
