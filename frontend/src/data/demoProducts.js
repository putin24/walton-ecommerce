const images = {
    tv: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80',
    fridge: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=80',
    mobile: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80',
    ac: '/walton-ac-placeholder.svg',
    washer: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80',
    fan: 'https://images.unsplash.com/photo-1621857089946-4d2c16b6f70b?auto=format&fit=crop&w=900&q=80',
};

export const demoCategories = [
    { _id: 'demo-tv', name: 'Televisions', slug: 'televisions', image: { url: images.tv } },
    { _id: 'demo-fridge', name: 'Refrigerators', slug: 'refrigerators', image: { url: images.fridge } },
    { _id: 'demo-mobile', name: 'Mobile Phones', slug: 'mobile-phones', image: { url: images.mobile } },
    { _id: 'demo-ac', name: 'Air Conditioners', slug: 'air-conditioners', image: { url: images.ac } },
    { _id: 'demo-home', name: 'Home Appliances', slug: 'home-appliances', image: { url: images.washer } },
];

const product = (id, name, category, sku, price, stock, image, description, featured = false) => ({
    _id: `demo-${id}`, name, slug: id, sku, category: { slug: category }, brand: 'Walton', description,
    shortDescription: description, price, stock, soldCount: 0, averageRating: 0, reviewCount: 0,
    featured, isPublished: true, images: [{ url: image, alt: name }],
});

export const demoProducts = [
    product('wdg-smart-43-inch-tv', 'Walton 43-inch 4K Smart TV', 'televisions', 'WAL-TV-043', 48900, 12, images.tv, '43-inch 4K smart television. Confirm current specifications and warranty with Walton before purchase.', true),
    product('wdg-smart-55-inch-tv', 'Walton 55-inch 4K Google TV', 'televisions', 'WAL-TV-055', 78900, 8, images.tv, '55-inch 4K television with smart TV features. Demo catalogue listing; verify exact model specifications.', true),
    product('wdg-32-inch-tv', 'Walton 32-inch HD Television', 'televisions', 'WAL-TV-032', 23900, 15, images.tv, '32-inch HD television for everyday home viewing. Demo listing.', false),
    product('wdg-inverter-refrigerator', 'Walton 348L Inverter Refrigerator', 'refrigerators', 'WAL-REF-348', 65900, 7, images.fridge, '348L inverter refrigerator. Demo listing; confirm the exact model and energy rating.', true),
    product('wdg-direct-cool-refrigerator', 'Walton 230L Direct Cool Refrigerator', 'refrigerators', 'WAL-REF-230', 42900, 10, images.fridge, '230L refrigerator for household storage. Demo listing.', false),
    product('wdg-flagship-mobile', 'Walton 8GB / 256GB Smartphone', 'mobile-phones', 'WAL-MOB-256', 28990, 20, images.mobile, 'Walton smartphone with 8GB RAM and 256GB storage. Demo listing; verify model specifications.', true),
    product('wdg-budget-mobile', 'Walton 4GB / 64GB Smartphone', 'mobile-phones', 'WAL-MOB-064', 11990, 25, images.mobile, 'Walton smartphone with 4GB RAM and 64GB storage. Demo listing.', false),
    product('wdg-1-ton-inverter-ac', 'Walton 1 Ton Inverter Air Conditioner', 'air-conditioners', 'WAL-AC-1T', 58900, 6, images.ac, '1 ton inverter air conditioner. Demo listing; confirm installation, warranty, and energy rating.', true),
    product('wdg-1-5-ton-inverter-ac', 'Walton 1.5 Ton Inverter Air Conditioner', 'air-conditioners', 'WAL-AC-15T', 73900, 5, images.ac, '1.5 ton inverter air conditioner. Demo listing; confirm installation and delivery terms.', false),
    product('wdg-front-load-washer', 'Walton 8kg Front Load Washing Machine', 'home-appliances', 'WAL-WM-08', 54900, 4, images.washer, '8kg front load washing machine. Demo listing; verify exact model specifications.', true),
    product('wdg-ceiling-fan', 'Walton 56-inch Ceiling Fan', 'home-appliances', 'WAL-FAN-56', 5990, 30, images.fan, '56-inch ceiling fan. Demo listing; verify warranty and available finish.', false),
    product('wdg-microwave-oven', 'Walton 25L Microwave Oven', 'home-appliances', 'WAL-MWO-25', 12900, 9, images.washer, '25L microwave oven. Demo listing; confirm product details before publishing.', false),
];

