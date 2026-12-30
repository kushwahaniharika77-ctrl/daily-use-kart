import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CircleDollarSign,
  Clock3,
  IndianRupee,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import api from "../../api/api";

const getOrderAmount = (order) => {
  const items = Array.isArray(order?.items) ? order.items : [];

  return items.reduce((total, item) => {
    const price = Number(item.price ?? item.unit_price ?? 0);
    const quantity = Number(item.quantity ?? 0);

    if (!Number.isFinite(price) || !Number.isFinite(quantity)) return total;
    return total + price * quantity;
  }, 0);
};

const formatMoney = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const getPaymentLabel = (status) => {
  const normalized = String(status || "").toUpperCase();
  if (normalized === "PAID") return "Paid";
  if (normalized === "PENDING") return "Pending";
  if (normalized === "FAILED") return "Failed";
  return "Not available";
};

const SellerEarnings = ({ onBack }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchSellerOrders = useCallback(async (signal) => {
    try {
      setError("");
      const response = await api.get("/orders/seller", { signal });
      const result = response.data;

      if (!result?.success) {
        throw new Error(result?.message || "Unable to load seller earnings.");
      }

      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load seller earnings."
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    
    const loadEarnings = async () => {
      await fetchSellerOrders(controller.signal);
    };

    void loadEarnings();

    const intervalId = setInterval(() => {
      const intervalController = new AbortController();
      void fetchSellerOrders(intervalController.signal);
    }, 15000);

    return () => {
      controller.abort();
      clearInterval(intervalId);
    };
  }, [fetchSellerOrders]);

  const earningSummary = useMemo(() => {
    const deliveredOrders = orders.filter(
      (order) => String(order.status).toUpperCase() === "DELIVERED"
    );
    const activeOrders = orders.filter((order) =>
      !["DELIVERED", "CANCELLED"].includes(String(order.status).toUpperCase())
    );

    const deliveredSales = deliveredOrders.reduce(
      (sum, order) => sum + getOrderAmount(order),
      0
    );
    const paidAmount = deliveredOrders.reduce((sum, order) => {
      if (String(order.payment_status).toUpperCase() !== "PAID") return sum;
      return sum + getOrderAmount(order);
    }, 0);
    const pendingPayment = deliveredOrders.reduce((sum, order) => {
      if (String(order.payment_status).toUpperCase() !== "PENDING") return sum;
      return sum + getOrderAmount(order);
    }, 0);
    const activeOrderValue = activeOrders.reduce(
      (sum, order) => sum + getOrderAmount(order),
      0
    );

    return {
      deliveredOrders,
      deliveredSales,
      paidAmount,
      pendingPayment,
      activeOrderValue,
    };
  }, [orders]);

  const summaryCards = [
    {
      title: "Delivered Sales",
      value: formatMoney(earningSummary.deliveredSales),
      caption: `${earningSummary.deliveredOrders.length} delivered order(s)`,
      icon: IndianRupee,
    },
    {
      title: "Paid Amount",
      value: formatMoney(earningSummary.paidAmount),
      caption: "Delivered orders marked paid",
      icon: Wallet,
    },
    {
      title: "Payment Pending",
      value: formatMoney(earningSummary.pendingPayment),
      caption: "Delivered orders awaiting payment",
      icon: Clock3,
    },
    {
      title: "Active Order Value",
      value: formatMoney(earningSummary.activeOrderValue),
      caption: "Not delivered yet",
      icon: ShoppingBag,
    },
  ];

  const handleRefresh = () => {
    setRefreshing(true);
    const controller = new AbortController();
    void fetchSellerOrders(controller.signal);
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to seller dashboard"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Seller Earnings
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Earnings calculated from your shop order items
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#164b3b] hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading || refreshing ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <RefreshCw size={16} />
            )}
            Refresh
          </button>
        </header>

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={handleRefresh}
              className="ml-2 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-500">{card.title}</p>
                  <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
                    <Icon size={20} />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-[#164b3b]">
                  {loading ? "—" : card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{card.caption}</p>
              </article>
            );
          })}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2">
              <CircleDollarSign className="text-emerald-700" size={20} />
              <h2 className="font-extrabold text-slate-900">Earning History</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Delivered orders from your shop
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <LoaderCircle className="mr-2 animate-spin text-emerald-700" size={20} />
              Loading earnings...
            </div>
          ) : earningSummary.deliveredOrders.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Wallet className="mx-auto text-slate-300" size={34} />
              <p className="mt-3 font-semibold text-slate-700">No delivered earnings yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Earnings will appear here after your orders are delivered.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-180 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-bold">Order</th>
                    <th className="px-5 py-3 font-bold">Date</th>
                    <th className="px-5 py-3 font-bold">Items</th>
                    <th className="px-5 py-3 font-bold">Payment</th>
                    <th className="px-5 py-3 text-right font-bold">Seller Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {earningSummary.deliveredOrders.map((order) => {
                    const itemCount = Array.isArray(order.items)
                      ? order.items.reduce(
                          (sum, item) => sum + Number(item.quantity || 0),
                          0
                        )
                      : 0;
                    const paymentStatus = String(
                      order.payment_status || ""
                    ).toUpperCase();
                    const paymentClass =
                      paymentStatus === "PAID"
                        ? "bg-emerald-100 text-emerald-700"
                        : paymentStatus === "FAILED"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700";

                    return (
                      <tr key={order.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 font-bold text-slate-800">
                          #{order.id}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {itemCount} item(s)
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${paymentClass}`}
                          >
                            {getPaymentLabel(order.payment_status)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-extrabold text-[#164b3b]">
                          {formatMoney(getOrderAmount(order))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default SellerEarnings;