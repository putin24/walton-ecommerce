import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, name: String, image: String, sku: String, variant: mongoose.Schema.Types.Mixed, quantity: { type: Number, required: true, min: 1, validate: Number.isSafeInteger }, price: { type: Number, required: true, min: 0, validate: Number.isSafeInteger } }, { _id: false });

const statusHistorySchema = new mongoose.Schema({
    status: { type: String, required: true },
    note: { type: String, maxlength: 500 },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    at: { type: Date, default: Date.now },
}, { _id: true });

const schema = new mongoose.Schema({
    orderNumber: { type: String, unique: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    items: { type: [itemSchema], validate: v => v.length > 0 },
    shippingAddress: { name: String, phone: String, district: String, area: String, address: String },
    paymentMethod: { type: String, enum: ['cod', 'stripe', 'sslcommerz', 'bkash', 'nagad'], required: true },
    paymentStatus: { type: String, enum: ['unpaid', 'pending', 'paid', 'failed', 'refunded', 'partially_refunded'], default: 'unpaid' },
    paymentReference: String,
    itemsTotal: { type: Number, validate: Number.isSafeInteger },
    shippingFee: { type: Number, default: 0, validate: Number.isSafeInteger },
    discount: { type: Number, default: 0, validate: Number.isSafeInteger },
    total: { type: Number, required: true, validate: Number.isSafeInteger },
    couponCode: String,
    status: { type: String, enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'return_requested', 'returned'], default: 'pending' },
    statusHistory: [statusHistorySchema],
    tracking: { provider: String, trackingNumber: String, url: String },
}, { timestamps: true });

export default mongoose.model('Order', schema);
