import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { updateProfile, addAddress, updateAddress, deleteAddress, myReviews } from '../controllers/profile.controller.js';

const router = Router();
router.use(protect);
router.patch('/', updateProfile);
router.get('/reviews', myReviews);
router.post('/addresses', addAddress);
router.put('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', deleteAddress);

export default router;
