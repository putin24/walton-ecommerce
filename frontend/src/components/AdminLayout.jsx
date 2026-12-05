import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Boxes, ChartNoAxesCombined, ClipboardList, FolderTree, LogOut, Package, ShieldCheck, Store, TicketPercent, Users } from 'lucide-react';
import { useShop } from '../context/ShopContext.jsx';

const sections = [
    { name: 'Overview', Icon: ChartNoAxesCombined },
    { name: 'Products', Icon: Package },
    { name: 'Categories', Icon: FolderTree },
    { name: 'Orders', Icon: ClipboardList },
    { name: 'Customers', Icon: Users },
    { name: 'Coupons', Icon: TicketPercent },
    { name: 'Reviews', Icon: Boxes },
];

export default function AdminLayout({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useShop();
    const active = new URLSearchParams(location.search).get('tab') || 'Overview';
    const signOut = async () => { await logout(); navigate('/admin/login', { replace: true }); };

    return <div className="min-h-screen bg-[#f3f5f8] text-slate-900">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] flex-col bg-[#102a36] text-slate-200 lg:flex"><Link to="/admin" className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#c8102e] text-white"><Store size={19} /></span><span><b className="block text-sm tracking-wide text-white">WALTON</b><small className="text-[10px] uppercase tracking-[0.17em] text-slate-400">Store control</small></span></Link><div className="px-4 pt-6"><p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Management</p><nav className="mt-3 space-y-1">{sections.map(({ name, Icon }) => <Link key={name} to={`/admin?tab=${encodeURIComponent(name)}`} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${active === name ? 'bg-white/10 text-white ring-1 ring-white/10' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon size={18} className={active === name ? 'text-[#ffb456]' : ''} />{name}</Link>)}</nav></div><div className="mt-auto border-t border-white/10 p-4"><Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"><Store size={18} /> View storefront</Link><button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"><LogOut size={18} /> Sign out</button></div></aside>
        <div className="min-h-screen lg:pl-[250px]"><header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur md:px-8"><div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#c8102e]">Walton single-vendor commerce</p><h1 className="text-lg font-black">{active === 'Overview' ? 'Super admin dashboard' : active}</h1></div><div className="flex items-center gap-3"><span className="hidden text-right sm:block"><b className="block text-sm">{user?.name || 'Super admin'}</b><small className="text-xs capitalize text-slate-500">{user?.role || 'admin'}</small></span><span className="grid h-10 w-10 place-items-center rounded-full bg-rose-50 text-[#c8102e]"><ShieldCheck size={19} /></span></div></header>
            <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 lg:hidden">{sections.map(({ name, Icon }) => <Link key={name} to={`/admin?tab=${encodeURIComponent(name)}`} className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${active === name ? 'bg-[#102a36] text-white' : 'bg-slate-100 text-slate-600'}`}><Icon size={14} />{name}</Link>)}</nav>
            <div className="mx-auto max-w-[1500px] p-3 md:p-4 xl:p-5">{children}</div>
        </div>
    </div>;
}
