import { z } from 'zod';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listProducts = asyncHandler(async (req, res) => {
    const { page = 1, limit = 12, search, category, brand, sort = '-createdAt', minPrice, maxPrice, featured } = req.query;
    const filter = { isPublished: true };
    if (search) filter.$text = { $search: search };
    if (category) {
        const cat = await Category.findOne({ slug: category });
        if (cat) filter.category = cat._id;
    }
    if (brand) filter.brand = brand;
    if (featured !== undefined) filter.featured = featured === 'true';
    if (minPrice || maxPrice) filter.price = { ...(minPrice ? { $gte: Number(minPrice) } : {}), ...(maxPrice ? { $lte: Number(maxPrice) } : {}) };
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
        Product.find(filter).populate('category', 'name slug').sort(sort).skip(skip).limit(Number(limit)),
        Product.countDocuments(filter),
    ]);
    res.json({ success: true, data: { items, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } } });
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
    const product = await Product.findById(req.params.productId);
    if (!product) throw new ApiError(404, 'Product not found');
    const review = await Review.findOneAndUpdate(
        { product: product._id, user: req.user._id },
        { rating: req.body.rating, title: req.body.title, comment: req.body.comment },
        { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
    );
    const stats = await Review.aggregate([{ $match: { product: product._id, status: 'approved' } }, { $group: { _id: '$product', average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
    product.averageRating = stats[0]?.average || 0;
    product.reviewCount = stats[0]?.count || 0;
    await product.save();
    res.status(201).json({ success: true, data: review });
});
