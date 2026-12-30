
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Bike,
  RefreshCw,
  UserRound,
  Package,
  AlertCircle,
} from "lucide-react";

import api from "../../api/api";

const AdminDelivery = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [riders, setRiders] = useState([]);
  const [selectedRiders, setSelectedRiders] = useState({});

  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Update Delivery and Rider Data
  const updateDeliveryData = (deliveryData, riderData) => {
    setDeliveries(deliveryData);
    setRiders(riderData);

    const selections = {};

    deliveryData.forEach((delivery) => {
      selections[delivery.id] =
        delivery.rider_id == null
          ? ""
          : String(delivery.rider_id);
    });

    setSelectedRiders(selections);
  };

  // Fetch Data for Refresh
  const fetchDeliveryData = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const [deliveryRes, riderRes] = await Promise.all([
        api.get("/deliveries"),
        api.get("/admin/riders"),
      ]);

      const deliveryData = deliveryRes.data?.data || [];
      const riderData = riderRes.data?.data || [];

      updateDeliveryData(deliveryData, riderData);
    } catch (err) {
      console.error("Admin Delivery Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load delivery information."
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial Data Fetch
  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        const [deliveryRes, riderRes] = await Promise.all([
          api.get("/deliveries"),
          api.get("/admin/riders"),
        ]);

        if (ignore) return;

        const deliveryData = deliveryRes.data?.data || [];
        const riderData = riderRes.data?.data || [];

        updateDeliveryData(deliveryData, riderData);
      } catch (err) {
        if (!ignore) {
          console.error("Admin Delivery Error:", err);

          setError(
            err.response?.data?.message ||
              "Unable to load delivery information."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  // Handle Rider Selection
  const handleRiderChange = (deliveryId, riderId) => {
    setSelectedRiders((prev) => ({
      ...prev,
      [deliveryId]: riderId,
    }));
  };

  // Assign or Remove Rider
  const handleAssignRider = async (deliveryId) => {
    const selectedRiderId = selectedRiders[deliveryId];

    if (selectedRiderId === undefined) return;

    try {
      setAssigningId(deliveryId);
      setError("");
      setSuccess("");

      await api.patch(
        `/deliveries/${deliveryId}/assign-rider`,
        {
          rider_id:
            selectedRiderId === ""
              ? null
              : Number(selectedRiderId),
        }
      );

      setSuccess("Rider assignment updated successfully.");

      await fetchDeliveryData();
    } catch (err) {
      console.error("Assign Rider Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update rider assignment."
      );
    } finally {
      setAssigningId(null);
    }
  };

  // Status Styling
  const getStatusStyle = (status) => {
    const styles = {
      ASSIGNED: "bg-blue-50 text-blue-700",
      PICKED_UP: "bg-amber-50 text-amber-700",
      OUT_FOR_DELIVERY: "bg-purple-50 text-purple-700",
      DELIVERED: "bg-emerald-50 text-emerald-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  // Format Status
  const formatStatus = (status) => {
    return status?.replaceAll("_", " ") || "UNKNOWN";
  };

  // Statistics
  const assignedCount = deliveries.filter(
    (item) => item.rider_id != null
  ).length;

  const unassignedCount = deliveries.filter(
    (item) => item.rider_id == null
  ).length;

  const deliveredCount = deliveries.filter(
    (item) => item.status === "DELIVERED"
  ).length;

  return (
    <div className="space-y-5 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <ShieldCheck size={22} />
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Delivery Management
            </h1>

            <p className="text-xs text-slate-500">
              Manage deliveries and assign delivery riders
            </p>
          </div>
        </div>

        <button
          onClick={fetchDeliveryData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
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
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Deliveries"
          value={deliveries.length}
          icon={Package}
        />

        <StatCard
          title="Assigned"
          value={assignedCount}
          icon={Bike}
        />

        <StatCard
          title="Unassigned"
          value={unassignedCount}
          icon={UserRound}
        />

        <StatCard
          title="Delivered"
          value={deliveredCount}
          icon={ShieldCheck}
        />
      </div>

      {/* Delivery List */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            All Deliveries
          </h2>

          <p className="text-xs text-slate-500">
            Assign riders to pending deliveries
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <RefreshCw
              size={25}
              className="mx-auto animate-spin text-[#164b3b]"
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading deliveries...
            </p>
          </div>
        ) : deliveries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <Package
              size={32}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 font-semibold text-slate-700">
              No deliveries found
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Delivery records will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {deliveries.map((delivery) => {
              const canAssign =
                delivery.status === "ASSIGNED";

              return (
                <div
                  key={delivery.id}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  {/* Delivery Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        Delivery ID
                      </p>

                      <h3 className="font-bold text-slate-900">
                        #{delivery.id}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                        delivery.status
                      )}`}
                    >
                      {formatStatus(delivery.status)}
                    </span>
                  </div>

                  {/* Order Information */}
                  <div className="grid grid-cols-2 gap-3">
                    <InfoItem
                      label="Order ID"
                      value={`#${delivery.order_id}`}
                    />

                    <InfoItem
                      label="Order Amount"
                      value={
                        delivery.order_amount != null
                          ? `₹${delivery.order_amount}`
                          : "Not available"
                      }
                    />

                    <InfoItem
                      label="Payment"
                      value={delivery.payment_method || "N/A"}
                    />

                    <InfoItem
                      label="Order Status"
                      value={formatStatus(delivery.order_status)}
                    />
                  </div>

                  {/* Assigned Rider */}
                  <div className="flex items-start gap-2 border-t border-slate-100 pt-3">
                    <UserRound
                      size={17}
                      className="mt-0.5 text-slate-400"
                    />

                    <div>
                      <p className="text-xs text-slate-400">
                        Assigned Rider
                      </p>

                      <p className="text-sm font-semibold text-slate-800">
                        {delivery.rider_name || "No rider assigned"}
                      </p>

                      {delivery.rider_phone && (
                        <p className="text-xs text-slate-500">
                          {delivery.rider_phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Rider Assignment */}
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <label
                      htmlFor={`rider-${delivery.id}`}
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Assign Delivery Rider
                    </label>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select
                        id={`rider-${delivery.id}`}
                        value={selectedRiders[delivery.id] ?? ""}
                        onChange={(e) =>
                          handleRiderChange(
                            delivery.id,
                            e.target.value
                          )
                        }
                        disabled={
                          !canAssign ||
                          assigningId === delivery.id
                        }
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#164b3b] disabled:bg-slate-100"
                      >
                        <option
                          key={`unassigned-${delivery.id}`}
                          value=""
                        >
                          Unassigned
                        </option>

                        {riders.map((rider) => (
                          <option
                            key={rider.rider_id}
                            value={String(rider.rider_id)}
                          >
                            {rider.name} ({rider.phone})
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() =>
                          handleAssignRider(delivery.id)
                        }
                        disabled={
                          !canAssign ||
                          assigningId === delivery.id ||
                          String(delivery.rider_id ?? "") ===
                            (selectedRiders[delivery.id] ?? "")
                        }
                        className="rounded-xl bg-[#164b3b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103b2f] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        {assigningId === delivery.id
                          ? "Saving..."
                          : "Save"}
                      </button>
                    </div>

                    {!canAssign && (
                      <p className="text-xs text-slate-500">
                        Rider assignment is locked after delivery pickup.
                      </p>
                    )}

                    {canAssign && riders.length === 0 && (
                      <p className="text-xs text-amber-600">
                        No riders are available.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Statistics Card
const StatCard = ({ title, value, icon: Icon }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500">
          {title}
        </p>

        <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
          {value}
        </h3>
      </div>

      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
        <Icon size={20} />
      </span>
    </div>
  </div>
);

// Information Item
const InfoItem = ({ label, value }) => (
  <div>
    <p className="text-xs text-slate-400">
      {label}
    </p>

    <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-700">
      {value}
    </p>
  </div>
);

export default AdminDelivery;
