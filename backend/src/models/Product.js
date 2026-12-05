import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({ color: String, size: String, sku: { type: String, trim: true, required: true }, attributes: { type: Map, of: String }, stock: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger }, price: { type: Number, min: 0, validate: Number.isSafeInteger }, isActive: { type: Boolean, default: true } }, { _id: true });

const schema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    sku: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    shortDescription: String,
    warranty: { type: String, maxlength: 300 },
    price: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
    discountPrice: { type: Number, min: 0, validate: Number.isSafeInteger },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    brand: { type: String, trim: true },
    images: [{ url: String, publicId: String, alt: String }],
    stock: { type: Number, required: true, min: 0, default: 0, validate: Number.isSafeInteger },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    variants: [variantSchema],
    weight: Number,
    specifications: { type: Map, of: String },
    featured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    seoTitle: String,
    seoDescription: String,
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

schema.index({ name: 'text', description: 'text', brand: 'text' });
schema.index({ 'variants.sku': 1 }, { unique: true, sparse: true });
schema.path('discountPrice').validate(function (value) {
    if (value === undefined || value === null) return true;
    const regularPrice = this instanceof mongoose.Query ? this.get('price') : this.price;
    return regularPrice === undefined || value <= regularPrice;
}, 'Sale price cannot exceed regular price');

export default mongoose.model('Product', schema);
