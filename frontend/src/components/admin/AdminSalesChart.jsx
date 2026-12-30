
import { useEffect, useMemo, useState } from "react";
import { TrendingUp,  AlertCircle } from "lucide-react";
import api from "../../api/api";

const PERIODS = ["Daily", "Weekly", "Monthly"];

const getDateKey = (date) => {
  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return "";

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getWeekStart = (date) => {
  const d = new Date(date);
  const day = d.getDay();

  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  d.setHours(0, 0, 0, 0);

  return getDateKey(d);
};

const formatLabel = (date, period) => {
  const d = new Date(`${date}T00:00:00`);

  if (period === "Daily") {
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  }

  if (period === "Weekly") {
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  }

  return d.toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });
};

const AdminSalesChart = () => {
  const [sales, setSales] = useState([]);
  const [period, setPeriod] = useState("Daily");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchSales = async () => {
      try {
        const response = await api.get("/analytics/sales");

        if (!isMounted) return;

        if (response.data.success) {
          setSales(Array.isArray(response.data.data)
            ? response.data.data
            : []);
        } else {
          setError("Unable to fetch sales data.");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Failed to load sales analytics."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSales();

    return () => {
      isMounted = false;
    };
  }, []);

  const chartData = useMemo(() => {
    const grouped = {};

    sales.forEach((item) => {
      const date = getDateKey(item.date);
      if (!date) return;

      let key = date;

      if (period === "Weekly") {
        key = getWeekStart(date);
      }

      if (period === "Monthly") {
        key = date.slice(0, 7);
      }

      if (!grouped[key]) {
        grouped[key] = {
          date: key,
          totalSales: 0,
          totalOrders: 0,
        };
      }

      grouped[key].totalSales += Number(item.totalSales) || 0;
      grouped[key].totalOrders += Number(item.totalOrders) || 0;
    });

    return Object.values(grouped)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(period === "Daily" ? -7 : period === "Weekly" ? -7 : -6)
      .map((item) => ({
        ...item,
        label: formatLabel(
          period === "Monthly" ? `${item.date}-01` : item.date,
          period
        ),
      }));
  }, [sales, period]);

  const maxSales = Math.max(
    ...chartData.map((item) => item.totalSales),
    0
  );

  const totalSales = chartData.reduce(
    (sum, item) => sum + item.totalSales,
    0
  );

  const totalOrders = chartData.reduce(
    (sum, item) => sum + item.totalOrders,
    0
  );

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm animate-pulse">
        <div className="h-6 w-40 bg-slate-200 rounded mb-6" />
        <div className="h-64 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-6">
        <div className="flex items-center gap-2 text-red-500">
          <AlertCircle size={20} />
          <p className="font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <TrendingUp size={20} />
            </div>

            <h2 className="text-lg font-bold text-slate-800">
              Sales Overview
            </h2>
          </div>

          <p className="text-sm text-slate-400 mt-2">
            Actual sales performance
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
          {PERIODS.map((item) => (
            <button
              key={item}
              onClick={() => setPeriod(item)}
              className={`px-3 py-2 text-xs sm:text-sm rounded-lg font-medium transition ${
                period === item
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 mt-6 mb-8">

        <div>
          <p className="text-xs text-slate-400">
            Total Sales
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mt-1">
            ₹{totalSales.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
          </h3>
        </div>

        <div>
          <p className="text-xs text-slate-400">
            Total Orders
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mt-1">
            {totalOrders}
          </h3>
        </div>

      </div>

      {/* Chart */}
      {chartData.length === 0 ? (
        <div className="h-52 flex flex-col items-center justify-center text-center">
          <TrendingUp size={35} className="text-slate-300 mb-3" />

          <p className="font-semibold text-slate-600">
            No sales data available
          </p>

          <p className="text-xs text-slate-400 mt-1">
            Sales information will appear here when orders are recorded.
          </p>
        </div>
      ) : (
        <div className="w-full">

          <div className="flex items-end justify-between gap-3 h-52 sm:h-64 border-b border-slate-100">

            {chartData.map((item, ) => {
              const height = maxSales > 0
                ? (item.totalSales / maxSales) * 100
                : 0;

              return (
                <div
                  key={item.date}
                  className="flex-1 min-w-0 h-full flex flex-col justify-end items-center group"
                >

                  <div className="text-[10px] sm:text-xs text-slate-500 mb-2 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                    ₹{item.totalSales.toLocaleString("en-IN")}
                  </div>

                  <div
                    className="w-full max-w-12 rounded-t-lg bg-indigo-500 hover:bg-indigo-600 transition-all duration-300 relative"
                    style={{
                      height: `${Math.max(height, 2)}%`,
                    }}
                    title={`Sales: ₹${item.totalSales.toLocaleString("en-IN")} | Orders: ${item.totalOrders}`}
                  />

                  <span className="absolute" />
                </div>
              );
            })}

          </div>

          {/* Labels */}
          <div className="flex gap-3 mt-3">
            {chartData.map((item) => (
              <div
                key={item.date}
                className="flex-1 min-w-0 text-center"
              >
                <span className="text-[10px] sm:text-xs text-slate-500">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-indigo-500" />
          <span className="text-xs text-slate-500">
            Sales Revenue
          </span>
        </div>

        <span className="text-xs text-slate-400">
          {period} View
        </span>

      </div>

    </div>
  );
};

export default AdminSalesChart;
