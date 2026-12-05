import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signAccessToken, signRefreshToken, hashToken } from '../utils/tokens.js';

const registerSchema = z.object({ body: z.object({ name: z.string().trim().min(2).max(100), email: z.string().email().toLowerCase(), password: z.string().min(8).max(72), phone: z.union([z.literal(''), z.string().regex(/^\+?(88)?01[3-9]\d{8}$/)]).optional() }) });
const loginSchema = z.object({ body: z.object({ email: z.string().email(), password: z.string().min(1) }) });

export { registerSchema, loginSchema };

function setAuthCookies(res, accessToken, refreshToken) {
    const secure = process.env.COOKIE_SECURE === 'true';
    res.cookie('accessToken', accessToken, { httpOnly: true, secure, sameSite: secure ? 'none' : 'lax', maxAge: 15 * 60 * 1000 });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure, sameSite: secure ? 'none' : 'lax', maxAge: 7 * 24 * 60 * 60 * 1000, path: '/api/v1/auth' });
}

export const register = asyncHandler(async (req, res) => {
    const { name, email, password, phone } = req.validated.body;
    if (await User.findOne({ email })) throw new ApiError(409, 'An account already exists with this email');
    const user = await User.create({ name, email, password, phone, emailVerificationToken: crypto.randomBytes(32).toString('hex') });
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = hashToken(refreshToken);
    await user.save({ validateBeforeSave: false });
    setAuthCookies(res, accessToken, refreshToken);
    res.status(201).json({ success: true, message: 'Registration successful', data: { user: { id: user._id, name: user.name, email: user.email, role: user.role } } });
});

export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.validated.body;
    const user = await User.findOne({ email }).select('+password +refreshTokenHash');
    if (!user || user.status === 'blocked' || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = hashToken(refreshToken);
    await user.save({ validateBeforeSave: false });
    setAuthCookies(res, accessToken, refreshToken);
    res.json({ success: true, message: 'Login successful', data: { user: { id: user._id, name: user.name, email: user.email, role: user.role } } });
});

export const logout = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken;
    if (token) {
        try {
            const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
            const user = await User.findById(payload.sub).select('+refreshTokenHash');
            if (user?.refreshTokenHash === hashToken(token)) { user.refreshTokenHash = undefined; await user.save({ validateBeforeSave: false }); }
        } catch { /* Expired sessions can still clear their browser cookies. */ }
    }
    res.clearCookie('accessToken'); res.clearCookie('refreshToken', { path: '/api/v1/auth' });
    res.json({ success: true, message: 'Logged out successfully' });
});

export const refresh = asyncHandler(async (req, res) => {
    const token = req.cookies.refreshToken;
    if (!token) throw new ApiError(401, 'Refresh token missing');
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET); } catch { throw new ApiError(401, 'Refresh token invalid'); }
    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user || user.status === 'blocked' || user.refreshTokenHash !== hashToken(token)) throw new ApiError(401, 'Refresh token invalid');
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = hashToken(refreshToken); await user.save({ validateBeforeSave: false });
    setAuthCookies(res, accessToken, refreshToken);
    res.json({ success: true, data: { accessToken } });
});

export const me = asyncHandler(async (req, res) => {
    const { _id, name, email, phone, role, addresses, wishlist } = req.user;
    res.json({ success: true, data: { user: { id: _id, name, email, phone, role, addresses, wishlist } } });
});
