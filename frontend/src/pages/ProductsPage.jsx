import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { demoCategories, demoProducts } from '../data/demoProducts.js';

const money = value => `\u09F3${Number(value || 0).toLocaleString('en-BD')}`;

export default function ProductsPage() {
    const [params, setParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState(demoCategories);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState(params.get('search') || '');
    const [brand, setBrand] = useState(params.get('brand') || '');
    const [minPrice, setMinPrice] = useState(params.get('minPrice') || '');
    const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '');
    const page = Number(params.get('page') || 1);

    useEffect(() => {
        setSearch(params.get('search') || '');
        setBrand(params.get('brand') || '');
        setMinPrice(params.get('minPrice') || '');
        setMaxPrice(params.get('maxPrice') || '');
    }, [params]);

    useEffect(() => {
        api.get('/categories').then(response => setCategories(response.data.data.length ? response.data.data : demoCategories)).catch(() => setCategories(demoCategories));
    }, []);

    useEffect(() => {
        let active = true;
        setLoading(true); setError('');
        api.get('/products', { params: Object.fromEntries(params) }).then(response => {
            if (!active) return;
            setProducts(response.data.data.items);
            setPagination(response.data.data.pagination);
        }).catch(err => {
            if (!active) return;
            setError(`${err.message}. Showing sample catalogue items while the store API is unavailable.`);
            const query = (params.get('search') || '').trim().toLowerCase();
            const category = params.get('category');
            const selectedBrand = (params.get('brand') || '').trim().toLowerCase();
            const minimum = params.has('minPrice') ? Number(params.get('minPrice')) : 0;
            const maximum = params.has('maxPrice') ? Number(params.get('maxPrice')) : Infinity;
            const filtered = demoProducts.filter(product => {
                const productBrand = (product.brand || '').toLowerCase();
                const productPrice = product.discountPrice || product.price;
                return (!category || product.category.slug === category)
                    && (!query || `${product.name} ${product.sku} ${product.description}`.toLowerCase().includes(query))
                    && (!selectedBrand || productBrand.includes(selectedBrand))
                    && productPrice >= minimum && productPrice <= maximum;
            });
            const sort = params.get('sort');
            if (sort === 'price') filtered.sort((a, b) => a.price - b.price);
            if (sort === '-price') filtered.sort((a, b) => b.price - a.price);
            if (sort === '-soldCount') filtered.sort((a, b) => b.soldCount - a.soldCount);
            setProducts(filtered);
            setPagination(null);
        }).finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [params]);

    const brandOptions = useMemo(() => [...new Set(['Walton', ...products.map(product => product.brand).filter(Boolean)])].sort(), [products]);
    const setParam = (name, value) => {
        const next = Object.fromEntries(params);
        if (value) next[name] = value;
        else delete next[name];
        if (name !== 'page') delete next.page;
        setParams(next);
    };
    const applyFilters = event => {
        event.preventDefault();
        const next = Object.fromEntries(params);
        for (const [key, value] of Object.entries({ search: search.trim(), brand: brand.trim(), minPrice, maxPrice })) {
            if (value) next[key] = value;
            else delete next[key];
        }
        delete next.page;
        setParams(next);
    };
    const clearFilters = () => {
        setSearch(''); setBrand(''); setMinPrice(''); setMaxPrice('');
        setParams(params.get('sort') ? { sort: params.get('sort') } : {});
    };
    const hasFilters = ['search', 'category', 'brand', 'minPrice', 'maxPrice'].some(key => params.has(key));

    return <main className="mx-auto max-w-[1440px] px-5 py-8 md:px-8 md:py-10 lg:px-10"><div className="mb-7"><p className="text-sm font-bold text-[#c8102e]">Walton store</p><h1 className="mt-1 text-3xl font-black md:text-4xl">{params.get('search') ? `Search: ${params.get('search')}` : 'Home appliances & technology'}</h1><p className="mt-2 text-slate-500">Find the right Walton product by category, brand or price.</p></div>
        <div className="grid items-start gap-7 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-9">
            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-40"><div className="mb-5 flex items-center justify-between"><h2 className="flex items-center gap-2 font-black"><SlidersHorizontal size={18} className="text-[#c8102e]" /> Filters</h2>{hasFilters && <button onClick={clearFilters} className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#c8102e]"><X size={14} /> Clear</button>}</div>
                <form onSubmit={applyFilters} className="space-y-5">
                    <label className="block text-sm font-bold">Search products<span className="relative mt-2 block"><Search size={17} className="absolute left-3 top-3.5 text-slate-400" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, model or SKU" className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 font-normal outline-none focus:border-[#f58220]" /></span></label>
                    <fieldset><legend className="mb-2 text-sm font-bold">Categories</legend><div className="max-h-52 space-y-1 overflow-y-auto">{categories.map(category => <label key={category._id || category.slug} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-50"><input type="radio" name="category" checked={(params.get('category') || '') === category.slug} onChange={() => setParam('category', category.slug)} className="accent-[#c8102e]" /><span className="flex-1">{category.name}</span></label>)}<label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-50"><input type="radio" name="category" checked={!params.get('category')} onChange={() => setParam('category', '')} className="accent-[#c8102e]" /><span>All categories</span></label></div></fieldset>
                    <label className="block text-sm font-bold">Brand<span className="mt-2 block"><input list="walton-brand-options" value={brand} onChange={event => setBrand(event.target.value)} placeholder="All brands" className="h-11 w-full rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-[#f58220]" /><datalist id="walton-brand-options">{brandOptions.map(option => <option key={option} value={option} />)}</datalist></span></label>
                    <fieldset><legend className="mb-2 text-sm font-bold">Price range ({'৳'})</legend><div className="grid grid-cols-2 gap-2"><label className="text-xs text-slate-500">Minimum<input type="number" min="0" value={minPrice} onChange={event => setMinPrice(event.target.value)} placeholder="0" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm text-slate-900 outline-none focus:border-[#f58220]" /></label><label className="text-xs text-slate-500">Maximum<input type="number" min="0" value={maxPrice} onChange={event => setMaxPrice(event.target.value)} placeholder="No limit" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm text-slate-900 outline-none focus:border-[#f58220]" /></label></div><div className="mt-2 flex flex-wrap gap-1.5"><button type="button" onClick={() => { setMinPrice(''); setMaxPrice('25000'); }} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold hover:bg-orange-50">Under ৳25k</button><button type="button" onClick={() => { setMinPrice('25000'); setMaxPrice('60000'); }} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold hover:bg-orange-50">৳25k–60k</button><button type="button" onClick={() => { setMinPrice('60000'); setMaxPrice(''); }} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold hover:bg-orange-50">৳60k+</button></div></fieldset>
                    <button className="w-full rounded-xl bg-[#c8102e] py-3 text-sm font-extrabold text-white transition hover:bg-[#a80d25]">Apply filters</button>
                </form>
            </aside>
            <section className="min-w-0"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-500">{pagination ? `${pagination.total} products` : `${products.length} products`}{params.get('category') ? ` · ${categories.find(category => category.slug === params.get('category'))?.name || params.get('category')}` : ''}</p><label className="flex items-center gap-2 text-sm font-semibold">Sort by<select aria-label="Sort products" value={params.get('sort') || '-createdAt'} onChange={event => setParam('sort', event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="-createdAt">Newest</option><option value="price">Price: low to high</option><option value="-price">Price: high to low</option><option value="-soldCount">Best selling</option></select></label></div>
                {error && <p role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}
                {loading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-square animate-pulse rounded-2xl bg-slate-200" />)}</div> : products.length ? <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">{products.map(product => <ProductCard key={product._id} product={product} />)}</div> : <div className="rounded-2xl border border-dashed bg-white p-16 text-center"><h2 className="text-xl font-bold">No products found</h2><p className="mt-2 text-slate-500">Try another category, brand, price range or search term.</p></div>}
                {pagination?.pages > 1 && <div className="mt-10 flex justify-center gap-2">{Array.from({ length: pagination.pages }, (_, index) => index + 1).map(number => <button key={number} onClick={() => setParam('page', String(number))} className={`h-10 w-10 rounded-full ${number === page ? 'bg-[#082e2a] text-white' : 'bg-white'}`}>{number}</button>)}</div>}
            </section>
        </div>
    </main>;
}
