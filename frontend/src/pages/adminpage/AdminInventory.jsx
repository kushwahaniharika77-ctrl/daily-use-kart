
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Boxes,
  Package,
  AlertTriangle,
  XCircle,
  CheckCircle,
  Search,
  RefreshCw,
  Store,
  IndianRupee,
  Layers,
} from "lucide-react";

import api from "../../api/api";

const AdminInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("ALL");

  // Fetch Global Inventory
  const fetchInventory = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/inventory");

      if (response.data.success) {
        setInventory(response.data.data || []);
      } else {
        setError(
          response.data.message || "Unable to fetch inventory."
        );
      }
    } catch (err) {
      console.error("Inventory fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load inventory. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial Inventory Fetch
  useEffect(() => {
    const controller = new AbortController();

    const loadInventory = async () => {
      try {
        setError("");

        const response = await api.get("/admin/inventory", {
          signal: controller.signal,
        });

        if (response.data.success) {
          setInventory(response.data.data || []);
        } else {
          setError(
            response.data.message || "Unable to fetch inventory."
          );
        }
      } catch (err) {
        if (
          err.name !== "CanceledError" &&
          err.name !== "AbortError"
        ) {
          console.error("Inventory fetch error:", err);

          setError(
            err.response?.data?.message ||
              "Failed to load inventory. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadInventory();

    return () => controller.abort();
  }, []);

  // Inventory Statistics
  const stats = useMemo(() => {
    return {
      total: inventory.length,

      inStock: inventory.filter(
        (item) => item.stock_status === "IN_STOCK"
      ).length,

      lowStock: inventory.filter(
        (item) => item.stock_status === "LOW_STOCK"
      ).length,

      outOfStock: inventory.filter(
        (item) => item.stock_status === "OUT_OF_STOCK"
      ).length,
    };
  }, [inventory]);

  // Search and Status Filter
  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        item.product_name?.toLowerCase().includes(searchText) ||
        item.shop_name?.toLowerCase().includes(searchText) ||
        item.category_name?.toLowerCase().includes(searchText) ||
        String(item.product_id).includes(searchText);

      const matchesStatus =
        activeStatus === "ALL" ||
        item.stock_status === activeStatus;

      return matchesSearch && matchesStatus;
    });
  }, [inventory, search, activeStatus]);

  // Stock Status Styling
  const statusStyle = (status) => {
    switch (status) {
      case "IN_STOCK":
        return "bg-emerald-50 text-emerald-700";

      case "LOW_STOCK":
        return "bg-amber-50 text-amber-700";

      case "OUT_OF_STOCK":
        return "bg-red-50 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  // Stock Status Label
  const statusLabel = (status) => {
    switch (status) {
      case "IN_STOCK":
        return "In Stock";

      case "LOW_STOCK":
        return "Low Stock";

      case "OUT_OF_STOCK":
        return "Out of Stock";

      default:
        return "Unknown";
    }
  };

  // Statistics Cards
  const statCards = [
    {
      title: "Total Products",
      value: stats.total,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "In Stock",
      value: stats.inStock,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Low Stock",
      value: stats.lowStock,
      icon: AlertTriangle,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Out of Stock",
      value: stats.outOfStock,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <Boxes size={24} />
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Global Inventory
            </h1>

            <p className="text-xs text-slate-500 sm:text-sm">
              Monitor stock levels across all shops
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchInventory(true)}
          disabled={loading || refreshing}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#103a2e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                    {loading ? "..." : card.value}
                  </h2>
                </div>

                <span
                  className={`rounded-xl p-3 ${card.bg} ${card.color}`}
                >
                  <Icon size={23} />
                </span>

              </div>
            </div>
          );
        })}

      </div>

      {/* Inventory Products */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <h2 className="font-bold text-slate-900">
              Inventory Products
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              All products registered across shops
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search product or shop..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#164b3b] sm:w-64"
              />
            </div>

            <select
              value={activeStatus}
              onChange={(e) => setActiveStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#164b3b]"
            >
              <option value="ALL">All Status</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>

          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <RefreshCw
              size={30}
              className="animate-spin text-[#164b3b]"
            />

            <p className="text-sm text-slate-500">
              Loading inventory...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <AlertTriangle size={35} className="text-red-500" />

            <p className="text-sm font-semibold text-red-600">
              {error}
            </p>

            <button
              onClick={() => fetchInventory()}
              className="rounded-lg bg-[#164b3b] px-4 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty Inventory */}
        {!loading && !error && inventory.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Boxes size={42} className="text-slate-300" />

            <h3 className="font-bold text-slate-700">
              No Inventory Found
            </h3>

            <p className="text-sm text-slate-500">
              No products are currently available in the database.
            </p>
          </div>
        )}

        {/* No Search Results */}
        {!loading &&
          !error &&
          inventory.length > 0 &&
          filteredInventory.length === 0 && (
            <div className="py-14 text-center">
              <Search
                size={35}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 font-semibold text-slate-700">
                No matching products found
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Try another search or stock filter.
              </p>
            </div>
          )}

        {/* Inventory Table and Cards */}
        {!loading && !error && filteredInventory.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">

                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Shop</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Quantity</th>
                    <th className="px-5 py-4">Stock Limit</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {filteredInventory.map((item) => (
                    <tr
                      key={item.product_id}
                      className="transition hover:bg-slate-50"
                    >

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {item.product_name}
                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          ID: #{item.product_id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-700">
                          <Store size={16} className="text-slate-400" />
                          {item.shop_name || "N/A"}
                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          Owner: {item.owner_name || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.category_name || "Uncategorized"}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                        <span className="inline-flex items-center">
                          <IndianRupee size={13} />
                          {Number(item.price || 0).toLocaleString("en-IN")}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-800">
                          {item.quantity ?? 0}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.low_stock_limit ?? 5}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(item.stock_status)}`}
                        >
                          {statusLabel(item.stock_status)}
                        </span>
                      </td>

                    </tr>
                  ))}

                </tbody>
              </table>
            </div>

            {/* Mobile and Tablet Cards */}
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:hidden">

              {filteredInventory.map((item) => (
                <div
                  key={item.product_id}
                  className="rounded-xl border border-slate-200 p-4"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-800">
                        {item.product_name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        Product ID: #{item.product_id}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(item.stock_status)}`}
                    >
                      {statusLabel(item.stock_status)}
                    </span>

                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">

                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Shop</span>
                      <span className="text-right font-medium text-slate-800">
                        {item.shop_name || "N/A"}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Owner</span>
                      <span className="text-right text-slate-700">
                        {item.owner_name || "N/A"}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Category</span>
                      <span className="text-right text-slate-700">
                        {item.category_name || "Uncategorized"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500">Price</span>
                      <span className="font-semibold text-slate-800">
                        ₹{Number(item.price || 0).toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500">Available Stock</span>
                      <span className="font-bold text-slate-800">
                        {item.quantity ?? 0}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500">Low Stock Limit</span>
                      <span className="text-slate-700">
                        {item.low_stock_limit ?? 5}
                      </span>
                    </div>

                  </div>
                </div>
              ))}

            </div>
          </>
        )}

        {/* Footer */}
        {!loading && !error && inventory.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-5">

            <p>
              Showing {filteredInventory.length} of {inventory.length} products
            </p>

            <p className="flex items-center gap-1">
              <Layers size={14} />
              Global Inventory Overview
            </p>

          </div>
        )}

      </div>
    </div>
  );
};

export default AdminInventory;
