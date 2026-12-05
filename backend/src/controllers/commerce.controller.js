import crypto from 'node:crypto';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import InventoryMovement from '../models/InventoryMovement.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { env } from '../config/env.js';

const allowedPayments = new Set(['cod']);
export const transitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: ['return_requested'],
    return_requested: ['returned'],
    cancelled: [],
    returned: [],
};

function validAddress(address = {}) {
    return ['name', 'phone', 'district', 'area', 'address'].every(key => typeof address[key] === 'string' && address[key].trim());
}

async function calculateCoupon(code, subtotal, userId) {
    if (!code) return { discount: 0 };
    const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase(), isActive: true });
    const now = new Date();
    if (!coupon || (coupon.startsAt && coupon.startsAt > now) || (coupon.expiresAt && coupon.expiresAt < now)) throw new ApiError(400, 'Coupon is invalid or expired');
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');
    if (subtotal < coupon.minimumSubtotal) throw new ApiError(400, `Minimum subtotal is ৳${coupon.minimumSubtotal}`);
    if (coupon.perUserLimit && !userId) throw new ApiError(401, 'Sign in to use this coupon');
    if (coupon.perUserLimit && userId) {
        const uses = await Order.countDocuments({ user: userId, couponCode: coupon.code, status: { $ne: 'cancelled' } });
        if (uses >= coupon.perUserLimit) throw new ApiError(400, 'Coupon usage limit reached for this account');
    }
    let discount = coupon.type === 'percentage' ? Math.floor(subtotal * coupon.value / 100) : coupon.value;
    if (coupon.maximumDiscount) discount = Math.min(discount, coupon.maximumDiscount);
    return { coupon, discount: Math.min(discount, subtotal) };
}

export const applyCoupon = asyncHandler(async (req, res) => {
    const subtotal = Number(req.body.subtotal);
    if (!Number.isSafeInteger(subtotal) || subtotal < 0) throw new ApiError(400, 'Subtotal is invalid');
    const result = await calculateCoupon(req.body.code, subtotal, req.user?._id);
    res.json({ success: true, data: { code: result.coupon.code, discount: result.discount } });
});

export const quoteShipping = asyncHandler(async (req, res) => {
    const district = String(req.query.district || '').trim();
    const zone = req.query.zone === 'inside-dhaka' || req.query.zone === 'outside-dhaka'
        ? req.query.zone
        : (district.toLowerCase() === 'dhaka' ? 'inside-dhaka' : 'outside-dhaka');
    res.json({ success: true, data: { district, area: zone, fee: zone === 'inside-dhaka' ? env.dhakaDeliveryFee : env.otherDeliveryFee } });
});

