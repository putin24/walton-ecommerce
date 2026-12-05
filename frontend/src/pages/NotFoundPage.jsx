import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return <main className="grid min-h-[600px] place-items-center px-4 text-center"><div><p className="text-7xl font-black text-amber-500">404</p><h1 className="mt-4 text-3xl font-black">Page not found</h1><Link to="/" className="mt-6 inline-block rounded-full bg-slate-950 px-7 py-3 font-bold text-white">Back to home</Link></div></main>;
}
