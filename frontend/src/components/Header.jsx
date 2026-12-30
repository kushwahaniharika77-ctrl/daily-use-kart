
import { motion } from "framer-motion";
import {
  FiMapPin,
  FiBell,
  FiChevronDown,
  FiShoppingCart,
} from "react-icons/fi";

const Header = ({ onOpenCart, cartCount }) => {
  return (
    <header className="bg-white border-b border-slate-100 px-3 sm:px-4 py-3 sticky top-0 z-40">
     <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Location Dropdown (Mobile-optimized max-width) */}
        <div className="flex items-center space-x-1.5 min-w-0 max-w-[45%] sm:max-w-none cursor-pointer">
          <FiMapPin className="text-emerald-700 text-lg sm:text-xl shrink-0" />

          <div className="min-w-0">
            <div className="flex items-center text-[10px] sm:text-xs text-slate-500 font-medium">
              <span>Deliver to</span>
              <FiChevronDown className="ml-0.5 text-xs shrink-0" />
            </div>

            <h2 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight truncate">
              Satna M.P
            </h2>
          </div>
        </div>

        {/* Brand Name (Responsive text scaling) */}
        <div className="flex items-center justify-center shrink-0 cursor-pointer">
          <h1 className="text-base sm:text-xl font-extrabold text-emerald-800 tracking-tight">
            DAILY USE KART
          </h1>
        </div>

        {/* Actions (Notifications & Responsive Cart) */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">

          {/* Notification Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="relative p-2 rounded-full bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
          >
            <FiBell className="text-base sm:text-lg" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
          </motion.button>

          {/* Desktop Cart Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onOpenCart}
            className="hidden md:flex items-center space-x-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl font-semibold text-xs transition"
          >
            <FiShoppingCart className="text-base" />
            <span>Cart ({cartCount})</span>
          </motion.button>

          {/* Mobile Cart Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onOpenCart}
            className="flex md:hidden relative p-2 rounded-full bg-emerald-700 text-white transition"
          >
            <FiShoppingCart className="text-base" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </motion.button>

        </div>
      </div>
    </header>
  );
};

export default Header;