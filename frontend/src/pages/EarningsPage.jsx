import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Star,
  Award,
  TrendingUp,
  Clock,
  ChevronRight,
  LogOut,
  Bell,
  Bike,
  Shield,
  Car
} from "lucide-react";

const EarningsPage = ({ onBack, onChangeView }) => {
  // Vehicle Preferences State
  const [selectedVehicle, setSelectedVehicle] = useState("bicycle");

  // Notifications Toggle States
  const [notifications, setNotifications] = useState({
    newRequests: true,
    earningsReports: true,
    promotions: false,
  });

  const [notificationToast, setNotificationToast] = useState(null);
  const [unreadCount, setUnreadCount] = useState(3);

  // Weekly performance graph data
  const weeklyEarnings = [
    { day: "Mon", amount: 85 },
    { day: "Tue", amount: 110 },
    { day: "Wed", amount: 95 },
    { day: "Thu", amount: 140 },
    { day: "Fri", amount: 124.5 },
    { day: "Sat", amount: 160 },
    { day: "Sun", amount: 135 }
  ];

  const maxAmount = Math.max(...weeklyEarnings.map((d) => d.amount));

  const toggleNotification = (key, label) => {
    setNotifications((prev) => {
      const updated = !prev[key];
      showToast(`${label} ${updated ? "enabled" : "disabled"}`);
      return { ...prev, [key]: updated };
    });
  };

  const showToast = (msg) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 3000);
  };

  const handleNotificationClick = () => {
    setUnreadCount(0);
    showToast("All notifications marked as read!");
  };

  const vehicleOptions = [
    {
      id: "bicycle",
      title: "Bicycle / e-Bike",
      desc: "Best for city center",
      icon: <Bike className="w-5 h-5 text-slate-700" />,
    },
    {
      id: "scooter",
      title: "Scooter / Moped",
      desc: "Faster urban delivery",
      icon: (
        <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      id: "car",
      title: "Car / Van",
      desc: "Long range & large loads",
      icon: <Car className="w-5 h-5 text-slate-700" />,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[#F8F9FA] text-slate-800 font-sans pb-24 md:pb-12"
    >
      {/* Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>
          )}
          <h1 className="text-base md:text-2xl font-extrabold text-green-900 tracking-tight">
            Rider Profile & Performance
          </h1>
        </div>

        {/* Top Notification Icon */}
        <button
          onClick={handleNotificationClick}
          className="relative p-2 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Bell className="w-5 h-5 text-slate-700" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT COLUMN */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Profile Card */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 flex items-center gap-4">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                  alt="Rider Profile"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#124E38]"
                />
                <span className="absolute -bottom-1 -right-1 bg-[#124E38] text-white p-1 rounded-full text-[10px]">
                  <Shield className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-black text-green-900">DailyUseKart Rider</h2>
                  <span className="bg-emerald-100 text-[#124E38] text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Active
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">Rider ID: #RD-88492</p>
                
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-100">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> 4.95
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Platinum Elite
                  </span>
                </div>
              </div>
            </div>

            {/* Vehicle Preferences Section */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-[#124E38]" />
                <h2 className="text-base font-bold text-slate-900">Vehicle Preferences</h2>
              </div>

              <div className="space-y-3">
                {vehicleOptions.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    onClick={() => {
                      setSelectedVehicle(vehicle.id);
                      showToast(`Selected: ${vehicle.title}`);
                    }}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                      selectedVehicle === vehicle.id
                        ? "bg-slate-50 border-emerald-600/30 shadow-2xs"
                        : "bg-slate-50/50 border-transparent hover:bg-slate-100/60"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="p-2 bg-slate-200/50 rounded-lg">{vehicle.icon}</div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900">{vehicle.title}</h3>
                        <p className="text-[11px] text-slate-400 font-medium">{vehicle.desc}</p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        selectedVehicle === vehicle.id
                          ? "border-[#124E38] bg-[#124E38]"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {selectedVehicle === vehicle.id && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notifications Section */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-[#124E38]" />
                <h2 className="text-base font-bold text-slate-900">Notifications</h2>
              </div>

              <div className="divide-y divide-slate-100">
                <div className="flex items-center justify-between py-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">New Delivery Requests</h3>
                    <p className="text-[11px] text-slate-400 font-medium">Push notification for nearby orders</p>
                  </div>
                  <button
                    onClick={() => toggleNotification("newRequests", "New Delivery Requests")}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      notifications.newRequests ? "bg-[#124E38]" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                        notifications.newRequests ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">Earnings Reports</h3>
                    <p className="text-[11px] text-slate-400 font-medium">Weekly email summary</p>
                  </div>
                  <button
                    onClick={() => toggleNotification("earningsReports", "Earnings Reports")}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      notifications.earningsReports ? "bg-[#124E38]" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                        notifications.earningsReports ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">Promotions & Bonuses</h3>
                    <p className="text-[11px] text-slate-400 font-medium">Alerts for surge pricing</p>
                  </div>
                  <button
                    onClick={() => toggleNotification("promotions", "Promotions & Bonuses")}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      notifications.promotions ? "bg-[#124E38]" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                        notifications.promotions ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Options */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-xs border border-slate-200/80 divide-y divide-slate-100">
              <button 
                onClick={() => onChangeView && onChangeView("riderDashboard")}
                className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#124E38]" />
                  <span className="text-xs font-bold text-slate-700">Back to Active Dashboard</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button className="w-full p-4 flex items-center justify-between hover:bg-red-50 transition-colors text-left text-red-600 cursor-pointer">
                <div className="flex items-center gap-3">
                  <LogOut className="w-4 h-4" />
                  <span className="text-xs font-bold">Log Out Rider Account</span>
                </div>
              </button>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-7 space-y-6">

            {/* Weekly Earnings Graph Card */}
            <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Weekly Performance</span>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#1B4D3E] mt-1">$864.50 <span className="text-xs text-slate-400 font-semibold">/ this week</span></h3>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                  <TrendingUp className="w-4 h-4" /> +18.4%
                </div>
              </div>

              {/* Bar Chart */}
              <div className="pt-4 pb-2">
                <div className="h-44 sm:h-52 flex items-end justify-between gap-2 sm:gap-4 border-b border-slate-100 pb-3">
                  {weeklyEarnings.map((item, index) => {
                    const heightPercent = (item.amount / maxAmount) * 100;
                    const isToday = item.day === "Fri";

                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[10px] font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          ${item.amount}
                        </span>
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-t-xl transition-all duration-300 ${
                            isToday 
                              ? "bg-[#124E38] shadow-lg shadow-emerald-900/20" 
                              : "bg-emerald-100 hover:bg-emerald-200"
                          }`}
                        />
                        <span className={`text-xs font-bold ${isToday ? "text-[#124E38]" : "text-slate-400"}`}>
                          {item.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs text-center">
                <span className="text-[10px] sm:text-xs text-slate-400 font-extrabold uppercase tracking-wider block">Total Orders</span>
                <span className="text-xl sm:text-2xl font-black text-slate-800 mt-1 block">1,240</span>
                <span className="text-[10px] sm:text-xs text-emerald-600 font-bold mt-1 block">99.2% Done</span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs text-center">
                <span className="text-[10px] sm:text-xs text-slate-400 font-extrabold uppercase tracking-wider block">Acceptance</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-600 mt-1 block">98%</span>
                <span className="text-[10px] sm:text-xs text-slate-400 font-bold mt-1 block">Top Tier</span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs text-center">
                <span className="text-[10px] sm:text-xs text-slate-400 font-extrabold uppercase tracking-wider block">On-Time Rate</span>
                <span className="text-xl sm:text-2xl font-black text-slate-800 mt-1 block">97.5%</span>
                <span className="text-[10px] sm:text-xs text-slate-400 font-bold mt-1 block">Avg 14m ETA</span>
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {notificationToast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-20 md:bottom-6 right-4 sm:right-8 z-50 w-[90%] sm:w-auto sm:max-w-md bg-[#124E38] text-white px-5 py-3.5 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-600"
          >
            <Bell className="w-5 h-5 text-emerald-300 shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{notificationToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default EarningsPage;