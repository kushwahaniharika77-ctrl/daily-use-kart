
export const SampleProducts = {
  groceries: {
    id: 101,
    name: 'Organic Baby Spinach',
    category: 'Groceries',
    badge: 'Organic Certified',
    rating: 4.9,
    reviews: '1.2k',
    inStock: true,
    description: 'Tender, nutrient-rich baby spinach leaves harvested at peak freshness. Perfect for vibrant salads, smoothies, or a quick sauté with garlic and olive oil.',
    price: 3.50,
    originalPrice: 4.20,
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=1200&q=80',
    variantsLabel: 'SELECT WEIGHT',
    variants: ['250g', '500g', '1kg'],
    specsLabel: 'NUTRITION (PER 100G)',
    specs: [
      { label: 'kcal', value: '23' },
      { label: 'Protein', value: '2.9g' },
      { label: 'Carbs', value: '3.6g' },
      { label: 'Fat', value: '0.4g' },
    ],
    seller: {
      name: 'Sun-Kissed Valley Farms',
      meta: 'Est. 1984 • 4.2 miles away',
      avatar: 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=200&q=80'
    },
    // 4 Related Products Added Here
    relatedProducts: [
      { id: 201, name: 'Cherry Tomatoes', price: 4.50, image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80' },
      { id: 202, name: 'Extra Virgin Olive Oil', price: 12.90, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80' },
      { id: 7, name: 'Fresh Organic Avocados (Pack of 4)', price: 8.99, image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80' },
      { id: 204, name: 'Organic Garlic', price: 2.10, image: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=600&q=80' }
    ]
  },
  fashion: {
    id: 102,
    name: 'Oversized Cotton Denim Jacket',
    category: 'Fashion & Wear',
    badge: 'Trending Collection',
    rating: 4.8,
    reviews: '850',
    inStock: true,
    description: 'Premium heavyweight washed denim jacket with vintage distressing, durable button closure, and dropped shoulders for a relaxed modern fit.',
    price: 68.00,
    originalPrice: 85.00,
    image: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=80',
    variantsLabel: 'SELECT SIZE',
    variants: ['S', 'M', 'L', 'XL'],
    specsLabel: 'GARMENT SPECIFICATIONS',
    specs: [
      { label: 'Material', value: '100% Cotton' },
      { label: 'Fit', value: 'Oversized' },
      { label: 'Wash', value: 'Vintage Blue' },
      { label: 'Weight', value: '650g' },
    ],
    seller: {
      name: 'Vogue Apparel Studio',
      meta: 'Verified Boutique • Official Store',
      avatar: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=200&q=80'
    },
    // 4 Related Products Added Here
    relatedProducts: [
      { id: 205, name: 'Classic Cargo Pants', price: 45.00, image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80' },
      { id: 206, name: 'Vintage White Tee', price: 24.00, image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80' },
      { id: 207, name: 'Minimalist Leather Sneakers', price: 89.00, image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80' },
      { id: 208, name: 'Black Sunglasses', price: 29.00, image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80' }
    ]
  },
  cosmetics: {
    id: 103,
    name: 'Hydrating Botanical Facial Serum',
    category: 'Cosmetics',
    badge: '100% Vegan & Organic',
    rating: 4.9,
    reviews: '2.4k',
    inStock: true,
    description: 'Ultra-lightweight skin elixir enriched with Hyaluronic Acid and Rosehip extract. Plumps skin instantly and preserves natural glow for 24 hours.',
    price: 34.50,
    originalPrice: 42.00,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=80',
    variantsLabel: 'SELECT BOTTLE SIZE',
    variants: ['30ml', '50ml', '100ml'],
    specsLabel: 'SKINCARE PROPERTIES',
    specs: [
      { label: 'Type', value: 'Serum' },
      { label: 'Skin', value: 'All Types' },
      { label: 'Cruelty', value: 'Free' },
      { label: 'SPF', value: 'None' },
    ],
    seller: {
      name: 'Glow Botanica Lab',
      meta: 'Dermatologist Tested • Organic Certified',
      avatar: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80'
    },
    // 4 Related Products Added Here
    relatedProducts: [
      { id: 209, name: 'Gentle Cleansing Balm', price: 22.00, image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80' },
      { id: 210, name: 'Glow Night Cream', price: 38.00, image: 'https://images.unsplash.com/photo-1608248597261-e4d0947c6990?auto=format&fit=crop&w=600&q=80' },
      { id: 211, name: 'Rosewater Face Mist', price: 18.00, image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80' },
      { id: 212, name: 'Jade Facial Roller', price: 15.00, image: 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=600&q=80' }
    ]
  },
  electronics: {
    id: 104,
    name: 'Pro Noise-Cancelling Wireless Headphones',
    category: 'Electronics',
    badge: 'Best Seller 2026',
    rating: 4.7,
    reviews: '3.1k',
    inStock: true,
    description: 'Industry-leading Active Noise Cancellation with immersive spatial audio, dual beamforming microphones, and up to 40 hours of uninterrupted playback.',
    price: 189.00,
    originalPrice: 229.00,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
    variantsLabel: 'SELECT COLOR',
    variants: ['Matte Black', 'Silver Grey', 'Midnight Blue'],
    specsLabel: 'TECHNICAL SPECS',
    specs: [
      { label: 'Battery', value: '40 Hours' },
      { label: 'ANC', value: 'Active' },
      { label: 'BT', value: 'v5.3' },
      { label: 'Weight', value: '250g' },
    ],
    seller: {
      name: 'CyberTech Official Hub',
      meta: '2 Year Warranty • Free Express Shipping',
      avatar: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=200&q=80'
    },
    // 4 Related Products Added Here
    relatedProducts: [
      { id: 213, name: 'Smart Fitness Band', price: 59.00, image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=600&q=80' },
      { id: 214, name: 'Wireless Charging Dock', price: 32.00, image: 'https://images.unsplash.com/photo-1622445268465-843d63d09a56?auto=format&fit=crop&w=600&q=80' },
      { id: 215, name: 'Bluetooth Mini Speaker', price: 45.00, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80' },
      { id: 216, name: 'Protective Headphone Case', price: 19.00, image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80' }
    ]
  },
  sandals: {
    id: 105,
    name: 'Artisanal Italian Leather Sandals',
    category: 'Footwear & Sandals',
    badge: 'Handcrafted',
    rating: 4.9,
    reviews: '640',
    inStock: true,
    description: 'Soft genuine leather upper straps paired with cushioned ergonomic cork footbeds for all-day luxury comfort and effortless summer style.',
    price: 79.99,
    originalPrice: 99.99,
    image: 'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=1200&q=80',
    variantsLabel: 'SELECT SHOE SIZE (UK/US)',
    variants: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    specsLabel: 'FOOTWEAR DETAILS',
    specs: [
      { label: 'Sole', value: 'Cork & Rubber' },
      { label: 'Upper', value: '100% Leather' },
      { label: 'Strap', value: 'Adjustable' },
      { label: 'Style', value: 'Casual' },
    ],
    seller: {
      name: 'Tuscan Leather Crafts',
      meta: 'Handcrafted in Italy • Premium Quality',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    // 4 Related Products Added Here
    relatedProducts: [
      { id: 217, name: 'Leather Woven Tote Bag', price: 110.00, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80' },
      { id: 218, name: 'Suede Belt', price: 28.00, image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80' },
      { id: 219, name: 'Leather Care Cleaner Balm', price: 14.00, image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80' },
      { id: 220, name: 'Casual Linen Shirt', price: 54.00, image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80' }
    ]
  }
};