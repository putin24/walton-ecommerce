import { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw, ShieldCheck, Star, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';

const demoCategories = [
    { _id: 'demo-fashion', name: 'Fashion', slug: 'fashion', image: { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80' } },
    { _id: 'demo-electronics', name: 'Electronics', slug: 'electronics', image: { url: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80' } },
    { _id: 'demo-beauty', name: 'Beauty', slug: 'beauty', image: { url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80' } },
    { _id: 'demo-home', name: 'Home & Living', slug: 'home-living', image: { url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80' } },
];

const demoProducts = [
    { _id: 'demo-shirt', name: 'Classic Linen Shirt', slug: 'classic-linen-shirt', price: 1890, discountPrice: 1490, images: [{ url: 'https://images.unsplash.com/photo-1603252110481-7ba8c4c1e9c1?auto=format&fit=crop&w=900&q=80' }] },
    { _id: 'demo-headphones', name: 'Wireless Noise-Canceling Headphones', slug: 'wireless-noise-canceling-headphones', price: 5490, discountPrice: 4490, images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80' }] },
    { _id: 'demo-serum', name: 'Hydrating Daily Face Serum', slug: 'hydrating-daily-face-serum', price: 1650, discountPrice: 1290, images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80' }] },
    { _id: 'demo-lamp', name: 'Minimal Ceramic Table Lamp', slug: 'minimal-ceramic-table-lamp', price: 2950, discountPrice: 2450, images: [{ url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80' }] },
    { _id: 'demo-watch', name: 'Smart Fitness Watch', slug: 'smart-fitness-watch', price: 3990, discountPrice: 3290, images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80' }] },
    { _id: 'demo-tote', name: 'Everyday Canvas Tote Bag', slug: 'everyday-canvas-tote-bag', price: 1450, discountPrice: 1150, images: [{ url: 'https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=900&q=80' }] },
    { _id: 'demo-keyboard', name: 'Mechanical Gaming Keyboard', slug: 'mechanical-gaming-keyboard', price: 4990, discountPrice: 3990, images: [{ url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80' }] },
    { _id: 'demo-blanket', name: 'Linen Throw Blanket', slug: 'linen-throw-blanket', price: 2750, discountPrice: 2190, images: [{ url: 'https://images.unsplash.com/photo-1583845112203-454c2254ed0a?auto=format&fit=crop&w=900&q=80' }] },
];

export default function HomePage() {
    const [products, setProducts] = useState(demoProducts);
    const [categories, setCategories] = useState(demoCategories);
    const [loading, setLoading] = useState(true);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [newsletterMessage, setNewsletterMessage] = useState('');

    useEffect(() => {
        Promise.allSettled([api.get('/products?limit=20'), api.get('/categories')]).then(([productRes, categoryRes]) => {
            if (productRes.status === 'fulfilled' && productRes.value.data.data.items.length) setProducts(productRes.value.data.data.items);
            if (categoryRes.status === 'fulfilled' && categoryRes.value.data.data.length) setCategories(categoryRes.value.data.data);
            setLoading(false);
        });
    }, []);

    const subscribe = async event => {
        event.preventDefault();
        setNewsletterMessage('');
        try {
            const response = await api.post('/newsletter/subscribe', { email: newsletterEmail });
            setNewsletterMessage(response.data.message);
            setNewsletterEmail('');
        } catch (error) {
            setNewsletterMessage(error.message);
        }
    };

    const bestSellers = [...products].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0)).slice(0, 4);

    return <main>
        <section className="bg-slate-950 px-6 text-white"><div className="mx-auto grid min-h-[560px] max-w-7xl items-center gap-10 py-14 lg:grid-cols-[1fr_480px]">
            <div><p className="text-sm font-bold uppercase tracking-[0.24em] text-amber-400">NayNur 2026 Collection</p><h1 className="mt-5 max-w-3xl text-5xl font-black leading-[1.05] md:text-7xl">Everyday essentials, elevated.</h1><p className="mt-6 max-w-xl text-lg text-slate-300">Thoughtfully selected fashion, lifestyle and technology for modern Bangladesh.</p><Link to="/products" className="mt-8 inline-flex items-center gap-3 rounded-full bg-amber-400 px-7 py-4 font-bold text-slate-950 transition hover:bg-amber-300">Shop collection <ArrowRight size={19} /></Link></div>
            <div className="hidden aspect-[4/5] overflow-hidden rounded-[2rem] bg-slate-800 lg:block"><img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85" alt="Premium fashion collection" className="h-full w-full object-cover opacity-90" /></div>
        </div></section>

        <section className="border-b border-slate-200 bg-white"><div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-4 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-6">
            <div className="flex items-center gap-4 py-5"><Truck className="text-amber-500" /><div><b>Nationwide delivery</b><p className="text-sm text-slate-500">Fast shipping across Bangladesh</p></div></div>
            <div className="flex items-center gap-4 py-5 md:px-6"><ShieldCheck className="text-amber-500" /><div><b>Secure payment</b><p className="text-sm text-slate-500">COD and trusted online payments</p></div></div>
            <div className="flex items-center gap-4 py-5 md:px-6"><RefreshCw className="text-amber-500" /><div><b>Easy support</b><p className="text-sm text-slate-500">Friendly customer assistance</p></div></div>
        </div></section>

        <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6"><div className="mb-7 flex items-end justify-between"><div><p className="text-sm font-bold text-amber-600">Browse</p><h2 className="mt-1 text-3xl font-black">Featured categories</h2></div><Link to="/products" className="hidden text-sm font-bold sm:block">View all</Link></div>
            {loading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[1, 2, 3, 4].map(i => <div key={i} className="h-56 animate-pulse rounded-2xl bg-slate-200" />)}</div> : <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{categories.slice(0, 8).map(category => <Link key={category._id} to={`/products?category=${category.slug}`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><img src={category.image?.url || 'https://placehold.co/700x500/1e293b/ffffff?text=' + encodeURIComponent(category.name)} alt={category.name} className="absolute inset-0 h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" /><span className="absolute bottom-5 left-5 right-5 text-lg font-black text-white">{category.name}</span></Link>)}</div>}
        </section>

        <section className="bg-white px-4 py-16 lg:px-6"><div className="mx-auto max-w-7xl"><div className="mb-7 flex items-end justify-between"><div><p className="text-sm font-bold text-amber-600">Discover</p><h2 className="mt-1 text-3xl font-black">Trending now</h2></div><Link to="/products" className="text-sm font-bold">View all</Link></div>
            {loading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[1, 2, 3, 4].map(i => <div key={i} className="aspect-square animate-pulse rounded-2xl bg-slate-100" />)}</div> : <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{products.slice(0, 8).map(product => <ProductCard key={product._id} product={product} />)}</div>}
        </div></section>

        <section className="mx-auto grid max-w-7xl gap-5 px-4 py-16 md:grid-cols-2 lg:px-6"><div className="relative min-h-72 overflow-hidden rounded-3xl bg-slate-900 p-8 text-white"><img src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80" alt="Seasonal fashion" className="absolute inset-0 h-full w-full object-cover opacity-55" /><div className="relative max-w-xs"><p className="font-bold text-amber-400">Limited offer</p><h2 className="mt-2 text-4xl font-black">Style essentials</h2><p className="mt-3 text-slate-200">Save up to 25% on selected fashion.</p><Link to="/products?category=fashion" className="mt-5 inline-block rounded-full bg-white px-5 py-3 font-bold text-slate-950">Shop fashion</Link></div></div><div className="relative min-h-72 overflow-hidden rounded-3xl bg-amber-400 p-8"><img src="https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80" alt="Technology collection" className="absolute inset-0 h-full w-full object-cover opacity-25" /><div className="relative max-w-xs"><p className="font-bold">Smart savings</p><h2 className="mt-2 text-4xl font-black">Upgrade your tech</h2><p className="mt-3">Performance accessories for work and play.</p><Link to="/products?category=electronics" className="mt-5 inline-block rounded-full bg-slate-950 px-5 py-3 font-bold text-white">Shop electronics</Link></div></div></section>

        <section className="bg-slate-100 px-4 py-16 lg:px-6"><div className="mx-auto max-w-7xl"><div className="mb-7"><p className="text-sm font-bold text-amber-600">Popular picks</p><h2 className="mt-1 text-3xl font-black">Best sellers</h2></div><div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{bestSellers.map(product => <ProductCard key={product._id} product={product} />)}</div></div></section>

        <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6"><div className="mb-7 text-center"><p className="text-sm font-bold text-amber-600">Customer stories</p><h2 className="mt-1 text-3xl font-black">Loved by shoppers</h2></div><div className="grid gap-4 md:grid-cols-3">{[
            ['“Excellent quality and fast delivery to Dhaka.”', 'Nusrat Jahan'],
            ['“The product arrived exactly as shown. Great experience.”', 'Tahmid Hasan'],
            ['“Premium packaging and very helpful customer support.”', 'Farzana Rahman'],
        ].map(([review, name]) => <article key={name} className="rounded-2xl bg-white p-6 shadow-sm"><div className="flex text-amber-500">{[1, 2, 3, 4, 5].map(star => <Star key={star} size={17} fill="currentColor" />)}</div><p className="mt-4 font-medium">{review}</p><b className="mt-5 block text-sm text-slate-500">— {name}</b></article>)}</div></section>

        <section className="mx-auto max-w-7xl px-4 pb-16 lg:px-6"><div className="rounded-3xl bg-slate-950 px-6 py-12 text-center text-white md:px-12"><p className="font-bold text-amber-400">NAYNUR COMMUNITY</p><h2 className="mt-3 text-3xl font-black md:text-4xl">Get new arrivals and exclusive offers</h2><form onSubmit={subscribe} className="mx-auto mt-7 flex max-w-xl flex-col gap-3 sm:flex-row"><input type="email" required value={newsletterEmail} onChange={event => setNewsletterEmail(event.target.value)} placeholder="Email address" className="h-14 min-w-0 flex-1 rounded-full px-5 text-slate-950 outline-none" /><button className="h-14 rounded-full bg-amber-400 px-7 font-bold text-slate-950">Subscribe</button></form>{newsletterMessage && <p className="mt-4 text-sm text-slate-300">{newsletterMessage}</p>}</div></section>
    </main>;
}
