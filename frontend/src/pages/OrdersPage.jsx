import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';

const money = value => `à§³${Number(value || 0).toLocaleString('en-BD')}`;
const readable = value => String(value || '').replaceAll('_', ' ');

export default function OrdersPage() {
    const { id } = useParams();
    const [orders, setOrders] = useState([]);
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const load = useCallback(() => {
        setError('');
        const request = id ? api.get(`/orders/${id}`) : api.get('/orders');
        request.then(response => id ? setOrder(response.data.data) : setOrders(response.data.data)).catch(err => setError(err.message));
    }, [id]);
    useEffect(() => { load(); }, [load]);
    const action = async (type, label) => { try { const response = await api.post(`/orders/${id}/${type}`, {}); setOrder(response.data.data); setMessage(label); } catch (err) { setError(err.message); } };
    if (error) return <main className="mx-auto max-w-[1360px] px-6 py-16 md:px-8 lg:px-10"><p className="rounded-xl bg-rose-50 p-5 text-rose-700">{error}</p></main>;
    if (id) return <main className="mx-auto max-w-[1360px] px-6 py-12 md:px-8 lg:px-10">{order ? <div className="rounded-3xl bg-white p-7"><p className="font-bold text-[#c8102e]">ORDER TRACKING</p><h1 className="mt-1 text-3xl font-black">{order.orderNumber}</h1><div className="mt-6 grid gap-3 border-y py-5 sm:grid-cols-3"><div><span className="text-sm text-slate-500">Order status</span><b className="block capitalize">{readable(order.status)}</b></div><div><span className="text-sm text-slate-500">Payment</span><b className="block">Cash on Delivery Â· {readable(order.paymentStatus)}</b></div><div><span className="text-sm text-slate-500">Order date</span><b className="block">{new Date(order.createdAt).toLocaleDateString('en-BD')}</b></div></div>{message && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-emerald-800">{message}</p>}
        <section className="mt-6"><h2 className="font-black">Items</h2><div className="mt-3 space-y-3">{order.items.map((item, index) => <div key={`${item.sku}-${index}`} className="flex justify-between gap-4 border-b pb-3"><span>{item.name} Ã— {item.quantity}<small className="block text-slate-500">SKU {item.sku}</small></span><b>{money(item.price * item.quantity)}</b></div>)}</div></section>
        <section className="mt-6 grid gap-6 md:grid-cols-2"><div><h2 className="font-black">Delivery address</h2><p className="mt-2 text-sm leading-6">{order.shippingAddress?.name}<br />{order.shippingAddress?.phone}<br />{order.shippingAddress?.address}<br />{order.shippingAddress?.area}, {order.shippingAddress?.district}</p></div><div><h2 className="font-black">Status history</h2><ol className="mt-2 space-y-3">{order.statusHistory?.map((entry, index) => <li key={entry._id || index} className="border-l-2 border-amber-400 pl-3"><b className="capitalize">{readable(entry.status)}</b><p className="text-xs text-slate-500">{new Date(entry.at).toLocaleString('en-BD')} Â· {entry.note}</p></li>)}</ol></div></section>
        <div className="mt-6 flex justify-between border-t pt-5 text-xl"><b>Total</b><b>{money(order.total)}</b></div><div className="mt-5 flex flex-wrap gap-3">{['pending', 'confirmed'].includes(order.status) && <button onClick={() => action('cancel', 'Order cancelled.')} className="rounded-full border border-rose-300 px-5 py-2 font-bold text-rose-700">Cancel order</button>}{order.status === 'delivered' && <button onClick={() => action('return', 'Return request submitted.')} className="rounded-full border px-5 py-2 font-bold">Request a return</button>}<Link to="/orders" className="rounded-full bg-slate-950 px-5 py-2 font-bold text-white">All orders</Link></div>
        </div> : <p className="py-16 text-center text-slate-500">Loading orderâ€¦</p>}</main>;
    return <main className="mx-auto max-w-[1360px] px-6 py-12 md:px-8 lg:px-10"><p className="font-bold text-[#c8102e]">CUSTOMER ACCOUNT</p><h1 className="text-4xl font-black">My orders</h1>{orders.length ? <div className="mt-7 space-y-4">{orders.map(item => <Link key={item._id} to={`/orders/${item._id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5"><div><b>{item.orderNumber}</b><p className="mt-1 text-sm text-slate-500">{new Date(item.createdAt).toLocaleDateString('en-BD')} Â· {item.items.length} items</p></div><div className="text-right"><b>{money(item.total)}</b><p className="mt-1 text-sm capitalize">{readable(item.status)}</p></div></Link>)}</div> : <p className="mt-8 rounded-2xl border border-dashed bg-white p-12 text-center text-slate-500">No orders yet. <Link className="font-bold text-slate-900" to="/products">Explore Walton products</Link></p>}</main>;
}

