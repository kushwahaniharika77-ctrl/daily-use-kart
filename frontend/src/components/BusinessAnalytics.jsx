import { useEffect, useState } from "react";
import api from "../api/api";

const initialAnalytics = {
  summary: {},
  sales: [],
  topProducts: [],
  orderStatus: [],
};

const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const BusinessAnalytics = ({ role = "admin", onBack }) => {
  const normalizedRole = String(role).toLowerCase();

  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadAnalytics = async () => {
      try {
        let endpoints;

        if (normalizedRole === "seller" || normalizedRole === "shop_owner") {
          endpoints = {
            summary: "/analytics/seller",
            sales: "/analytics/seller/sales",
            products: "/analytics/seller/top-products",
            status: "/analytics/seller/order-status",
          };
        } else if (normalizedRole === "manager") {
          endpoints = {
            summary: "/analytics/manager",
            sales: "/analytics/manager/sales",
            products: "/analytics/manager/top-products",
            status: "/analytics/manager/order-status",
          };
        } else {
          endpoints = {
            summary: "/analytics",
            sales: "/analytics/sales",
            products: "/analytics/top-products",
            status: "/analytics/order-status",
          };
        }

        const [summaryResponse, salesResponse, productsResponse, statusResponse] =
          await Promise.all([
            api.get(endpoints.summary),
            api.get(endpoints.sales),
            api.get(endpoints.products),
            api.get(endpoints.status),
          ]);

        if (!active) return;

        setAnalytics({
          summary: summaryResponse.data?.data || {},
          sales: Array.isArray(salesResponse.data?.data)
            ? salesResponse.data.data
            : [],
          topProducts: Array.isArray(productsResponse.data?.data)
            ? productsResponse.data.data
            : [],
          orderStatus: Array.isArray(statusResponse.data?.data)
            ? statusResponse.data.data
            : [],
        });

        setError("");
      } catch (err) {
        console.error(
          "Analytics loading error:",
          err.response?.data || err.message
        );

        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load analytics. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadAnalytics();

    return () => {
      active = false;
    };
  }, [normalizedRole]);

  const summary = analytics.summary;

  const cards = [
    {
      title: "Total Sales",
      value: formatCurrency(summary.totalSales),
      icon: "₹",
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders ?? 0,
      icon: "📦",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Pending Orders",
      value: summary.pendingOrders ?? 0,
      icon: "⏳",
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Delivered Orders",
      value: summary.deliveredOrders ?? 0,
      icon: "✓",
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Total Products",
      value: summary.totalProducts ?? 0,
      icon: "🛍️",
      color: "bg-purple-50 text-purple-700",
    },
  ];

  if (normalizedRole === "admin" || normalizedRole === "manager") {
    cards.push(
      {
        title: "Total Users",
        value: summary.totalUsers ?? 0,
        icon: "👥",
        color: "bg-indigo-50 text-indigo-700",
      },
      {
        title: "Total Shops",
        value: summary.totalShops ?? 0,
        icon: "🏪",
        color: "bg-pink-50 text-pink-700",
      },
      {
        title: "Total Riders",
        value: summary.totalRiders ?? 0,
        icon: "🚴",
        color: "bg-orange-50 text-orange-700",
      }
    );
  }

  const highestSales = Math.max(
    1,
    ...analytics.sales.map((item) => Number(item.totalSales || 0))
  );

  const heading =
    normalizedRole === "seller" || normalizedRole === "shop_owner"
      ? "Seller Analytics"
      : normalizedRole === "manager"
        ? "Business Analytics"
        : "Admin Analytics";

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl">
          <p className="text-center text-slate-500">
            Loading analytics...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="mb-3 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              ← Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {heading}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Business performance and analytics overview
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${card.color}`}
                >
                  {card.icon}
                </span>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {card.value}
              </h2>
            </div>
          ))}
        </div>

        {/* SALES ANALYTICS */}
        <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Sales Analytics
          </h2>

          <p className="mb-6 mt-1 text-sm text-slate-500">
            Daily sales performance
          </p>

          {analytics.sales.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No sales data available yet.
            </p>
          ) : (
            <div className="space-y-5">
              {analytics.sales.map((item, index) => {
                const percentage =
                  (Number(item.totalSales || 0) / highestSales) * 100;

                return (
                  <div key={`${item.date}-${index}`}>
                    <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                      <span className="font-medium text-slate-700">
                        {formatDate(item.date)}
                      </span>

                      <span className="text-slate-600">
                        {formatCurrency(item.totalSales)} ·{" "}
                        {item.totalOrders} orders
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* TOP PRODUCTS */}
        <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Top Selling Products
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Units Sold</th>
                  <th className="px-3 py-3">Revenue</th>
                </tr>
              </thead>

              <tbody>
                {analytics.topProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="px-3 py-8 text-center text-slate-400"
                    >
                      No product sales available yet.
                    </td>
                  </tr>
                ) : (
                  analytics.topProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-slate-50 last:border-0"
                    >
                      <td className="px-3 py-4 font-semibold text-slate-800">
                        {product.name}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {product.totalSold}
                      </td>

                      <td className="px-3 py-4 font-semibold text-emerald-700">
                        {formatCurrency(product.totalRevenue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ORDER STATUS */}
        <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Order Status Overview
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.orderStatus.length === 0 ? (
              <p className="text-sm text-slate-400">
                No order status data available.
              </p>
            ) : (
              analytics.orderStatus.map((item) => (
                <div
                  key={item.status}
                  className="rounded-xl bg-slate-50 p-4"
                >
                  <p className="text-sm text-slate-500">
                    {String(item.status).replaceAll("_", " ")}
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {item.total}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessAnalytics;