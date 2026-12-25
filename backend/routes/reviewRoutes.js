import express from 'express';
import {
  createReview,
  getProductReviews,
  getAllReviewsAdmin,
  toggleReviewApproval,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/admin/all', protect, adminOnly, getAllReviewsAdmin);
router.put('/:id/toggle-approval', protect, adminOnly, toggleReviewApproval);
router.get('/:productId', getProductReviews);
router.post('/', protect, createReview);
router.delete('/:id', protect, deleteReview);

export default router;
