import express from 'express';
import { body } from 'express-validator';
import { subscribeNewsletter } from '../controllers/newsletterController.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/',
  [body('email').isEmail().withMessage('Please enter a valid email address')],
  validateRequest,
  subscribeNewsletter
);

export default router;
