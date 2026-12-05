import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({ color: String, size: String, sku: String, stock: { type: Number, default: 0, min: 0 }, price: Number }, { _id: true });

const schema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    sku: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    shortDescription: String,
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    brand: { type: String, trim: true },
    images: [{ url: String, publicId: String, alt: String }],
    stock: { type: Number, required: true, min: 0, default: 0 },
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

export default mongoose.model('Product', schema);
