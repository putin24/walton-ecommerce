import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
    const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('naynur-cart') || '[]'));
    const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('naynur-wishlist') || '[]'));
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('naynur-user') || 'null'));

    useEffect(() => localStorage.setItem('naynur-cart', JSON.stringify(cart)), [cart]);
    useEffect(() => localStorage.setItem('naynur-wishlist', JSON.stringify(wishlist)), [wishlist]);
    useEffect(() => localStorage.setItem('naynur-user', JSON.stringify(user)), [user]);

    const addToCart = (product, quantity = 1) => {
        setCart(current => {
            const existing = current.find(item => item.product === product._id);
            if (existing) return current.map(item => item.product === product._id ? { ...item, quantity: item.quantity + quantity } : item);
            return [...current, { product: product._id, name: product.name, image: product.images?.[0]?.url, price: product.discountPrice || product.price, quantity }];
        });
    };
    const updateQuantity = (productId, quantity) => setCart(current => current.map(item => item.product === productId ? { ...item, quantity: Math.max(1, quantity) } : item));
    const removeFromCart = productId => setCart(current => current.filter(item => item.product !== productId));
    const toggleWishlist = product => setWishlist(current => current.some(item => item._id === product._id) ? current.filter(item => item._id !== product._id) : [...current, product]);
    const value = useMemo(() => ({ cart, wishlist, user, setUser, addToCart, updateQuantity, removeFromCart, toggleWishlist }), [cart, wishlist, user]);
    return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
    return useContext(ShopContext);
}
