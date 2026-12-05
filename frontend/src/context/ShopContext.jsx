import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';

const ShopContext = createContext(null);
const readStorage = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; } };

export function ShopProvider({ children }) {
    const [cart, setCart] = useState(() => readStorage('walton-cart', []));
    const [wishlist, setWishlist] = useState(() => readStorage('walton-wishlist', []));
    const [user, setUser] = useState(() => readStorage('walton-user', null));
    const [authLoading, setAuthLoading] = useState(true);
    const [cartReady, setCartReady] = useState(false);

    useEffect(() => {
        if (cartReady) localStorage.setItem('walton-cart', JSON.stringify(cart));
        if (cartReady && user) {
            api.put('/cart', { items: cart.map(({ product, variantId, quantity }) => ({ product, variantId, quantity })) }).catch(() => {});
        }
    }, [cart, cartReady, user]);
    useEffect(() => { localStorage.setItem('walton-wishlist', JSON.stringify(wishlist)); }, [wishlist]);
    useEffect(() => { user ? localStorage.setItem('walton-user', JSON.stringify(user)) : localStorage.removeItem('walton-user'); }, [user]);
    useEffect(() => {
        api.get('/auth/me').then(response => setUser(response.data.data.user)).catch(() => setUser(null)).finally(() => setAuthLoading(false));
    }, []);
    useEffect(() => {
        if (authLoading) return;
        if (!user) { setCartReady(true); return; }
        let active = true;
        setCartReady(false);
        api.get('/cart').then(async response => {
            if (!active) return;
            const savedItems = response.data.data.map(item => {
                const product = item.product;
                if (!product?._id) return null;
                const variantId = item.variantId || null;
                const variant = product.variants?.find(option => option._id === variantId);
                const price = variant?.price ?? (product.discountPrice || product.price);
                return { product: product._id, variantId, variantLabel: variant ? [variant.color, variant.size, ...Object.values(variant.attributes || {})].filter(Boolean).join(' / ') : '', name: product.name, image: product.images?.[0]?.url, price, quantity: item.quantity };
            }).filter(Boolean);
            if (savedItems.length) setCart(savedItems);
            else {
                const localItems = readStorage('walton-cart', []).filter(item => !String(item.product).startsWith('demo-'));
                setCart(localItems);
                if (localItems.length) await api.put('/cart', { items: localItems.map(({ product, variantId, quantity }) => ({ product, variantId, quantity })) });
            }
        }).catch(() => {}).finally(() => { if (active) setCartReady(true); });
        return () => { active = false; };
    }, [authLoading, user]);
    useEffect(() => {
        if (!authLoading && user) api.get('/wishlist').then(response => setWishlist(response.data.data)).catch(() => {});
    }, [authLoading, user]);

    const addToCart = (product, quantity = 1, variantId = null) => setCart(current => {
        const existing = current.find(item => item.product === product._id && (item.variantId || null) === variantId);
        if (existing) return current.map(item => item.product === product._id && (item.variantId || null) === variantId ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item);
        const variant = product.variants?.find(item => item._id === variantId);
        const price = variant?.price ?? (product.discountPrice || product.price);
        return [...current, { product: product._id, variantId, variantLabel: variant ? [variant.color, variant.size, ...Object.values(variant.attributes || {})].filter(Boolean).join(' / ') : '', name: product.name, image: product.images?.[0]?.url, price, quantity: Math.min(20, quantity) }];
    });
    const updateQuantity = (productId, quantity, variantId = null) => setCart(current => current.map(item => item.product === productId && (item.variantId || null) === variantId ? { ...item, quantity: Math.max(1, Math.min(20, quantity)) } : item));
    const removeFromCart = (productId, variantId = null) => setCart(current => current.filter(item => !(item.product === productId && (item.variantId || null) === variantId)));
    const toggleWishlist = async product => {
        setWishlist(current => current.some(item => item._id === product._id) ? current.filter(item => item._id !== product._id) : [...current, product]);
        if (user && !String(product._id).startsWith('demo-')) {
            try { await api.post(`/wishlist/${product._id}`); const response = await api.get('/wishlist'); setWishlist(response.data.data); } catch { /* Local wishlist remains available if the API is temporarily offline. */ }
        }
    };
    const logout = async () => { try { await api.post('/auth/logout'); } finally { setUser(null); setWishlist([]); } };
    const value = useMemo(() => ({ cart, setCart, wishlist, user, setUser, authLoading, addToCart, updateQuantity, removeFromCart, toggleWishlist, logout }), [cart, wishlist, user, authLoading]);
    return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() { return useContext(ShopContext); }
