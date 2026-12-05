import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    addedAt: { type: Date, default: Date.now },
}, { _id: false });

const schema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [itemSchema], default: [] },
}, { timestamps: true });

export default mongoose.model('Cart', schema);
