import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { api } from '../services/api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function AdminLoginPage() {
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const { user, setUser, authLoading } = useShop();

    useEffect(() => {
        if (authLoading || !user) return;
        navigate(['admin', 'superAdmin'].includes(user.role) ? '/admin' : '/profile', { replace: true });
    }, [authLoading, user, navigate]);

    const submit = async event => {
        event.preventDefault(); setBusy(true); setError('');
        const form = new FormData(event.currentTarget);
        try {
            const response = await api.post('/auth/login', { email: form.get('email'), password: form.get('password') });
            const authenticatedUser = response.data.data.user;
            if (!['admin', 'superAdmin'].includes(authenticatedUser.role)) {
                await api.post('/auth/logout');
                setError('This account does not have admin access. Use the customer sign-in page instead.');
                return;
            }
            setUser(authenticatedUser);
            navigate('/admin', { replace: true });
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };

    return <main className="grid min-h-screen place-items-center bg-[#edf1f4] px-5 py-14"><form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-[#c8102e]"><KeyRound size={25} /></div><p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-[#c8102e]">Walton administration</p><h1 className="mt-2 text-3xl font-black">Super admin sign in</h1><p className="mt-2 text-sm leading-6 text-slate-500">Use the admin credentials configured for this store.</p>{error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="mt-6 space-y-4"><label className="block text-sm font-semibold">Admin email<input name="email" required type="email" defaultValue="admin@walton.com" autoComplete="username" className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-[#f58220]" /></label><label className="block text-sm font-semibold">Password<span className="relative mt-1.5 block"><input name="password" required type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="h-12 w-full rounded-xl border border-slate-200 px-4 pr-12 font-normal outline-none focus:border-[#f58220]" /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500 hover:text-slate-900">{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></span></label></div><button disabled={busy} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c8102e] font-extrabold text-white transition hover:bg-[#a80d25] disabled:opacity-60"><ShieldCheck size={18} />{busy ? 'Signing in…' : 'Sign in to admin panel'}</button><Link to="/login" className="mt-5 block text-center text-sm font-semibold text-slate-500 hover:text-[#c8102e]">Customer sign in</Link></form></main>;
}
