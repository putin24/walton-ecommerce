import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { api } from '../services/api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function ProductDetailPage() {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState('');
    const { addToCart, toggleWishlist, wishlist } = useShop();
    useEffect(() => { api.get(`/products/${slug}`).then(res => { setProduct(res.data.data.product); setReviews(res.data.data.reviews); }).catch(err => setError(err.message)); }, [slug]);
    if (error) return <main className="p-20 text-center text-rose-600">{error}</main>;
    if (!product) return <main className="mx-auto max-w-7xl px-6 py-10"><div className="h-[560px] animate-pulse rounded-3xl bg-slate-200" /></main>;
    const liked = wishlist.some(item => item._id === product._id);
    const price = product.discountPrice || product.price;
    return <main className="mx-auto max-w-7xl px-4 py-10 lg:px-6"><div className="grid gap-10 lg:grid-cols-2"><div className="grid gap-3 sm:grid-cols-[1fr_4fr] sm:flex-row-reverse"><div className="flex gap-3 sm:flex-col">{product.images?.map((image, index) => <button key={image.publicId || index} className="h-20 w-20 overflow-hidden rounded-xl border bg-slate-100"><img src={image.url} alt="" className="h-full w-full object-cover" /></button>)}</div><div className="aspect-square overflow-hidden rounded-3xl bg-slate-100"><img src={product.images?.[0]?.url || 'https://placehold.co/800/e2e8f0/64748b'} alt={product.name} className="h-full w-full object-cover" /></div></div>
        <div><p className="font-bold text-amber-600">{product.brand || 'NAYNUR'}</p><h1 className="mt-2 text-4xl font-black">{product.name}</h1><div className="mt-4 flex items-center gap-2"><Star size={18} fill="#f59e0b" className="text-amber-500" /><b>{product.averageRating?.toFixed(1) || '0.0'}</b><span className="text-slate-500">({product.reviewCount || 0} reviews)</span></div><div className="mt-6"><b className="text-3xl">৳{Number(price).toLocaleString('en-BD')}</b>{product.discountPrice && <span className="ml-3 text-lg text-slate-400 line-through">৳{product.price}</span>}</div><p className="mt-6 leading-7 text-slate-600">{product.description}</p><div className="mt-8 flex gap-3"><div className="flex h-14 items-center rounded-full border px-3"><button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3">−</button><span className="w-8 text-center font-bold">{quantity}</span><button onClick={() => setQuantity(q => q + 1)} className="px-3">+</button></div><button onClick={() => addToCart(product, quantity)} className="flex-1 rounded-full bg-slate-950 px-6 font-bold text-white">Add to cart</button><button onClick={() => toggleWishlist(product)} className={`grid h-14 w-14 place-items-center rounded-full border ${liked ? 'border-rose-200 text-rose-500' : ''}`}><Heart fill={liked ? 'currentColor' : 'none'} /></button></div>
            <div className="mt-10 border-t pt-6"><h2 className="text-xl font-black">Customer reviews</h2>{reviews.length ? reviews.map(review => <article key={review._id} className="mt-4 border-b pb-4"><b>{review.user?.name || 'Verified customer'}</b><p className="mt-1 text-slate-600">{review.comment}</p></article>) : <p className="mt-3 text-slate-500">No reviews yet.</p>}</div></div></div></main>;
}
