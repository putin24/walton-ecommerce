import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCart = asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate({ path: 'items.product', select: 'name slug sku price discountPrice images stock variants isPublished' });
    res.json({ success: true, data: cart?.items || [] });
});

export const replaceCart = asyncHandler(async (req, res) => {
    if (!Array.isArray(req.body.items) || req.body.items.length > 50) throw new ApiError(400, 'Cart must be an array with at most 50 items');
    const merged = new Map();
    for (const item of req.body.items) {
        const productId = String(item.product || '');
        const variantId = item.variantId ? String(item.variantId) : '';
        const quantity = Number(item.quantity);
        if (!/^[a-f\d]{24}$/i.test(productId) || (variantId && !/^[a-f\d]{24}$/i.test(variantId)) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 20) throw new ApiError(400, 'Cart item or quantity is invalid');
        const key = `${productId}:${variantId}`;
        merged.set(key, (merged.get(key) || 0) + quantity);
    }
    if ([...merged.values()].some(quantity => quantity > 20)) throw new ApiError(400, 'Maximum quantity per product option is 20');
    const productIds = [...new Set([...merged.keys()].map(key => key.split(':')[0]))];
    const products = await Product.find({ _id: { $in: productIds }, isPublished: true });
    if (products.length !== productIds.length) throw new ApiError(409, 'Cart contains a product that is no longer available');
    const byId = new Map(products.map(product => [product._id.toString(), product]));
    const items = [...merged.entries()].map(([key, quantity]) => {
        const [productId, variantId] = key.split(':');
        const product = byId.get(productId);
        if (product.variants.length && !variantId) throw new ApiError(400, `Choose an option for ${product.name}`);
        if (variantId && !product.variants.id(variantId)?.isActive) throw new ApiError(400, `Selected option is unavailable for ${product.name}`);
        return { product: productId, variantId: variantId || null, quantity };
    });
    const cart = await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items } }, { new: true, upsert: true, runValidators: true })
        .populate({ path: 'items.product', select: 'name slug sku price discountPrice images stock variants isPublished' });
    res.json({ success: true, data: cart.items });
});
