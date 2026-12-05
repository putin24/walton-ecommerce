import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];

export function validateEnv() {
    const missing = required.filter((key) => !process.env[key]);
    for (const key of ['JWT_SECRET', 'JWT_REFRESH_SECRET']) {
        const value = process.env[key] || '';
        if (value.length < 32 || value.startsWith('replace-with-')) missing.push(`${key} (must be a unique random secret of at least 32 characters)`);
    }
    if (process.env.NODE_ENV === 'production') {
        ['FRONTEND_URL'].forEach((key) => {
            if (!process.env[key]) missing.push(key);
        });
    }
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
    for (const key of ['DELIVERY_FEE_DHAKA', 'DELIVERY_FEE_OUTSIDE_DHAKA']) {
        if (process.env[key] !== undefined && (!Number.isSafeInteger(Number(process.env[key])) || Number(process.env[key]) < 0)) throw new Error(`${key} must be a non-negative whole-taka amount`);
    }
}

export const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 5000),
    mongoUri: process.env.MONGODB_URI,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    dhakaDeliveryFee: Number(process.env.DELIVERY_FEE_DHAKA || 70),
    otherDeliveryFee: Number(process.env.DELIVERY_FEE_OUTSIDE_DHAKA || 130),
};
