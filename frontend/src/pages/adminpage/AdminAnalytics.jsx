
import { useEffect, useState } from "react";

import {
  BarChart3,
  IndianRupee,
  ShoppingBag,
  Package,
  TrendingUp,
  RefreshCw,
  Loader2,
  AlertCircle,
  ShoppingCart,
  Wallet,
  CheckCircle,
  CreditCard,
} from "lucide-react";
import api from "../../api/api";

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    summary: {},
    sales: [],
    topProducts: [],
    orderStatuses: [],
    paymentMethods: [],
  });

  const [period, setPeriod] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Analytics
  const fetchAnalytics = async (selectedPeriod = period) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/analytics", {
        params: {
          period: selectedPeriod,
        },
      });

      if (response.data.success) {
        setAnalytics({
          summary: response.data.data.summary || {},
          sales: response.data.data.sales || [],
          topProducts: response.data.data.topProducts || [],
          orderStatuses: response.data.data.orderStatuses || [],
          paymentMethods: response.data.data.paymentMethods || [],
        });
      } else {
        setError(
          response.data.message || "Failed to fetch analytics"
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to fetch analytics data"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial API Call
  useEffect(() => {
    let isMounted = true;

    api
      .get("/admin/analytics", {
        params: { period },
      })
      .then((response) => {
        if (!isMounted) return;

        if (response.data.success) {
          const data = response.data.data || {};

          setAnalytics({
            summary: data.summary || {},
            sales: data.sales || [],
            topProducts: data.topProducts || [],
            orderStatuses: data.orderStatuses || [],
            paymentMethods: data.paymentMethods || [],
          });

          setError("");
        } else {
          setError(
            response.data.message || "Failed to fetch analytics"
          );
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to fetch analytics data"
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [period]);

  // Currency Format
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  // Number Format
  const formatNumber = (number) => {
    return new Intl.NumberFormat("en-IN").format(
      Number(number) || 0
    );
  };

  // Summary Cards
  const summaryCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(analytics.summary.totalRevenue),
      subtitle: "From successful payments",
      icon: IndianRupee,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Total Orders",
      value: formatNumber(analytics.summary.totalOrders),
      subtitle: "Orders across the platform",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Average Order Value",
      value: formatCurrency(analytics.summary.averageOrderValue),
      subtitle: "Average value per order",
      icon: TrendingUp,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Products Sold",
      value: formatNumber(analytics.summary.totalProductsSold),
      subtitle: "Total quantity sold",
      icon: Package,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // Chart Maximum
  const maxSales = Math.max(
    1,
    ...analytics.sales.map((item) => Number(item.revenue) || 0)
  );

  // Order Status Colors
  const getOrderStatusColor = (status) => {
    const colors = {
      PLACED: "bg-blue-500",
      CONFIRMED: "bg-indigo-500",
      PREPARING: "bg-amber-500",
      PICKED_UP: "bg-purple-500",
      OUT_FOR_DELIVERY: "bg-orange-500",
      DELIVERED: "bg-green-500",
      CANCELLED: "bg-red-500",
    };

    return colors[status] || "bg-slate-400";
  };

  // Payment Method Colors
  const getPaymentColor = (method) => {
    return method === "ONLINE"
      ? "bg-purple-500"
      : "bg-emerald-500";
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <BarChart3 size={22} />
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Platform Analytics
            </h1>

            <p className="text-xs text-slate-500">
              Growth graphs, order metrics, and sales insights
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-[#164b3b]"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>

          <button
            type="button"
            onClick={() => fetchAnalytics(period)}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-80 items-center justify-center rounded-2xl border border-slate-100 bg-white">
          <div className="text-center">
            <Loader2
              size={36}
              className="mx-auto animate-spin text-[#164b3b]"
            />
            <p className="mt-3 text-sm text-slate-500">
              Loading analytics...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <span className={`rounded-xl p-2 ${card.color}`}>
                      <Icon size={20} />
                    </span>
                  </div>

                  <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                    {card.value}
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    {card.subtitle}
                  </p>
                </div>
              );
            })}

          </div>

          {/* Sales Chart */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Revenue Overview
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Revenue generated during the selected period
                </p>
              </div>

              <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                <TrendingUp size={20} />
              </span>
            </div>

            {analytics.sales.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">
                No sales data available for this period
              </p>
            ) : (
              <div className="flex h-64 items-end gap-3 overflow-x-auto pb-2">
                {analytics.sales.map((item, index) => {
                  const revenue = Number(item.revenue) || 0;

                  const height = Math.max(
                    4,
                    (revenue / maxSales) * 100
                  );

                  return (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex h-full min-w-12 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-[10px] font-semibold text-slate-500">
                        {formatCurrency(revenue)}
                      </span>

                      <div className="flex h-full w-full items-end justify-center">
                        <div
                          title={formatCurrency(revenue)}
                          style={{ height: `${height}%` }}
                          className="w-full max-w-12 rounded-t-lg bg-[#164b3b] transition-all duration-300 hover:bg-emerald-600"
                        />
                      </div>

                      <span className="max-w-full truncate text-[10px] text-slate-500">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

          </div>

          {/* Order and Payment Analytics */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

            {/* Order Status */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

              <div className="mb-5 flex items-center gap-2">
                <ShoppingCart size={20} className="text-[#164b3b]" />

                <div>
                  <h2 className="font-bold text-slate-800">
                    Order Status Overview
                  </h2>

                  <p className="text-xs text-slate-500">
                    Orders grouped by status
                  </p>
                </div>
              </div>

              {analytics.orderStatuses.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No order statistics available
                </p>
              ) : (
                <div className="space-y-5">
                  {analytics.orderStatuses.map((item) => (
                    <div key={item.status}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-700">
                          {item.status.replaceAll("_", " ")}
                        </span>

                        <span className="text-sm font-bold text-slate-800">
                          {formatNumber(item.count)}
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${getOrderStatusColor(item.status)}`}
                          style={{
                            width: `${Math.min(
                              100,
                              Number(item.percentage) || 0
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

            {/* Payment Methods */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

              <div className="mb-5 flex items-center gap-2">
                <Wallet size={20} className="text-[#164b3b]" />

                <div>
                  <h2 className="font-bold text-slate-800">
                    Payment Method Analysis
                  </h2>

                  <p className="text-xs text-slate-500">
                    Customer payment preferences
                  </p>
                </div>
              </div>

              {analytics.paymentMethods.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No payment data available
                </p>
              ) : (
                <div className="space-y-6">
                  {analytics.paymentMethods.map((item) => (
                    <div key={item.method}>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                          {item.method === "ONLINE" ? (
                            <CreditCard size={17} />
                          ) : (
                            <Wallet size={17} />
                          )}

                          {item.method === "ONLINE"
                            ? "Online Payment"
                            : "Cash on Delivery"}
                        </span>

                        <span className="text-sm font-bold text-slate-800">
                          {formatNumber(item.count)}
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${getPaymentColor(item.method)}`}
                          style={{
                            width: `${Math.min(
                              100,
                              Number(item.percentage) || 0
                            )}%`,
                          }}
                        />
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        {Number(item.percentage || 0).toFixed(1)}% of orders
                      </p>
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

          {/* Top Selling Products */}
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

            <div className="border-b border-slate-100 p-5">
              <div className="flex items-center gap-2">
                <Package size={20} className="text-[#164b3b]" />

                <div>
                  <h2 className="font-bold text-slate-800">
                    Top Selling Products
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Best performing products on the platform
                  </p>
                </div>
              </div>
            </div>

            {analytics.topProducts.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">
                No product sales data available
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-150 text-left">

                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Quantity Sold</th>
                      <th className="px-5 py-4">Revenue</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {analytics.topProducts.map((product) => (
                      <tr
                        key={product.product_id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-800">
                            {product.product_name}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {product.category_name || "Uncategorized"}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                          {formatNumber(product.quantity_sold)}
                        </td>

                        <td className="px-5 py-4 text-sm font-bold text-green-600">
                          {formatCurrency(product.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

          </div>

          {/* Footer Information */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
            <CheckCircle size={16} className="text-green-600" />
            Analytics are calculated from platform order records.
          </div>

        </>
      )}

    </div>
  );
};

export default AdminAnalytics;