export const createOrder = asyncHandler(async (req, res) => {
    const { items, shippingAddress, paymentMethod = 'cod', couponCode } = req.body;
    const requestedZone = req.body.deliveryZone;
    if (requestedZone && !['inside-dhaka', 'outside-dhaka'].includes(requestedZone)) throw new ApiError(400, 'Delivery area is invalid');
    if (!validAddress(shippingAddress)) throw new ApiError(400, 'Complete recipient, phone, district, area and delivery address are required');
    if (!allowedPayments.has(paymentMethod)) throw new ApiError(400, 'Only Cash on Delivery is currently available');
    if (!Array.isArray(items) || items.length === 0 || items.length > 30) throw new ApiError(400, 'Cart must contain between 1 and 30 items');

    const quantities = new Map();
    for (const item of items) {
        const id = String(item.product || '');
        const quantity = Number(item.quantity);
        if (!/^[a-f\d]{24}$/i.test(id) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 20) throw new ApiError(400, 'Cart contains an invalid product or quantity');
        const variantId = item.variantId ? String(item.variantId) : '';
        if (variantId && !/^[a-f\d]{24}$/i.test(variantId)) throw new ApiError(400, 'Cart contains an invalid product variant');
        const key = `${id}:${variantId}`;
        quantities.set(key, (quantities.get(key) || 0) + quantity);
    }

    const productIds = [...new Set([...quantities.keys()].map(key => key.split(':')[0]))];
    const products = await Product.find({ _id: { $in: productIds }, isPublished: true });
    if (products.length !== productIds.length) throw new ApiError(409, 'One or more products are unavailable');
    const productById = new Map(products.map(product => [product._id.toString(), product]));
    const orderItems = [...quantities.entries()].map(([key, quantity]) => {
        const [productId, variantId] = key.split(':');
        const product = productById.get(productId);
        const variant = variantId ? product.variants.id(variantId) : null;
        if (product.variants.length && (!variant || !variant.isActive)) throw new ApiError(409, `Select an available option for ${product.name}`);
        if (variantId && !variant) throw new ApiError(409, `Selected option is unavailable for ${product.name}`);
        const stock = variant ? variant.stock : product.stock;
        if (stock < quantity) throw new ApiError(409, `Insufficient stock for ${product.name}`);
        const productPrice = product.discountPrice && product.discountPrice < product.price ? product.discountPrice : product.price;
        const unitPrice = variant?.price ?? productPrice;
        const attributes = variant ? Object.fromEntries(variant.attributes || []) : null;
        const variantSnapshot = variant ? { _id: variant._id, sku: variant.sku, color: variant.color, size: variant.size, attributes } : null;
        return { product: product._id, name: product.name, image: product.images[0]?.url, sku: variant?.sku || product.sku, variant: variantSnapshot, quantity, price: unitPrice };
    });
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (!Number.isSafeInteger(subtotal)) throw new ApiError(400, 'Order amount is invalid');
    const { coupon, discount } = await calculateCoupon(couponCode, subtotal, req.user?._id);
    const isDhaka = requestedZone ? requestedZone === 'inside-dhaka' : String(shippingAddress.district).trim().toLowerCase() === 'dhaka';
    const shippingFee = isDhaka ? env.dhakaDeliveryFee : env.otherDeliveryFee;
    const order = await Order.create({
        orderNumber: `WAL-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        user: req.user?._id || null,
        items: orderItems,
        shippingAddress: Object.fromEntries(['name', 'phone', 'district', 'area', 'address'].map(key => [key, shippingAddress[key].trim()])),
        paymentMethod: 'cod', paymentStatus: 'unpaid', itemsTotal: subtotal, shippingFee, discount,
        couponCode: coupon?.code, total: subtotal - discount + shippingFee,
        statusHistory: [{ status: 'pending', note: req.user ? 'Order placed' : 'Guest order placed', changedBy: req.user?._id || null }],
    });

    const reserved = [];
    try {
        for (const item of orderItems) {
            const variantId = item.variant?._id;
            const filter = variantId
                ? { _id: item.product, 'variants._id': variantId, 'variants.isActive': true, 'variants.stock': { $gte: item.quantity } }
                : { _id: item.product, stock: { $gte: item.quantity } };
            const increments = variantId
                ? { 'variants.$.stock': -item.quantity, soldCount: item.quantity }
                : { stock: -item.quantity, soldCount: item.quantity };
            const result = await Product.updateOne(filter, { $inc: increments });
            if (!result.modifiedCount) throw new ApiError(409, `Stock changed while placing the order for ${item.name}`);
            reserved.push(item);
        }
        if (coupon) {
            const result = await Coupon.updateOne({ _id: coupon._id, isActive: true, ...(coupon.usageLimit ? { usedCount: { $lt: coupon.usageLimit } } : {}) }, { $inc: { usedCount: 1 } });
            if (!result.modifiedCount) throw new ApiError(409, 'Coupon usage limit reached');
        }
        await InventoryMovement.insertMany(orderItems.map(item => ({ product: item.product, sku: item.sku, quantityDelta: -item.quantity, reason: 'order_placed', order: order._id, actor: req.user._id })));
    } catch (error) {
        await Promise.all(reserved.map(item => item.variant?._id
            ? Product.updateOne({ _id: item.product, 'variants._id': item.variant._id }, { $inc: { 'variants.$.stock': item.quantity, soldCount: -item.quantity } })
            : Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity, soldCount: -item.quantity } })));
        await InventoryMovement.deleteMany({ order: order._id });
        await Order.deleteOne({ _id: order._id });
        throw error;
    }
    res.status(201).json({ success: true, data: order });
});

export const myOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
    const order = await Order.findOne({ $or: [{ _id: req.params.id.match(/^[a-f\d]{24}$/i) ? req.params.id : null }, { orderNumber: req.params.id }], user: req.user._id }).populate('items.product', 'name slug');
    if (!order) throw new ApiError(404, 'Order not found');
    res.json({ success: true, data: order });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
    const order = await Order.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id, status: { $in: ['pending', 'confirmed'] } },
        { $set: { status: 'cancelled' }, $push: { statusHistory: { status: 'cancelled', note: 'Cancelled by customer', changedBy: req.user._id } } },
        { new: true },
    );
    if (!order) {
        if (!await Order.exists({ _id: req.params.id, user: req.user._id })) throw new ApiError(404, 'Order not found');
        throw new ApiError(409, 'This order can no longer be cancelled');
    }
    await Promise.all(order.items.map(item => item.variant?._id
        ? Product.updateOne({ _id: item.product, 'variants._id': item.variant._id }, { $inc: { 'variants.$.stock': item.quantity, soldCount: -item.quantity } })
        : Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity, soldCount: -item.quantity } })));
    await InventoryMovement.insertMany(order.items.map(item => ({ product: item.product, sku: item.sku, quantityDelta: item.quantity, reason: 'order_cancelled', order: order._id, actor: req.user._id })));
    if (order.couponCode) await Coupon.updateOne({ code: order.couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
    res.json({ success: true, data: order });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
    const product = await Product.findOne({ _id: req.params.productId, isPublished: true });
    if (!product) throw new ApiError(404, 'Product not found');
    const exists = req.user.wishlist.some(id => id.toString() === product._id.toString());
    if (exists) req.user.wishlist.pull(product._id); else req.user.wishlist.addToSet(product._id);
    await req.user.save({ validateBeforeSave: false });
    res.json({ success: true, data: { wishlist: req.user.wishlist, inWishlist: !exists } });
});

export const wishlist = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({ success: true, data: user.wishlist });
});

export const requestReturn = asyncHandler(async (req, res) => {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) throw new ApiError(404, 'Order not found');
    if (!transitions[order.status]?.includes('return_requested')) throw new ApiError(409, 'This order is not eligible for a return request');
    order.status = 'return_requested';
    order.statusHistory.push({ status: order.status, note: String(req.body.note || 'Return requested').slice(0, 500), changedBy: req.user._id });
    await order.save();
    res.json({ success: true, data: order });
});
