import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
    const authorization = req.headers.authorization;
    const token = req.cookies?.accessToken || (authorization?.startsWith('Bearer ') ? authorization.slice(7) : null);
    if (!token) throw new ApiError(401, 'Authentication required');

    let payload;
    try { payload = jwt.verify(token, process.env.JWT_SECRET); }
    catch { throw new ApiError(401, 'Your session is invalid or has expired'); }

    const user = await User.findById(payload.sub);
    if (!user || user.status === 'blocked') throw new ApiError(401, 'User no longer exists or is inactive');
    req.user = user;
    next();
});

export const optionalAuth = asyncHandler(async (req, res, next) => {
    const authorization = req.headers.authorization;
    const token = req.cookies?.accessToken || (authorization?.startsWith('Bearer ') ? authorization.slice(7) : null);
    if (!token) return next();
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_SECRET); }
    catch { throw new ApiError(401, 'Your session is invalid or has expired'); }
    const user = await User.findById(payload.sub);
    if (!user || user.status === 'blocked') throw new ApiError(401, 'User no longer exists or is inactive');
    req.user = user;
    next();
});

export function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) throw new ApiError(403, 'You do not have permission to perform this action');
        next();
    };
}
