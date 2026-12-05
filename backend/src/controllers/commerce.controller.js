import crypto from 'node:crypto';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const applyCoupon = asyncHandler(async (req, res) => {
    const code = String(req.body.code || '').trim().toUpperCase();
    const subtotal = Number(req.body.subtotal || 0);
    const coupon = await Coupon.findOne({ code, isActive: true });
    if (!coupon) throw new ApiError(404, 'Coupon not found');
    if (coupon.startsAt && coupon.startsAt > new Date()) throw new ApiError(400, 'Coupon is not active yet');
    if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'Coupon has expired');
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');
    if (subtotal < coupon.minimumSubtotal) throw new ApiError(400, `Minimum subtotal is ৳${coupon.minimumSubtotal}`);
    let discount = coupon.type === 'percentage' ? subtotal * coupon.value / 100 : coupon.value;
    if (coupon.maximumDiscount) discount = Math.min(discount, coupon.maximumDiscount);
    discount = Math.min(discount, subtotal);
    res.json({ success: true, data: { code: coupon.code, discount } });
});

export const createOrder = asyncHandler(async (req, res) => {
    const { items, shippingAddress, paymentMethod = 'cod', couponCode } = req.body;
    if (!Array.isArray(items) || items.length === 0) throw new ApiError(400, 'Cart is empty');

    const orderItems = [];
    let itemsTotal = 0;
    for (const item of items) {
        const product = await Product.findById(item.product).select('+stock +variants');
        if (!product || !product.isPublished) throw new ApiError(404, 'One or more products are unavailable');
        if (product.stock < Number(item.quantity)) throw new ApiError(409, `Insufficient stock for ${product.name}`);
        const price = product.discountPrice && product.discountPrice < product.price ? product.discountPrice : product.price;
        orderItems.push({ product: product._id, name: product.name, image: product.images[0]?.url, sku: product.sku, variant: item.variant, quantity: Number(item.quantity), price });
        itemsTotal += price * Number(item.quantity);
    }

    let discount = 0;
    if (couponCode) {
        const coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase(), isActive: true });
        if (coupon) {
            if (!coupon.expiresAt || coupon.expiresAt >= new Date()) {
                discount = coupon.type === 'percentage' ? itemsTotal * coupon.value / 100 : coupon.value;
                if (coupon.maximumDiscount) discount = Math.min(discount, coupon.maximumDiscount);
                discount = Math.min(discount, itemsTotal);
            }
        }
    }

    const shippingFee = Number(shippingAddress?.district ? (shippingAddress.district.toLowerCase() === 'dhaka' ? 70 : 130) : 130);
    const total = Math.max(0, itemsTotal - discount) + shippingFee;
    const order = await Order.create({
        orderNumber: `NN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        paymentMethod,
        itemsTotal,
        shippingFee,
        discount,
        couponCode,
        total,
        statusHistory: [{ status: 'pending', note: 'Order placed' }],
    });

    for (const item of orderItems) {
        await Product.updateOne({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity, soldCount: item.quantity } });
    }
    if (couponCode) await Coupon.updateOne({ code: String(couponCode).toUpperCase() }, { $inc: { usedCount: 1 } });
    res.status(201).json({ success: true, data: order });
});

export const myOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate('items.product', 'name slug');
    if (!order) throw new ApiError(404, 'Order not found');
    res.json({ success: true, data: order });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.productId);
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
