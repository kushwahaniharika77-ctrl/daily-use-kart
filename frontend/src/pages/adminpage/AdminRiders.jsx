
import { useState, useEffect } from "react";

import {
  Bike,
  Mail,
  Phone,
  Users,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import api from "../../api/api";

const AdminRiders = () => {
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Riders Manually (Refresh Button)
  const fetchRiders = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin/riders");

      setRiders(res.data?.data || []);
    } catch (err) {
      console.error("Fetch Riders Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to fetch delivery riders"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial API Call
  useEffect(() => {
    let ignore = false;

    const loadRiders = async () => {
      try {
        const res = await api.get("/admin/riders");

        if (!ignore) {
          setRiders(res.data?.data || []);
          setError("");
        }
      } catch (err) {
        console.error("Fetch Riders Error:", err);

        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Failed to fetch delivery riders"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadRiders();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Delivery Riders
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage and view all registered delivery riders.
          </p>
        </div>

        <button
          onClick={fetchRiders}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103b2f] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Total Riders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Riders
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {riders.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
              <Users size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-[#164b3b]"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading riders...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle size={20} />

            <p className="font-semibold">{error}</p>
          </div>

          <button
            onClick={fetchRiders}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Riders List */}
      {!loading && !error && (
        <>
          {riders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <Bike
                size={40}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-3 font-bold text-slate-800">
                No Riders Found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                No delivery riders are registered yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {riders.map((rider) => (
                <div
                  key={rider.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* Rider Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
                      <Bike size={25} />
                    </div>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Rider
                    </span>
                  </div>

                  {/* Rider Details */}
                  <div className="mt-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      {rider.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Rider ID: #{rider.id}
                    </p>
                  </div>

                  {/* Contact Information */}
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone
                        size={16}
                        className="shrink-0 text-[#164b3b]"
                      />

                      <span>
                        {rider.phone || "Not available"}
                      </span>
                    </div>

                    <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
                      <Mail
                        size={16}
                        className="shrink-0 text-[#164b3b]"
                      />

                      <span className="truncate">
                        {rider.email || "Not available"}
                      </span>
                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}
        </>
      )}

    </div>
  );
};

export default AdminRiders;
