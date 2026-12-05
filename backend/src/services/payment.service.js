export function getPaymentStatus(method) {
    return method === 'cod' ? 'pending' : 'pending';
}

export function requireConfigured(value, name) {
    if (!value) throw new Error(`${name} is not configured`);
    return value;
}
