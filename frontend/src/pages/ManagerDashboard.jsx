import { useState } from 'react';
import { 
  FiMapPin, 
  FiBell, 
  FiTrendingUp, 
  FiShoppingBag, 
  FiClock, 
  FiPlusSquare, 
  FiTag, 
  FiBarChart2, 
  FiArrowRight,
  FiCheckCircle,
  FiCoffee,
  FiArrowLeft
} from 'react-icons/fi';

const ManagerDashboard = ({ onBack, onOpenInventory, onOpenAnalytics }) => {
  const [storeOnline, setStoreOnline] = useState(true);

  return (
    <div className="w-full min-h-screen bg-slate-50 font-sans pb-12 text-slate-800">
      
      {/* 1. TOP NAVBAR */}
      <header className="px-4 md:px-8 py-4 bg-white border-b border-slate-100 sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 text-emerald-800 font-extrabold text-lg md:text-xl">
            {onBack && (
              <button 
                type="button"
                onClick={onBack}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-700 cursor-pointer"
              >
                <FiArrowLeft className="text-xl" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <FiMapPin className="text-emerald-700 text-xl md:text-2xl" />
              <span className="uppercase tracking-wider">DAILYUSEKART</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Toggle Switch */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                {storeOnline ? 'Store Online' : 'Store Offline'}
              </span>
              <button 
                type="button"
                onClick={() => setStoreOnline(!storeOnline)}
                className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${
                  storeOnline ? 'bg-emerald-700 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <div className="bg-white w-4 h-4 rounded-full shadow-md"></div>
              </button>
            </div>

            {/* Bell Icon */}
            <button type="button" className="p-2 text-slate-600 hover:text-slate-900 relative rounded-full hover:bg-slate-100 transition-colors">
              <FiBell className="text-xl" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6 space-y-6">
        
        {/* 2. HEADER TITLE */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Manager Dashboard</h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1 font-medium">
            Real-time overview of your store's performance and operations.
          </p>
        </div>

        {/* 3. METRICS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: Total Sales */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none"></div>
            <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Total Sales (Today)</p>
            <h2 className="text-3xl font-black text-emerald-800 mt-1">₹1,284.50</h2>
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold mt-2">
              <FiTrendingUp className="text-sm" />
              <span>+12% from yesterday</span>
            </div>
          </div>

          {/* Card 2: Total Orders */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Total Orders</p>
            <h2 className="text-3xl font-black text-slate-900 mt-1">42</h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-2">
              <FiShoppingBag className="text-slate-400 text-sm" />
              <span>8 pending completion</span>
            </div>
          </div>

          {/* Card 3: Avg Fulfillment */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
            <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Avg. Fulfillment</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-black text-slate-900">14</span>
              <span className="text-sm font-bold text-slate-600">min</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-amber-700 font-medium mt-2">
              <FiClock className="text-sm" />
              <span>3 min faster than avg</span>
            </div>
          </div>

        </div>

        {/* 4. LIVE ORDERS SECTION */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg md:text-xl font-bold text-slate-900">Live Orders</h3>
            <button type="button" className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer">
              View Pipeline <FiArrowRight />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* New Orders Box */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
                      <FiBell className="text-base" />
                    </div>
                    <span className="font-bold text-slate-800 text-sm">New</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl flex items-center justify-between border border-slate-100">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img 
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80" 
                      alt="David K." 
                      className="w-7 h-7 rounded-full object-cover shrink-0"
                    />
                    <span className="text-xs font-bold text-slate-800 truncate">#4829 - David K.</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold shrink-0">2m ago</span>
                </div>
              </div>

              <div className="bg-slate-50/60 p-2 rounded-xl text-center text-xs font-bold text-slate-400">
                + 2 more orders
              </div>
            </div>

            {/* Preparing Box */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 border-l-4 border-l-orange-500 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                      <FiCoffee className="text-base" />
                    </div>
                    <span className="font-bold text-slate-800 text-sm">Preparing</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                    5
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-orange-500 h-full w-[65%] rounded-full"></div>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 font-semibold italic pt-0.5">
                Average prep time: 8 mins
              </p>
            </div>

            {/* Ready Box */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 border-l-4 border-l-emerald-600 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <FiCheckCircle className="text-base" />
                    </div>
                    <span className="font-bold text-slate-800 text-sm">Ready</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-emerald-800 text-white text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2 overflow-hidden">
                    <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80" alt="User 1" />
                    <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80" alt="User 2" />
                  </div>
                </div>
              </div>

              <p className="text-[11px] font-bold text-emerald-800">
                Waiting for courier
              </p>
            </div>

          </div>
        </div>

        {/* 5. QUICK ACTIONS */}
        <div className="space-y-3 pt-2">
          <h3 className="text-lg md:text-xl font-bold text-slate-900">Quick Actions</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <button 
              type="button" 
              onClick={onOpenInventory}
              className="bg-white md:bg-slate-100 p-5 rounded-2xl flex flex-col items-center justify-center gap-2.5 text-center border border-slate-100 md:border-none hover:bg-slate-200/80 transition cursor-pointer active:scale-95 shadow-xs md:shadow-none"
            >
              <FiPlusSquare className="text-2xl text-slate-700" />
              <span className="text-xs font-bold text-slate-700 leading-snug">Add New<br />Product</span>
            </button>

            <button 
              type="button" 
              className="bg-white md:bg-slate-100 p-5 rounded-2xl flex flex-col items-center justify-center gap-2.5 text-center border border-slate-100 md:border-none hover:bg-slate-200/80 transition cursor-pointer active:scale-95 shadow-xs md:shadow-none"
            >
              <FiTag className="text-2xl text-slate-700" />
              <span className="text-xs font-bold text-slate-700 leading-snug">Update<br />Prices</span>
            </button>

            <button 
              type="button" 
              onClick={onOpenAnalytics}
              className="bg-white md:bg-slate-100 p-5 rounded-2xl flex flex-col items-center justify-center gap-2.5 text-center border border-slate-100 md:border-none hover:bg-slate-200/80 transition cursor-pointer active:scale-95 shadow-xs md:shadow-none"
            >
              <FiBarChart2 className="text-2xl text-slate-700" />
              <span className="text-xs font-bold text-slate-700 leading-snug">View<br />Reports</span>
            </button>

            <button 
              type="button" 
              onClick={onOpenInventory}
              className="bg-white md:bg-slate-100 p-5 rounded-2xl flex flex-col items-center justify-center gap-2.5 text-center border border-slate-100 md:border-none hover:bg-slate-200/80 transition cursor-pointer active:scale-95 shadow-xs md:shadow-none"
            >
              <FiShoppingBag className="text-2xl text-slate-700" />
              <span className="text-xs font-bold text-slate-700 leading-snug">Manage<br />Inventory</span>
            </button>
          </div>
        </div>

      </main>
    </div>
  );
};

export default ManagerDashboard;