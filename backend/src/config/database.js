import mongoose from 'mongoose';

export async function connectDatabase(uri) {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export async function disconnectDatabase() {
    await mongoose.disconnect();
}
