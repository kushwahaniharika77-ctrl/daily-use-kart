import { motion } from "framer-motion";
import {
  ShoppingBag,
  MapPin,
  CreditCard,
  Bell,
  Bike,
  Store,
  LogOut,
  ChevronRight,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

const AccountPage = ({
  onSwitchToRider,
  onSwitchToManager,
  onSwitchToSeller,
  onBack,
}) => {
  const menuItems = [
    {
      icon: ShoppingBag,
      title: "My Orders",
      subtitle: "View order history & track ongoing orders",
    },
    {
      icon: MapPin,
      title: "Saved Addresses",
      subtitle: "Manage home, work & other delivery locations",
    },
    {
      icon: CreditCard,
      title: "Payment Methods",
      subtitle: "Manage saved cards & UPI IDs",
    },
    {
      icon: Bell,
      title: "Notifications",
      subtitle: "Offers, order updates & alerts",
    },
    {
      icon: ShieldCheck,
      title: "Privacy & Security",
      subtitle: "Change password & security settings",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[#F8F9FA] text-slate-800 font-sans pb-12"
    >
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </button>
            )}
            <h1 className="text-base sm:text-xl font-extrabold text-emerald-800 tracking-tight">
              MY ACCOUNT
            </h1>
          </div>
          <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <Bell className="w-5 h-5 text-slate-700" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-4">
        {/* User Profile Card */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#1B4D3E] text-white flex items-center justify-center font-bold text-xl shadow-md">
              J
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Jane Cooper</h2>
              <p className="text-xs text-slate-400 font-medium">
                jane.cooper@example.com • +1 (555) 012-3456
              </p>
            </div>
          </div>
          <button className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer">
            Edit
          </button>
        </div>

        {/* Store Manager Mode Banner */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
              <Store className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Store Manager Mode
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Manage daily sales, live orders, and quick actions
              </p>
            </div>
          </div>
          <button
            onClick={onSwitchToManager}
            className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-3 px-5 rounded-xl transition-colors shrink-0 shadow-sm cursor-pointer"
          >
            Switch to Manager
          </button>
        </div>
        {/* Seller Mode Banner */}
        <div className="bg-white text-slate-800 rounded-2xl p-5 shadow-md border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100">
              <ShoppingBag className="w-6 h-6 text-emerald-700" />
            </div>

            <div>
              <h3 className="text-base font-bold">Seller Mode</h3>
              <p className="text-xs text-slate-400 font-medium">
                Manage products, orders, inventory and business analytics
              </p>
            </div>
          </div>

          <button
            onClick={onSwitchToSeller}
            className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-3 px-5 rounded-xl transition-colors"
          >
            Switch to Seller
          </button>
        </div>
        {/* Rider Mode Banner */}
        <div className="bg-emerald-900 text-white rounded-2xl p-5 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-800/80 flex items-center justify-center shrink-0 border border-emerald-700">
              <Bike className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Delivery Partner Mode
              </h3>
              <p className="text-xs text-emerald-200/80 font-medium">
                Switch to rider dashboard to manage pickups and earnings
              </p>
            </div>
          </div>
          <button
            onClick={onSwitchToRider}
            className="w-full sm:w-auto bg-[#FF7E36] hover:bg-[#f26e25] text-white text-xs font-bold py-3 px-5 rounded-xl transition-colors shrink-0 shadow-sm cursor-pointer"
          >
            Switch to Rider
          </button>
        </div>

        {/* Account Menu Options */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-100 divide-y divide-slate-100 overflow-hidden">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-400 font-medium">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            );
          })}
        </div>

        {/* Logout Button */}
        <button className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-3.5 rounded-2xl border border-rose-100 flex items-center justify-center gap-2 text-sm transition-colors cursor-pointer">
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </main>
    </motion.div>
  );
};

export default AccountPage;
