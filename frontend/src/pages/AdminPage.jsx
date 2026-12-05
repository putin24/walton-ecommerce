import { useEffect, useState } from 'react';
import { BarChart3, Box, LayoutDashboard, ReceiptText, Tags, Users } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../services/api.js';

export default function AdminPage() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => { api.get('/admin/analytics').then(res => setData(res.data.data)).catch(err => setError(err.message)); }, []);
    if (error) return <main className="p-20 text-center text-rose-600">{error}</main>;
    if (!data) return <main className="p-10"><div className="h-96 animate-pulse rounded-3xl bg-slate-200" /></main>;
    const cards = [{ label: 'Revenue', value: `৳${data.totals.sales.toLocaleString('en-BD')}`, icon: BarChart3 }, { label: 'Orders', value: data.totals.orders, icon: ReceiptText }, { label: 'Customers', value: data.totals.customers, icon: Users }, { label: 'Products', value: data.totals.products, icon: Box }];
    return <main className="mx-auto max-w-7xl px-4 py-10 lg:px-6"><div className="flex items-center justify-between"><div><p className="font-bold text-amber-600">Administration</p><h1 className="text-4xl font-black">Dashboard</h1></div><LayoutDashboard /></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(card => <article key={card.label} className="rounded-2xl bg-white p-5 shadow-sm"><card.icon className="text-amber-500" /><p className="mt-5 text-sm text-slate-500">{card.label}</p><b className="mt-1 block text-2xl">{card.value}</b></article>)}</div><section className="mt-6 rounded-3xl bg-white p-6"><h2 className="font-black">Sales — last 30 days</h2><div className="mt-5 h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.chart}><XAxis dataKey="_id" /><YAxis /><Tooltip /><Line type="monotone" dataKey="sales" stroke="#f59e0b" strokeWidth={3} /></LineChart></ResponsiveContainer></div></section><section className="mt-6 overflow-hidden rounded-3xl bg-white"><div className="border-b p-6"><h2 className="font-black">Recent orders</h2></div>{data.recent.map(order => <div key={order._id} className="flex justify-between border-b px-6 py-4 last:border-0"><div><b>{order.orderNumber}</b><p className="text-sm text-slate-500">{order.user?.name || 'Guest'}</p></div><div className="text-right"><b>৳{order.total}</b><p className="text-sm capitalize">{order.status}</p></div></div>)}</section></main>;
}
