
import { motion } from 'framer-motion';

const CategoryGrid = () => {
  const categories = [
    { id: 1, name: 'Groceries', icon: '🥦', bg: 'bg-emerald-50' },
    { id: 2, name: 'Fashion', icon: '👕', bg: 'bg-blue-50' },
    { id: 3, name: 'Electronics', icon: '💻', bg: 'bg-purple-50' },
    { id: 4, name: 'Cosmetics', icon: '💄', bg: 'bg-pink-50' },
    { id: 5, name: 'Mobiles', icon: '📱', bg: 'bg-amber-50' },
    { id: 6, name: 'Home & Kitchen', icon: '🏠', bg: 'bg-indigo-50' },
  ];

  return (
    <section className="px-4 sm:px-8 my-6 max-w-7xl mx-auto">
      <h3 className="text-lg font-bold text-slate-900 mb-3">Shop By Category</h3>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {categories.map((cat) => (
          <motion.div 
            key={cat.id} 
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center cursor-pointer group"
          >
            <div className={`w-16 h-16 sm:w-20 sm:h-20 ${cat.bg} rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-slate-100 group-hover:border-emerald-700 transition`}>
              {cat.icon}
            </div>
            <span className="text-xs font-semibold text-slate-700 mt-2 text-center group-hover:text-emerald-800 transition">
              {cat.name}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default CategoryGrid;