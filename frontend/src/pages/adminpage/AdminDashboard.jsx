import { useCallback, useEffect, useState, useRef } from "react";
import api from "../../api/api";
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingBag,
  Boxes,
  BarChart3,
  
  ChevronRight,
  LoaderCircle,
  RefreshCw,
  Menu,
  X,
  ArrowLeft,
  UserRound,
  LogOut,
  Users,
  Layers,
  Image as ImageIcon,
  Bike,
  ShieldCheck,
  Settings,
  FileText,
  CreditCard,
} from "lucide-react";

const SidebarContent = ({ navigationItems, onNavigate, onBack }) => (
  <>
    <div className="flex items-center gap-3 border-b border-white/10 px-5 py-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-xl font-extrabold text-[#123b30]">
        A
      </div>
      <div>
        <h2 className="text-lg font-extrabold tracking-wide text-white">
          DailyUseKart
        </h2>
        <p className="text-xs text-emerald-200">Admin Control Panel</p>
      </div>
    </div>

    <div className="px-4 pt-6 flex-1 overflow-y-auto">
      <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200/70">
        Admin Menu
      </p>

      <nav className="space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isDisabled = item.disabled;

          return (
            <button
              key={item.label}
              type="button"
              disabled={isDisabled}
              onClick={() => onNavigate(item.action)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                item.active
                  ? "bg-emerald-400 text-[#123b30] shadow-md shadow-black/10"
                  : item.danger
                  ? "text-red-200 hover:bg-red-500/15"
                  : "text-emerald-50 hover:bg-white/10"
              } ${isDisabled ? "cursor-not-allowed opacity-40" : ""}`}
            >
              <Icon size={19} />
              <span className="flex-1">{item.label}</span>
              {item.active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#123b30]" />
              )}
            </button>
          );
        })}
      </nav>
    </div>

    <div className="mt-auto p-4 border-t border-white/10">
      {typeof onBack === "function" && (
        <button
          type="button"
          onClick={() => onNavigate(onBack)}
          className="flex w-full items-center gap-3 rounded-xl border border-white/15 px-3 py-3 text-sm font-semibold text-emerald-50 transition hover:bg-white/10"
        >
          <ArrowLeft size={18} />
          Back
        </button>
      )}
    </div>
  </>
);

const AdminDashboard = ({
  onNavigatePage,
  onLogout,
  onBack,
}) => {
  const [stats, setStats] = useState({
   totalUsers: 0,
  totalShops: 0,
  totalProducts: 0,
  totalOrders: 0,
  });

  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchAdminStats = useCallback(async (signal) => {
  try {
    const response = await api.get("/admin/stats", { signal });

    if (response.data?.success) {
      setStats(response.data.data);
    }
  } catch (err) {
    if (err.code !== "ERR_CANCELED") {
      console.error("Failed to fetch admin stats:", err);
    }
  } finally {
    if (!signal?.aborted) setLoading(false);
  }
}, []);
  const fetchAdminStatsRef = useRef(fetchAdminStats);

  useEffect(() => {
    fetchAdminStatsRef.current = fetchAdminStats;
  }, [fetchAdminStats]);

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminStatsRef.current(controller.signal);
    return () => controller.abort();
  }, []);

  const navigationItems = [
    { label: "Dashboard", icon: LayoutDashboard, active: true },
    { label: "Users", icon: Users, action: () => onNavigatePage("users") },
    { label: "Sellers", icon: UserRound, action: () => onNavigatePage("sellers") },
    { label: "Shops", icon: Store, action: () => onNavigatePage("shops") },
    { label: "Products", icon: Package, action: () => onNavigatePage("products") },
    { label: "Categories", icon: Layers, action: () => onNavigatePage("categories") },
    { label: "Orders", icon: ShoppingBag, action: () => onNavigatePage("orders") },
    { label: "Riders", icon: Bike, action: () => onNavigatePage("riders") },
    { label: "Delivery", icon: ShieldCheck, action: () => onNavigatePage("delivery") },
    { label: "Inventory", icon: Boxes, action: () => onNavigatePage("inventory") },
    { label: "Banners", icon: ImageIcon, action: () => onNavigatePage("banners") },
    { label: "Payments", icon: CreditCard, action: () => onNavigatePage("payments") },
    { label: "Analytics", icon: BarChart3, action: () => onNavigatePage("analytics") },
    { label: "Reports", icon: FileText, action: () => onNavigatePage("reports") },
    { label: "Settings", icon: Settings, action: () => onNavigatePage("settings") },
    { label: "Logout", icon: LogOut, action: onLogout, danger: true },
  ];

  const handleNavigation = (action) => {
    if (typeof action === "function") {
      setMobileMenuOpen(false);
      action();
    }
  };

  const statCards = [
   {
    title: "Total Orders",
    value: Number(stats.totalOrders ?? 0).toLocaleString("en-IN"),
    change: "Across all shops",
    icon: ShoppingBag,
  },
  {
    title: "Total Shops",
    value: Number(stats.totalShops ?? 0).toLocaleString("en-IN"),
    change: "Registered sellers",
    icon: Store,
  },
  {
    title: "Total Users",
    value: Number(stats.totalUsers ?? 0).toLocaleString("en-IN"),
    change: "Registered users",
    icon: Users,
  },
  {
    title: "Total Products",
    value: Number(stats.totalProducts ?? 0).toLocaleString("en-IN"),
    change: "Available platform products",
    icon: Package,
  },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#164b3b] lg:flex">
          <SidebarContent navigationItems={navigationItems} onNavigate={handleNavigation} onBack={onBack} />
        </aside>

        {/* Mobile Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button type="button" onClick={() => setMobileMenuOpen(false)} className="absolute inset-0 bg-black/50" />
            <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-[#164b3b] shadow-2xl">
              <div className="flex justify-end px-4 pt-4">
                <button type="button" onClick={() => setMobileMenuOpen(false)} className="rounded-lg p-2 text-white hover:bg-white/10">
                  <X size={22} />
                </button>
              </div>
              <SidebarContent navigationItems={navigationItems} onNavigate={handleNavigation} onBack={onBack} />
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu size={21} />
              </button>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">Admin Dashboard</h1>
                <p className="hidden text-xs text-slate-500 sm:block">Overview of DailyUseKart system</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => { setLoading(true); fetchAdminStats(); }}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#164b3b] transition hover:bg-emerald-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </header>

          <div className="mx-auto max-w-7xl space-y-5 px-4 pt-5 pb-8 sm:px-6 lg:px-8">
            {/* System Overview Header */}
            <section className="overflow-hidden rounded-3xl bg-linear-to-r from-[#164b3b] to-[#23765a] p-5 text-white shadow-sm sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">System Administration</p>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Platform Overview</h2>
              <p className="mt-2 text-sm text-emerald-100">Manage all shops, products, users, and platform orders in one place.</p>
            </section>

            {/* Stat Cards */}
            <section>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-slate-500">{item.title}</p>
                      <div className="rounded-xl bg-emerald-50 p-2 text-[#164b3b]">
                        <item.icon size={20} />
                      </div>
                    </div>
                    <p className="mt-3 text-2xl font-extrabold text-slate-900">
                      {loading ? <LoaderCircle className="animate-spin" size={20} /> : item.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{item.change}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Quick Actions Grid */}
            <section>
              <h2 className="mb-4 text-xl font-extrabold text-slate-900">Admin Modules</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {navigationItems.filter((i) => !i.active && i.action).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavigation(item.action)}
                      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
                        <Icon size={21} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-slate-900">{item.label}</span>
                        <span className="mt-0.5 block text-xs text-slate-500">Manage {item.label.toLowerCase()}</span>
                      </span>
                      <ChevronRight size={19} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;