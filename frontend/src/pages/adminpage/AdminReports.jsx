
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Download,
  RefreshCw,
  Wallet,
  Package,
  Users,
  ShoppingBag,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Clock,
  XCircle,
  CreditCard,
  CalendarDays,
} from "lucide-react";

import api from "../../api/api";

const reportTypes = [
  {
    id: "financial",
    title: "Financial Report",
    description: "Payment, revenue and transaction details",
    icon: Wallet,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    id: "inventory",
    title: "Inventory Report",
    description: "Products, stock and shop details",
    icon: Package,
    color: "bg-blue-50 text-blue-700",
  },
  {
    id: "users",
    title: "Users Report",
    description: "Registered users and their roles",
    icon: Users,
    color: "bg-purple-50 text-purple-700",
  },
  {
    id: "orders",
    title: "Orders Report",
    description: "Order status and payment information",
    icon: ShoppingBag,
    color: "bg-orange-50 text-orange-700",
  },
];

const initialReports = {
  financial: [],
  inventory: [],
  users: [],
  orders: [],
};

const currency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const getDateKey = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getToday = () => getDateKey(new Date());

const AdminReports = () => {
  const [reports, setReports] = useState(initialReports);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");

  const [period, setPeriod] = useState("30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const getReportData = async () => {
    const [
      financialResponse,
      inventoryResponse,
      usersResponse,
      ordersResponse,
    ] = await Promise.all([
      api.get("/admin/payments"),
      api.get("/admin/inventory"),
      api.get("/admin/users"),
      api.get("/admin/orders"),
    ]);

    return {
      financial: financialResponse.data.data || [],
      inventory: inventoryResponse.data.data || [],
      users: usersResponse.data.data || [],
      orders: ordersResponse.data.data || [],
    };
  };

  useEffect(() => {
    let isMounted = true;

    const loadReports = async () => {
      try {
        const data = await getReportData();

        if (isMounted) {
          setReports(data);
          setError("");
        }
      } catch (err) {
        console.error("Admin Reports Error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load reports. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadReports();

    return () => {
      isMounted = false;
    };
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getReportData();
      setReports(data);
    } catch (err) {
      console.error("Admin Reports Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Filter financial records according to selected date range
  const filteredFinancial = useMemo(() => {
    const today = getToday();

    return reports.financial.filter((item) => {
      const recordDate = getDateKey(item.created_at);

      if (!recordDate) return false;

      if (period === "all") return true;

      if (period === "custom") {
        if (startDate && recordDate < startDate) return false;
        if (endDate && recordDate > endDate) return false;

        return true;
      }

      if (period === "today") {
        return recordDate === today;
      }

      const days = Number(period);
      const cutoff = new Date();

      cutoff.setDate(cutoff.getDate() - (days - 1));

      return recordDate >= getDateKey(cutoff) && recordDate <= today;
    });
  }, [reports.financial, period, startDate, endDate]);

  // Calculate financial statistics
  const financialSummary = useMemo(() => {
    const summary = {
      totalTransactions: filteredFinancial.length,
      paidAmount: 0,
      pendingAmount: 0,
      failedAmount: 0,
      paidCount: 0,
      pendingCount: 0,
      failedCount: 0,
      codAmount: 0,
      onlineAmount: 0,
      codCount: 0,
      onlineCount: 0,
    };

    filteredFinancial.forEach((item) => {
      const amount = Number(item.total_amount) || 0;
      const status = String(item.payment_status || "").toUpperCase();
      const method = String(item.payment_method || "").toUpperCase();

      if (status === "PAID") {
        summary.paidAmount += amount;
        summary.paidCount += 1;
      } else if (status === "PENDING") {
        summary.pendingAmount += amount;
        summary.pendingCount += 1;
      } else if (status === "FAILED") {
        summary.failedAmount += amount;
        summary.failedCount += 1;
      }

      if (method === "COD") {
        summary.codAmount += amount;
        summary.codCount += 1;
      } else if (method === "ONLINE") {
        summary.onlineAmount += amount;
        summary.onlineCount += 1;
      }
    });

    const averageOrderValue =
      summary.paidCount > 0
        ? summary.paidAmount / summary.paidCount
        : 0;

    return {
      ...summary,
      averageOrderValue,
    };
  }, [filteredFinancial]);

  // Last seven days revenue chart
  const revenueTrend = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const key = getDateKey(date);

      days.push({
        key,
        label: date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        revenue: 0,
      });
    }

    const dailyRevenue = {};

    filteredFinancial.forEach((item) => {
      if (String(item.payment_status).toUpperCase() !== "PAID") {
        return;
      }

      const key = getDateKey(item.created_at);

      dailyRevenue[key] =
        (dailyRevenue[key] || 0) +
        (Number(item.total_amount) || 0);
    });

    return days.map((day) => ({
      ...day,
      revenue: dailyRevenue[day.key] || 0,
    }));
  }, [filteredFinancial]);

  const maxRevenue = Math.max(
    1,
    ...revenueTrend.map((item) => item.revenue)
  );

  // CSV converter
  const convertToCSV = (rows) => {
    if (!rows.length) return "";

    const headers = Object.keys(rows[0]);

    const escapeCSV = (value) => {
      if (value === null || value === undefined) {
        return '""';
      }

      const formattedValue =
        typeof value === "object"
          ? JSON.stringify(value)
          : String(value);

      return `"${formattedValue.replace(/"/g, '""')}"`;
    };

    const csvRows = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        headers.map((header) => escapeCSV(row[header])).join(",")
      ),
    ];

    return csvRows.join("\n");
  };

  const downloadReport = (reportId) => {
    try {
      setError("");

      const rows =
        reportId === "financial"
          ? filteredFinancial
          : reports[reportId];

      if (!rows || rows.length === 0) {
        setError("No data available for this report.");
        return;
      }

      setDownloading(reportId);

      const csvContent = convertToCSV(rows);

      const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const date = getToday();

      link.href = url;
      link.download = `dailyusekart-${reportId}-report-${date}.csv`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Report Download Error:", err);
      setError("Unable to download report.");
    } finally {
      setDownloading("");
    }
  };

  const summaryCards = [
    {
      title: "Total Transactions",
      value: financialSummary.totalTransactions.toLocaleString("en-IN"),
      icon: CreditCard,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Paid Revenue",
      value: currency(financialSummary.paidAmount),
      icon: Wallet,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Pending Payments",
      value: currency(financialSummary.pendingAmount),
      icon: Clock,
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Failed Payments",
      value: currency(financialSummary.failedAmount),
      icon: XCircle,
      color: "bg-red-50 text-red-700",
    },
  ];

  const reportSummary = [
    {
      title: "Inventory Items",
      value: reports.inventory.length,
      icon: Package,
      color: "text-blue-700 bg-blue-50",
    },
    {
      title: "Registered Users",
      value: reports.users.length,
      icon: Users,
      color: "text-purple-700 bg-purple-50",
    },
    {
      title: "Total Orders",
      value: reports.orders.length,
      icon: ShoppingBag,
      color: "text-orange-700 bg-orange-50",
    },
  ];

  return (
    <div className="min-h-screen space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <FileText size={22} />
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              System Reports
            </h1>

            <p className="text-xs text-slate-500">
              Financial, inventory, users and orders reporting
            </p>
          </div>
        </div>

        <button
          onClick={fetchReports}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Reports
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Financial Report */}
      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Financial Report
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Revenue and payment performance from platform transactions
          </p>
        </div>

        {/* Date Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <CalendarDays size={18} className="text-[#164b3b]" />
            <h3 className="font-bold text-slate-800">
              Filter Financial Records
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "Today", value: "today" },
              { label: "Last 7 Days", value: "7" },
              { label: "Last 30 Days", value: "30" },
              { label: "All Time", value: "all" },
              { label: "Custom Range", value: "custom" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setPeriod(option.value)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  period === option.value
                    ? "bg-[#164b3b] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {period === "custom" && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate || getToday()}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#164b3b]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  max={getToday()}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#164b3b]"
                />
              </div>
            </div>
          )}

          <p className="mt-3 text-xs text-slate-500">
            Showing {filteredFinancial.length.toLocaleString("en-IN")} financial records
          </p>
        </div>

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {item.title}
                    </p>
                    <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                      {loading ? "..." : item.value}
                    </h3>
                  </div>

                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={21} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Revenue and Average Order Value */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Average Paid Order Value
            </p>
            <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
              {loading ? "..." : currency(financialSummary.averageOrderValue)}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Based on {financialSummary.paidCount} paid transactions
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Paid Transactions
            </p>
            <h3 className="mt-2 text-2xl font-extrabold text-emerald-700">
              {loading ? "..." : financialSummary.paidCount.toLocaleString("en-IN")}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Successfully paid transactions in selected period
            </p>
          </div>
        </div>

        {/* Payment Method Breakdown */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Wallet size={19} className="text-emerald-700" />
              <h3 className="font-bold text-slate-800">
                Cash on Delivery
              </h3>
            </div>

            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">
              {currency(financialSummary.codAmount)}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {financialSummary.codCount} COD transactions
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <CreditCard size={19} className="text-blue-700" />
              <h3 className="font-bold text-slate-800">
                Online Payments
              </h3>
            </div>

            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">
              {currency(financialSummary.onlineAmount)}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {financialSummary.onlineCount} Online transactions
            </p>
          </div>
        </div>

        {/* Revenue Trend */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-800">
                Daily Revenue Trend
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Paid revenue over the last 7 days
              </p>
            </div>

            <span className="text-xs font-semibold text-emerald-700">
              <TrendingUp size={15} className="mr-1 inline" />
              Revenue Overview
            </span>
          </div>

          <div className="grid grid-cols-7 items-end gap-2">
            {revenueTrend.map((day) => (
              <div key={day.key} className="flex min-w-0 flex-col items-center gap-2">
                <span className="text-center text-[10px] font-semibold text-slate-600 sm:text-xs">
                  {currency(day.revenue)}
                </span>

                <div className="flex h-32 w-full items-end justify-center rounded-t-lg bg-slate-50">
                  <div
                    className="w-full max-w-10 rounded-t-lg bg-emerald-600 transition-all"
                    style={{
                      height: `${Math.max(
                        day.revenue > 0 ? 5 : 0,
                        (day.revenue / maxRevenue) * 100
                      )}%`,
                    }}
                  />
                </div>

                <span className="text-[10px] text-slate-500 sm:text-xs">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Export Financial */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-emerald-900">
              Export Financial Report
            </h3>
            <p className="mt-1 text-xs text-emerald-800">
              Download financial records for the selected date range.
            </p>
          </div>

          <button
            onClick={() => downloadReport("financial")}
            disabled={loading || downloading === "financial" || filteredFinancial.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#103a2e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {downloading === "financial" ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            Export Financial CSV
          </button>
        </div>
      </section>

      {/* Other Report Summary */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Other Report Summaries
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Overview of inventory, users and orders
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {reportSummary.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{item.title}</p>
                    <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                      {loading ? "..." : item.value.toLocaleString("en-IN")}
                    </h3>
                  </div>

                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={21} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Available Reports */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Available Reports
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Download inventory, users and orders data in CSV format
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <RefreshCw size={28} className="mx-auto animate-spin text-[#164b3b]" />
            <p className="mt-3 text-sm text-slate-500">
              Loading reports...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {reportTypes
              .filter((report) => report.id !== "financial")
              .map((report) => {
                const Icon = report.icon;
                const count = reports[report.id].length;
                const isDownloading = downloading === report.id;

                return (
                  <div
                    key={report.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${report.color}`}>
                          <Icon size={22} />
                        </span>

                        <div>
                          <h3 className="font-bold text-slate-900">
                            {report.title}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {report.description}
                          </p>

                          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-slate-600">
                            <CheckCircle size={13} className="text-emerald-600" />
                            {count.toLocaleString("en-IN")} records available
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => downloadReport(report.id)}
                        disabled={isDownloading || count === 0}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#103a2e] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDownloading ? (
                          <RefreshCw size={16} className="animate-spin" />
                        ) : (
                          <Download size={16} />
                        )}

                        {isDownloading ? "Preparing..." : "Export CSV"}
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      {/* Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-slate-800">
          Report Information
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Financial revenue is calculated using PAID transactions.
          Pending and failed amounts are displayed separately.
          Date filters apply to financial records. Other reports show
          the currently available platform records. CSV files can be
          opened in Microsoft Excel or Google Sheets.
        </p>
      </div>
    </div>
  );
};

export default AdminReports;
