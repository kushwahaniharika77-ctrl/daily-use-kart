import { useState } from 'react';
import { 
  FiClock, 
  FiMapPin, 
  FiMessageSquare, 
  FiPhone, 
  FiShoppingBag, 
  FiAlertCircle, 
  FiCheckCircle, 
  FiArrowLeft,
  FiZap,
  FiGrid,
  FiX
} from 'react-icons/fi';

const DeliveryNavigation = ({ onBack, onCompleteOrder, currentOrder }) => {
  const [viewMode, setViewMode] = useState('modern'); // 'normal' | 'modern'
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);

  // Daily Use Kart Items
  const orderItems = currentOrder?.items || [
    { name: "Fresh Organic Milk (1L)", qty: 2, price: "₹130" },
    { name: "Whole Wheat Bread (400g)", qty: 1, price: "₹50" },
    { name: "Farm Fresh Eggs (6pk)", qty: 1, price: "₹65" },
    { name: "Organic Honey (500g)", qty: 1, price: "₹280" }
  ];

  return (
    <div className="w-full min-h-screen bg-slate-100 flex flex-col font-sans relative">
      
      {/* 1. TOP HEADER */}
      <header className={`w-full z-30 px-3 sm:px-6 lg:px-8 py-3 flex justify-between items-center transition-all duration-300 ${
        viewMode === 'modern' 
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-emerald-100' 
          : 'bg-white shadow-md border-b border-slate-200'
      }`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button 
            type="button"
            onClick={onBack} 
            className="p-2 rounded-full hover:bg-slate-100 text-slate-700 cursor-pointer active:scale-95 transition flex-shrink-0"
            title="Go Back"
          >
            <FiArrowLeft className="text-lg sm:text-xl" />
          </button>
          <div className="min-w-0">
            <h1 className={`font-black truncate transition-all ${
              viewMode === 'modern' 
                ? 'text-base sm:text-lg lg:text-xl bg-gradient-to-r from-emerald-600 to-teal-800 bg-clip-text text-transparent' 
                : 'text-sm sm:text-base lg:text-lg text-emerald-800'
            }`}>
              {currentOrder?.storeName || "DailyUseKart Rider"}
            </h1>
            <p className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-slate-500 uppercase truncate">
              {viewMode === 'modern' ? 'Express Live Delivery' : 'Standard Delivery'}
            </p>
          </div>
        </div>

        {/* ICON-ONLY RESPONSIVE TOGGLE SWITCH */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 flex-shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('normal')}
            title="Normal Mode"
            className={`p-2 rounded-lg text-sm sm:text-base transition-all cursor-pointer flex items-center justify-center ${
              viewMode === 'normal' 
                ? 'bg-white text-slate-800 shadow-sm scale-105' 
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <FiGrid />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('modern')}
            title="Modern Mode"
            className={`p-2 rounded-lg text-sm sm:text-base transition-all cursor-pointer flex items-center justify-center ${
              viewMode === 'modern' 
                ? 'bg-emerald-700 text-white shadow-sm scale-105' 
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <FiZap />
          </button>
        </div>
      </header>

      {/* 2. MAIN LAYOUT */}
      <div className="flex-1 flex flex-col lg:flex-row relative overflow-hidden">
        
        {/* SIDEBAR / BOTTOM SHEET */}
        <div className={`w-full lg:w-[420px] xl:w-[460px] bg-white z-20 flex flex-col justify-between p-4 sm:p-6 shadow-xl lg:shadow-2xl border-t lg:border-t-0 lg:border-r ${
          viewMode === 'modern' ? 'border-emerald-100' : 'border-slate-200'
        } order-2 lg:order-1 overflow-y-auto`}>
          
          <div className="space-y-4 lg:space-y-6">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto lg:hidden"></div>

            {/* QUICK STATS CARDS */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                viewMode === 'modern' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                  viewMode === 'modern' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
                }`}>
                  <FiClock />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Arrival</p>
                  <p className="text-sm sm:text-base font-extrabold text-slate-800">
                    {currentOrder?.eta || "8 mins"}
                  </p>
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                viewMode === 'modern' ? 'bg-amber-50/50 border-amber-100' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                  viewMode === 'modern' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700'
                }`}>
                  <FiMapPin />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Distance</p>
                  <p className="text-sm sm:text-base font-extrabold text-amber-900">
                    {currentOrder?.distance || "3.2 km"}
                  </p>
                </div>
              </div>
            </div>

            {/* CUSTOMER DETAILS */}
            <div className="p-3.5 sm:p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <img 
                  src={currentOrder?.customerAvatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80"} 
                  alt={currentOrder?.customerName || "Customer"} 
                  className={`w-11 h-11 sm:w-12 sm:h-12 object-cover border-2 shadow-sm shrink-0 ${
                    viewMode === 'modern' ? 'rounded-full border-emerald-200' : 'rounded-lg border-slate-200'
                  }`}
                />
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base truncate">
                    {currentOrder?.customerName || "Jane Cooper"}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-slate-500 font-medium truncate">
                    <FiMapPin className="text-emerald-700 shrink-0" />
                    <span className="truncate">{currentOrder?.address || "241 Garden Street, Apt 4B"}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button 
                  type="button"
                  onClick={() => alert(`Opening chat with ${currentOrder?.customerName || "Customer"}`)}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-slate-700 flex items-center justify-center shadow-sm border border-slate-200 hover:bg-slate-100 transition cursor-pointer active:scale-95"
                >
                  <FiMessageSquare className="text-base sm:text-lg" />
                </button>
                <a 
                  href={`tel:${currentOrder?.phone || "+919876543210"}`} 
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center shadow-md hover:bg-emerald-800 transition active:scale-95"
                >
                  <FiPhone className="text-base sm:text-lg" />
                </a>
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <div className={`rounded-2xl p-3.5 sm:p-4 flex items-center justify-between border ${
              viewMode === 'modern' ? 'bg-emerald-50/40 border-emerald-100' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-700 border border-slate-200 shadow-sm shrink-0">
                  <FiShoppingBag className="text-lg sm:text-xl" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 text-xs sm:text-sm truncate">
                    Order #{currentOrder?.id || "DK-9281"}
                  </p>
                  <p className="text-xs text-slate-500 font-medium truncate">
                    {orderItems.length} items • ₹525
                  </p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setShowOrderModal(true)}
                className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer shrink-0 ml-2"
              >
                View details
              </button>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex gap-3 pt-4 lg:pt-6">
            <button 
              type="button"
              onClick={() => setShowIssueModal(true)}
              className="flex-1 py-3 px-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-slate-50 active:scale-95 transition cursor-pointer"
            >
              <FiAlertCircle className="text-red-500 text-base shrink-0" />
              <span className="truncate">
                {viewMode === 'modern' ? 'Report Issue' : 'Issue'}
              </span>
            </button>
            
            <button 
              type="button"
              onClick={onCompleteOrder}
              className={`flex-1 py-3 px-3 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer ${
                viewMode === 'modern'
                  ? 'rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-800 shadow-lg shadow-emerald-800/20 hover:opacity-95'
                  : 'rounded-xl bg-amber-600 hover:bg-amber-700 shadow-md shadow-amber-600/20'
              }`}
            >
              <FiCheckCircle className="text-base shrink-0" />
              <span className="truncate">Complete</span>
            </button>
          </div>

        </div>

        {/* FULL MAP AREA */}
        <div className="relative flex-1 w-full h-64 sm:h-80 lg:h-auto bg-slate-200 order-1 lg:order-2 overflow-hidden">
          <iframe
            title="Fixed Delivery Map"
            width="100%"
            height="100%"
            className="w-full h-full border-0"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=77.1890%2C28.5939%2C77.2380%2C28.6450&layer=mapnik&marker=28.6250%2C77.2180"
          />
        </div>

      </div>

      {/* VIEW DETAILS MODAL */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-800 text-base sm:text-lg">Order #{currentOrder?.id || "DK-9281"} Items</h3>
              <button onClick={() => setShowOrderModal(false)} className="p-1 text-slate-500 hover:text-slate-800">
                <FiX className="text-xl" />
              </button>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
              {orderItems.map((item, idx) => (
                <li key={idx} className="flex justify-between border-b pb-2">
                  <span className="font-medium">{item.name}</span>
                  <span className="font-bold text-slate-800">x{item.qty}</span>
                </li>
              ))}
            </ul>
            <button 
              onClick={() => setShowOrderModal(false)} 
              className="w-full py-2.5 bg-slate-100 font-bold text-slate-700 rounded-xl hover:bg-slate-200 cursor-pointer text-xs sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* REPORT ISSUE MODAL */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-800 text-base sm:text-lg text-red-600 flex items-center gap-2">
                <FiAlertCircle /> Report Delivery Issue
              </h3>
              <button onClick={() => setShowIssueModal(false)} className="p-1 text-slate-500 hover:text-slate-800">
                <FiX className="text-xl" />
              </button>
            </div>
            <div className="space-y-2">
              <button onClick={() => { alert("Issue reported to support"); setShowIssueModal(false); }} className="w-full text-left p-3 rounded-xl border border-slate-200 font-medium text-xs sm:text-sm text-slate-700 hover:bg-red-50 hover:border-red-200">
                Customer Unreachable
              </button>
              <button onClick={() => { alert("Issue reported to support"); setShowIssueModal(false); }} className="w-full text-left p-3 rounded-xl border border-slate-200 font-medium text-xs sm:text-sm text-slate-700 hover:bg-red-50 hover:border-red-200">
                Incorrect Delivery Address
              </button>
              <button onClick={() => { alert("Issue reported to support"); setShowIssueModal(false); }} className="w-full text-left p-3 rounded-xl border border-slate-200 font-medium text-xs sm:text-sm text-slate-700 hover:bg-red-50 hover:border-red-200">
                Damaged Goods / Spillage
              </button>
            </div>
            <button 
              onClick={() => setShowIssueModal(false)} 
              className="w-full py-2.5 bg-slate-100 font-bold text-slate-700 rounded-xl hover:bg-slate-200 cursor-pointer text-xs sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default DeliveryNavigation;