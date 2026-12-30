import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock3,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  Package,
  Phone,
  RefreshCw,
  Truck,
  UserRound,
  X,
  Boxes,
} from "lucide-react";
import api from "../api/api";

const NEXT_STATUS = {
  ASSIGNED: "PICKED_UP",
  PICKED_UP: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
};

const STATUS_LABELS = {
  ASSIGNED: "Ready for Pickup",
  PICKED_UP: "Picked Up",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
};

const STATUS_STEPS = [
  "ASSIGNED",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const formatAmount = (amount) => {
  const value = Number(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
};

const formatDate = (value) => {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getAddress = (delivery) =>
  [delivery.address_line, delivery.city, delivery.state, delivery.pincode]
    .filter(Boolean)
    .join(", ");

const getActionLabel = (status) => {
  const labels = {
    ASSIGNED: "Confirm Pickup",
    PICKED_UP: "Start Delivery",
    OUT_FOR_DELIVERY: "Mark as Delivered",
  };
  return labels[status] || "Update Status";
};

const RiderStatCard = ({ title, value, icon: Icon, iconClass }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <p className="text-xs font-semibold text-slate-500 sm:text-sm">{title}</p>
      <span className={`rounded-xl p-2.5 ${iconClass}`}>
        <Icon size={20} />
      </span>
    </div>
    <p className="mt-3 text-3xl font-extrabold text-slate-900">{value}</p>
  </div>
);

const RiderSidebarContent = ({ navigationItems, onNavigate, onBack }) => (
  <>
    <div className="flex items-center gap-3 border-b border-white/10 px-5 py-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-xl font-extrabold text-[#123b30]">
        D
      </div>
      <div>
        <h2 className="text-lg font-extrabold tracking-wide text-white">
          DailyUseKart
        </h2>
        <p className="text-xs text-emerald-200">Rider Panel</p>
      </div>
    </div>

    <div className="px-4 pt-6">
      <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200/70">
        Main Menu
      </p>
      <nav className="space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.action)}
              disabled={!item.action && !item.active}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                item.active
                  ? "bg-emerald-400 text-[#123b30] shadow-md shadow-black/10"
                  : item.danger
                    ? "text-red-200 hover:bg-red-500/15"
                    : "text-emerald-50 hover:bg-white/10"
              }`}
            >
              <Icon size={19} />
              <span className="flex-1">{item.label}</span>
              {item.active ? (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#123b30]" />
              ) : (
                <ChevronRight size={17} className="text-emerald-200/60" />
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
      <div className="mt-4 rounded-xl bg-white/10 p-3">
        <p className="text-xs font-bold text-white">Delivery workflow</p>
        <p className="mt-1 text-[11px] leading-5 text-emerald-100/80">
          Update each assigned order step by step until delivery is complete.
        </p>
      </div>
    </div>
  </>
);

const RiderDashboard = ({ onBack, onOpenProfile, onLogout }) => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("ACTIVE");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchDeliveries = useCallback(async (signal) => {
    try {
      const response = await api.get("/deliveries/my-deliveries", { signal });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to load deliveries.");
      }

      if (!signal?.aborted) {
        const result = response.data.data;
        setDeliveries(Array.isArray(result) ? result : []);
        setError("");
      }
    } catch (err) {
      if (!signal?.aborted && err.code !== "ERR_CANCELED") {
        console.error(
          "Unable to load rider deliveries:",
          err.response?.data || err.message
        );
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Unable to load deliveries. Please try again."
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  // Load once after mount and keep assigned deliveries in sync automatically.
  useEffect(() => {
    const controllers = new Set();

    const runFetch = () => {
      const controller = new AbortController();
      controllers.add(controller);
      void fetchDeliveries(controller.signal).finally(() => {
        controllers.delete(controller);
      });
    };

    const initialTimer = window.setTimeout(runFetch, 0);
    const intervalId = window.setInterval(runFetch, 15000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, [fetchDeliveries]);

  const stats = useMemo(() => {
    const completed = deliveries.filter(
      (item) => item.status === "DELIVERED"
    );
    const active = deliveries.filter(
      (item) => !["DELIVERED", "CANCELLED"].includes(item.status)
    );
    const pickedUp = deliveries.filter((item) =>
      ["PICKED_UP", "OUT_FOR_DELIVERY"].includes(item.status)
    );

    return {
      total: deliveries.length,
      active: active.length,
      pickedUp: pickedUp.length,
      completed: completed.length,
    };
  }, [deliveries]);

  const visibleDeliveries = useMemo(() => {
    if (filter === "COMPLETED") {
      return deliveries.filter((item) => item.status === "DELIVERED");
    }
    return deliveries.filter(
      (item) => !["DELIVERED", "CANCELLED"].includes(item.status)
    );
  }, [deliveries, filter]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setSuccess("");
    void fetchDeliveries();
  };

  const handleNavigate = (action) => {
    setMobileMenuOpen(false);
    if (typeof action === "function") action();
  };

  const scrollToDeliveries = () => {
    setMobileMenuOpen(false);
    document.getElementById("rider-deliveries")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const updateStatus = async (delivery) => {
    const nextStatus = NEXT_STATUS[delivery.status];

    if (!nextStatus) {
      setError("This delivery has no further status updates.");
      return;
    }

    setUpdatingId(delivery.id);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(
        `/deliveries/my-deliveries/${delivery.id}/status`,
        { status: nextStatus }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to update delivery status."
        );
      }

      const updatedDelivery = response.data.data || { status: nextStatus };
      setDeliveries((previous) =>
        previous.map((item) =>
          Number(item.id) === Number(delivery.id)
            ? { ...item, ...updatedDelivery }
            : item
        )
      );
      setSuccess(`Order #${delivery.order_id}: ${STATUS_LABELS[nextStatus]}`);
    } catch (err) {
      console.error(
        "Unable to update delivery status:",
        err.response?.data || err.message
      );
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Unable to update delivery status. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openMap = (delivery) => {
    const address = getAddress(delivery);
    if (!address) {
      setError("Customer address is not available.");
      return;
    }

    const mapUrl =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(address);
    window.open(mapUrl, "_blank", "noopener,noreferrer");
  };

  const navigationItems = [
    { label: "Dashboard", icon: LayoutDashboard, active: true, action: null },
    { label: "My Deliveries", icon: Boxes, action: scrollToDeliveries },
    ...(typeof onOpenProfile === "function"
      ? [{ label: "Profile", icon: UserRound, action: onOpenProfile }]
      : []),
    ...(typeof onLogout === "function"
      ? [{ label: "Logout", icon: LogOut, action: onLogout, danger: true }]
      : []),
  ];



  const statCards = [
    {
      title: "Total Assigned",
      value: stats.total,
      icon: Package,
      iconClass: "bg-blue-50 text-blue-700",
    },
    {
      title: "Active Deliveries",
      value: stats.active,
      icon: Navigation,
      iconClass: "bg-amber-50 text-amber-700",
    },
    {
      title: "Picked Up",
      value: stats.pickedUp,
      icon: Truck,
      iconClass: "bg-purple-50 text-purple-700",
    },
    {
      title: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#164b3b] lg:flex">
          <RiderSidebarContent navigationItems={navigationItems} onNavigate={handleNavigate} onBack={onBack} />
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
              <RiderSidebarContent navigationItems={navigationItems} onNavigate={handleNavigate} onBack={onBack} />
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1">
          {/* Header uses the same style as Seller Dashboard */}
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
                  Rider Dashboard
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Manage your assigned DailyUseKart deliveries
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {typeof onOpenProfile === "function" && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:flex"
                >
                  <UserRound size={17} />
                  Profile
                </button>
              )}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading || updatingId !== null}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#164b3b] transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            {/* Rider welcome banner */}
            <section className="overflow-hidden rounded-3xl bg-linear-to-r from-[#164b3b] to-[#23765a] p-5 text-white shadow-sm sm:p-7">
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                    Welcome to your rider panel
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                    Your deliveries, all in one place.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-emerald-100">
                    View assigned orders, contact customers, open delivery locations,
                    and update each delivery as you complete it.
                  </p>
                </div>
                <div className="flex h-14 w-14 shrink-0 items-center justify-center self-start rounded-2xl bg-white/15 text-white md:self-center">
                  <Truck size={30} />
                </div>
              </div>
            </section>

            {/* Alerts */}
            {error && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  aria-label="Close error"
                  className="font-bold"
                >
                  ×
                </button>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              >
                <span>{success}</span>
                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  aria-label="Close success message"
                  className="font-bold"
                >
                  ×
                </button>
              </div>
            )}

            {/* Statistics */}
            <section>
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Delivery Overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Live statistics from your rider account
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((item) => (
                  <RiderStatCard
                    key={item.title}
                    title={item.title}
                    value={item.value}
                    icon={item.icon}
                    iconClass={item.iconClass}
                  />
                ))}
              </div>
            </section>

            {/* Deliveries */}
            <section id="rider-deliveries" className="scroll-mt-24">
              <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    My Deliveries
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Orders assigned to your rider account
                  </p>
                </div>

                <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setFilter("ACTIVE")}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                      filter === "ACTIVE"
                        ? "bg-[#164b3b] text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Active ({stats.active})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("COMPLETED")}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                      filter === "COMPLETED"
                        ? "bg-[#164b3b] text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Completed ({stats.completed})
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-12 text-sm text-slate-500 shadow-sm">
                  <RefreshCw className="mr-2 animate-spin text-emerald-700" size={20} />
                  Loading your deliveries...
                </div>
              ) : visibleDeliveries.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Package size={28} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {filter === "COMPLETED"
                      ? "No completed deliveries yet"
                      : "No active deliveries"}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                    {filter === "COMPLETED"
                      ? "Completed orders will appear here."
                      : "New orders assigned to your rider account will appear here."}
                  </p>
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#164b3b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103c30] disabled:opacity-50"
                  >
                    <RefreshCw size={16} />
                    Refresh Deliveries
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {visibleDeliveries.map((delivery) => {
                    const address = getAddress(delivery);
                    const isUpdating = updatingId === delivery.id;
                    const isCompleted = delivery.status === "DELIVERED";
                    const currentStep = STATUS_STEPS.indexOf(delivery.status);
                    const statusLabel =
                      STATUS_LABELS[delivery.status] || delivery.status || "Unknown";

                    return (
                      <article
                        key={delivery.id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                              Order #{delivery.order_id}
                            </p>
                            <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                              {formatAmount(delivery.order_amount)}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              {delivery.payment_method || "Payment not specified"}
                              {" · "}
                              {delivery.payment_status || "Payment status unavailable"}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                              isCompleted
                                ? "bg-emerald-100 text-emerald-800"
                                : delivery.status === "CANCELLED"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="space-y-5 p-5">
                          <div>
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                              <MapPin size={17} className="text-emerald-700" />
                              Customer Details
                            </div>
                            <p className="mt-2 font-semibold text-slate-800">
                              {delivery.customer_name || "Customer"}
                            </p>
                            {delivery.customer_phone ? (
                              <a
                                href={`tel:${delivery.customer_phone}`}
                                className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:underline"
                              >
                                <Phone size={15} />
                                {delivery.customer_phone}
                              </a>
                            ) : (
                              <p className="mt-1 text-sm text-slate-500">
                                Phone number not available
                              </p>
                            )}
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                              {address || "Customer address not available"}
                            </p>
                            {address && (
                              <button
                                type="button"
                                onClick={() => openMap(delivery)}
                                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
                              >
                                <Navigation size={14} />
                                Open in Maps
                              </button>
                            )}
                          </div>

                          {Array.isArray(delivery.products) && delivery.products.length > 0 && (
                            <div className="rounded-xl border border-slate-100 p-3">
                              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                                Order Items
                              </p>
                              <div className="space-y-2">
                                {delivery.products.map((product) => (
                                  <div
                                    key={product.id || product.product_id || product.name}
                                    className="flex items-center justify-between gap-3 text-sm"
                                  >
                                    <span className="text-slate-700">
                                      {product.name || "Product"} × {Number(product.quantity || 0)}
                                    </span>
                                    <span className="font-semibold text-slate-800">
                                      {formatAmount(product.subtotal ?? Number(product.price || 0) * Number(product.quantity || 0))}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="rounded-xl bg-slate-50 p-4">
                            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                              Delivery Progress
                            </p>
                            <div className="space-y-3">
                              {STATUS_STEPS.map((step, index) => {
                                const completed = currentStep >= index;
                                return (
                                  <div key={step} className="flex items-center gap-3">
                                    <span
                                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                        completed
                                          ? "bg-emerald-700 text-white"
                                          : "border border-slate-300 bg-white text-slate-400"
                                      }`}
                                    >
                                      {completed ? (
                                        <CheckCircle2 size={15} />
                                      ) : (
                                        <span className="text-xs font-bold">{index + 1}</span>
                                      )}
                                    </span>
                                    <span
                                      className={`text-sm ${
                                        completed
                                          ? "font-semibold text-emerald-900"
                                          : "text-slate-400"
                                      }`}
                                    >
                                      {STATUS_LABELS[step]}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex items-start gap-2 text-xs text-slate-500">
                            <Clock3 size={15} className="mt-0.5 shrink-0" />
                            <div>
                              <p>
                                Order placed: {formatDate(delivery.order_created_at || delivery.created_at)}
                              </p>
                              {delivery.picked_up_time && (
                                <p className="mt-1">Picked up: {formatDate(delivery.picked_up_time)}</p>
                              )}
                              {delivery.delivered_time && (
                                <p className="mt-1">Delivered: {formatDate(delivery.delivered_time)}</p>
                              )}
                            </div>
                          </div>

                          {!isCompleted && delivery.status !== "CANCELLED" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(delivery)}
                              disabled={isUpdating || updatingId !== null}
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#103c30] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isUpdating ? (
                                <>
                                  <RefreshCw size={16} className="animate-spin" />
                                  Updating Status...
                                </>
                              ) : (
                                <>
                                  {delivery.status === "OUT_FOR_DELIVERY" ? (
                                    <CheckCircle2 size={17} />
                                  ) : delivery.status === "PICKED_UP" ? (
                                    <Truck size={17} />
                                  ) : (
                                    <Package size={17} />
                                  )}
                                  {getActionLabel(delivery.status)}
                                </>
                              )}
                            </button>
                          )}

                          {isCompleted && (
                            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
                              <CheckCircle2 size={17} />
                              Delivery Completed
                            </div>
                          )}
                          {delivery.status === "CANCELLED" && (
                            <div className="rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-700">
                              This order has been cancelled.
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Existing delivery guidance */}
            <section className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <Bell className="mt-0.5 shrink-0 text-blue-700" size={18} />
              <div>
                <h3 className="text-sm font-bold text-blue-950">
                  Delivery status updates
                </h3>
                <p className="mt-1 text-sm leading-6 text-blue-800">
                  Update each delivery in sequence. Once an order is marked delivered,
                  it will move from Active to Completed Deliveries.
                </p>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RiderDashboard;
