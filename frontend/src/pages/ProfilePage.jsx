import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function ProfilePage() {
    const { user } = useShop();
    const [profile, setProfile] = useState(user);
    const [saved, setSaved] = useState(false);
    useEffect(() => { api.get('/auth/me').then(res => setProfile(res.data.data.user)).catch(() => { }); }, []);
    const save = async event => { event.preventDefault(); const form = new FormData(event.currentTarget); await api.patch('/profile', { name: form.get('name'), phone: form.get('phone') }); setSaved(true); };
    return <main className="mx-auto max-w-3xl px-4 py-12"><h1 className="text-4xl font-black">My profile</h1><form onSubmit={save} className="mt-7 grid gap-4 rounded-3xl bg-white p-7"><input name="name" defaultValue={profile?.name || ''} className="h-12 rounded-xl border px-4" /><input name="phone" defaultValue={profile?.phone || ''} placeholder="Phone number" className="h-12 rounded-xl border px-4" /><input value={profile?.email || ''} readOnly className="h-12 rounded-xl border bg-slate-50 px-4" /><button className="rounded-full bg-slate-950 py-4 font-bold text-white">Save changes</button>{saved && <p className="text-green-700">Profile updated.</p>}</form></main>;
}
