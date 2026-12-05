export function districtShippingFee(district) {
    const normalized = String(district || '').trim().toLowerCase();
    return normalized === 'dhaka' ? 70 : 130;
}

export function createCourierAdapter(provider, config) {
    if (provider === 'pathao') {
        return { provider, createShipment: async () => ({ configured: Boolean(config.apiKey), message: 'Configure Pathao API credentials and implement the provider call' }) };
    }
    if (provider === 'steadfast') {
        return { provider, createShipment: async () => ({ configured: Boolean(config.apiKey), message: 'Configure Steadfast API credentials and implement the provider call' }) };
    }
    return { provider: 'manual', createShipment: async () => ({ configured: false, message: 'Courier tracking is managed manually' }) };
}
