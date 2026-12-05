import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getCart, replaceCart } from '../controllers/cart.controller.js';

const router = Router();
router.use(protect);
router.get('/', getCart);
router.put('/', replaceCart);
export default router;
