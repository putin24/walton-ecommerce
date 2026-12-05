import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function AuthPage({ mode = 'login' }) {
    const [registerMode, setRegisterMode] = useState(mode === 'register');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const { setUser, user } = useShop();
    const { register, handleSubmit } = useForm();
    useEffect(() => setRegisterMode(mode === 'register'), [mode]);
    useEffect(() => { if (user) navigate(['admin', 'superAdmin'].includes(user.role) ? '/admin' : '/profile', { replace: true }); }, [user, navigate]);

    const submit = async values => {
        setBusy(true); setError('');
        try {
            const response = await api.post(`/auth/${registerMode ? 'register' : 'login'}`, values);
            setUser(response.data.data.user);
            navigate(response.data.data.user.role === 'admin' || response.data.data.user.role === 'superAdmin' ? '/admin' : '/profile');
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };

    return <main className="grid min-h-[680px] place-items-center px-4 py-16"><form onSubmit={handleSubmit(submit)} className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl"><p className="text-sm font-bold text-[#c8102e]">WALTON CUSTOMER ACCOUNT</p><h1 className="mt-2 text-3xl font-black">{registerMode ? 'Create your account' : 'Welcome back'}</h1>{error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="mt-6 space-y-4">{registerMode && <label className="block text-sm font-semibold">Full name<input {...register('name', { required: 'Enter your name' })} autoComplete="name" className="mt-1 h-12 w-full rounded-xl border px-4 font-normal" /></label>}<label className="block text-sm font-semibold">Email<input {...register('email', { required: 'Enter your email' })} type="email" autoComplete="email" className="mt-1 h-12 w-full rounded-xl border px-4 font-normal" /></label><label className="block text-sm font-semibold">Password<span className="mt-1 block" style={{ position: 'relative' }}><input {...register('password', { required: 'Enter your password', minLength: 8 })} type={showPassword ? 'text' : 'password'} autoComplete={registerMode ? 'new-password' : 'current-password'} className="h-12 w-full rounded-xl border px-4 pr-12 font-normal" /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="grid place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c8102e]" style={{ position: 'absolute', top: 6, right: 6, zIndex: 2, width: 36, height: 36 }}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></span></label>{registerMode && <label className="block text-sm font-semibold">Phone number<input {...register('phone')} placeholder="01XXXXXXXXX" autoComplete="tel" className="mt-1 h-12 w-full rounded-xl border px-4 font-normal" /></label>}</div><button disabled={busy} className="mt-6 w-full rounded-full bg-slate-950 py-4 font-bold text-white disabled:opacity-60">{busy ? 'Please waitâ€¦' : registerMode ? 'Create account' : 'Sign in'}</button><button type="button" onClick={() => setRegisterMode(!registerMode)} className="mt-5 w-full text-sm text-slate-500">{registerMode ? 'Already have an account? Sign in' : 'New to Walton? Create an account'}</button></form></main>;
}

