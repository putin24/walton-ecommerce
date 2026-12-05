import { Router } from 'express';
import { z } from 'zod';
import Newsletter from '../models/Newsletter.js';

const router = Router();
const schema = z.object({ email: z.string().trim().email().toLowerCase() });

router.post('/subscribe', async (req, res) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ success: false, message: 'Enter a valid email address' });

    try {
        await Newsletter.findOneAndUpdate(
            { email: result.data.email },
            { $setOnInsert: { email: result.data.email, source: 'website' } },
            { upsert: true, new: true },
        );
        return res.status(201).json({ success: true, message: 'You have joined the Walton newsletter' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Could not subscribe right now' });
    }
});

export default router;

