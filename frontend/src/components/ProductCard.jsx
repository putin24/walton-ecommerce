import { Heart, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';

export default function ProductCard({ product }) {
    const { addToCart, wishlist, toggleWishlist } = useShop();
    const liked = wishlist.some(item => item._id === product._id);
    const price = product.discountPrice || product.price;
    return <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-square overflow-hidden bg-slate-100">
            <Link to={`/products/${product.slug}`}><img src={product.images?.[0]?.url || 'https://placehold.co/600x600/e2e8f0/64748b?text=NayNur'} alt={product.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></Link>
            {product.discountPrice && <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-3 py-1 text-xs font-bold text-white">Sale</span>}
            <button onClick={() => toggleWishlist(product)} className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white shadow ${liked ? 'text-rose-500' : 'text-slate-700'}`} aria-label="Toggle wishlist"><Heart size={18} fill={liked ? 'currentColor' : 'none'} /></button>
        </div>
        <div className="p-4"><Link to={`/products/${product.slug}`}><h3 className="line-clamp-2 min-h-12 font-bold">{product.name}</h3></Link><div className="mt-3 flex items-end justify-between"><div><span className="text-lg font-black">৳{Number(price).toLocaleString('en-BD')}</span>{product.discountPrice && <span className="ml-2 text-sm text-slate-400 line-through">৳{product.price}</span>}</div><button onClick={() => addToCart(product)} className="grid h-10 w-10 place-items-center rounded-full bg-slate-950 text-white transition hover:bg-amber-500 hover:text-slate-950" aria-label="Add to cart"><ShoppingBag size={18} /></button></div></div>
    </article>;
}
