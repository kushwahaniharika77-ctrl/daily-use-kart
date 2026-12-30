
import { useEffect, useState } from "react";

import {
  CreditCard,
  IndianRupee,
  Clock,
  XCircle,
  Search,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle,
  Wallet,
} from "lucide-react";

import api from "../../api/api";

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");

  // Fetch Payments
  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/payments");

      setPayments(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to fetch payment records"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial API Call
  useEffect(() => {
    let isMounted = true;

    api
      .get("/admin/payments")
      .then((response) => {
        if (isMounted) {
          setPayments(response.data.data || []);
          setError("");
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to fetch payment records"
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
  }, []);

  // Currency Format
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  // Date Format
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Payment Statistics
  const totalPayments = payments.length;

  const paidPayments = payments.filter(
    (payment) => payment.payment_status === "PAID"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.payment_status === "PENDING"
  );

  const failedPayments = payments.filter(
    (payment) => payment.payment_status === "FAILED"
  );

  const totalPaidAmount = paidPayments.reduce(
    (total, payment) =>
      total + Number(payment.total_amount || 0),
    0
  );

  const pendingAmount = pendingPayments.reduce(
    (total, payment) =>
      total + Number(payment.total_amount || 0),
    0
  );

  // Search and Filters
  const filteredPayments = payments.filter((payment) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      String(payment.order_id ?? "")
        .toLowerCase()
        .includes(searchText) ||
      (payment.customer_name || "")
        .toLowerCase()
        .includes(searchText) ||
      (payment.customer_email || "")
        .toLowerCase()
        .includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" ||
      payment.payment_status === statusFilter;

    const matchesMethod =
      methodFilter === "ALL" ||
      payment.payment_method === methodFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesMethod
    );
  });

  // Payment Status Badge
  const getStatusStyle = (status) => {
    switch (status) {
      case "PAID":
        return "bg-green-100 text-green-700";

      case "PENDING":
        return "bg-amber-100 text-amber-700";

      case "FAILED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <CreditCard size={22} />
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Payment Settlements
            </h1>

            <p className="text-xs text-slate-500">
              Monitor customer payments and transaction records
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchPayments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* Total Payments */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Payments
            </p>

            <span className="rounded-xl bg-blue-50 p-2 text-blue-600">
              <Wallet size={20} />
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-slate-900">
            {totalPayments}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            All payment records
          </p>
        </div>

        {/* Paid Amount */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Paid Amount
            </p>

            <span className="rounded-xl bg-green-50 p-2 text-green-600">
              <IndianRupee size={20} />
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-green-600">
            {formatCurrency(totalPaidAmount)}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {paidPayments.length} successful payments
          </p>
        </div>

        {/* Pending Payments */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Pending Payments
            </p>

            <span className="rounded-xl bg-amber-50 p-2 text-amber-600">
              <Clock size={20} />
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-amber-600">
            {pendingPayments.length}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Pending amount: {formatCurrency(pendingAmount)}
          </p>
        </div>

        {/* Failed Payments */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Failed Payments
            </p>

            <span className="rounded-xl bg-red-50 p-2 text-red-600">
              <XCircle size={20} />
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-red-600">
            {failedPayments.length}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Unsuccessful payment records
          </p>
        </div>

      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID or customer..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#164b3b]"
            />
          </div>

          {/* Payment Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
          >
            <option value="ALL">All Payment Status</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>

          {/* Payment Method Filter */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
          >
            <option value="ALL">All Payment Methods</option>
            <option value="COD">Cash on Delivery</option>
            <option value="ONLINE">Online</option>
          </select>

        </div>

        <p className="mt-3 text-xs text-slate-500">
          Showing {filteredPayments.length} of {totalPayments} payment records
        </p>

      </div>

      {/* Payment Transactions */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-800">
            Payment Transactions
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Payment details from customer orders
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2
              size={32}
              className="animate-spin text-[#164b3b]"
            />
          </div>
        ) : filteredPayments.length === 0 ? (

          /* Empty State */
          <div className="py-16 text-center">
            <CreditCard
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />

            <h3 className="font-bold text-slate-700">
              No payment records found
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Try changing your search or filters.
            </p>
          </div>

        ) : (

          /* Payments Table */
          <div className="overflow-x-auto">

            <table className="w-full min-w-237.5 text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment Method</th>
                  <th className="px-5 py-4">Payment Status</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredPayments.map((payment) => (
                  <tr
                    key={payment.order_id}
                    className="transition hover:bg-slate-50"
                  >

                    {/* Order ID */}
                    <td className="px-5 py-4">
                      <span className="font-bold text-slate-800">
                        #{payment.order_id}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {payment.customer_name || "Unknown"}
                      </p>

                      <p className="text-xs text-slate-400">
                        {payment.customer_email || "N/A"}
                      </p>
                    </td>

                    {/* Amount */}
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {formatCurrency(payment.total_amount)}
                    </td>

                    {/* Payment Method */}
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {payment.payment_method || "COD"}
                      </span>
                    </td>

                    {/* Payment Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                          payment.payment_status
                        )}`}
                      >
                        {payment.payment_status === "PAID" && (
                          <CheckCircle size={13} />
                        )}

                        {payment.payment_status === "PENDING" && (
                          <Clock size={13} />
                        )}

                        {payment.payment_status === "FAILED" && (
                          <XCircle size={13} />
                        )}

                        {payment.payment_status || "PENDING"}
                      </span>
                    </td>

                    {/* Order Status */}
                    <td className="px-5 py-4">
                      <span className="text-xs font-semibold text-slate-600">
                        {(payment.order_status || "N/A").replaceAll("_", " ")}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                      {formatDate(payment.created_at)}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
};

export default AdminPayments;
