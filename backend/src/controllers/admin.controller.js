import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analytics = asyncHandler(async (req, res) => {
    const [sales, orders, customers, products] = await Promise.all([
        Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
        Order.countDocuments(),
        User.countDocuments({ role: 'customer' }),
        Product.countDocuments(),
    ]);
    const recent = await Order.find().sort('-createdAt').limit(8).populate('user', 'name email');
    const chart = await Order.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 86400000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, sales: { $sum: '$total' }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } },
    ]);
    res.json({ success: true, data: { totals: { sales: sales[0]?.total || 0, orders, customers, products }, recent, chart } });
});

export const listUsers = asyncHandler(async (req, res) => res.json({ success: true, data: await User.find().select('-password -refreshTokenHash').sort('-createdAt') }));
export const createProduct = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await Product.create(req.body) }));
export const updateProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) throw new ApiError(404, 'Product not found');
    res.json({ success: true, data: product });
});
export const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found');
    res.json({ success: true, message: 'Product deleted' });
});
export const listCategories = asyncHandler(async (req, res) => res.json({ success: true, data: await Category.find().sort('name') }));
export const createCategory = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await Category.create(req.body) }));
export const updateCategory = asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!category) throw new ApiError(404, 'Category not found'); res.json({ success: true, data: category });
});
export const deleteCategory = asyncHandler(async (req, res) => {
    await Category.findByIdAndDelete(req.params.id); res.json({ success: true, message: 'Category deleted' });
});
export const listOrders = asyncHandler(async (req, res) => res.json({ success: true, data: await Order.find().populate('user', 'name email phone').sort('-createdAt') }));
export const updateOrder = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found');
    if (req.body.status) {
        order.status = req.body.status;
        order.statusHistory.push({ status: req.body.status, note: req.body.note || 'Status updated by admin' });
    }
    if (req.body.paymentStatus) order.paymentStatus = req.body.paymentStatus;
    if (req.body.tracking) order.tracking = req.body.tracking;
    await order.save(); res.json({ success: true, data: order });
});
export const listCoupons = asyncHandler(async (req, res) => res.json({ success: true, data: await Coupon.find().sort('-createdAt') }));
export const upsertCoupon = asyncHandler(async (req, res) => {
    const coupon = req.params.id
        ? await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        : await Coupon.create(req.body);
    res.json({ success: true, data: coupon });
});
export const deleteCoupon = asyncHandler(async (req, res) => { await Coupon.findByIdAndDelete(req.params.id); res.json({ success: true, message: 'Coupon deleted' }); });
export const listReviews = asyncHandler(async (req, res) => res.json({ success: true, data: await Review.find().populate('user', 'name').populate('product', 'name').sort('-createdAt') }));
export const updateReview = asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!review) throw new ApiError(404, 'Review not found'); res.json({ success: true, data: review });
});
