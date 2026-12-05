import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const updateProfile = asyncHandler(async (req, res) => {
    const allowed = ['name', 'phone'];
    allowed.forEach(field => { if (req.body[field] !== undefined) req.user[field] = req.body[field]; });
    await req.user.save({ validateBeforeSave: true });
    res.json({ success: true, data: req.user });
});

export const addAddress = asyncHandler(async (req, res) => {
    if (req.body.isDefault) req.user.addresses.forEach(address => { address.isDefault = false; });
    req.user.addresses.push(req.body);
    await req.user.save(); res.status(201).json({ success: true, data: req.user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
    const address = req.user.addresses.id(req.params.addressId);
    if (!address) throw new ApiError(404, 'Address not found');
    if (req.body.isDefault) req.user.addresses.forEach(item => { item.isDefault = false; });
    Object.assign(address, req.body); await req.user.save();
    res.json({ success: true, data: req.user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
    const address = req.user.addresses.id(req.params.addressId);
    if (!address) throw new ApiError(404, 'Address not found');
    address.deleteOne(); await req.user.save();
    res.json({ success: true, data: req.user.addresses });
});
