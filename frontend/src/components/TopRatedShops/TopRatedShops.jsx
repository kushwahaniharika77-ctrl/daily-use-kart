import { motion } from 'framer-motion';
import { FiStar, FiClock, FiTruck } from 'react-icons/fi';

const TopRatedShops = ({ onSelectShop }) => {
  const shops = [
    {
      id: 1,
      name: 'Valley View Fresh Farm',
      category: 'Groceries',
      rating: '4.9',
      tags: 'Organic Veggies • Dairy Products',
      time: '15-25 min',
      delivery: 'Free Delivery',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 2,
      name: 'Urban Trendz Fashion Hub',
      category: 'Fashion & Wear',
      rating: '4.8',
      tags: 'Apparel • Footwear • Accessories',
      time: 'Same Day Delivery',
      delivery: '$1.99',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 3,
      name: 'Tech Zone Official',
      category: 'Electronics',
      rating: '4.7',
      tags: 'Gadgets • Mobiles • Headphones',
      time: 'Express Delivery',
      delivery: 'Free Delivery',
      image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=400&q=80'
    }
  ];

  return (
    <section className="px-4 sm:px-6 lg:px-8 mt-6 mb-12 md:mb-16 max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <div>
          <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 leading-tight">
            Top Rated Sellers
          </h3>
          <p className="text-xs text-slate-500 font-medium hidden sm:block mt-0.5">
            Verified stores near your location
          </p>
        </div>
        <button 
          onClick={onSelectShop}
          className="text-xs sm:text-sm font-bold text-emerald-800 hover:text-emerald-900 hover:underline transition shrink-0"
        >
          See All Stores &gt;
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {shops.map((shop, index) => (
          <motion.div 
            key={shop.id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ y: -3 }}
            onClick={onSelectShop}
            className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-sm flex items-center space-x-3.5 sm:space-x-4 hover:shadow-md transition cursor-pointer w-full"
          >
            <img 
              src={shop.image} 
              alt={shop.name} 
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start space-x-2">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
                    {shop.category}
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 mt-1 truncate">
                    {shop.name}
                  </h4>
                </div>
                <span className="flex items-center bg-emerald-100 text-emerald-800 text-xs font-black px-2 py-0.5 rounded-md shrink-0">
                  <FiStar className="mr-1 fill-emerald-600 stroke-none text-xs" /> {shop.rating}
                </span>
              </div>
              
              <p className="text-xs text-slate-500 mt-1 font-medium truncate">
                {shop.tags}
              </p>
              
              <div className="flex items-center flex-wrap gap-y-1 gap-x-3 mt-2.5 sm:mt-3 text-[11px] sm:text-xs text-slate-500 font-semibold pt-2 border-t border-slate-100">
                <span className="flex items-center">
                  <FiClock className="mr-1 text-slate-400 shrink-0" /> {shop.time}
                </span>
                <span className="flex items-center">
                  <FiTruck className="mr-1 text-slate-400 shrink-0" /> {shop.delivery}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default TopRatedShops;