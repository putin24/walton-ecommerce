import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { listProducts, getProduct, listCategories, createReview } from '../controllers/catalog.controller.js';

const router = Router();
router.get('/products', listProducts);
router.get('/products/:slug', getProduct);
router.get('/categories', listCategories);
router.post('/products/:productId/reviews', protect, createReview);

export default router;
