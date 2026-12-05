import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, ShoppingCart, Star } from 'lucide-react';
import { api } from '../services/api.js';
import { useShop } from '../context/ShopContext.jsx';
import { demoProducts } from '../data/demoProducts.js';

const money = value => `à§³${Number(value || 0).toLocaleString('en-BD')}`;
const variantLabel = variant => [variant.color, variant.size, ...Object.values(variant.attributes || {})].filter(Boolean).join(' / ');

export default function ProductDetailPage() {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [variantId, setVariantId] = useState('');
    const [imageIndex, setImageIndex] = useState(0);
    const [error, setError] = useState('');
    const [reviewMessage, setReviewMessage] = useState('');
    const { addToCart, toggleWishlist, wishlist, user } = useShop();
    const navigate = useNavigate();
    useEffect(() => {
        let active = true;
        setProduct(null); setReviews([]); setError(''); setVariantId(''); setQuantity(1); setImageIndex(0);
        api.get(`/products/${slug}`).then(response => {
            if (!active) return;
            setProduct(response.data.data.product);
            setReviews(response.data.data.reviews || []);
        }).catch(err => {
            if (!active) return;
            const demoProduct = demoProducts.find(item => item.slug === slug);
            if (demoProduct) setProduct(demoProduct);
            else setError(err.message || 'We could not find this product.');
        });
        return () => { active = false; };
    }, [slug]);
    if (error && !product) return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-3xl font-black">Product unavailable</h1><p className="mt-3 text-slate-500">{error}</p><Link to="/products" className="mt-6 inline-flex rounded-full bg-[#c8102e] px-6 py-3 font-bold text-white">Browse products</Link></main>;
    if (!product) return <main className="mx-auto max-w-[1360px] px-6 py-10 md:px-8 lg:px-10"><div className="h-[560px] animate-pulse rounded-3xl bg-slate-200" /></main>;
    const variants = (product.variants || []).filter(variant => variant.isActive !== false);
    const selectedVariant = variants.find(variant => variant._id === variantId) || (variants.length === 1 ? variants[0] : null);
    const images = product.images?.length ? product.images : [{ url: product.category?.slug === 'air-conditioners' ? '/walton-ac-placeholder.svg' : '/walton-product-placeholder.svg', alt: product.name }];
    const liked = wishlist.some(item => item._id === product._id);
    const productPrice = product.discountPrice && product.discountPrice < product.price ? product.discountPrice : product.price;
    const variantPrices = variants.map(variant => Number(variant.price)).filter(value => value > 0);
    const price = selectedVariant?.price ?? (variants.length && variantPrices.length ? Math.min(...variantPrices) : productPrice);
    const stock = selectedVariant ? selectedVariant.stock : variants.length ? 0 : product.stock;
    const submitReview = async event => {
        event.preventDefault(); setReviewMessage(''); setError('');
        const form = new FormData(event.currentTarget);
        const formElement = event.currentTarget;
        try { await api.post(`/products/${product._id}/reviews`, { rating: Number(form.get('rating')), title: form.get('title'), comment: form.get('comment') }); setReviewMessage('Review submitted for admin approval.'); formElement.reset(); }
        catch (err) { setError(err.message); }
    };

    return <main className="mx-auto max-w-[1360px] px-5 py-8 md:px-8 md:py-10 lg:px-10"><Link to="/products" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#c8102e]"><ArrowLeft size={16} /> Continue shopping</Link><div className="grid gap-8 lg:grid-cols-2 lg:gap-12"><div><div className="group relative aspect-square overflow-hidden rounded-3xl border border-slate-100 bg-white p-3"><img src={images[Math.min(imageIndex, images.length - 1)]?.url} onError={event => { event.currentTarget.src = product.category?.slug === 'air-conditioners' ? '/walton-ac-placeholder.svg' : '/walton-product-placeholder.svg'; }} alt={images[Math.min(imageIndex, images.length - 1)]?.alt || product.name} className="h-full w-full rounded-2xl object-cover transition-transform duration-500 ease-out group-hover:scale-125" /><span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">Hover to zoom</span></div>{images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{images.map((image, index) => <button key={`${image.url}-${index}`} onClick={() => setImageIndex(index)} aria-label={`Show product image ${index + 1}`} aria-pressed={imageIndex === index} className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 ${imageIndex === index ? 'border-[#c8102e]' : 'border-slate-200'}`}><img src={image.url} alt="" className="h-full w-full rounded-lg object-cover" /></button>)}</div>}</div>
        <div><p className="font-bold text-[#c8102e]">{product.brand || 'Walton'}</p><h1 className="mt-2 text-4xl font-black">{product.name}</h1><div className="mt-4 flex items-center gap-2"><Star size={18} fill="#f59e0b" className="text-amber-500" /><b>{product.averageRating?.toFixed(1) || '0.0'}</b><span className="text-slate-500">({product.reviewCount || 0} approved reviews)</span></div><div className="mt-6"><b className="text-3xl">{money(price)}</b>{productPrice < product.price && <span className="ml-3 text-lg text-slate-400 line-through">{money(product.price)}</span>}</div>
            {variants.length > 0 && <label className="mt-6 block text-sm font-bold">Choose an option<select value={selectedVariant?._id || variantId} onChange={event => setVariantId(event.target.value)} className="mt-2 h-12 w-full rounded-xl border bg-white px-4"><option value="">Select product option</option>{variants.map(variant => <option key={variant._id} value={variant._id} disabled={variant.stock < 1}>{variantLabel(variant) || variant.sku} Â· {variant.stock ? `${variant.stock} available` : 'Out of stock'}</option>)}</select></label>}
            <p className="mt-5 leading-7 text-slate-600">{product.description}</p>{product.warranty && <p className="mt-3 text-sm"><b>Warranty:</b> {product.warranty}</p>}{product.specifications && <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">{Object.entries(product.specifications).map(([key, value]) => <div key={key} className="rounded-lg bg-white p-3"><dt className="text-slate-500">{key}</dt><dd className="font-bold">{String(value)}</dd></div>)}</dl>}
            <p className={`mt-4 text-sm font-semibold ${stock ? 'text-emerald-700' : 'text-rose-700'}`}>{stock ? `${stock} in stock` : variants.length && !selectedVariant ? 'Choose an option to check availability' : 'Currently out of stock'}</p>
            <div className="mt-5 flex flex-wrap gap-3"><div className="flex h-14 items-center rounded-full border bg-white px-3"><button onClick={() => setQuantity(value => Math.max(1, value - 1))} className="px-3" aria-label="Decrease quantity">−</button><span className="w-8 text-center font-bold">{quantity}</span><button onClick={() => setQuantity(value => Math.min(20, value + 1))} className="px-3" aria-label="Increase quantity">+</button></div><button disabled={!stock || (variants.length > 0 && !selectedVariant)} onClick={() => addToCart(product, quantity, selectedVariant?._id || null)} className="flex min-w-40 flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#c8102e] px-5 font-bold text-[#c8102e] hover:bg-rose-50 disabled:opacity-40"><ShoppingCart size={18} /> Add to cart</button><button disabled={!stock || (variants.length > 0 && !selectedVariant)} onClick={() => { addToCart(product, quantity, selectedVariant?._id || null); navigate('/checkout'); }} className="min-w-32 flex-1 rounded-full bg-[#c8102e] px-5 font-bold text-white hover:bg-[#a80d25] disabled:opacity-40">Buy now</button><button onClick={() => toggleWishlist(product)} aria-label="Toggle wishlist" className={`grid h-14 w-14 place-items-center rounded-full border bg-white ${liked ? 'border-rose-200 text-rose-500' : ''}`}><Heart fill={liked ? 'currentColor' : 'none'} /></button></div>
        </div></div>
        <section className="mt-16 grid gap-8 border-t pt-10 md:grid-cols-2"><div><h2 className="text-2xl font-black">Customer reviews</h2>{reviews.length ? reviews.map(review => <article key={review._id} className="mt-4 border-b pb-4"><b>{review.user?.name || 'Verified customer'} Â· {review.rating}/5</b><p className="mt-1 text-slate-600">{review.comment}</p></article>) : <p className="mt-3 text-slate-500">No approved reviews yet.</p>}</div><div><h2 className="text-2xl font-black">Write a review</h2>{user ? <form onSubmit={submitReview} className="mt-4 grid gap-3 rounded-2xl bg-white p-5"><select name="rating" required className="h-11 rounded-xl border px-3"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><input name="title" maxLength="120" placeholder="Review title (optional)" className="rounded-xl border p-3" /><textarea name="comment" required minLength="3" maxLength="2000" placeholder="Share your experience after delivery" className="min-h-24 rounded-xl border p-3" /><button className="rounded-full bg-slate-950 py-3 font-bold text-white">Submit review</button>{reviewMessage && <p role="status" className="text-sm text-emerald-700">{reviewMessage}</p>}</form> : <p className="mt-3 text-slate-500"><Link to="/login" className="font-bold text-slate-900">Sign in</Link> and receive an order to review this item.</p>}</div></section>
    </main>;
}

