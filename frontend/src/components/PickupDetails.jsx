import { useState } from 'react';
import { 
  FiArrowLeft, 
  FiMapPin, 
  FiExternalLink, 
  FiCheckCircle, 
  FiInfo,
  FiZap,
  FiGrid,
  FiCheck
} from 'react-icons/fi';

const PickupDetails = ({ onBack, onConfirmPickup, orderData }) => {
  const [viewMode, setViewMode] = useState('modern'); // 'normal' | 'modern'

  // Fashion & Cosmetics Collection Items
  const initialItems = orderData?.items || [
    { 
      id: 1, 
      name: "Chanel Coco Mademoiselle Eau De Parfum (100ml)", 
      desc: "Luxury Fragrance • Sealed Box", 
      img: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=150&q=80", 
      checked: false 
    },
    { 
      id: 2, 
      name: "M.A.C Velvet Matte Velvet Blur Lipstick", 
      desc: "Shade: Ruby Woo (3g)", 
      img: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=150&q=80", 
      checked: false 
    },
    { 
      id: 3, 
      name: "The Ordinary Hyaluronic Acid 2% + B5", 
      desc: "Hydrating Serum (30ml Bottle)", 
      img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=150&q=80", 
      checked: false 
    },
    { 
      id: 4, 
      name: "Gucci Floral Silk Neck Scarf", 
      desc: "100% Printed Silk • Limited Edition", 
      img: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=150&q=80", 
      checked: false 
    }
  ];

  const [items, setItems] = useState(initialItems);

  const toggleItem = (id) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const collectedCount = items.filter(i => i.checked).length;
  const isAllCollected = collectedCount === items.length;

  return (
    <div className="w-full min-h-screen bg-slate-100 flex flex-col font-sans">
      
      {/* 1. TOP BAR */}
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
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className={`font-black truncate transition-all ${
                viewMode === 'modern' 
                  ? 'text-base sm:text-lg lg:text-xl bg-gradient-to-r from-emerald-600 to-teal-800 bg-clip-text text-transparent' 
                  : 'text-sm sm:text-base lg:text-lg text-emerald-800'
              }`}>
                DailyUseKart Rider
              </h1>
              <span className="bg-emerald-700 text-white text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">
                ONLINE
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 truncate">
              Pickup Details • #{orderData?.id || "FD-9921-X"}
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

      {/* 2. MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-3 sm:p-4 lg:p-6 gap-4 sm:gap-6">
        
        {/* LEFT PANEL: STORE MAP & SHOP INSTRUCTION */}
        <div className="w-full lg:w-[420px] xl:w-[450px] flex flex-col gap-4">
          
          {/* MAP CARD */}
          <div className={`rounded-3xl overflow-hidden border shadow-sm ${
            viewMode === 'modern' ? 'bg-white border-emerald-100' : 'bg-white border-slate-200'
          }`}>
            <div className="h-36 sm:h-44 w-full bg-slate-200 relative">
              <iframe
                title="Store Location"
                width="100%"
                height="100%"
                className="w-full h-full border-0"
                loading="lazy"
                src="https://www.openstreetmap.org/export/embed.html?bbox=77.1890%2C28.5939%2C77.2380%2C28.6450&layer=mapnik&marker=28.6250%2C77.2180"
              />
            </div>

            <div className="p-4 flex items-start gap-3">
              <div className={`p-2.5 sm:p-3 rounded-2xl flex-shrink-0 ${
                viewMode === 'modern' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
              }`}>
                <FiMapPin className="text-lg sm:text-xl" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-slate-800 text-sm sm:text-base">
                  {orderData?.storeName || "Aura Luxury Beauty & Cosmetics"}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5 leading-relaxed">
                  {orderData?.storeAddress || "Shop #12, Grand Galleria Mall, MG Road, Connaught Place"}
                </p>
                <a 
                  href="https://maps.google.com" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline mt-2"
                >
                  OPEN IN MAPS <FiExternalLink className="text-xs" />
                </a>
              </div>
            </div>
          </div>

          {/* SHOP INSTRUCTION BOX */}
          <div className={`p-3.5 sm:p-4 rounded-2xl border flex items-start gap-3 ${
            viewMode === 'modern'
              ? 'bg-purple-50/70 border-purple-200 text-purple-900'
              : 'bg-indigo-50 border-indigo-200 text-indigo-900'
          }`}>
            <FiInfo className="text-lg sm:text-xl flex-shrink-0 mt-0.5 text-purple-600" />
            <div>
              <h3 className="font-bold text-xs sm:text-sm">Boutique Pickup Instruction</h3>
              <p className="text-xs mt-0.5 sm:mt-1 leading-relaxed opacity-90">
                Collect fragile cosmetic packages from Cashier Counter B. Check seal integrity before confirming pickup.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: ITEMS CHECKLIST & CONFIRM BUTTON */}
        <div className={`flex-1 rounded-3xl p-4 sm:p-5 lg:p-6 border shadow-sm flex flex-col justify-between ${
          viewMode === 'modern' ? 'bg-white border-emerald-100' : 'bg-white border-slate-200'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="font-bold text-slate-800 text-sm sm:text-base lg:text-lg">Fashion & Beauty Items</h2>
              <span className="text-[11px] sm:text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                {collectedCount}/{items.length} Collected
              </span>
            </div>

            {/* CHECKLIST ITEMS */}
            <div className="space-y-2.5 sm:space-y-3">
              {items.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`p-3 sm:p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                    item.checked 
                      ? viewMode === 'modern'
                        ? 'bg-emerald-50/50 border-emerald-300 shadow-sm'
                        : 'bg-amber-50/60 border-amber-300'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
                    <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg border flex items-center justify-center flex-shrink-0 transition ${
                      item.checked 
                        ? viewMode === 'modern' ? 'bg-emerald-700 border-emerald-700 text-white' : 'bg-amber-600 border-amber-600 text-white'
                        : 'bg-white border-slate-300'
                    }`}>
                      {item.checked && <FiCheck className="text-xs sm:text-sm stroke-[3]" />}
                    </div>
                    <div className="min-w-0">
                      <p className={`font-bold text-xs sm:text-sm truncate ${item.checked ? 'text-slate-900' : 'text-slate-700'}`}>
                        {item.name}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-400 font-medium truncate">{item.desc}</p>
                    </div>
                  </div>

                  <img 
                    src={item.img} 
                    alt={item.name} 
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* CONFIRM BUTTON */}
          <div className="pt-4 sm:pt-6 mt-4 sm:mt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={onConfirmPickup}
              disabled={!isAllCollected}
              className={`w-full py-3 sm:py-3.5 px-4 text-white font-bold text-xs sm:text-base rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99] ${
                !isAllCollected 
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
                  : viewMode === 'modern'
                    ? 'bg-gradient-to-r from-emerald-700 to-teal-800 shadow-lg shadow-emerald-800/20 hover:opacity-95'
                    : 'bg-amber-600 hover:bg-amber-700 shadow-md shadow-amber-600/20'
              }`}
            >
              <FiCheckCircle className="text-base sm:text-lg flex-shrink-0" />
              <span>Confirm Pickup</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PickupDetails;