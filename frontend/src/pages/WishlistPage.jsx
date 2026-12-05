import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function WishlistPage() {
    const { wishlist } = useShop();
    return <main className="mx-auto max-w-7xl px-4 py-12 lg:px-6"><h1 className="text-4xl font-black">Wishlist</h1>{wishlist.length ? <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4">{wishlist.map(product => <ProductCard key={product._id} product={product} />)}</div> : <p className="mt-8 rounded-2xl border border-dashed p-12 text-center text-slate-500">Your wishlist is empty.</p>}</main>;
}
