import 'dotenv/config';
import mongoose from 'mongoose';
import Category from '../src/models/Category.js';
import Product from '../src/models/Product.js';

async function check() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(JSON.stringify({
        categories: await Category.countDocuments(),
        products: await Product.countDocuments(),
    }, null, 2));
    await mongoose.disconnect();
}

check().catch(error => { console.error(error.message); process.exit(1); });
