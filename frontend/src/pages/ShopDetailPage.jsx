
import { motion } from 'framer-motion';
import { FiArrowLeft, FiStar, FiClock, FiSliders, FiChevronDown, FiShoppingCart, FiCheckCircle } from 'react-icons/fi';

const ShopDetailPage = ({ onBack, onOpenCart, cartCount }) => {
  
  const stores = [
    {
      id: 1,
      name: 'Willow Creek Farm',
      category: 'Groceries',
      rating: '4.9',
      desc: 'Artisan root vegetables & leafy greens',
      time: '15-25 min',
      minOrder: 'Min. $15',
      badge: 'Certified Organic',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 2,
      name: 'Urban Greens Co.',
      category: 'Groceries',
      rating: '4.7',
      desc: 'Hydroponic salads and exotic peppers',
      time: '10-20 min',
      minOrder: 'Free Delivery',
      badge: null,
      image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 3,
      name: 'Vogue Couture & Style',
      category: 'Fashion',
      rating: '4.8',
      desc: 'Trending jackets, denim & designer wear',
      time: '30-45 min',
      minOrder: 'Min. $30',
      badge: 'Trending Hub',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 4,
      name: 'Glow & Glam Cosmetics',
      category: 'Cosmetics',
      rating: '4.9',
      desc: 'Organic skincare, lipsticks & glow kits',
      time: '20-30 min',
      minOrder: 'Free Delivery',
      badge: '100% Authentic',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 5,
      name: 'CyberTech World',
      category: 'Electronics',
      rating: '4.6',
      desc: 'Smartphones, headphones & smart gadgets',
      time: 'Same Day',
      minOrder: 'Min. $50',
      badge: 'Official Dealer',
      image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 6,
      name: 'Artisan Bakehouse & Cafe',
      category: 'Bakery & Sweets',
      rating: '4.9',
      desc: 'Fresh sourdough, croissants & gourmet cakes',
      time: '15-20 min',
      minOrder: 'Min. $12',
      badge: 'Freshly Baked Today',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 7,
      name: 'Pure Dairy & Organics',
      category: 'Dairy & Eggs',
      rating: '4.8',
      desc: 'Farm-fresh milk, artisanal cheese & butter',
      time: '10-15 min',
      minOrder: 'Free Delivery',
      badge: 'Farm Direct',
      image: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 8,
      name: 'Modern Home Decor',
      category: 'Home & Living',
      rating: '4.8',
      desc: 'Minimalist lamps, cookware & cushions',
      time: '45-60 min',
      minOrder: 'Free Delivery',
      badge: null,
      image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 9,
      name: 'Aroma Spice & Herbs',
      category: 'Groceries',
      rating: '4.9',
      desc: 'Handpicked spices, teas & organic seeds',
      time: '15-30 min',
      minOrder: 'Min. $10',
      badge: 'Fresh Stock',
      image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-28">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 px-4 py-3 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center text-slate-700 font-bold text-sm hover:text-emerald-800 transition"
          >
            <FiArrowLeft className="mr-2 text-lg" /> Back
          </button>
          
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
            Nearby Shops & Stores
          </h1>

          <button 
            onClick={onOpenCart}
            className="relative p-2 rounded-full bg-emerald-700 text-white"
          >
            <FiShoppingCart className="text-lg" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
              Nearby Fresh Markets
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Top Sellers near your location</p>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
            {stores.length} Shops found
          </span>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-3 mb-6 overflow-x-auto pb-2 scrollbar-none">
          <button className="flex items-center space-x-1.5 bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-sm">
            <FiSliders />
            <span>Filters</span>
          </button>

          <button className="flex items-center space-x-1.5 bg-slate-200/70 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-full hover:bg-slate-200 transition shrink-0">
            <span>Price: Low to High</span>
            <FiChevronDown />
          </button>
        </div>

        {/* 9 Cards Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((shop) => (
            <motion.div
              key={shop.id}
              whileHover={{ y: -4 }}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-lg transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
                  <img 
                    src={shop.image} 
                    alt={shop.name} 
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  
                  {shop.badge && (
                    <div className="absolute top-3 left-3 bg-emerald-900/90 backdrop-blur-sm text-white text-[11px] font-bold px-3 py-1 rounded-xl flex items-center space-x-1 shadow">
                      <FiCheckCircle className="text-emerald-400" />
                      <span>{shop.badge}</span>
                    </div>
                  )}

                  <motion.button 
                    whileTap={{ scale: 0.88 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenCart();
                    }}
                    className="absolute bottom-3 right-3 bg-orange-500 hover:bg-orange-600 text-white p-3.5 rounded-full shadow-lg transition"
                  >
                    <FiShoppingCart className="text-lg" />
                  </motion.button>
                </div>

                <div className="p-4 sm:p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {shop.category}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 mt-1">{shop.name}</h3>
                    </div>

                    <span className="flex items-center bg-amber-100/80 text-amber-900 text-xs font-black px-2.5 py-1 rounded-xl shrink-0">
                      <FiStar className="mr-1 fill-amber-500 stroke-none" /> {shop.rating}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-slate-500 mt-1 line-clamp-1">
                    {shop.desc}
                  </p>

                  <div className="flex items-center space-x-3 mt-4 text-xs font-semibold text-slate-500 pt-3 border-t border-slate-100">
                    <span className="flex items-center">
                      <FiClock className="mr-1 text-slate-400" /> {shop.time}
                    </span>
                    <span>•</span>
                    <span>{shop.minOrder}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default ShopDetailPage;