import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { applyCoupon, createOrder, myOrders, getOrder, toggleWishlist, wishlist } from '../controllers/commerce.controller.js';

const router = Router();
router.post('/coupons/apply', applyCoupon);
router.post('/orders', protect, createOrder);
router.get('/orders', protect, myOrders);
router.get('/orders/:id', protect, getOrder);
router.post('/wishlist/:productId', protect, toggleWishlist);
router.get('/wishlist', protect, wishlist);

export default router;
