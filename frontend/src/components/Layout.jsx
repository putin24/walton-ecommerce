import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { useShop } from '../context/ShopContext.jsx';

export default function Layout() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const navigate = useNavigate();
    const { cart, wishlist, user } = useShop();
    const submit = event => {
        event.preventDefault();
        navigate(`/products?search=${encodeURIComponent(query)}`);
    };

    return <div className="min-h-screen bg-[#f7f7f5] text-slate-950">
        <div className="bg-slate-950 px-4 py-2 text-center text-xs font-medium text-white">Free delivery in Dhaka on orders over ৳2,000</div>
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex h-18 max-w-7xl items-center gap-5 px-4 lg:px-6">
                <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
                <Link to="/" className="text-2xl font-black tracking-tight">NAY<span className="text-amber-500">NUR</span></Link>
                <form onSubmit={submit} className="mx-auto hidden w-full max-w-xl items-center rounded-full bg-slate-100 px-4 md:flex">
                    <Search size={18} className="text-slate-400" /><input value={query} onChange={event => setQuery(event.target.value)} className="h-11 w-full bg-transparent px-3 outline-none" placeholder="Search products" />
                </form>
                <nav className="hidden items-center gap-4 lg:flex">
                    {user ? <Link to="/profile" className="text-sm font-semibold">Hi, {user.name}</Link> : <NavLink to="/login" className="flex items-center gap-2 text-sm font-semibold"><UserRound size={19} />Account</NavLink>}
                    <Link to="/wishlist" className="relative" aria-label="Wishlist"><Heart size={22} />{wishlist.length > 0 && <b className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-amber-500 text-[10px] text-slate-950">{wishlist.length}</b>}</Link>
                    <Link to="/cart" className="relative" aria-label="Cart"><ShoppingBag size={22} />{cart.length > 0 && <b className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-amber-500 text-[10px] text-slate-950">{cart.reduce((sum, item) => sum + item.quantity, 0)}</b>}</Link>
                </nav>
            </div>
            <div className={`${open ? 'block' : 'hidden'} border-t border-slate-100 px-4 py-3 lg:hidden`}>
                <nav className="flex flex-col gap-3"><Link to="/products">Shop</Link><Link to="/orders">My orders</Link><Link to="/admin">Admin</Link></nav>
            </div>
        </header>
        <Outlet />
        <footer className="mt-20 bg-slate-950 px-6 py-12 text-slate-300">
            <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-4">
                <div><b className="text-xl text-white">NAYNUR</b><p className="mt-3 text-sm">Premium essentials, delivered across Bangladesh.</p></div>
                <div><b className="text-white">Shop</b><p className="mt-3 text-sm">New arrivals<br />Best sellers<br />Special offers</p></div>
                <div><b className="text-white">Support</b><p className="mt-3 text-sm">Track order<br />Shipping & delivery<br />Returns</p></div>
                <div><b className="text-white">Newsletter</b><p className="mt-3 text-sm">Get product updates and offers.</p></div>
            </div>
        </footer>
    </div>;
}
