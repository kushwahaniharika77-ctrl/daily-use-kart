
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  ClipboardList,
  CalendarDays,
  ChevronRight,
} from "lucide-react";
import api from "../api/api";

const OrderHistoryPage = ({ onBack, onTrackOrder }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = localStorage.getItem("userId");

  // Fetch orders from backend
  const fetchOrders = useCallback(async () => {
    if (!userId) {
      return {
        orders: [],
        error: "Please log in to view your orders.",
      };
    }

    try {
      const response = await api.get(`/orders/user/${userId}`);

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to load orders."
        );
      }

      const orderData = response.data?.data;

      return {
        orders: Array.isArray(orderData) ? orderData : [],
        error: "",
      };
    } catch (err) {
      return {
        orders: [],
        error:
          err.response?.data?.message ||
          err.message ||
          "Unable to load your order history.",
      };
    }
  }, [userId]);

  // Load orders when page opens
  useEffect(() => {
    let ignore = false;

    const loadOrders = async () => {
      const result = await fetchOrders();

      if (ignore) return;

      setOrders(result.orders);
      setError(result.error);
      setLoading(false);
    };

    void loadOrders();

    return () => {
      ignore = true;
    };
  }, [fetchOrders]);

  // Refresh orders
  const handleRefresh = async () => {
    setLoading(true);

    const result = await fetchOrders();

    setOrders(result.orders);
    setError(result.error);
    setLoading(false);
  };

  // Format price
  const money = (value) =>
    `₹${Number(value || 0).toFixed(2)}`;

  // Order status styling
  const getStatusStyle = (status) => {
    switch (String(status || "").toUpperCase()) {
      case "DELIVERED":
        return {
          color: "bg-green-100 text-green-700",
          icon: <CheckCircle className="h-4 w-4" />,
          label: "Delivered",
        };

      case "CANCELLED":
        return {
          color: "bg-red-100 text-red-700",
          icon: <XCircle className="h-4 w-4" />,
          label: "Cancelled",
        };

      case "OUT_FOR_DELIVERY":
        return {
          color: "bg-blue-100 text-blue-700",
          icon: <Truck className="h-4 w-4" />,
          label: "Out for Delivery",
        };

      case "PICKED_UP":
        return {
          color: "bg-indigo-100 text-indigo-700",
          icon: <Truck className="h-4 w-4" />,
          label: "Picked Up",
        };

      case "PREPARING":
        return {
          color: "bg-orange-100 text-orange-700",
          icon: <Package className="h-4 w-4" />,
          label: "Preparing",
        };

      case "CONFIRMED":
        return {
          color: "bg-teal-100 text-teal-700",
          icon: <CheckCircle className="h-4 w-4" />,
          label: "Confirmed",
        };

      default:
        return {
          color: "bg-amber-100 text-amber-700",
          icon: <Clock className="h-4 w-4" />,
          label: "Placed",
        };
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-[#F4F7F5] pb-28 text-slate-800"
    >
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full p-2 transition hover:bg-green-50"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-[#087443] p-2 text-white">
              <ShoppingBag className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-lg font-black text-[#087443]">
                DAILY USE KART
              </h1>

              <p className="text-[10px] tracking-wide text-slate-500">
                YOUR DAILY NEEDS, DELIVERED
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="rounded-full p-2 text-[#087443] transition hover:bg-green-50 disabled:opacity-50"
            aria-label="Refresh orders"
          >
            <RefreshCw
              className={`h-5 w-5 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7">
        {/* Heading */}
        <div className="mb-7">
          <p className="mb-1 text-sm font-semibold text-[#087443]">
            MY ACCOUNT / ORDERS
          </p>

          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            My Orders
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            View and track all your DailyUseKart orders.
          </p>
        </div>

        {/* Order Count */}
        {!loading && !error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
            <div className="rounded-xl bg-green-50 p-3 text-[#087443]">
              <ClipboardList className="h-6 w-6" />
            </div>

            <div>
              <p className="text-2xl font-extrabold text-slate-900">
                {orders.length}
              </p>

              <p className="text-sm text-slate-500">
                Total Orders
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
            <RefreshCw className="mx-auto mb-3 h-9 w-9 animate-spin text-[#087443]" />

            <p className="font-semibold text-slate-700">
              Loading your orders...
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Please wait while we fetch your orders.
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
            <p className="text-sm font-medium text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 rounded-xl bg-[#087443] px-5 py-2.5 font-semibold text-white hover:bg-[#065D36]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty Orders */}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-12 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
              <Package className="h-10 w-10 text-[#087443]" />
            </div>

            <h3 className="text-xl font-bold text-slate-900">
              No Orders Yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              You have not placed any orders yet. Start shopping
              and your orders will appear here.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="mt-6 rounded-xl bg-[#087443] px-6 py-3 font-bold text-white transition hover:bg-[#065D36]"
            >
              Start Shopping
            </button>
          </div>
        )}

        {/* Orders List */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => {
              const status = getStatusStyle(order.status);

              const items = Array.isArray(order.items)
                ? order.items
                : [];

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6">
                    <div>
                      <p className="font-extrabold text-slate-900">
                        Order #{order.id}
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(order.created_at)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${status.color}`}
                    >
                      {status.icon}
                      {status.label}
                    </span>
                  </div>

                  {/* Items */}
                  <div className="space-y-3 p-4 sm:p-6">
                    {items.length > 0 ? (
                      items.map((item) => (
                        <div
                          key={
                            item.id ||
                            `${item.product_id}-${item.quantity}`
                          }
                          className="flex items-center gap-3"
                        >
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                            {item.product_image || item.image ? (
                              <img
                                src={
                                  item.product_image || item.image
                                }
                                alt={
                                  item.product_name ||
                                  item.name ||
                                  "Product"
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package className="h-6 w-6 text-slate-300" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-bold text-slate-800">
                              {item.product_name ||
                                item.name ||
                                "Product"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Quantity: {item.quantity || 1}
                            </p>
                          </div>

                          <p className="whitespace-nowrap text-sm font-bold text-slate-800">
                            {money(
                              Number(item.price || 0) *
                                Number(item.quantity || 1)
                            )}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        Order item details are unavailable.
                      </p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                      <div>
                        <p className="text-xs text-slate-500">
                          Payment
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-800">
                          {order.payment_method || "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          Payment Status
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-800">
                          {order.payment_status || "N/A"}
                        </p>
                      </div>

                      <div className="col-span-2 mt-1">
                        <p className="text-xs text-slate-500">
                          Total Amount
                        </p>

                        <p className="mt-1 text-xl font-extrabold text-[#087443]">
                          {money(order.total_amount)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTrackOrder(order)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#087443] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#065D36]"
                    >
                      <Truck className="h-4 w-4" />
                      Track Order
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </motion.div>
  );
};

export default OrderHistoryPage;
