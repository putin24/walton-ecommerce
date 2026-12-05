import { Link } from 'react-router-dom';
import { Check, PackageCheck } from 'lucide-react';

const money = value => `\u09F3${Number(value || 0).toLocaleString('en-BD')}`;

export default function OrderConfirmationPage() {
    let order = null;
    try { order = JSON.parse(localStorage.getItem('walton-last-guest-order') || 'null'); } catch { order = null; }
    return <main className="mx-auto max-w-2xl px-6 py-20 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check size={36} strokeWidth={3} /></div><p className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Order received</p><h1 className="mt-2 text-3xl font-black md:text-4xl">Thank you for shopping with Walton</h1><p className="mt-3 leading-7 text-slate-600">Your Cash on Delivery order has been placed. Our team will contact you to confirm delivery.</p>{order && <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 text-left"><div className="flex items-center gap-3"><PackageCheck className="text-[#c8102e]" /><div><p className="text-xs text-slate-500">Order number</p><b>{order.orderNumber}</b></div></div><div className="mt-4 flex justify-between border-t pt-4"><span className="text-slate-600">Order total</span><b>{money(order.total)}</b></div></section>}<div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/products" className="rounded-full bg-[#c8102e] px-6 py-3 font-bold text-white">Continue shopping</Link><Link to="/login" className="rounded-full border border-slate-200 bg-white px-6 py-3 font-bold">Create an account</Link></div></main>;
}
