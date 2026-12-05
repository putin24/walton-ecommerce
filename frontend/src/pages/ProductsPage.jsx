import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { demoProducts } from '../data/demoProducts.js';

export default function ProductsPage() {
    const [params, setParams] = useSearchParams();
    const [products, setProducts] = useState(demoProducts);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const page = Number(params.get('page') || 1);

    useEffect(() => {
        setLoading(true);
        setError('');
        api.get('/products', { params: Object.fromEntries(params) })
            .then(res => {
                if (res.data.data.items.length) {
                    setProducts(res.data.data.items);
                    setPagination(res.data.data.pagination);
                } else {
                    setPagination(null);
                }
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [params]);

    const visibleProducts = useMemo(() => {
        const search = (params.get('search') || '').trim().toLowerCase();
        const category = params.get('category');
        let filtered = demoProducts.filter(product => {
            const matchesSearch = !search || `${product.name} ${product.brand} ${product.description}`.toLowerCase().includes(search);
            const matchesCategory = !category || product.category?.slug === category;
            return matchesSearch && matchesCategory;
        });

        const sort = params.get('sort');
        if (sort === 'price') filtered = [...filtered].sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        if (sort === '-price') filtered = [...filtered].sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        if (sort === '-soldCount') filtered = [...filtered].sort((a, b) => b.soldCount - a.soldCount);

        return filtered;
    }, [params]);

    const fallbackProducts = useMemo(() => visibleProducts, [visibleProducts]);

    return <main className="mx-auto max-w-7xl px-4 py-10 lg:px-6"><div className="mb-8 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-bold text-amber-600">Shop</p><h1 className="text-4xl font-black">All products</h1><p className="mt-2 text-slate-500">Showing 20 curated products across 4 categories</p></div><select value={params.get('sort') || '-createdAt'} onChange={e => setParams({ ...Object.fromEntries(params), sort: e.target.value })} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><option value="-createdAt">Newest</option><option value="price">Price: low to high</option><option value="-price">Price: high to low</option><option value="-soldCount">Best selling</option></select></div>
        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</p>}
        {loading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="aspect-square animate-pulse rounded-2xl bg-slate-200" />)}</div> : (products.length || fallbackProducts.length) ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{(error ? fallbackProducts : products).map(product => <ProductCard key={product._id} product={product} />)}</div> : <div className="rounded-2xl border border-dashed bg-white p-16 text-center"><h2 className="text-xl font-bold">No products found</h2><p className="mt-2 text-slate-500">Try a different search or filter.</p></div>}
        {pagination && pagination.pages > 1 && <div className="mt-10 flex justify-center gap-2">{Array.from({ length: pagination.pages }, (_, i) => i + 1).map(number => <button key={number} onClick={() => setParams({ ...Object.fromEntries(params), page: String(number) })} className={`h-10 w-10 rounded-full ${number === page ? 'bg-slate-950 text-white' : 'bg-white'}`}>{number}</button>)}</div>}
    </main>;
}
