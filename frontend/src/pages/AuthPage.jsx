import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api } from '../services/api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function AuthPage({ mode = 'login' }) {
    const [registerMode, setRegisterMode] = useState(mode === 'register');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();
    const { setUser } = useShop();
    const { register, handleSubmit } = useForm();
    const submit = async values => { setBusy(true); setError(''); try { const res = await api.post(`/auth/${registerMode ? 'register' : 'login'}`, values); setUser(res.data.data.user); navigate(registerMode ? '/' : '/'); } catch (err) { setError(err.message); } finally { setBusy(false); } };
    return <main className="grid min-h-[680px] place-items-center px-4 py-16"><form onSubmit={handleSubmit(submit)} className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl"><p className="text-sm font-bold text-amber-600">NAYNUR ACCOUNT</p><h1 className="mt-2 text-3xl font-black">{registerMode ? 'Create account' : 'Welcome back'}</h1>{error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="mt-6 space-y-4">{registerMode && <input {...register('name', { required: true })} placeholder="Full name" className="h-12 w-full rounded-xl border px-4" />}<input {...register('email', { required: true })} type="email" placeholder="Email address" className="h-12 w-full rounded-xl border px-4" /><input {...register('password', { required: true, minLength: 8 })} type="password" placeholder="Password" className="h-12 w-full rounded-xl border px-4" /> {registerMode && <input {...register('phone')} placeholder="Bangladesh phone number" className="h-12 w-full rounded-xl border px-4" />}</div><button disabled={busy} className="mt-5 w-full rounded-full bg-slate-950 py-4 font-bold text-white disabled:opacity-60">{busy ? 'Please wait…' : registerMode ? 'Create account' : 'Sign in'}</button><button type="button" onClick={() => setRegisterMode(!registerMode)} className="mt-5 w-full text-sm text-slate-500">{registerMode ? 'Already have an account? Sign in' : 'New to NayNur? Create account'}</button></form></main>;
}
