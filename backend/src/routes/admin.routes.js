import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import * as admin from '../controllers/admin.controller.js';

const router = Router();
router.use(protect, authorize('admin', 'superAdmin'));
router.get('/analytics', admin.analytics);
router.get('/users', admin.listUsers);
router.patch('/users/:id/status', admin.updateCustomerStatus);
router.get('/products', admin.listProducts);
router.post('/products', admin.createProduct);
router.put('/products/:id', admin.updateProduct);
router.delete('/products/:id', admin.deleteProduct);
router.get('/categories', admin.listCategories);
router.post('/categories', admin.createCategory);
router.put('/categories/:id', admin.updateCategory);
router.delete('/categories/:id', admin.deleteCategory);
router.get('/orders', admin.listOrders);
router.patch('/orders/:id', admin.updateOrder);
router.get('/coupons', admin.listCoupons);
router.post('/coupons', admin.upsertCoupon);
router.put('/coupons/:id', admin.upsertCoupon);
router.delete('/coupons/:id', admin.deleteCoupon);
router.get('/reviews', admin.listReviews);
router.patch('/reviews/:id', admin.updateReview);
router.get('/inventory/movements', admin.listInventoryMovements);
router.get('/audit-logs', admin.listAdminLogs);

export default router;
