import express from 'express';
import {
  getProfile,
  updateProfile,
  getAllUsers,
  updateUserStatus,
} from '../controllers/userController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/', adminOnly, getAllUsers);
router.put('/:id/status', adminOnly, updateUserStatus);

export default router;
