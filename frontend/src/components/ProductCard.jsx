import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';

const money = value => `\u09F3${Number(value || 0).toLocaleString('en-BD')}`;

export default function ProductCard({ product }) {
    const { addToCart, wishlist, toggleWishlist } = useShop();
    const navigate = useNavigate();
    const liked = wishlist.some(item => item._id === product._id);
    const price = product.discountPrice && product.discountPrice < product.price ? product.discountPrice : product.price;
    const variants = (product.variants || []).filter(variant => variant.isActive !== false);
    const hasVariants = variants.length > 0;
    const stock = hasVariants ? variants.reduce((sum, variant) => sum + (variant.stock || 0), 0) : product.stock || 0;
    const discount = product.discountPrice && product.price ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;
    const fallbackImage = product.category?.slug === 'air-conditioners' ? '/walton-ac-placeholder.svg' : '/walton-product-placeholder.svg';

    return <article className="group flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl">
        <div className="relative aspect-[1.12/1] overflow-hidden bg-[#f2f3f2]">
            <Link to={`/products/${product.slug}`} className="block h-full w-full"><img src={product.images?.[0]?.url || fallbackImage} onError={event => { event.currentTarget.src = fallbackImage; }} alt={product.images?.[0]?.alt || product.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" /></Link>
            <span className={`absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-[11px] font-extrabold shadow-sm ${stock ? 'bg-white/95 text-emerald-800' : 'bg-slate-900/90 text-white'}`}>{stock ? (stock <= 5 ? `Only ${stock} left` : 'In stock') : 'Out of stock'}</span>
            {discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-[#c8102e] px-3 py-1.5 text-xs font-black text-white">-{discount}%</span>}
            <button onClick={() => toggleWishlist(product)} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'} className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 ${liked ? 'text-[#c8102e]' : 'text-slate-700'}`}><Heart size={19} fill={liked ? 'currentColor' : 'none'} /></button>
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#c8102e]">{product.brand || 'Walton'}{product.sku ? ` · ${product.sku}` : ''}</p>
            <Link to={`/products/${product.slug}`} className="mt-2"><h3 className="line-clamp-2 min-h-[3.25rem] text-sm font-extrabold leading-6 text-slate-900 transition group-hover:text-[#c8102e] sm:text-base">{product.name}</h3></Link>
            <div className="mt-2 flex items-center gap-1.5 text-xs"><Star size={14} className="fill-amber-400 text-amber-400" /><b>{Number(product.averageRating || 0).toFixed(1)}</b><span className="text-slate-400">({product.reviewCount || 0} reviews)</span></div>
            <div className="mt-auto pt-4"><div className="flex min-h-8 items-end gap-2"><span className="text-lg font-black tracking-tight text-slate-950">{money(price)}</span>{discount > 0 && <span className="pb-0.5 text-sm text-slate-400 line-through">{money(product.price)}</span>}</div>
                <button disabled={!stock} onClick={() => hasVariants ? navigate(`/products/${product.slug}`) : addToCart(product)} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 text-sm font-bold text-white transition hover:bg-[#c8102e] disabled:cursor-not-allowed disabled:bg-slate-300"><ShoppingCart size={17} strokeWidth={2.2} />{!stock ? 'Out of stock' : hasVariants ? 'Choose options' : 'Add to cart'}</button>
            </div>
        </div>
    </article>;
}
