import mongoose from 'mongoose';

const schema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, required: true },
    quantityDelta: { type: Number, required: true },
    reason: { type: String, enum: ['order_placed', 'order_cancelled', 'admin_adjustment'], required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

schema.index({ product: 1, createdAt: -1 });
export default mongoose.model('InventoryMovement', schema);
