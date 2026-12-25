import express from 'express';
import {
  getProducts,
  getProductSuggestions,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/suggestions', getProductSuggestions);
router.get('/:id', getProductById);
router.post('/', protect, adminOnly, upload.array('images', 6), createProduct);
router.put('/:id', protect, adminOnly, upload.array('images', 6), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
