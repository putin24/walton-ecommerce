import mongoose from 'mongoose';

const schema = new mongoose.Schema({
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: String,
}, { timestamps: true });

schema.index({ admin: 1, createdAt: -1 });
export default mongoose.model('AdminLog', schema);
