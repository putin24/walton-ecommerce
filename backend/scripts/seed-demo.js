import 'dotenv/config';
import mongoose from 'mongoose';
import Category from '../src/models/Category.js';
import Product from '../src/models/Product.js';
import User from '../src/models/User.js';

const categories = [
    { name: 'Televisions', slug: 'televisions', description: 'Walton television demo catalogue', image: { url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80' } },
    { name: 'Refrigerators', slug: 'refrigerators', description: 'Walton refrigerator demo catalogue', image: { url: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=80' } },
    { name: 'Mobile Phones', slug: 'mobile-phones', description: 'Walton mobile phone demo catalogue', image: { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80' } },
    { name: 'Air Conditioners', slug: 'air-conditioners', description: 'Walton air conditioner demo catalogue', image: { url: 'https://images.unsplash.com/photo-1631545806609-66a7c42f63aa?auto=format&fit=crop&w=900&q=80' } },
    { name: 'Home Appliances', slug: 'home-appliances', description: 'Walton home appliance demo catalogue', image: { url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80' } },
];

const productRows = [
    ['43-inch 4K Smart TV', 'walton-43-inch-4k-smart-tv', 'WAL-TV-043', 'televisions', 48900, 12, 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80'],
    ['55-inch 4K Smart TV', 'walton-55-inch-4k-smart-tv', 'WAL-TV-055', 'televisions', 78900, 8, 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80'],
    ['32-inch HD Television', 'walton-32-inch-hd-television', 'WAL-TV-032', 'televisions', 23900, 15, 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80'],
    ['348L Inverter Refrigerator', 'walton-348l-inverter-refrigerator', 'WAL-REF-348', 'refrigerators', 65900, 7, 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=80'],
    ['230L Direct Cool Refrigerator', 'walton-230l-direct-cool-refrigerator', 'WAL-REF-230', 'refrigerators', 42900, 10, 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=80'],
    ['8GB / 256GB Smartphone', 'walton-8gb-256gb-smartphone', 'WAL-MOB-256', 'mobile-phones', 28990, 20, 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80'],
    ['4GB / 64GB Smartphone', 'walton-4gb-64gb-smartphone', 'WAL-MOB-064', 'mobile-phones', 11990, 25, 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80'],
    ['1 Ton Inverter Air Conditioner', 'walton-1-ton-inverter-ac', 'WAL-AC-1T', 'air-conditioners', 58900, 6, 'https://images.unsplash.com/photo-1631545806609-66a7c42f63aa?auto=format&fit=crop&w=900&q=80'],
    ['1.5 Ton Inverter Air Conditioner', 'walton-15-ton-inverter-ac', 'WAL-AC-15T', 'air-conditioners', 73900, 5, 'https://images.unsplash.com/photo-1631545806609-66a7c42f63aa?auto=format&fit=crop&w=900&q=80'],
    ['8kg Front Load Washing Machine', 'walton-8kg-front-load-washer', 'WAL-WM-08', 'home-appliances', 54900, 4, 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80'],
    ['56-inch Ceiling Fan', 'walton-56-inch-ceiling-fan', 'WAL-FAN-56', 'home-appliances', 5990, 30, 'https://images.unsplash.com/photo-1621857089946-4d2c16b6f70b?auto=format&fit=crop&w=900&q=80'],
];

async function seed() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing. Copy .env.example to .env first.');
    await mongoose.connect(process.env.MONGODB_URI);
    const categoryBySlug = {};
    for (const category of categories) categoryBySlug[category.slug] = await Category.findOneAndUpdate({ slug: category.slug }, { $set: category }, { upsert: true, new: true, setDefaultsOnInsert: true });
    for (const [name, slug, sku, category, price, stock, image] of productRows) {
        const item = { name: `Walton ${name}`, slug, sku, category: categoryBySlug[category]._id, brand: 'Walton', description: `DEMO CATALOGUE ITEM. Sample product and price only; replace with approved Walton model details before publishing. ${name}.`, shortDescription: `Walton ${name} (demo catalogue)`, price, stock, images: [{ url: image, alt: `Walton ${name}` }], featured: true, isPublished: true };
        await Product.findOneAndUpdate({ slug }, { $set: item }, { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true });
    }

    let adminMessage = 'Super admin not created (set ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD to enable it).';
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_NAME && process.env.ADMIN_PASSWORD) {
        if (process.env.ADMIN_PASSWORD.length < 12 || process.env.ADMIN_PASSWORD.startsWith('replace-with-') || process.env.ADMIN_EMAIL.toLowerCase() === 'admin@example.com') throw new Error('Replace the example super admin email and password with unique credentials before seeding');
        const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
        let admin = await User.findOne({ email }).select('+password');
        if (!admin && process.env.ADMIN_PREVIOUS_EMAIL) admin = await User.findOne({ email: process.env.ADMIN_PREVIOUS_EMAIL.toLowerCase().trim(), role: 'superAdmin' }).select('+password');
        if (admin && admin.role !== 'superAdmin') throw new Error('ADMIN_EMAIL already belongs to a non-super-admin account');
        if (admin) {
            admin.name = process.env.ADMIN_NAME;
            admin.email = email;
            admin.status = 'active';
            admin.role = 'superAdmin';
            admin.password = process.env.ADMIN_PASSWORD;
            await admin.save();
        } else await User.create({ name: process.env.ADMIN_NAME, email, password: process.env.ADMIN_PASSWORD, role: 'superAdmin' });
        adminMessage = 'Configured super admin is ready';
    }
    console.log(`Seeded ${categories.length} Walton categories and ${productRows.length} Walton demo products. ${adminMessage}`);
    await mongoose.disconnect();
}

seed().catch(async error => { console.error('Walton seed failed:', error.message); await mongoose.disconnect(); process.exit(1); });
