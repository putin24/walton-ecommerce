import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, LockKeyhole, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext.jsx';
import { api } from '../services/api.js';

const money = value => `\u09F3${Number(value || 0).toLocaleString('en-BD')}`;

export default function CheckoutPage() {
    const { cart, user, authLoading, setCart } = useShop();
    const defaultAddress = user?.addresses?.find(address => address.isDefault) || {};
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [deliveryZone, setDeliveryZone] = useState(defaultAddress.district?.toLowerCase() === 'dhaka' ? 'inside-dhaka' : 'outside-dhaka');
    const [shippingFee, setShippingFee] = useState(130);
    const [deliveryFees, setDeliveryFees] = useState({ 'inside-dhaka': 70, 'outside-dhaka': 130 });
    const navigate = useNavigate();
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    useEffect(() => {
        let active = true;
        Promise.all(['inside-dhaka', 'outside-dhaka'].map(zone => api.get('/orders/shipping-quote', { params: { zone } }))).then(([inside, outside]) => {
            if (!active) return;
            const fees = { 'inside-dhaka': inside.data.data.fee, 'outside-dhaka': outside.data.data.fee };
            setDeliveryFees(fees); setShippingFee(fees[deliveryZone]);
        }).catch(() => { if (active) setShippingFee(deliveryZone === 'inside-dhaka' ? 70 : 130); });
        return () => { active = false; };
    }, [deliveryZone]);

    const applyCoupon = async () => {
        setNotice(''); setError('');
        try { const result = await api.post('/coupons/apply', { code: couponCode, subtotal }); setDiscount(result.data.data.discount); setNotice('Coupon applied successfully.'); }
        catch (err) { setError(err.message); setDiscount(0); }
    };
    const submit = async event => {
        event.preventDefault(); setBusy(true); setError('');
        const form = new FormData(event.currentTarget);
        const shippingAddress = { name: form.get('name'), phone: form.get('phone'), district: form.get('district'), area: form.get('area'), address: form.get('address') };
        try {
            const response = await api.post('/orders', { items: cart.map(({ product, variantId, quantity }) => ({ product, variantId, quantity })), shippingAddress, deliveryZone, paymentMethod: 'cod', couponCode: couponCode || undefined });
            setCart([]);
            if (user) navigate(`/orders/${response.data.data._id}`);
            else {
                localStorage.setItem('walton-last-guest-order', JSON.stringify({ orderNumber: response.data.data.orderNumber, total: response.data.data.total }));
                navigate('/order-confirmation');
            }
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };

    if (authLoading) return <main className="mx-auto max-w-3xl px-6 py-24 text-center text-slate-500">Preparing checkout…</main>;
    if (!cart.length) return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-orange-50 text-[#f58220]"><Truck /></div><h1 className="mt-5 text-3xl font-black">Your cart is empty</h1><p className="mt-2 text-slate-500">Add a Walton product before starting checkout.</p><Link to="/products" className="mt-6 inline-flex rounded-full bg-[#c8102e] px-7 py-3 font-bold text-white">Continue shopping</Link></main>;

    return <main className="mx-auto max-w-[1360px] px-5 py-8 md:px-8 md:py-12 lg:px-10"><div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[0.16em] text-[#c8102e]">Walton store</p><h1 className="mt-1 text-3xl font-black md:text-4xl">Secure checkout</h1><p className="mt-2 text-sm text-slate-500">{user ? 'Your saved account details are ready to use.' : 'You can place your order as a guest; no account is required.'}</p></div><div className="flex items-center gap-2 text-sm font-semibold text-emerald-800"><LockKeyhole size={17} /> Your order details are protected</div></div>
        <div className="mb-7 grid grid-cols-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-center text-xs font-bold sm:text-sm"><div className="flex items-center justify-center gap-2 bg-[#082e2a] px-2 py-3 text-white"><Check size={17} /> Cart</div><div className="flex items-center justify-center gap-2 border-x border-slate-200 px-2 py-3 text-[#c8102e]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#c8102e] text-xs text-white">2</span> Delivery</div><div className="flex items-center justify-center gap-2 px-2 py-3 text-slate-400"><span className="grid h-6 w-6 place-items-center rounded-full bg-slate-100">3</span> Confirmation</div></div>
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_400px]">
            <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-[#f58220]"><MapPin size={20} /></span><div><h2 className="text-xl font-black">Delivery details</h2><p className="text-sm text-slate-500">Where should we deliver your order?</p></div></div>
                {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
                <fieldset className="mt-6"><legend className="text-sm font-bold">Delivery area</legend><div className="mt-2 grid gap-3 sm:grid-cols-2"><label className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 ${deliveryZone === 'inside-dhaka' ? 'border-[#f58220] bg-orange-50' : 'border-slate-200'}`}><span><b className="block text-sm">Inside Dhaka</b><small className="text-slate-500">Dhaka city delivery</small></span><span className="flex items-center gap-2"><b>{money(deliveryFees['inside-dhaka'])}</b><input type="radio" name="deliveryZone" checked={deliveryZone === 'inside-dhaka'} onChange={() => setDeliveryZone('inside-dhaka')} className="accent-[#c8102e]" /></span></label><label className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 ${deliveryZone === 'outside-dhaka' ? 'border-[#f58220] bg-orange-50' : 'border-slate-200'}`}><span><b className="block text-sm">Outside Dhaka</b><small className="text-slate-500">Other districts</small></span><span className="flex items-center gap-2"><b>{money(deliveryFees['outside-dhaka'])}</b><input type="radio" name="deliveryZone" checked={deliveryZone === 'outside-dhaka'} onChange={() => setDeliveryZone('outside-dhaka')} className="accent-[#c8102e]" /></span></label></div></fieldset>
                <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Recipient name<input name="name" required defaultValue={defaultAddress.name || user?.name || ''} placeholder="Full name" autoComplete="name" className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-[#f58220] focus:ring-2 focus:ring-orange-100" /></label><label className="text-sm font-semibold">Phone number<input name="phone" required defaultValue={defaultAddress.phone || user?.phone || ''} placeholder="01XXXXXXXXX" autoComplete="tel" className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-[#f58220] focus:ring-2 focus:ring-orange-100" /></label><label className="text-sm font-semibold">District<input name="district" required defaultValue={defaultAddress.district || ''} placeholder="e.g. Dhaka" autoComplete="address-level1" className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-[#f58220] focus:ring-2 focus:ring-orange-100" /></label><label className="text-sm font-semibold">Area / upazila<input name="area" required defaultValue={defaultAddress.area || ''} placeholder="Area or upazila" className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-[#f58220] focus:ring-2 focus:ring-orange-100" /></label><label className="text-sm font-semibold sm:col-span-2">Street address<textarea name="address" required defaultValue={defaultAddress.address || ''} placeholder="House, road and delivery instructions" autoComplete="street-address" className="mt-1.5 min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-[#f58220] focus:ring-2 focus:ring-orange-100" /></label></div>
                <div className="mt-7 border-t border-slate-100 pt-6"><h2 className="font-black">Payment method</h2><label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-[#f58220] bg-orange-50/50 p-4"><input type="radio" name="payment" value="cod" checked readOnly className="mt-1 accent-[#c8102e]" /><span className="flex-1"><b className="block">Cash on Delivery</b><span className="mt-1 block text-sm text-slate-500">Pay in cash when your order arrives.</span></span><span className="rounded-md bg-white px-2.5 py-1.5 text-[10px] font-black text-[#082e2a]">CASH</span></label><p className="mt-2 text-xs text-slate-500">Online payment methods will appear here when the payment service is enabled.</p></div>
                <button disabled={busy} className="mt-7 w-full rounded-full bg-[#c8102e] py-4 font-extrabold text-white transition hover:bg-[#a80d25] disabled:cursor-wait disabled:opacity-60">{busy ? 'Placing your order…' : `Place order · ${money(subtotal - discount + shippingFee)}`}</button><p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500"><ShieldCheck size={14} /> You can review order status from your account.</p>
            </form>
            <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-40"><h2 className="text-xl font-black">Order summary</h2><div className="mt-4 max-h-64 space-y-3 overflow-y-auto">{cart.map((item, index) => <div key={`${item.product}-${item.variantId || index}`} className="flex gap-3"><img src={item.image || '/walton-product-placeholder.svg'} onError={event => { event.currentTarget.src = '/walton-product-placeholder.svg'; }} alt="" className="h-16 w-16 rounded-xl bg-slate-100 object-cover" /><div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-semibold">{item.name}</p>{item.variantLabel && <p className="mt-0.5 text-xs text-slate-500">{item.variantLabel}</p>}<p className="mt-1 text-xs text-slate-500">Qty: {item.quantity}</p></div><b className="whitespace-nowrap text-sm">{money(item.price * item.quantity)}</b></div>)}</div>
                <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4"><input value={couponCode} onChange={event => setCouponCode(event.target.value)} placeholder="Coupon code" aria-label="Coupon code" className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm" /><button type="button" onClick={applyCoupon} className="rounded-xl bg-slate-100 px-4 text-sm font-bold hover:bg-slate-200">Apply</button></div>{notice && <p role="status" className="mt-2 text-sm text-emerald-700">{notice}</p>}
                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm"><div className="flex justify-between"><span className="text-slate-600">Subtotal</span><b>{money(subtotal)}</b></div><div className="flex justify-between"><span className="text-slate-600">Coupon discount</span><b className="text-emerald-700">−{money(discount)}</b></div><div className="flex justify-between"><span className="text-slate-600">Estimated delivery</span><b>{money(shippingFee)}</b></div><div className="flex justify-between border-t border-slate-100 pt-4 text-base"><b>Total</b><b>{money(subtotal - discount + shippingFee)}</b></div><p className="text-xs leading-5 text-slate-500">The server confirms current prices, stock and delivery fee when placing your order. The final amount may change.</p></div>
            </aside>
        </div>
    </main>;
}
