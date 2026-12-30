
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  Check,
  Truck,
  Home,
  Package,
  Clock,
  XCircle,
  ShoppingBag,
  MapPin,
  ShieldCheck,
  RefreshCw,
  CalendarDays,
  Phone,
  CreditCard,
  Receipt,
} from "lucide-react";
import api from "../api/api";

const ORDER_STEPS = [
  {
    status: "PLACED",
    label: "Order Placed",
    description: "We received your order.",
  },
  {
    status: "CONFIRMED",
    label: "Order Confirmed",
    description: "Your order has been confirmed.",
  },
  {
    status: "PREPARING",
    label: "Preparing Order",
    description: "Your items are being packed.",
  },
  {
    status: "PICKED_UP",
    label: "Picked Up",
    description: "Your package has been picked up.",
  },
  {
    status: "OUT_FOR_DELIVERY",
    label: "On the Way",
    description: "Your order is on its way.",
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    description: "Enjoy your purchase!",
  },
];

const TrackOrderPage = ({ onBack, order: initialOrder = null }) => {
  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchOrder = async () => {
      try {
        let targetOrderId = initialOrder?.id;

        if (!targetOrderId) {
          const userId = localStorage.getItem("userId");

          if (!userId) {
            if (!cancelled) {
              setOrder(null);
              setError("No user or order was found. Please sign in again.");
            }
            return;
          }

          const ordersResponse = await api.get(`/orders/user/${userId}`);
          const ordersResult = ordersResponse.data;
          const userOrders = ordersResult?.data;

          if (
            !ordersResult?.success ||
            !Array.isArray(userOrders) ||
            userOrders.length === 0
          ) {
            if (!cancelled) {
              setOrder(null);
              setError("No orders were found for your account.");
            }
            return;
          }

          targetOrderId = userOrders[0].id;
        }

        const response = await api.get(`/orders/${targetOrderId}`);
        const result = response.data;

        if (result?.success && result?.data && !cancelled) {
          setOrder(result.data);
          setError("");
        } else if (!cancelled) {
          setError(result?.message || "Unable to load order details.");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load order details. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    const intervalId = setInterval(() => {
      fetchOrder();
    }, 15000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [initialOrder?.id]);

  const activeOrder = order || initialOrder;
  const orderId = activeOrder?.id;

  const status = String(activeOrder?.status || "PLACED").toUpperCase();
  const cancelledOrder = status === "CANCELLED";

  const currentStep = ORDER_STEPS.findIndex(
    (step) => step.status === status
  );

  const items = Array.isArray(activeOrder?.items)
    ? activeOrder.items
    : [];

  // Supports common address object names from the API.
  const address =
    activeOrder?.address ||
    activeOrder?.delivery_address ||
    activeOrder?.shipping_address ||
    null;

  const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

  const getItemName = (item) =>
    item.product_name || item.name || item.product?.name || "Product";

  const getItemImage = (item) =>
    item.product_image ||
    item.image ||
    item.product?.image ||
    "https://placehold.co/120x120?text=Product";

  const getItemPrice = (item) =>
    Number(item.price || 0) * Number(item.quantity || 1);

  const getOrderDate = () => {
    const dateValue =
      activeOrder?.created_at ||
      activeOrder?.order_date ||
      activeOrder?.createdAt;

    if (!dateValue) return "Date not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date not available";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const refreshOrder = async () => {
    if (!orderId) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/orders/${orderId}`);

      if (response.data?.success && response.data?.data) {
        setOrder(response.data.data);
      } else {
        setError(response.data?.message || "Unable to refresh order.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh order status."
      );
    } finally {
      setLoading(false);
    }
  };

  const paymentStatus = String(
    activeOrder?.payment_status || "N/A"
  ).toUpperCase();

  const getPaymentStatusClass = () => {
    if (paymentStatus === "PAID") {
      return "bg-green-100 text-green-700";
    }

    if (paymentStatus === "FAILED") {
      return "bg-red-100 text-red-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-[#F4F7F5] text-slate-800 font-sans pb-10"
    >
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5EDE7] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="p-2.5 rounded-full hover:bg-green-50 text-slate-700 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="bg-[#087443] text-white rounded-xl p-2">
              <ShoppingBag className="w-5 h-5" />
            </div>

            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-[#087443]">
                DAILY USE KART
              </h1>
              <p className="hidden sm:block text-[10px] text-slate-500 tracking-wide">
                YOUR DAILY NEEDS, DELIVERED
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Notifications"
            className="p-2.5 rounded-full hover:bg-green-50 text-slate-600 transition"
          >
            <Bell className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
        {/* Page Heading */}
        <div className="mb-6">
          <p className="text-sm text-[#087443] font-semibold mb-1">
            MY ORDERS / ORDER DETAILS
          </p>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Track Your Order
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Stay updated on your DailyUseKart delivery.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-sm">
            <RefreshCw className="w-8 h-8 text-[#087443] animate-spin mx-auto mb-3" />

            <p className="font-semibold text-slate-700">
              Loading your order...
            </p>

            <p className="text-sm text-slate-500 mt-1">
              Please wait while we fetch your details.
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex flex-wrap items-center justify-between gap-3"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={refreshOrder}
              className="font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* No Order */}
        {!loading && !activeOrder && (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-sm">
            <Package className="w-12 h-12 mx-auto mb-3 text-[#087443]" />

            <h3 className="text-xl font-bold">
              No order selected
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Please place an order to view its tracking details.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="mt-5 bg-[#087443] hover:bg-[#065D36] text-white px-6 py-3 rounded-xl font-bold"
            >
              Back
            </button>
          </div>
        )}

        {/* Order Details */}
        {!loading && activeOrder && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 space-y-6">

              {/* Order Status Banner */}
              <div
                className={`relative overflow-hidden rounded-2xl border p-6 sm:p-8 ${
                  cancelledOrder
                    ? "bg-red-50 border-red-100"
                    : "bg-gradient-to-br from-[#E8F8EF] via-white to-[#F0FAF4] border-[#D8EDE0]"
                }`}
              >
                <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/50" />

                <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-5">
                  <div
                    className={`shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                      cancelledOrder ? "bg-red-500" : "bg-[#087443]"
                    }`}
                  >
                    {cancelledOrder ? (
                      <XCircle className="w-8 h-8" />
                    ) : status === "DELIVERED" ? (
                      <Check className="w-9 h-9" />
                    ) : (
                      <Truck className="w-8 h-8" />
                    )}
                  </div>

                  <div className="text-center sm:text-left">
                    <span
                      className={`inline-flex text-xs font-bold px-3 py-1 rounded-full mb-2 ${
                        cancelledOrder
                          ? "bg-red-100 text-red-700"
                          : "bg-[#D3F2DF] text-[#08683C]"
                      }`}
                    >
                      {cancelledOrder
                        ? "ORDER CANCELLED"
                        : status === "DELIVERED"
                        ? "SUCCESSFULLY DELIVERED"
                        : "ORDER UPDATE"}
                    </span>

                    <h2 className="text-2xl font-extrabold text-slate-900">
                      {cancelledOrder
                        ? "Order Cancelled"
                        : ORDER_STEPS.find(
                            (step) => step.status === status
                          )?.label || status}
                    </h2>

                    <p className="text-sm text-slate-600 mt-2 leading-6">
                      {cancelledOrder
                        ? "This order has been cancelled."
                        : status === "DELIVERED"
                        ? "Your order has been delivered. Thank you for shopping with us!"
                        : "Your order details and delivery progress are available below."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Information */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
                <h3 className="text-lg font-extrabold text-slate-900 mb-4">
                  Order Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">
                      <Receipt className="w-4 h-4 text-[#087443]" />
                      Order ID
                    </div>

                    <p className="font-extrabold text-slate-900">
                      #{activeOrder.id}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">
                      <CalendarDays className="w-4 h-4 text-[#087443]" />
                      Order Date
                    </div>

                    <p className="font-bold text-slate-900 text-sm">
                      {getOrderDate()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tracking Timeline */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      Order Tracking
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      Order #{activeOrder.id}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      Order Total
                    </p>

                    <p className="text-xl font-extrabold text-[#087443]">
                      {money(activeOrder.total_amount)}
                    </p>
                  </div>
                </div>

                {cancelledOrder ? (
                  <div className="rounded-xl bg-red-50 border border-red-100 p-4 flex gap-3 text-red-700">
                    <XCircle className="w-6 h-6 shrink-0" />

                    <div>
                      <p className="font-bold">Order Cancelled</p>

                      <p className="text-sm mt-1">
                        Tracking updates are unavailable for this order.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    {ORDER_STEPS.map((step, index) => {
                      const completed =
                        currentStep >= 0 && index <= currentStep;

                      const active = index === currentStep;

                      const future =
                        currentStep < 0 || index > currentStep;

                      return (
                        <div key={step.status} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition ${
                                completed
                                  ? "bg-[#087443] text-white shadow-md shadow-green-100"
                                  : "bg-slate-100 text-slate-400"
                              }`}
                            >
                              {completed ? (
                                <Check className="w-5 h-5" />
                              ) : (
                                <Clock className="w-5 h-5" />
                              )}
                            </div>

                            {index !== ORDER_STEPS.length - 1 && (
                              <div
                                className={`w-0.5 min-h-10 flex-1 my-1 ${
                                  completed && index < currentStep
                                    ? "bg-[#087443]"
                                    : "bg-slate-200"
                                }`}
                              />
                            )}
                          </div>

                          <div
                            className={`flex-1 rounded-xl px-4 py-3 mb-3 border ${
                              active
                                ? "border-[#B8E5C9] bg-[#F0FAF4]"
                                : "border-transparent"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p
                                className={`font-bold ${
                                  completed
                                    ? "text-[#075B3C]"
                                    : "text-slate-400"
                                }`}
                              >
                                {step.label}
                              </p>

                              {active && (
                                <span className="bg-[#D3F2DF] text-[#075B3C] text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                                  CURRENT STATUS
                                </span>
                              )}
                            </div>

                            <p
                              className={`text-sm mt-1 ${
                                future
                                  ? "text-slate-400"
                                  : "text-slate-500"
                              }`}
                            >
                              {step.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap justify-between items-center gap-3">
                  <p className="text-xs text-slate-500">
                    Status is fetched from your order record.
                  </p>

                  <button
                    type="button"
                    onClick={refreshOrder}
                    disabled={loading}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#087443] hover:text-[#065D36] disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Refresh Status
                  </button>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#E8F8EF] flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-[#087443]" />
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Delivery Address
                    </h3>

                    <p className="text-xs text-slate-500">
                      Your order will be delivered here
                    </p>
                  </div>
                </div>

                {address ? (
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
                    <p className="font-bold text-slate-900">
                      {address.name || address.full_name || "Customer"}
                    </p>

                    {(address.phone || address.mobile) && (
                      <p className="flex items-center gap-2 text-sm text-slate-600 mt-2">
                        <Phone className="w-4 h-4 text-[#087443]" />
                        {address.phone || address.mobile}
                      </p>
                    )}

                    <p className="text-sm text-slate-600 mt-3 leading-6 whitespace-pre-line">
                      {[
                        address.address_line,
                        address.address,
                        address.city,
                        address.state,
                        address.pincode,
                      ]
                        .filter(Boolean)
                        .filter(
                          (value, index, array) =>
                            array.indexOf(value) === index
                        )
                        .join(", ") || "Address details are unavailable."}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-100 p-4">
                    <p className="text-sm font-semibold text-amber-800">
                      Delivery address details are not available in this order response.
                    </p>

                    <p className="text-xs text-amber-700 mt-1">
                      Address ID: {activeOrder.address_id || "N/A"}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Right Side */}
            <aside className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 lg:sticky lg:top-24">

                {/* Products */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Order Summary
                  </h3>

                  <span className="bg-[#E8F8EF] text-[#087443] text-xs font-bold px-3 py-1.5 rounded-full">
                    {items.length} {items.length === 1 ? "ITEM" : "ITEMS"}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="text-center py-6">
                    <Package className="w-9 h-9 mx-auto text-slate-300 mb-2" />

                    <p className="text-sm text-slate-500">
                      No items available for this order.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.id || `${item.product_id}-${item.quantity}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 hover:border-[#CDE9D6] transition"
                      >
                        <img
                          src={getItemImage(item)}
                          alt={getItemName(item)}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              "https://placehold.co/120x120?text=Product";
                          }}
                          className="w-[68px] h-[68px] rounded-xl object-cover bg-slate-50 border border-slate-100"
                        />

                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-slate-800 line-clamp-2">
                            {getItemName(item)}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            Quantity: {item.quantity}
                          </p>

                          <p className="text-xs text-[#087443] mt-1 font-semibold">
                            Price: {money(item.price)}
                          </p>
                        </div>

                        <p className="text-sm font-extrabold text-slate-900 whitespace-nowrap">
                          {money(getItemPrice(item))}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Payment Details */}
                <div className="border-t border-dashed border-slate-200 mt-5 pt-5">
                  <h4 className="font-extrabold text-slate-900 mb-4">
                    Payment Details
                  </h4>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 text-slate-500">
                        <CreditCard className="w-4 h-4 text-[#087443]" />
                        Payment Method
                      </span>

                      <span className="font-bold text-slate-800">
                        {activeOrder.payment_method || "N/A"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 text-slate-500">
                        <ShieldCheck className="w-4 h-4 text-[#087443]" />
                        Payment Status
                      </span>

                      <span
                        className={`font-bold text-xs px-2.5 py-1 rounded-full ${getPaymentStatusClass()}`}
                      >
                        {paymentStatus}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500">
                        Order Status
                      </span>

                      <span
                        className={`font-extrabold ${
                          cancelledOrder
                            ? "text-red-600"
                            : "text-[#087443]"
                        }`}
                      >
                        {status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500">
                        Delivery Fee
                      </span>

                      <span className="font-bold text-slate-800">
                        {money(activeOrder.delivery_fee)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Total */}
                <div className="border-t border-slate-100 mt-5 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-slate-700">
                      Total Amount
                    </span>

                    <span className="text-2xl font-black text-[#087443]">
                      {money(activeOrder.total_amount)}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="mt-5 rounded-xl bg-[#E8F8EF] p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#087443]" />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#075B3C]">
                      Your order, your convenience
                    </p>

                    <p className="text-xs text-slate-600 mt-1">
                      Keep checking this page for status updates.
                    </p>
                  </div>
                </div>

                {/* Back Button */}
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full mt-5 bg-[#087443] hover:bg-[#065D36] active:scale-[0.99] text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-green-100 transition"
                >
                  <Home className="w-5 h-5" />
                  Back to Orders
                </button>

                <p className="text-center text-[11px] text-slate-400 mt-4">
                  Thank you for choosing DailyUseKart!
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>
    </motion.div>
  );
};

export default TrackOrderPage;
