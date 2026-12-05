import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useShop } from '../context/ShopContext.jsx';

const money = value => `\u09F3${Number(value || 0).toLocaleString('en-BD')}`;
const cartKey = item => `${item.product}:${item.variantId || ''}`;

export default function FloatingCart({ open, onOpen, onClose }) {
    const { cart, updateQuantity, removeFromCart } = useShop();
    const navigate = useNavigate();
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);

    useEffect(() => {
        if (!open) return undefined;
        const closeOnEscape = event => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [open, onClose]);

    return <>
        <button onClick={onOpen} aria-label={`Open cart, ${itemCount} items`} className="fixed right-0 top-[42%] z-40 flex w-[76px] -translate-y-1/2 flex-col items-center gap-2 rounded-l-2xl bg-[#f58220] px-2 py-4 text-white shadow-xl transition hover:w-[84px] hover:bg-[#e87310] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8102e]">
            <span className="relative grid h-10 w-10 place-items-center rounded-full bg-white/20"><ShoppingCart size={23} strokeWidth={2.3} /><b className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-slate-950 px-1 text-[10px]">{itemCount}</b></span>
            <span className="text-xs font-extrabold">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
            <span className="text-sm font-black">{money(subtotal)}</span>
        </button>

        {open && <div className="fixed inset-0 z-[70]">
            <button aria-label="Close cart drawer" onClick={onClose} className="absolute inset-0 cursor-default bg-slate-950/45 backdrop-blur-[1px]" />
            <aside role="dialog" aria-modal="true" aria-labelledby="mini-cart-title" className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-[#f8f8f6] shadow-2xl">
                <div className="flex items-center justify-between border-b bg-white px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c8102e]">Walton store</p><h2 id="mini-cart-title" className="mt-1 text-xl font-black">Your cart <span className="text-slate-400">({itemCount})</span></h2></div><button onClick={onClose} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><X size={20} /></button></div>
                {cart.length ? <><div className="flex-1 space-y-3 overflow-y-auto p-4">{cart.map(item => <article key={cartKey(item)} className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm"><img src={item.image || '/walton-product-placeholder.svg'} alt="" onError={event => { event.currentTarget.src = '/walton-product-placeholder.svg'; }} className="h-20 w-20 rounded-xl bg-slate-100 object-cover" /><div className="flex min-w-0 flex-1 flex-col justify-between"><div className="flex justify-between gap-2"><div className="min-w-0"><p className="line-clamp-2 text-sm font-bold">{item.name}</p>{item.variantLabel && <p className="mt-1 truncate text-xs text-slate-500">{item.variantLabel}</p>}</div><button onClick={() => removeFromCart(item.product, item.variantId || null)} aria-label={`Remove ${item.name}`} className="h-fit text-slate-400 hover:text-rose-600"><Trash2 size={16} /></button></div><div className="flex items-center justify-between"><div className="flex items-center rounded-full border border-slate-200"><button onClick={() => updateQuantity(item.product, item.quantity - 1, item.variantId || null)} aria-label="Decrease quantity" className="p-1.5"><Minus size={13} /></button><span className="w-6 text-center text-xs font-bold">{item.quantity}</span><button onClick={() => updateQuantity(item.product, item.quantity + 1, item.variantId || null)} aria-label="Increase quantity" className="p-1.5"><Plus size={13} /></button></div><b className="text-sm">{money(item.price * item.quantity)}</b></div></div></article>)}</div><div className="border-t bg-white p-5"><div className="flex justify-between text-sm text-slate-500"><span>Subtotal</span><span>{money(subtotal)}</span></div><p className="mt-1 text-xs text-slate-400">Delivery is calculated at checkout.</p><button onClick={() => { onClose(); navigate('/cart'); }} className="mt-4 w-full rounded-full border border-slate-200 py-3 font-bold hover:bg-slate-50">View cart</button><button onClick={() => { onClose(); navigate('/checkout'); }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 py-3.5 font-bold text-white transition hover:bg-[#c8102e]">Proceed to checkout <ShoppingCart size={17} /></button></div></> : <div className="grid flex-1 content-center justify-items-center px-8 text-center"><span className="grid h-20 w-20 place-items-center rounded-full bg-orange-50 text-[#f58220]"><ShoppingCart size={34} /></span><h3 className="mt-5 text-xl font-black">Your cart is empty</h3><p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">Find a television, refrigerator or home appliance for your space.</p><Link onClick={onClose} to="/products" className="mt-6 rounded-full bg-slate-950 px-7 py-3 font-bold text-white">Explore products</Link></div>}
            </aside>
        </div>}
    </>;
}
