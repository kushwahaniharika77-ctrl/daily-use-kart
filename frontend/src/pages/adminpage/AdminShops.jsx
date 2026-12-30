
import { useEffect, useState, useCallback, useRef } from "react";

import {
  Store,
  RefreshCw,
  MapPin,
  Phone,
  User,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

import api from "../../api/api";

const AdminShops = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all shops
  const fetchShops = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin/shops");

      if (res.data?.success) {
        setShops(res.data.data || []);
      } else {
        setError(res.data?.message || "Failed to fetch shops");
      }
    } catch (err) {
      console.error("Fetch Shops Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load shops"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Store latest fetch function
  const fetchShopsRef = useRef(fetchShops);

  useEffect(() => {
    fetchShopsRef.current = fetchShops;
  }, [fetchShops]);

  // Fetch shops on component mount
  useEffect(() => {
    fetchShopsRef.current();
  }, []);

  // Approval status styling
  const getApprovalStyle = (status) => {
    switch (status) {
      case "APPROVED":
        return {
          className: "bg-emerald-100 text-emerald-700",
          icon: CheckCircle,
          label: "Approved",
        };

      case "REJECTED":
        return {
          className: "bg-red-100 text-red-700",
          icon: XCircle,
          label: "Rejected",
        };

      case "PENDING":
      default:
        return {
          className: "bg-amber-100 text-amber-700",
          icon: Clock,
          label: "Pending",
        };
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            All Shops
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor all registered shops
          </p>
        </div>

        <button
          type="button"
          onClick={fetchShops}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103b2e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

        {/* Total Shops */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Total Shops
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            {shops.length}
          </h2>
        </div>

        {/* Approved Shops */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Approved
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-emerald-600">
            {
              shops.filter(
                (shop) =>
                  shop.approval_status === "APPROVED"
              ).length
            }
          </h2>
        </div>

        {/* Pending and Rejected */}
        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-1">
          <p className="text-xs font-medium text-slate-500">
            Pending / Rejected
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-amber-600">
            {
              shops.filter(
                (shop) =>
                  shop.approval_status !== "APPROVED"
              ).length
            }
          </h2>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16">
          <RefreshCw
            size={30}
            className="animate-spin text-[#164b3b]"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading shops...
          </p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle
            size={32}
            className="text-red-500"
          />

          <p className="mt-3 font-semibold text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchShops}
            className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && shops.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <Store
            size={42}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-3 font-bold text-slate-800">
            No Shops Found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            No shops have been registered yet.
          </p>
        </div>
      )}

      {/* Shop Cards */}
      {!loading && !error && shops.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {shops.map((shop) => {
            const approval = getApprovalStyle(
              shop.approval_status
            );

            const ApprovalIcon = approval.icon;

            const isOpen = Number(shop.is_open) === 1;

            return (
              <div
                key={shop.id}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >

                {/* Shop Header */}
                <div className="flex items-start justify-between gap-3">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
                    <Store size={23} />
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        isOpen
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {isOpen ? "Open" : "Closed"}
                    </span>

                    <span
                      className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${approval.className}`}
                    >
                      <ApprovalIcon size={13} />
                      {approval.label}
                    </span>

                  </div>
                </div>

                {/* Shop Information */}
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {shop.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Shop ID: #{shop.id}
                  </p>
                </div>

                {/* Description */}
                <p className="text-sm leading-6 text-slate-500">
                  {shop.description ||
                    "No description available"}
                </p>

                <div className="space-y-3 border-t border-slate-100 pt-4">

                  {/* Owner Name */}
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <User
                      size={16}
                      className="shrink-0 text-slate-400"
                    />

                    <span>
                      {shop.owner_name ||
                        "Owner unavailable"}
                    </span>
                  </div>

                  {/* Owner Email */}
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Mail
                      size={16}
                      className="shrink-0 text-slate-400"
                    />

                    <span className="break-all">
                      {shop.owner_email ||
                        "Email unavailable"}
                    </span>
                  </div>

                  {/* Shop Address */}
                  <div className="flex items-start gap-3 text-sm text-slate-600">
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />

                    <span>
                      {shop.address ||
                        "Location unavailable"}
                    </span>
                  </div>

                  {/* Shop Phone */}
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Phone
                      size={16}
                      className="shrink-0 text-slate-400"
                    />

                    <span>
                      {shop.phone ||
                        "Phone unavailable"}
                    </span>
                  </div>

                </div>
              </div>
            );
          })}

        </div>
      )}
    </div>
  );
};

export default AdminShops;
