import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, name: String, image: String, sku: String, variant: mongoose.Schema.Types.Mixed, quantity: { type: Number, required: true, min: 1 }, price: { type: Number, required: true, min: 0 } }, { _id: false });

const schema = new mongoose.Schema({
    orderNumber: { type: String, unique: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [itemSchema], validate: v => v.length > 0 },
    shippingAddress: { name: String, phone: String, district: String, area: String, address: String },
    paymentMethod: { type: String, enum: ['cod', 'stripe', 'sslcommerz', 'bkash', 'nagad'], required: true },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
    paymentReference: String,
    itemsTotal: Number,
    shippingFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: String,
    status: { type: String, enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'], default: 'pending' },
    statusHistory: [{ status: String, note: String, at: { type: Date, default: Date.now } }],
    tracking: { provider: String, trackingNumber: String, url: String },
}, { timestamps: true });

export default mongoose.model('Order', schema);
