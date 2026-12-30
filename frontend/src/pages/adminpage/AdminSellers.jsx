
import { useEffect, useState, useRef, useCallback } from "react";
import api from "../../api/api";

import {
  RefreshCw,
  LoaderCircle,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

const AdminSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch Sellers
  const fetchSellers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const res = await api.get("/admin/sellers");

      if (res.data?.success) {
        setSellers(res.data.data || []);
      } else {
        setError("Failed to fetch sellers.");
      }
    } catch (err) {
      console.error("Fetch Sellers Error:", err);

      setError(
        err.response?.data?.message || "Failed to fetch sellers."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial Fetch
  const fetchSellersRef = useRef(fetchSellers);

  useEffect(() => {
    fetchSellersRef.current = fetchSellers;
  }, [fetchSellers]);

  useEffect(() => {
    fetchSellersRef.current();
  }, []);

  // Approve / Reject Seller
  const handleStatusUpdate = async (shopId, status) => {
    const action = status === "APPROVED" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this seller?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(shopId);
      setError("");
      setSuccess("");

      const res = await api.patch(
        `/admin/sellers/${shopId}/status`,
        {
          approval_status: status,
        }
      );

      if (res.data?.success) {
        setSuccess(res.data.message || "Seller status updated successfully.");

        await fetchSellers(true);
      } else {
        setError("Failed to update seller status.");
      }
    } catch (err) {
      console.error("Seller Status Update Error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to update seller status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Status Badge
  const getStatusBadge = (status) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
            <CheckCircle size={14} />
            Approved
          </span>
        );

      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">
            <XCircle size={14} />
            Rejected
          </span>
        );

      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
            <Clock size={14} />
            Pending
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Sellers Directory
          </h1>

          <p className="text-xs text-slate-500">
            Approve and verify platform sellers
          </p>
        </div>

        <button
          onClick={() => fetchSellers(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* Seller Count */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">
          Total Registered Sellers
        </p>

        <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
          {sellers.length}
        </h2>
      </div>

      {/* Sellers Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-slate-500">
            <LoaderCircle
              className="animate-spin text-[#164b3b]"
            />
            Loading sellers...
          </div>
        ) : sellers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No sellers found.
          </div>
        ) : (

          <table className="w-full min-w-[750px] text-left text-sm text-slate-700">

            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Seller ID</th>
                <th className="px-5 py-3">Store Name</th>
                <th className="px-5 py-3">Owner</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {sellers.map((s) => (
                <tr
                  key={s.id}
                  className="transition hover:bg-emerald-50/40"
                >

                  <td className="px-5 py-3 font-bold">
                    #{s.id}
                  </td>

                  <td className="px-5 py-3 font-semibold text-slate-900">
                    {s.shop_name}
                  </td>

                  <td className="px-5 py-3">
                    <div>{s.owner_name}</div>
                    <div className="text-xs text-slate-400">
                      {s.owner_email}
                    </div>
                  </td>

                  <td className="px-5 py-3">
                    {getStatusBadge(s.approval_status)}
                  </td>

                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">

                      {/* Approve */}
                      <button
                        onClick={() =>
                          handleStatusUpdate(s.id, "APPROVED")
                        }
                        disabled={
                          updatingId === s.id ||
                          s.approval_status === "APPROVED"
                        }
                        title="Approve Seller"
                        className="rounded-lg bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {updatingId === s.id ? (
                          <LoaderCircle
                            size={18}
                            className="animate-spin"
                          />
                        ) : (
                          <CheckCircle size={18} />
                        )}
                      </button>

                      {/* Reject */}
                      <button
                        onClick={() =>
                          handleStatusUpdate(s.id, "REJECTED")
                        }
                        disabled={
                          updatingId === s.id ||
                          s.approval_status === "REJECTED"
                        }
                        title="Reject Seller"
                        className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <XCircle size={18} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>
          </table>
        )}
      </div>

    </div>
  );
};

export default AdminSellers;
