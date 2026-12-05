import { Router } from 'express';
import { optionalAuth, protect } from '../middleware/auth.js';
import { applyCoupon, createOrder, myOrders, getOrder, cancelMyOrder, requestReturn, toggleWishlist, wishlist, quoteShipping } from '../controllers/commerce.controller.js';

const router = Router();
router.post('/coupons/apply', optionalAuth, applyCoupon);
router.get('/orders/shipping-quote', quoteShipping);
router.post('/orders', optionalAuth, createOrder);
router.get('/orders', protect, myOrders);
router.get('/orders/:id', protect, getOrder);
router.post('/orders/:id/cancel', protect, cancelMyOrder);
router.post('/orders/:id/return', protect, requestReturn);
router.post('/wishlist/:productId', protect, toggleWishlist);
router.get('/wishlist', protect, wishlist);

export default router;
