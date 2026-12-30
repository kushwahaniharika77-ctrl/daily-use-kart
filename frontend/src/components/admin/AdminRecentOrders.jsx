
import { Eye, ShoppingCart } from "lucide-react";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    PLACED: "bg-blue-50 text-blue-700",
    CONFIRMED: "bg-indigo-50 text-indigo-700",
    PREPARING: "bg-amber-50 text-amber-700",
    PICKED_UP: "bg-purple-50 text-purple-700",
    OUT_FOR_DELIVERY: "bg-orange-50 text-orange-700",
    DELIVERED: "bg-green-50 text-green-700",
    CANCELLED: "bg-red-50 text-red-700",
    PENDING: "bg-amber-50 text-amber-700",
    PAID: "bg-green-50 text-green-700",
    FAILED: "bg-red-50 text-red-700",
  };

  return styles[status?.toUpperCase()] || "bg-slate-100 text-slate-600";
};

const AdminRecentOrders = ({
  orders = [],
  loading = false,
  onViewAll,
  onViewOrder,
}) => {
  const getOrderId = (order) => {
    return order.id ?? order.order_id ?? "N/A";
  };

  const getCustomerName = (order) => {
    return (
      order.customer_name ||
      order.user_name ||
      order.customer?.name ||
      order.user?.name ||
      "Customer"
    );
  };

  const getAmount = (order) => {
    return order.total_amount ?? order.total ?? order.order_amount ?? 0;
  };

  const getPaymentStatus = (order) => {
    return order.payment_status || "PENDING";
  };

  const getOrderStatus = (order) => {
    return order.status || "PLACED";
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Recent Orders
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Latest orders from DailyUseKart
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="rounded-lg bg-[#164b3b]/10 px-4 py-2 text-sm font-semibold text-[#164b3b] transition hover:bg-[#164b3b] hover:text-white"
        >
          View All
        </button>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="space-y-4 p-5">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-12 animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <ShoppingCart size={26} />
          </div>

          <h3 className="font-semibold text-slate-700">
            No Orders Found
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Recent orders will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-187.5 text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4 font-semibold">Order ID</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Payment</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-center font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr
                    key={getOrderId(order)}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                      #{getOrderId(order)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {getCustomerName(order)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(order.created_at || order.order_date)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                      {formatCurrency(getAmount(order))}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          getPaymentStatus(order)
                        )}`}
                      >
                        {getPaymentStatus(order)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          getOrderStatus(order)
                        )}`}
                      >
                        {getOrderStatus(order).replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => onViewOrder?.(order)}
                        title="View order"
                        className="rounded-lg p-2 text-[#164b3b] transition hover:bg-green-50"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 p-4 md:hidden">
            {orders.map((order) => (
              <div
                key={getOrderId(order)}
                className="rounded-xl border border-slate-100 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">Order ID</p>
                    <p className="font-bold text-slate-800">
                      #{getOrderId(order)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      getOrderStatus(order)
                    )}`}
                  >
                    {getOrderStatus(order).replaceAll("_", " ")}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-400">Customer</p>
                    <p className="mt-1 truncate text-sm font-medium text-slate-700">
                      {getCustomerName(order)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Amount</p>
                    <p className="mt-1 text-sm font-bold text-slate-800">
                      {formatCurrency(getAmount(order))}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Date</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {formatDate(order.created_at || order.order_date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Payment</p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-semibold ${getStatusStyle(
                        getPaymentStatus(order)
                      )}`}
                    >
                      {getPaymentStatus(order)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onViewOrder?.(order)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#164b3b]/10 py-2 text-sm font-semibold text-[#164b3b]"
                >
                  <Eye size={16} />
                  View Order
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default AdminRecentOrders;
