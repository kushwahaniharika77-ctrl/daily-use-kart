import { useCallback, useEffect, useState } from "react";
import StatCard from "../../components/seller/dashboard/StatCard";
import api from "../../api/api";

import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingBag,
  Boxes,
  BarChart3,
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  Menu,
  X,
  ArrowLeft,
  UserRound,
  LogOut,
  Wallet,
} from "lucide-react";

const getDateKey = (value) => String(value || "").slice(0, 10);

const getLocalDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const SidebarContent = ({ navigationItems, onNavigate, onBack }) => (
  <>
    <div className="flex items-center gap-3 border-b border-white/10 px-5 py-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-xl font-extrabold text-[#123b30]">
        D
      </div>
      <div>
        <h2 className="text-lg font-extrabold tracking-wide text-white">
          DailyUseKart
        </h2>
        <p className="text-xs text-emerald-200">Seller Panel</p>
      </div>
    </div>

    <div className="px-4 pt-6">
      <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200/70">
        Main Menu
      </p>

      <nav className="space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isDisabled =
            item.disabled ||
            (item.label !== "Dashboard" && typeof item.action !== "function");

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
              {item.disabled && (
                <span className="text-[10px] text-emerald-200/60">Soon</span>
              )}
              {item.active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#123b30]" />
              )}
            </button>
          );
        })}
      </nav>
    </div>

    <div className="mt-auto p-4">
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

