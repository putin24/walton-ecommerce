import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext.jsx';

const money = value => `\u09F3${Number(value).toLocaleString('en-BD')}`;
const keyFor = item => `${item.product}:${item.variantId || ''}`;

export default function CartPage() {
    const { cart, updateQuantity, removeFromCart } = useShop();
    const navigate = useNavigate();
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (!cart.length) return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-4xl font-black">Your cart is empty</h1><p className="mt-3 text-slate-500">Explore the Walton range and choose an appliance for your home.</p><Link to="/products" className="mt-7 inline-block rounded-full bg-slate-950 px-7 py-3 font-bold text-white">Continue shopping</Link></main>;
    return <main className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_380px] lg:px-6"><div><h1 className="mb-7 text-4xl font-black">Shopping cart</h1><div className="space-y-4">{cart.map(item => <article key={keyFor(item)} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4"><img src={item.image || '/walton-product-placeholder.svg'} onError={event => { event.currentTarget.src = '/walton-product-placeholder.svg'; }} alt="" className="h-28 w-28 rounded-xl bg-slate-100 object-cover" /><div className="flex flex-1 flex-col justify-between"><div className="flex justify-between gap-4"><div><b>{item.name}</b>{item.variantLabel && <p className="mt-1 text-sm text-slate-500">{item.variantLabel}</p>}</div><button onClick={() => removeFromCart(item.product, item.variantId || null)} aria-label="Remove item"><Trash2 size={18} /></button></div><div className="flex items-center justify-between"><div className="flex items-center rounded-full border"><button onClick={() => updateQuantity(item.product, item.quantity - 1, item.variantId || null)} className="p-2" aria-label="Decrease quantity"><Minus size={15} /></button><span className="w-9 text-center text-sm font-bold">{item.quantity}</span><button onClick={() => updateQuantity(item.product, item.quantity + 1, item.variantId || null)} className="p-2" aria-label="Increase quantity"><Plus size={15} /></button></div><b>{money(item.price * item.quantity)}</b></div></div></article>)}</div></div><aside className="h-fit rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-xl font-black">Order summary</h2><div className="mt-5 flex justify-between"><span>Estimated subtotal</span><b>{money(subtotal)}</b></div><div className="mt-3 flex justify-between text-slate-500"><span>Delivery</span><span>Calculated at checkout</span></div><button onClick={() => navigate('/checkout')} className="mt-6 w-full rounded-full bg-slate-950 py-4 font-bold text-white">Proceed to checkout</button></aside></main>;
}

