import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import Review from '../models/Review.js';

export const myReviews = asyncHandler(async (req, res) => {
    const reviews = await Review.find({ user: req.user._id }).populate('product', 'name slug images').sort('-updatedAt');
    res.json({ success: true, data: reviews });
});

function validateAddress(input) {
    const data = Object.fromEntries(['label', 'name', 'phone', 'district', 'area', 'address', 'isDefault'].filter(key => input[key] !== undefined).map(key => [key, input[key]]));
    for (const key of ['name', 'phone', 'district', 'area', 'address']) {
        if (typeof data[key] !== 'string' || !data[key].trim() || data[key].length > (key === 'address' ? 500 : 120)) throw new ApiError(400, `A valid ${key} is required`);
        data[key] = data[key].trim();
    }
    if (!/^\+?(88)?01[3-9]\d{8}$/.test(data.phone)) throw new ApiError(400, 'Enter a valid Bangladesh phone number');
    if (data.label !== undefined) data.label = String(data.label).trim().slice(0, 40);
    if (data.isDefault !== undefined && typeof data.isDefault !== 'boolean') throw new ApiError(400, 'isDefault must be true or false');
    return data;
}

export const updateProfile = asyncHandler(async (req, res) => {
    if (req.body.name !== undefined) {
        if (typeof req.body.name !== 'string' || req.body.name.trim().length < 2 || req.body.name.trim().length > 100) throw new ApiError(400, 'Name must be between 2 and 100 characters');
        req.user.name = req.body.name.trim();
    }
    if (req.body.phone !== undefined) {
        if (req.body.phone && !/^\+?(88)?01[3-9]\d{8}$/.test(req.body.phone)) throw new ApiError(400, 'Enter a valid Bangladesh phone number');
        req.user.phone = req.body.phone.trim();
    }
    await req.user.save({ validateBeforeSave: true });
    res.json({ success: true, data: req.user });
});

export const addAddress = asyncHandler(async (req, res) => {
    if (req.user.addresses.length >= 10) throw new ApiError(400, 'You can save up to 10 delivery addresses');
    const data = validateAddress(req.body);
    if (data.isDefault) req.user.addresses.forEach(address => { address.isDefault = false; });
    req.user.addresses.push(data);
    await req.user.save(); res.status(201).json({ success: true, data: req.user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
    const address = req.user.addresses.id(req.params.addressId);
    if (!address) throw new ApiError(404, 'Address not found');
    const data = validateAddress({ ...address.toObject(), ...req.body });
    if (data.isDefault) req.user.addresses.forEach(item => { item.isDefault = false; });
    Object.assign(address, data); await req.user.save();
    res.json({ success: true, data: req.user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
    const address = req.user.addresses.id(req.params.addressId);
    if (!address) throw new ApiError(404, 'Address not found');
    address.deleteOne(); await req.user.save();
    res.json({ success: true, data: req.user.addresses });
});
