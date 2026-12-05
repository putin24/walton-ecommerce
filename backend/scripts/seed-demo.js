import 'dotenv/config';
import mongoose from 'mongoose';
import Category from '../src/models/Category.js';
import Product from '../src/models/Product.js';
import Coupon from '../src/models/Coupon.js';

const categoryData = [
    { name: 'Fashion', slug: 'fashion', description: 'Clothing and everyday style', image: { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80' } },
    { name: 'Electronics', slug: 'electronics', description: 'Smart devices and accessories', image: { url: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80' } },
    { name: 'Beauty', slug: 'beauty', description: 'Skincare and personal care', image: { url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80' } },
    { name: 'Home & Living', slug: 'home-living', description: 'Modern essentials for the home', image: { url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80' } },
];

async function seed() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing');
    await mongoose.connect(process.env.MONGODB_URI);

    const categories = {};
    for (const item of categoryData) {
        categories[item.slug] = await Category.findOneAndUpdate(
            { slug: item.slug },
            { $set: item },
            { upsert: true, new: true, setDefaultsOnInsert: true },
        );
    }

    const products = [
        { name: 'Classic Linen Shirt', slug: 'classic-linen-shirt', sku: 'DEMO-FASH-001', description: 'A breathable premium linen shirt for effortless everyday style.', shortDescription: 'Premium breathable linen', price: 1890, discountPrice: 1490, category: categories.fashion._id, brand: 'NAYNUR', images: [{ url: 'https://images.unsplash.com/photo-1603252110481-7ba8c4c1e9c1?auto=format&fit=crop&w=900&q=80', alt: 'Classic linen shirt' }], stock: 24, featured: true, isPublished: true, averageRating: 4.8, reviewCount: 32, soldCount: 145 },
        { name: 'Wireless Noise-Canceling Headphones', slug: 'wireless-noise-canceling-headphones', sku: 'DEMO-ELEC-001', description: 'Immersive audio with active noise cancellation and all-day comfort.', shortDescription: 'Wireless over-ear audio', price: 5490, discountPrice: 4490, category: categories.electronics._id, brand: 'Sonic', images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', alt: 'Wireless headphones' }], stock: 18, featured: true, isPublished: true, averageRating: 4.7, reviewCount: 48, soldCount: 210 },
        { name: 'Hydrating Daily Face Serum', slug: 'hydrating-daily-face-serum', sku: 'DEMO-BEAU-001', description: 'A lightweight hydrating serum formulated for soft, healthy-looking skin.', shortDescription: 'Lightweight daily hydration', price: 1650, discountPrice: 1290, category: categories.beauty._id, brand: 'Bloom', images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80', alt: 'Face serum' }], stock: 40, featured: true, isPublished: true, averageRating: 4.6, reviewCount: 27, soldCount: 98 },
        { name: 'Minimal Ceramic Table Lamp', slug: 'minimal-ceramic-table-lamp', sku: 'DEMO-HOME-001', description: 'A warm minimalist table lamp designed to complement modern interiors.', shortDescription: 'Warm modern accent lighting', price: 2950, discountPrice: 2450, category: categories['home-living']._id, brand: 'Atelier', images: [{ url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80', alt: 'Ceramic table lamp' }], stock: 16, featured: true, isPublished: true, averageRating: 4.9, reviewCount: 19, soldCount: 73 },
        { name: 'Everyday Canvas Tote Bag', slug: 'everyday-canvas-tote-bag', sku: 'DEMO-FASH-002', description: 'A durable structured tote with comfortable handles and spacious pockets.', shortDescription: 'Durable everyday carry', price: 1450, discountPrice: 1150, category: categories.fashion._id, brand: 'NAYNUR', images: [{ url: 'https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=900&q=80', alt: 'Canvas tote bag' }], stock: 30, featured: false, isPublished: true, averageRating: 4.5, reviewCount: 21, soldCount: 120 },
        { name: 'Smart Fitness Watch', slug: 'smart-fitness-watch', sku: 'DEMO-ELEC-002', description: 'Track activity, sleep and heart rate with an elegant all-day smartwatch.', shortDescription: 'Health and fitness tracking', price: 3990, discountPrice: 3290, category: categories.electronics._id, brand: 'Pulse', images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80', alt: 'Smart fitness watch' }], stock: 22, featured: true, isPublished: true, averageRating: 4.7, reviewCount: 54, soldCount: 184 },
        { name: 'Botanical Hand Care Set', slug: 'botanical-hand-care-set', sku: 'DEMO-BEAU-002', description: 'A nourishing hand wash and cream duo with a soft botanical fragrance.', shortDescription: 'Gentle botanical care', price: 980, discountPrice: 790, category: categories.beauty._id, brand: 'Bloom', images: [{ url: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=80', alt: 'Botanical hand care' }], stock: 35, featured: false, isPublished: true, averageRating: 4.4, reviewCount: 16, soldCount: 66 },
        { name: 'Textured Cotton Cushion Cover', slug: 'textured-cotton-cushion-cover', sku: 'DEMO-HOME-002', description: 'Soft textured cotton cushion cover for an easy seasonal room refresh.', shortDescription: 'Soft textured home accent', price: 850, discountPrice: 650, category: categories['home-living']._id, brand: 'Atelier', images: [{ url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=900&q=80', alt: 'Cushion cover' }], stock: 50, featured: false, isPublished: true, averageRating: 4.6, reviewCount: 12, soldCount: 89 },
        { name: 'Structured Oxford Shirt', slug: 'structured-oxford-shirt', sku: 'DEMO-FASH-003', description: 'A crisp structured shirt made for workdays and smart casual occasions.', shortDescription: 'Premium smart-casual shirt', price: 2250, discountPrice: 1790, category: categories.fashion._id, brand: 'NAYNUR', images: [{ url: 'https://images.unsplash.com/photo-1598032895397-b9472444bf83?auto=format&fit=crop&w=900&q=80', alt: 'Oxford shirt' }], stock: 28, featured: true, isPublished: true, averageRating: 4.7, reviewCount: 35, soldCount: 132 },
        { name: 'Premium Denim Jacket', slug: 'premium-denim-jacket', sku: 'DEMO-FASH-004', description: 'A timeless relaxed denim jacket with premium stitching and wash.', shortDescription: 'Relaxed premium denim', price: 3650, discountPrice: 2990, category: categories.fashion._id, brand: 'NAYNUR', images: [{ url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80', alt: 'Denim jacket' }], stock: 20, featured: true, isPublished: true, averageRating: 4.8, reviewCount: 41, soldCount: 176 },
        { name: 'Leather Everyday Wallet', slug: 'leather-everyday-wallet', sku: 'DEMO-FASH-005', description: 'A slim genuine leather wallet with organized card and cash compartments.', shortDescription: 'Slim genuine leather wallet', price: 1850, discountPrice: 1490, category: categories.fashion._id, brand: 'NAYNUR', images: [{ url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80', alt: 'Leather wallet' }], stock: 38, featured: false, isPublished: true, averageRating: 4.5, reviewCount: 18, soldCount: 92 },
        { name: 'Classic Analog Watch', slug: 'classic-analog-watch', sku: 'DEMO-FASH-006', description: 'A refined minimalist watch with a polished case and leather strap.', shortDescription: 'Minimal leather watch', price: 4250, discountPrice: 3490, category: categories.fashion._id, brand: 'North & Co.', images: [{ url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80', alt: 'Analog watch' }], stock: 14, featured: true, isPublished: true, averageRating: 4.8, reviewCount: 29, soldCount: 111 },
        { name: 'Portable Bluetooth Speaker', slug: 'portable-bluetooth-speaker', sku: 'DEMO-ELEC-003', description: 'Compact wireless speaker with rich sound and splash-resistant design.', shortDescription: 'Portable wireless audio', price: 2790, discountPrice: 2190, category: categories.electronics._id, brand: 'Sonic', images: [{ url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80', alt: 'Bluetooth speaker' }], stock: 26, featured: true, isPublished: true, averageRating: 4.6, reviewCount: 44, soldCount: 203 },
        { name: 'USB-C Fast Charger 65W', slug: 'usb-c-fast-charger-65w', sku: 'DEMO-ELEC-004', description: 'A compact 65W GaN charger for phones, tablets and laptops.', shortDescription: 'Compact 65W fast charging', price: 1950, discountPrice: 1590, category: categories.electronics._id, brand: 'Volt', images: [{ url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80', alt: 'USB C charger' }], stock: 60, featured: false, isPublished: true, averageRating: 4.5, reviewCount: 38, soldCount: 260 },
        { name: 'Mechanical Gaming Keyboard', slug: 'mechanical-gaming-keyboard', sku: 'DEMO-ELEC-005', description: 'Responsive mechanical keyboard with customizable RGB illumination.', shortDescription: 'Mechanical RGB keyboard', price: 4990, discountPrice: 3990, category: categories.electronics._id, brand: 'Volt', images: [{ url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80', alt: 'Mechanical keyboard' }], stock: 19, featured: true, isPublished: true, averageRating: 4.7, reviewCount: 57, soldCount: 226 },
        { name: 'Vitamin C Glow Cream', slug: 'vitamin-c-glow-cream', sku: 'DEMO-BEAU-003', description: 'A brightening daily moisturizer for smooth, glowing-looking skin.', shortDescription: 'Brightening daily moisturizer', price: 1450, discountPrice: 1190, category: categories.beauty._id, brand: 'Bloom', images: [{ url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80', alt: 'Glow cream' }], stock: 42, featured: true, isPublished: true, averageRating: 4.6, reviewCount: 31, soldCount: 148 },
        { name: 'Rose Water Toner', slug: 'rose-water-toner', sku: 'DEMO-BEAU-004', description: 'A calming rose water toner that refreshes and balances the skin.', shortDescription: 'Calming daily toner', price: 890, discountPrice: 690, category: categories.beauty._id, brand: 'Bloom', images: [{ url: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80', alt: 'Rose water toner' }], stock: 55, featured: false, isPublished: true, averageRating: 4.4, reviewCount: 24, soldCount: 134 },
        { name: 'Ceramic Coffee Mug Set', slug: 'ceramic-coffee-mug-set', sku: 'DEMO-HOME-003', description: 'A set of two handmade-inspired ceramic mugs for slow morning coffee.', shortDescription: 'Handmade-style ceramic mugs', price: 1250, discountPrice: 990, category: categories['home-living']._id, brand: 'Atelier', images: [{ url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80', alt: 'Coffee mug set' }], stock: 33, featured: false, isPublished: true, averageRating: 4.7, reviewCount: 22, soldCount: 115 },
        { name: 'Linen Throw Blanket', slug: 'linen-throw-blanket', sku: 'DEMO-HOME-004', description: 'A soft breathable linen-blend throw for sofas and reading corners.', shortDescription: 'Soft breathable linen throw', price: 2750, discountPrice: 2190, category: categories['home-living']._id, brand: 'Atelier', images: [{ url: 'https://images.unsplash.com/photo-1583845112203-454c2254ed0a?auto=format&fit=crop&w=900&q=80', alt: 'Linen throw blanket' }], stock: 17, featured: true, isPublished: true, averageRating: 4.8, reviewCount: 26, soldCount: 104 },
    ];

    for (const product of products) {
        await Product.findOneAndUpdate(
            { slug: product.slug },
            { $set: product },
            { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
        );
    }

    const couponData = [
        { code: 'NAYNUR10', type: 'percentage', value: 10, minimumSubtotal: 1000, maximumDiscount: 1000, usageLimit: 1000, perUserLimit: 3, isActive: true },
    ];

    for (const coupon of couponData) {
        await Coupon.findOneAndUpdate(
            { code: coupon.code },
            { $set: coupon },
            { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
        );
    }

    console.log(`Seeded ${categoryData.length} categories, ${products.length} demo products, and ${couponData.length} coupons`);
    await mongoose.disconnect();
}

seed().catch(async (error) => {
    console.error('Demo seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
});
