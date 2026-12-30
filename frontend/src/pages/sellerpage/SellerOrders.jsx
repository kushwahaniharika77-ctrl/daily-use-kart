
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  ShoppingBag,
  RefreshCw,
  Package,
  AlertCircle,
} from "lucide-react";

import api from "../../api/api";

const SellerOrders = ({ onBack }) => {
  const [orders, setOrders] = useState([]);
  const [activeStatus, setActiveStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const statuses = [
    { label: "All", value: "ALL" },
    { label: "Placed", value: "PLACED" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Preparing", value: "PREPARING" },
    { label: "Picked Up", value: "PICKED_UP" },
    { label: "Out for Delivery", value: "OUT_FOR_DELIVERY" },
    { label: "Delivered", value: "DELIVERED" },
    { label: "Cancelled", value: "CANCELLED" },
  ];

  // Fetch real seller orders from backend
  useEffect(() => {
    const fetchSellerOrders = async () => {
      try {
        setError("");

        const response = await api.get("/orders/seller");
        const result = response.data;

        if (!result.success) {
          throw new Error(
            result.message || "Unable to fetch seller orders"
          );
        }

        setOrders(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        console.error("Seller orders error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load orders. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSellerOrders();
  }, []);

  // Format order date
  const formatDate = (date) => {
    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date not available";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Get order amount
  const getOrderAmount = (order) => {
    return Number(
      order.total_amount ?? order.total ?? order.amount ?? 0
    );
  };

  // Get status styling
  const getStatusStyle = (status) => {
    switch (status) {
      case "PLACED":
        return "bg-amber-100 text-amber-700";

      case "CONFIRMED":
        return "bg-blue-100 text-blue-700";

      case "PREPARING":
        return "bg-purple-100 text-purple-700";

      case "PICKED_UP":
        return "bg-cyan-100 text-cyan-700";

      case "OUT_FOR_DELIVERY":
        return "bg-indigo-100 text-indigo-700";

      case "DELIVERED":
        return "bg-emerald-100 text-emerald-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  // Convert backend status into readable text
  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .toLowerCase()
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        activeStatus === "ALL" || order.status === activeStatus;

      const customerName =
        order.customer_name || order.customer || "";

      const orderId = String(order.id ?? "");

      const matchesSearch =
        orderId.toLowerCase().includes(search.toLowerCase()) ||
        customerName.toLowerCase().includes(search.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [orders, activeStatus, search]);

  // Calculate total quantity of items
  const getTotalItems = (items = []) => {
    return items.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-xl p-2 hover:bg-slate-100"
            >
              <ArrowLeft size={21} />
            </button>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Orders
              </h1>

              <p className="text-xs text-slate-500">
                Manage your customer orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2">
            <ShoppingBag
              size={18}
              className="text-[#1B4D3E]"
            />

            <span className="text-sm font-semibold text-[#1B4D3E]">
              {orders.length} Orders
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5">
        {/* Search */}
        <div className="relative mb-5">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search order ID or customer name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 outline-none focus:border-[#1B4D3E]"
          />
        </div>

        {/* Status Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {statuses.map((status) => (
            <button
              key={status.value}
              onClick={() => setActiveStatus(status.value)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                activeStatus === status.value
                  ? "bg-[#1B4D3E] text-white"
                  : "border bg-white text-slate-600 hover:border-[#1B4D3E] hover:text-[#1B4D3E]"
              }`}
            >
              {status.label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border bg-white py-16 text-center">
            <RefreshCw
              size={32}
              className="mx-auto mb-3 animate-spin text-[#1B4D3E]"
            />

            <p className="text-sm font-medium text-slate-600">
              Loading orders...
            </p>
          </div>
        ) : error ? (
          /* Error */
          <div className="rounded-2xl border border-red-200 bg-white px-5 py-12 text-center">
            <AlertCircle
              size={42}
              className="mx-auto mb-3 text-red-500"
            />

            <h3 className="font-semibold text-slate-800">
              Unable to load orders
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Please check your login and try again.
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border bg-white py-16 text-center">
            <ShoppingBag
              size={44}
              className="mx-auto mb-3 text-slate-300"
            />

            <h3 className="font-semibold text-slate-800">
              No orders found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {orders.length === 0
                ? "Orders for your shop will appear here."
                : "Try another search or order status."}
            </p>
          </div>
        ) : (
          /* Orders List */
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const items = Array.isArray(order.items)
                ? order.items
                : [];

              const customerName =
                order.customer_name ||
                order.customer ||
                "Customer";

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  {/* Top */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-bold text-slate-900">
                          Order #{order.id}
                        </h2>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {formatStatus(order.status)}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatDate(
                          order.created_at || order.createdAt
                        )}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-lg font-bold text-slate-900">
                        ₹{getOrderAmount(order).toLocaleString("en-IN")}
                      </p>

                      <p className="text-xs text-slate-500">
                        {getTotalItems(items)} item(s)
                      </p>
                    </div>
                  </div>

                  <div className="my-4 border-t" />

                  {/* Customer */}
                  <div className="mb-4">
                    <p className="text-xs text-slate-500">
                      Customer
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {customerName}
                    </p>

                    {order.customer_email && (
                      <p className="mt-1 text-xs text-slate-500">
                        {order.customer_email}
                      </p>
                    )}
                  </div>

                  {/* Products */}
                  <div className="space-y-2">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Order Items
                    </p>

                    {items.length > 0 ? (
                      items.map((item, index) => (
                        <div
                          key={item.id || `${item.product_id}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <Package
                              size={17}
                              className="shrink-0 text-[#1B4D3E]"
                            />

                            <span className="truncate text-sm text-slate-700">
                              {item.product_name ||
                                item.name ||
                                "Product"}
                            </span>
                          </div>

                          <span className="shrink-0 text-sm font-medium text-slate-600">
                            × {item.quantity}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No item details available.
                      </p>
                    )}
                  </div>

                  {/* Payment */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        Payment Method
                      </p>

                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {order.payment_method || "Not available"}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-500">
                        Payment Status
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {order.payment_status || "Not available"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default SellerOrders;
