import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import InventoryMovement from '../models/InventoryMovement.js';
import AdminLog from '../models/AdminLog.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { transitions } from './commerce.controller.js';

async function audit(req, action, entityType, entityId, metadata = {}) {
    try { await AdminLog.create({ admin: req.user._id, action, entityType, entityId, metadata, ipAddress: req.ip }); }
    catch (error) { console.error('Admin audit log failed:', error.message); }
}
async function recordMovement(data) {
    try { await InventoryMovement.create(data); }
    catch (error) { console.error('Inventory movement log failed:', error.message); }
}

export const analytics = asyncHandler(async (req, res) => {
    const [sales, orderValue, orders, customers, products, lowStock] = await Promise.all([
        Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
        Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
        Order.countDocuments(),
        User.countDocuments({ role: 'customer' }),
        Product.countDocuments(),
        Product.countDocuments({ isPublished: true, $expr: { $lte: ['$stock', '$lowStockThreshold'] } }),
    ]);
    const recent = await Order.find().sort('-createdAt').limit(8).populate('user', 'name email');
    const chartRows = await Order.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 86400000) } } },
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, sales: { $sum: '$total' }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } },
    ]);
    const dailyTotals = new Map(chartRows.map(row => [row._id, row]));
    const today = new Date();
    const chart = Array.from({ length: 30 }, (_, index) => {
        const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 29 + index));
        const key = day.toISOString().slice(0, 10);
        return dailyTotals.get(key) || { _id: key, sales: 0, orders: 0 };
    });
    res.json({ success: true, data: { totals: { sales: sales[0]?.total || 0, orderValue: orderValue[0]?.total || 0, orders, customers, products, lowStock }, recent, chart } });
});

export const listProducts = asyncHandler(async (req, res) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const [items, total] = await Promise.all([Product.find().populate('category', 'name slug').sort('-updatedAt').skip((page - 1) * limit).limit(limit), Product.countDocuments()]);
    res.json({ success: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
});

export const listUsers = asyncHandler(async (req, res) => res.json({ success: true, data: await User.find().select('-password -refreshTokenHash').sort('-createdAt') }));
export const updateCustomerStatus = asyncHandler(async (req, res) => {
    if (!['active', 'blocked'].includes(req.body.status)) throw new ApiError(400, 'Customer status must be active or blocked');
    const user = await User.findOneAndUpdate({ _id: req.params.id, role: 'customer' }, { $set: { status: req.body.status } }, { new: true }).select('name email status');
    if (!user) throw new ApiError(404, 'Customer not found');
    await audit(req, `customer_${req.body.status}`, 'user', user._id);
    res.json({ success: true, data: user });
});
const productFields = ['name', 'slug', 'sku', 'description', 'shortDescription', 'price', 'discountPrice', 'category', 'brand', 'images', 'stock', 'variants', 'weight', 'specifications', 'featured', 'isPublished', 'warranty'];
function pickFields(body, fields) { return Object.fromEntries(fields.filter(field => body[field] !== undefined).map(field => [field, body[field]])); }
function makeSlug(value) { return String(value || '').trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
export const createProduct = asyncHandler(async (req, res) => {
    const data = pickFields(req.body, productFields);
    data.slug = makeSlug(data.slug || data.name);
    data.brand = 'Walton';
    if (!data.name || !data.sku || !data.description || !data.category || !Number.isSafeInteger(data.price) || !Number.isSafeInteger(data.stock)) throw new ApiError(400, 'Name, SKU, description, category, whole-taka price and stock are required');
    if (data.discountPrice != null && (!Number.isSafeInteger(data.discountPrice) || data.discountPrice > data.price)) throw new ApiError(400, 'Sale price must be a whole-taka amount no greater than the regular price');
    if (!await Category.exists({ _id: data.category })) throw new ApiError(400, 'Select an existing category');
    const product = await Product.create(data);
    if (product.stock) await recordMovement({ product: product._id, sku: product.sku, quantityDelta: product.stock, reason: 'admin_adjustment', actor: req.user._id });
    for (const variant of product.variants) if (variant.stock) await recordMovement({ product: product._id, sku: variant.sku, quantityDelta: variant.stock, reason: 'admin_adjustment', actor: req.user._id });
    await audit(req, 'product_created', 'product', product._id, { sku: product.sku });
    res.status(201).json({ success: true, data: product });
});
export const updateProduct = asyncHandler(async (req, res) => {
    const data = pickFields(req.body, productFields);
    const previous = await Product.findById(req.params.id);
    if (!previous) throw new ApiError(404, 'Product not found');
    if (data.variants) {
        const nextIds = new Set(data.variants.filter(variant => variant._id).map(variant => String(variant._id)));
        const removedIds = previous.variants.filter(variant => !nextIds.has(variant._id.toString())).map(variant => variant._id);
        if (removedIds.length && await Order.exists({ status: { $nin: ['delivered', 'cancelled', 'returned'] }, items: { $elemMatch: { product: previous._id, 'variant._id': { $in: removedIds } } } })) {
            throw new ApiError(409, 'An option with an active order cannot be removed; mark it inactive instead');
        }
    }
    if (data.name && data.slug === undefined) data.slug = makeSlug(data.name);
    if (data.brand !== undefined) data.brand = 'Walton';
    if (data.discountPrice !== undefined && data.price !== undefined && data.discountPrice > data.price) throw new ApiError(400, 'Sale price cannot exceed regular price');
    if (data.category && !await Category.exists({ _id: data.category })) throw new ApiError(400, 'Select an existing category');
    if (data.price !== undefined && !Number.isSafeInteger(data.price)) throw new ApiError(400, 'Price must be a whole-taka amount');
    if (data.stock !== undefined && (!Number.isSafeInteger(data.stock) || data.stock < 0)) throw new ApiError(400, 'Stock must be a non-negative whole number');
    const nextDiscount = data.discountPrice === undefined ? previous.discountPrice : data.discountPrice;
    const nextPrice = data.price ?? previous.price;
    if (nextDiscount !== undefined && nextDiscount !== null && (!Number.isSafeInteger(nextDiscount) || nextDiscount > nextPrice)) throw new ApiError(400, 'Sale price cannot exceed regular price');
    const product = await Product.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
    if (data.stock !== undefined && data.stock !== previous.stock) await recordMovement({ product: product._id, sku: product.sku, quantityDelta: data.stock - previous.stock, reason: 'admin_adjustment', actor: req.user._id });
    if (data.variants) {
        const before = new Map(previous.variants.map(variant => [variant.sku, variant.stock]));
        const after = new Map(product.variants.map(variant => [variant.sku, variant.stock]));
        for (const sku of new Set([...before.keys(), ...after.keys()])) {
            const quantityDelta = (after.get(sku) || 0) - (before.get(sku) || 0);
            if (quantityDelta) await recordMovement({ product: product._id, sku, quantityDelta, reason: 'admin_adjustment', actor: req.user._id });
        }
    }
    await audit(req, 'product_updated', 'product', product._id);
    res.json({ success: true, data: product });
});
export const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, { isPublished: false }, { new: true });
    if (!product) throw new ApiError(404, 'Product not found');
    await audit(req, 'product_archived', 'product', product._id);
    res.json({ success: true, message: 'Product deleted' });
});
export const listCategories = asyncHandler(async (req, res) => res.json({ success: true, data: await Category.find().sort('name') }));
export const createCategory = asyncHandler(async (req, res) => {
    const data = pickFields(req.body, ['name', 'slug', 'description', 'image', 'parent', 'isPublished', 'sortOrder']);
    data.slug = makeSlug(data.slug || data.name);
    if (!data.name || !data.slug) throw new ApiError(400, 'Category name is required');
    const category = await Category.create(data);
    await audit(req, 'category_created', 'category', category._id);
    res.status(201).json({ success: true, data: category });
});
export const updateCategory = asyncHandler(async (req, res) => {
    const data = pickFields(req.body, ['name', 'slug', 'description', 'image', 'parent', 'isPublished', 'sortOrder']);
    if (data.name && data.slug === undefined) data.slug = makeSlug(data.name);
    const category = await Category.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
    if (!category) throw new ApiError(404, 'Category not found');
    await audit(req, 'category_updated', 'category', category._id);
    res.json({ success: true, data: category });
});
export const deleteCategory = asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndUpdate(req.params.id, { isPublished: false }, { new: true });
    if (!category) throw new ApiError(404, 'Category not found');
    await audit(req, 'category_archived', 'category', category._id);
    res.json({ success: true, message: 'Category archived' });
});
export const listOrders = asyncHandler(async (req, res) => res.json({ success: true, data: await Order.find().populate('user', 'name email phone').sort('-createdAt') }));
export const updateOrder = asyncHandler(async (req, res) => {
    let order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found');
    if (req.body.status) {
        if (!transitions[order.status]?.includes(req.body.status)) throw new ApiError(409, `Invalid order status transition: ${order.status} to ${req.body.status}`);
        const oldStatus = order.status;
        const update = { status: req.body.status };
        if (req.body.status === 'delivered' && order.paymentMethod === 'cod') update.paymentStatus = 'paid';
        order = await Order.findOneAndUpdate(
            { _id: order._id, status: oldStatus },
            { $set: update, $push: { statusHistory: { status: req.body.status, note: req.body.note || 'Status updated by admin', changedBy: req.user._id } } },
            { new: true },
        );
        if (!order) throw new ApiError(409, 'Order status changed; refresh and try again');
        if (req.body.status === 'cancelled') {
            await Promise.all(order.items.map(item => item.variant?._id
                ? Product.updateOne({ _id: item.product, 'variants._id': item.variant._id }, { $inc: { 'variants.$.stock': item.quantity, soldCount: -item.quantity } })
                : Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity, soldCount: -item.quantity } })));
            await InventoryMovement.insertMany(order.items.map(item => ({ product: item.product, sku: item.sku, quantityDelta: item.quantity, reason: 'order_cancelled', order: order._id, actor: req.user._id })));
            if (order.couponCode) await Coupon.updateOne({ code: order.couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
        }
        await audit(req, `order_${req.body.status}`, 'order', order._id);
    }
    if (req.body.paymentStatus) {
        if (!['unpaid', 'pending', 'paid', 'failed', 'refunded', 'partially_refunded'].includes(req.body.paymentStatus)) throw new ApiError(400, 'Invalid payment status');
        order.paymentStatus = req.body.paymentStatus;
    }
    if (req.body.tracking) order.tracking = { provider: String(req.body.tracking.provider || '').slice(0, 100), trackingNumber: String(req.body.tracking.trackingNumber || '').slice(0, 100), url: String(req.body.tracking.url || '').slice(0, 500) };
    await order.save(); res.json({ success: true, data: order });
});
export const listCoupons = asyncHandler(async (req, res) => res.json({ success: true, data: await Coupon.find().sort('-createdAt') }));
export const upsertCoupon = asyncHandler(async (req, res) => {
    const data = pickFields(req.body, ['code', 'type', 'value', 'minimumSubtotal', 'maximumDiscount', 'usageLimit', 'perUserLimit', 'startsAt', 'expiresAt', 'isActive']);
    if (data.code !== undefined) data.code = String(data.code).trim().toUpperCase();
    if (data.type && !['percentage', 'fixed'].includes(data.type)) throw new ApiError(400, 'Coupon type must be percentage or fixed');
    if (data.value !== undefined && (!Number.isSafeInteger(data.value) || data.value <= 0 || (data.type === 'percentage' && data.value > 100))) throw new ApiError(400, 'Coupon value is invalid');
    for (const field of ['minimumSubtotal', 'maximumDiscount', 'usageLimit', 'perUserLimit']) {
        if (data[field] !== undefined && (!Number.isSafeInteger(data[field]) || data[field] < 0)) throw new ApiError(400, `${field} must be a non-negative whole number`);
    }
    const coupon = req.params.id
        ? await Coupon.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true })
        : await Coupon.create(data);
    if (!coupon) throw new ApiError(404, 'Coupon not found');
    await audit(req, req.params.id ? 'coupon_updated' : 'coupon_created', 'coupon', coupon._id);
    res.json({ success: true, data: coupon });
});
export const deleteCoupon = asyncHandler(async (req, res) => { const coupon = await Coupon.findByIdAndDelete(req.params.id); if (!coupon) throw new ApiError(404, 'Coupon not found'); await audit(req, 'coupon_deleted', 'coupon', coupon._id); res.json({ success: true, message: 'Coupon deleted' }); });
export const listReviews = asyncHandler(async (req, res) => res.json({ success: true, data: await Review.find().populate('user', 'name').populate('product', 'name').sort('-createdAt') }));
export const updateReview = asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!review) throw new ApiError(404, 'Review not found');
    const [stats] = await Review.aggregate([{ $match: { product: review.product, status: 'approved' } }, { $group: { _id: '$product', average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
    await Product.updateOne({ _id: review.product }, { $set: { averageRating: stats?.average || 0, reviewCount: stats?.count || 0 } });
    await audit(req, `review_${req.body.status}`, 'review', review._id);
    res.json({ success: true, data: review });
});
export const listInventoryMovements = asyncHandler(async (req, res) => res.json({ success: true, data: await InventoryMovement.find().populate('product', 'name').populate('actor', 'name email').sort('-createdAt').limit(200) }));
export const listAdminLogs = asyncHandler(async (req, res) => res.json({ success: true, data: await AdminLog.find().populate('admin', 'name email').sort('-createdAt').limit(200) }));
