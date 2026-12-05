import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listProducts = asyncHandler(async (req, res) => {
    const { page = 1, limit = 12, search, category, brand, sort = '-createdAt', minPrice, maxPrice, featured } = req.query;
    const filter = { isPublished: true };
    if (search) {
        const term = String(search).trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = ['name', 'sku', 'brand', 'description'].map(field => ({ [field]: { $regex: term, $options: 'i' } }));
    }
    if (category) {
        const cat = await Category.findOne({ slug: category });
        filter.category = cat?._id || null;
    }
    if (brand) filter.brand = brand;
    if (featured !== undefined) filter.featured = featured === 'true';
    if (minPrice || maxPrice) {
        const minimum = minPrice === undefined ? 0 : Number(minPrice);
        const maximum = maxPrice === undefined ? Number.MAX_SAFE_INTEGER : Number(maxPrice);
        if (!Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum) || minimum < 0 || maximum < minimum) throw new ApiError(400, 'Price range is invalid');
        filter.price = { $gte: minimum, $lte: maximum };
    }
    const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
    const safeLimit = Math.min(48, Math.max(1, Number.parseInt(limit, 10) || 12));
    const sortFields = new Set(['-createdAt', 'createdAt', 'price', '-price', '-soldCount', 'name', '-name']);
    const safeSort = sortFields.has(sort) ? sort : '-createdAt';
    const skip = (safePage - 1) * safeLimit;
    const [items, total] = await Promise.all([
        Product.find(filter).populate('category', 'name slug').sort(safeSort).skip(skip).limit(safeLimit),
        Product.countDocuments(filter),
    ]);
    res.json({ success: true, data: { items, pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) } } });
});

export const getProduct = asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, isPublished: true }).populate('category', 'name slug');
    if (!product) throw new ApiError(404, 'Product not found');
    const reviews = await Review.find({ product: product._id, status: 'approved' }).populate('user', 'name').sort('-createdAt').limit(20);
    res.json({ success: true, data: { product, reviews } });
});

export const listCategories = asyncHandler(async (req, res) => {
    res.json({ success: true, data: await Category.find({ isPublished: true }).sort('name') });
});

export const createReview = asyncHandler(async (req, res) => {
    const product = await Product.findOne({ _id: req.params.productId, isPublished: true });
    if (!product) throw new ApiError(404, 'Product not found');
    const eligibleOrder = await Order.exists({ user: req.user._id, status: 'delivered', 'items.product': product._id });
    if (!eligibleOrder) throw new ApiError(403, 'You can review a product after its delivery');
    const review = await Review.findOneAndUpdate(
        { product: product._id, user: req.user._id },
        { $set: { rating: req.body.rating, title: req.body.title, comment: req.body.comment, status: 'pending' } },
        { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
    );
    const stats = await Review.aggregate([{ $match: { product: product._id, status: 'approved' } }, { $group: { _id: '$product', average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
    product.averageRating = stats[0]?.average || 0;
    product.reviewCount = stats[0]?.count || 0;
    await product.save();
    res.status(201).json({ success: true, data: review });
});
