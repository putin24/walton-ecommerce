import { Router } from 'express';
import mongoose from 'mongoose';

export const healthRoutes = Router();

healthRoutes.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Walton API is healthy',
        data: {
            environment: process.env.NODE_ENV || 'development',
            database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            timestamp: new Date().toISOString(),
        },
    });
});

