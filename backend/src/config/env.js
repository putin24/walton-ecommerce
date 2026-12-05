import 'dotenv/config';

const required = ['MONGODB_URI'];

export function validateEnv() {
    const missing = required.filter((key) => !process.env[key]);
    if (process.env.NODE_ENV === 'production') {
        ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'FRONTEND_URL'].forEach((key) => {
            if (!process.env[key]) missing.push(key);
        });
    }
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
}

export const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 5000),
    mongoUri: process.env.MONGODB_URI,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};
