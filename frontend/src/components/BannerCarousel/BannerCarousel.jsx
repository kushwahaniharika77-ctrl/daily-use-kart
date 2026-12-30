
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const BannerCarousel = () => {
  // Multi-category banner data
  const banners = [
    {
      id: 1,
      tag: 'MEGA GROCERY SALE',
      title: 'Fresh Organic & Daily Produce',
      subtitle: 'Up to 50% OFF on daily essentials',
      buttonText: 'Shop Groceries',
      bgColor: 'from-emerald-900 to-teal-800',
      badgeBg: 'bg-orange-500',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 2,
      tag: 'TECH FESTIVAL',
      title: 'Latest Mobiles & Headphones',
      subtitle: 'No Cost EMI starting @ ₹999/mo',
      buttonText: 'Explore Electronics',
      bgColor: 'from-slate-900 to-indigo-950',
      badgeBg: 'bg-blue-600',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 3,
      tag: 'FASHION TRENDS',
      title: 'Summer Wear & Styles',
      subtitle: 'Flat 40% OFF on top brands',
      buttonText: 'View Collection',
      bgColor: 'from-amber-950 to-orange-900',
      badgeBg: 'bg-amber-500 text-slate-900',
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 4,
      tag: 'BEAUTY & CARE',
      title: 'Premium Cosmetics & Glow Kits',
      subtitle: 'Buy 1 Get 1 Free on Select Items',
      buttonText: 'Grab Offer',
      bgColor: 'from-pink-950 to-rose-900',
      badgeBg: 'bg-pink-600',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80'
    }
  ];

  return (
    <section className="px-4 sm:px-8 my-5 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold text-slate-900">Featured Offers</h3>
        <button className="text-xs font-bold text-emerald-800 hover:underline">View All Deals &gt;</button>
      </div>

      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        spaceBetween={15}
        slidesPerView={1}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        className="rounded-3xl overflow-hidden pb-8 shadow-sm"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            <div 
              className={`relative overflow-hidden bg-linear-to-r ${banner.bgColor} rounded-3xl p-6 text-white flex justify-between items-center min-h-45 sm:min-h-50`}
            >
              {/* Content Box */}
              <div className="z-10 max-w-[65%] sm:max-w-[55%]">
                <span className={`inline-block ${banner.badgeBg} font-bold text-[10px] sm:text-xs uppercase px-3 py-1 rounded-full shadow-sm tracking-wide`}>
                  {banner.tag}
                </span>
                
                <h4 className="text-xl sm:text-2xl font-black mt-2 leading-tight">
                  {banner.title}
                </h4>
                
                <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium line-clamp-1">
                  {banner.subtitle}
                </p>
                
                <motion.button 
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-4 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md transition flex items-center space-x-1"
                >
                  <span>{banner.buttonText}</span>
                </motion.button>
              </div>

              {/* Product Image Overlay */}
              <div className="absolute right-0 top-0 bottom-0 w-1/2 sm:w-5/12 overflow-hidden rounded-r-3xl">
                <img 
                  src={banner.image} 
                  alt={banner.title} 
                  className="w-full h-full object-cover opacity-85 transition-transform duration-500 hover:scale-105"
                />
                {/* Gradient blend for text contrast */}
                <div className={`absolute inset-0 bg-linear-to-r ${banner.bgColor} via-transparent to-transparent opacity-90`} />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default BannerCarousel;