const SellerDashboard = ({
  onBack,
  onOpenShop,
  onOpenProducts,
  onOpenOrders,
  onOpenInventory,
  onOpenAnalytics,
  onOpenEarnings,
  onOpenProfile,
  onLogout,
}) => {
  const [shop, setShop] = useState(null);

  const [stats, setStats] = useState({
    total_products: 0,
    low_stock: 0,
    total_orders: 0,
    total_revenue: 0,
    today_revenue: 0,
    sales_overview: [],
    orders_overview: [],
  });

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [ordersRevenue, setOrdersRevenue] = useState(null);

  // Load the logged-in seller's shop.
  const fetchShop = useCallback(async (signal) => {
    try {
      setError("");

      const response = await api.get("/shops/my", { signal });

      if (response.data?.success) {
        setShop(response.data.data);
      } else {
        setShop(null);
        setError(response.data?.message || "Unable to fetch shop details.");
      }
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setError(
          err.response?.data?.message || "Unable to fetch shop details."
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Load seller dashboard statistics.
  const fetchDashboardStats = useCallback(async (signal) => {
    try {
      setStatsError("");

      const response = await api.get("/shops/dashboard/stats", { signal });

      if (response.data?.success) {
        const data = response.data.data || {};

        setStats({
          total_products: Number(data.total_products || 0),
          low_stock: Number(data.low_stock || 0),
          total_orders: Number(data.total_orders || 0),
          total_revenue: Number(data.total_revenue || 0),
          today_revenue: Number(data.today_revenue || 0),
          sales_overview: Array.isArray(data.sales_overview)
            ? data.sales_overview
            : [],
          orders_overview: Array.isArray(data.orders_overview)
            ? data.orders_overview
            : [],
        });
      } else {
        setStatsError(
          response.data?.message || "Unable to fetch dashboard statistics."
        );
      }
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setStatsError(
          err.response?.data?.message ||
            "Unable to fetch dashboard statistics."
        );
      }
    } finally {
      if (!signal?.aborted) {
        setStatsLoading(false);
      }
    }
  }, []);

  const fetchSellerOrders = useCallback(async (signal) => {
    try {
      setOrdersError("");
      const response = await api.get("/orders/seller", { signal });
      const result = response.data;

      if (!result?.success) {
        throw new Error(result?.message || "Unable to fetch seller orders.");
      }

      const data = Array.isArray(result.data) ? result.data : [];
      setSellerOrders(data);
      setRecentOrders(data.slice(0, 5));

      // Calculate seller revenue from delivered order items only.
      // order_items.price is the saved unit price; quantity is the sold quantity.
      const revenue = data
        .filter((order) => order.status === "DELIVERED")
        .reduce((orderTotal, order) => {
          const items = Array.isArray(order.items) ? order.items : [];
          const itemTotal = items.reduce((total, item) => {
            const price = Number(item.price ?? item.unit_price ?? 0);
            const quantity = Number(item.quantity ?? 0);
            return total + (Number.isFinite(price) && Number.isFinite(quantity)
              ? price * quantity
              : 0);
          }, 0);
          return orderTotal + itemTotal;
        }, 0);

      setOrdersRevenue(revenue);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setOrdersError(
          err.response?.data?.message || err.message || "Unable to load recent orders."
        );
      }
    } finally {
      if (!signal?.aborted) setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      await Promise.all([
        fetchShop(controller.signal),
        fetchDashboardStats(controller.signal),
        fetchSellerOrders(controller.signal),
      ]);
    };

    void loadDashboard();
    return () => controller.abort();
  }, [fetchShop, fetchDashboardStats, fetchSellerOrders]);

  const handleRefresh = () => {
    setLoading(true);
    setStatsLoading(true);
    setOrdersLoading(true);
    void fetchShop();
    void fetchDashboardStats();
    void fetchSellerOrders();
  };

  // Refresh dashboard statistics and seller orders every 15 seconds.
  useEffect(() => {
    const intervalId = setInterval(() => {
      void fetchDashboardStats();
      void fetchSellerOrders();
    }, 15000);

    return () => clearInterval(intervalId);
  }, [fetchDashboardStats, fetchSellerOrders]);

  // Build graphs from the latest /orders/seller response.
  // Polling refreshes this data every 15 seconds, so both graphs update automatically.
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return {
      dateKey: getLocalDateKey(date),
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
    };
  });

  const dailyOrderMap = new Map();
  const dailyRevenueMap = new Map();

  sellerOrders.forEach((order) => {
    if (!order.created_at || order.status === "CANCELLED") return;

    const dateKey = getDateKey(order.created_at);
    dailyOrderMap.set(dateKey, (dailyOrderMap.get(dateKey) || 0) + 1);

    if (order.status === "DELIVERED") {
      const items = Array.isArray(order.items) ? order.items : [];
      const orderRevenue = items.reduce((total, item) => {
        const price = Number(item.price ?? item.unit_price ?? 0);
        const quantity = Number(item.quantity ?? 0);
        return total + (Number.isFinite(price) && Number.isFinite(quantity)
          ? price * quantity
          : 0);
      }, 0);

      dailyRevenueMap.set(
        dateKey,
        (dailyRevenueMap.get(dateKey) || 0) + orderRevenue
      );
    }
  });

  const revenueChartData = lastSevenDays.map((day) => ({
    ...day,
    value: dailyRevenueMap.get(day.dateKey) || 0,
  }));

  const ordersChartData = lastSevenDays.map((day) => ({
    ...day,
    value: dailyOrderMap.get(day.dateKey) || 0,
  }));

  const maxRevenue = Math.max(
    ...revenueChartData.map((item) => item.value),
    1
  );
  const maxOrders = Math.max(
    ...ordersChartData.map((item) => item.value),
    1
  );

  // Only existing navigation callbacks are used here.
  const navigationItems = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      active: true,
    },
    {
      label: "My Shop",
      icon: Store,
      action: onOpenShop,
    },
    {
      label: "Products",
      icon: Package,
      action: onOpenProducts,
    },
    {
      label: "Orders",
      icon: ShoppingBag,
      action: onOpenOrders,
    },
    {
      label: "Inventory",
      icon: Boxes,
      action: onOpenInventory,
    },
    {
      label: "Analytics",
      icon: BarChart3,
      action: onOpenAnalytics,
    },
    {
      label: "Earnings",
      icon: Wallet,
      action: onOpenEarnings,
    },
    {
      label: "Profile",
      icon: UserRound,
      action: onOpenProfile,
    },
    {
      label: "Logout",
      icon: LogOut,
      action: onLogout,
      danger: true,
    },
  ];

  const handleNavigation = (action) => {
    if (typeof action !== "function") return;

    setMobileMenuOpen(false);
    action();
  };

  const statCards = [
    {
      title: "Total Revenue",
      value: `₹${(ordersRevenue ?? 0).toLocaleString("en-IN")}`,
      change: "From delivered seller orders",
      icon: IndianRupee,
    },
    {
      title: "Total Orders",
      value: stats.total_orders.toLocaleString("en-IN"),
      change: "Orders received",
      icon: ShoppingBag,
    },
    {
      title: "Total Products",
      value: stats.total_products.toLocaleString("en-IN"),
      change: "Products listed",
      icon: Package,
    },
    {
      title: "Low Stock Products",
      value: stats.low_stock.toLocaleString("en-IN"),
      change: "Products need restocking",
      icon: AlertTriangle,
    },
  ];



  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#164b3b] lg:flex">
          <SidebarContent navigationItems={navigationItems} onNavigate={handleNavigation} onBack={onBack} />
        </aside>

        {/* Mobile sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/50"
            />
            <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-[#164b3b] shadow-2xl">
              <div className="flex justify-end px-4 pt-4">
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-2 text-white hover:bg-white/10"
                >
                  <X size={22} />
                </button>
              </div>
              <SidebarContent navigationItems={navigationItems} onNavigate={handleNavigation} onBack={onBack} />
            </aside>
          </div>
        )}

        {/* Main dashboard */}
        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div>
                <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  Seller Dashboard
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Manage your DailyUseKart store
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || statsLoading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#164b3b] transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading || statsLoading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </header>

          <div className="mx-auto max-w-7xl space-y-5 px-4 pt-5 pb-2 sm:px-6 lg:px-8">
            {/* Shop information */}
            <section className="overflow-hidden rounded-3xl bg-linear-to-r from-[#164b3b] to-[#23765a] p-5 text-white shadow-sm sm:p-7">
              {loading ? (
                <div className="flex items-center gap-3 py-5">
                  <LoaderCircle className="animate-spin" />
                  <span>Loading shop details...</span>
                </div>
              ) : error ? (
                <div>
                  <h2 className="text-xl font-bold">Unable to load shop</h2>
                  <p className="mt-2 text-sm text-emerald-100">{error}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoading(true);
                      void fetchShop();
                    }}
                    className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-bold text-[#164b3b] hover:bg-emerald-50"
                  >
                    Retry
                  </button>
                </div>
              ) : shop ? (
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                      Welcome back
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                      {shop.name}
                    </h2>
                    <p className="mt-2 text-sm text-emerald-100">
                      {shop.description || "Manage your DailyUseKart store"}
                    </p>

                    {shop.address && (
                      <p className="mt-3 flex items-center gap-2 text-sm text-emerald-100">
                        <MapPin size={15} />
                        {shop.address}
                      </p>
                    )}

                    {shop.phone && (
                      <p className="mt-2 flex items-center gap-2 text-sm text-emerald-100">
                        <Phone size={15} />
                        {shop.phone}
                      </p>
                    )}

                    <span
                      className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        Number(shop.is_open) === 1
                          ? "bg-emerald-200 text-emerald-900"
                          : "bg-red-200 text-red-900"
                      }`}
                    >
                      {Number(shop.is_open) === 1 ? "Open" : "Closed"}
                    </span>
                  </div>

                  {typeof onOpenShop === "function" && (
                    <button
                      type="button"
                      onClick={onOpenShop}
                      className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#164b3b] transition hover:bg-emerald-50"
                    >
                      Manage Shop
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-sm text-emerald-200">
                    Welcome to DailyUseKart
                  </p>
                  <h2 className="mt-2 text-2xl font-bold">
                    Shop details unavailable
                  </h2>
                  <p className="mt-2 text-sm text-emerald-100">
                    Please check your seller account.
                  </p>
                </div>
              )}
            </section>

            {/* Statistics */}
            <section>
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Store Overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Live statistics from your store
                </p>
              </div>

              {statsError && (
                <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {statsError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((item) => (
                  <StatCard
                    key={item.title}
                    title={item.title}
                    value={
                      statsLoading || (item.title === "Total Revenue" && ordersLoading) ? (
                        <LoaderCircle className="h-5 w-5 animate-spin" />
                      ) : (
                        item.value
                      )
                    }
                    change={item.change}
                    icon={item.icon}
                  />
                ))}
              </div>
            </section>

            {/* Existing working navigation shortcuts */}
            <section>
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Manage Your Store
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Open the sections available in your seller account
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {navigationItems
                  .filter((item) => !item.active && typeof item.action === "function")
                  .map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleNavigation(item.action)}
                        className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          <Icon size={21} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold text-slate-900">
                            {item.label}
                          </span>
                          <span className="mt-1 block text-xs text-slate-500">
                            Open {item.label.toLowerCase()} section
                          </span>
                        </span>
                        <ChevronRight
                          size={19}
                          className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                        />
                      </button>
                    );
                  })}
              </div>
            </section>

            {/* Recent seller orders */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-extrabold text-slate-900">Recent Orders</h2>
                  <p className="mt-1 text-xs text-slate-500">Latest orders received by your shop</p>
                </div>
                {typeof onOpenOrders === "function" && (
                  <button type="button" onClick={onOpenOrders} className="text-sm font-bold text-emerald-700 hover:text-emerald-800">
                    View all
                  </button>
                )}
              </div>

              {ordersLoading ? (
                <div className="flex items-center justify-center py-8 text-sm text-slate-500">
                  <LoaderCircle className="mr-2 h-5 w-5 animate-spin text-emerald-600" />
                  Loading recent orders...
                </div>
              ) : ordersError ? (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{ordersError}</p>
              ) : recentOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No orders received yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-semibold text-slate-800">Order #{order.id}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {order.customer_name || order.customer || "Customer"} · {order.created_at ? new Date(order.created_at).toLocaleDateString("en-IN") : "Date unavailable"}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          order.status === "DELIVERED" ? "bg-emerald-100 text-emerald-700" :
                          order.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                          "bg-amber-100 text-amber-700"
                        }`}>{String(order.status || "UNKNOWN").replaceAll("_", " ")}</span>
                        <p className="mt-1 text-xs text-slate-500">{Array.isArray(order.items) ? order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0) : 0} item(s)</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Revenue and orders analytics */}
            <section className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-slate-900">Revenue Overview</h2>
                    <p className="mt-1 text-xs text-slate-500">Daily seller revenue · Last 7 days</p>
                  </div>
                  <TrendingUp className="text-emerald-700" size={21} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3">
                    <p className="text-xs font-medium text-slate-500">Today's Revenue</p>
                    <p className="mt-1 text-xl font-extrabold text-[#164b3b]">
                      ₹{stats.today_revenue.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-500">Delivered Revenue</p>
                    <p className="mt-1 text-xl font-extrabold text-slate-900">
                      ₹{(ordersRevenue ?? 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {ordersLoading ? (
                  <div className="flex h-44 items-center justify-center">
                    <LoaderCircle className="h-6 w-6 animate-spin text-emerald-600" />
                  </div>
                ) : (
                  <div className="mt-6 flex h-44 items-end justify-between gap-2 border-b border-slate-100 px-1">
                    {revenueChartData.map((item) => (
                      <div key={item.dateKey} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                        <span className="max-w-full truncate text-[10px] font-semibold text-slate-500">
                          {item.value > 0 ? `₹${item.value.toLocaleString("en-IN")}` : "₹0"}
                        </span>
                        <div className="flex h-28 w-full items-end justify-center">
                          <div
                            title={`${item.dateKey}: ₹${item.value.toLocaleString("en-IN")}`}
                            className="w-full max-w-10 rounded-t-lg bg-emerald-600 transition-all"
                            style={{ height: `${item.value > 0 ? Math.max((item.value / maxRevenue) * 100, 5) : 2}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-slate-900">Orders Overview</h2>
                    <p className="mt-1 text-xs text-slate-500">Daily orders received · Last 7 days</p>
                  </div>
                  <ShoppingBag className="text-emerald-700" size={21} />
                </div>

                <div className="mt-5 rounded-xl bg-emerald-50 p-3">
                  <p className="text-xs font-medium text-slate-500">Total Orders</p>
                  <p className="mt-1 text-xl font-extrabold text-[#164b3b]">
                    {stats.total_orders.toLocaleString("en-IN")}
                  </p>
                </div>

                {ordersLoading ? (
                  <div className="flex h-44 items-center justify-center">
                    <LoaderCircle className="h-6 w-6 animate-spin text-emerald-600" />
                  </div>
                ) : (
                  <div className="mt-6 flex h-44 items-end justify-between gap-2 border-b border-slate-100 px-1">
                    {ordersChartData.map((item) => (
                      <div key={item.dateKey} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                        <span className="text-[10px] font-semibold text-slate-500">{item.value}</span>
                        <div className="flex h-28 w-full items-end justify-center">
                          <div
                            title={`${item.dateKey}: ${item.value} orders`}
                            className="w-full max-w-10 rounded-t-lg bg-[#164b3b] transition-all"
                            style={{ height: `${item.value > 0 ? Math.max((item.value / maxOrders) * 100, 5) : 2}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};


export default SellerDashboard;
