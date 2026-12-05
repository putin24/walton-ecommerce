import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';

export default function OrdersPage() {
    const { id } = useParams();
    const [orders, setOrders] = useState([]);
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => { const promise = id ? api.get(`/orders/${id}`) : api.get('/orders'); promise.then(res => id ? setOrder(res.data.data) : setOrders(res.data.data)).catch(err => setError(err.message)); }, [id]);
    if (error) return <main className="p-20 text-center text-rose-600">{error}</main>;
    if (id) return <main className="mx-auto max-w-3xl px-4 py-12">{order ? <div className="rounded-3xl bg-white p-7"><p className="font-bold text-amber-600">Order confirmation</p><h1 className="mt-2 text-3xl font-black">{order.orderNumber}</h1><div className="mt-6 flex justify-between border-y py-5"><span>Status</span><b className="capitalize">{order.status}</b></div><div className="mt-5 space-y-3">{order.items.map((item, i) => <div key={i} className="flex justify-between"><span>{item.name} × {item.quantity}</span><b>৳{item.price * item.quantity}</b></div>)}</div><div className="mt-6 flex justify-between border-t pt-5 text-xl"><b>Total</b><b>৳{order.total}</b></div></div> : <div className="h-64 animate-pulse rounded-3xl bg-slate-200" />}</main>;
    return <main className="mx-auto max-w-5xl px-4 py-12"><h1 className="text-4xl font-black">My orders</h1>{orders.length ? <div className="mt-7 space-y-4">{orders.map(item => <Link key={item._id} to={`/orders/${item._id}`} className="flex items-center justify-between rounded-2xl bg-white p-5"><div><b>{item.orderNumber}</b><p className="mt-1 text-sm text-slate-500">{new Date(item.createdAt).toLocaleDateString('en-BD')}</p></div><div className="text-right"><b>৳{item.total}</b><p className="mt-1 text-sm capitalize">{item.status}</p></div></Link>)}</div> : <p className="mt-8 rounded-2xl border border-dashed p-12 text-center text-slate-500">No orders yet.</p>}</main>;
}
