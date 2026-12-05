import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

export function signAccessToken(user) {
    return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' });
}

export function signRefreshToken(user) {
    return jwt.sign({ sub: user._id.toString(), type: 'refresh' }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' });
}

export function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}
