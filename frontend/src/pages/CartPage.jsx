import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import api from "../api/api";

const EMPTY_ADDRESS = {
  name: "",
  phone: "",
  address_line: "",
  city: "",
  state: "",
  pincode: "",
  landmark: "",
  is_default: false,
};

const getResponseData = (response) => {
  const body = response?.data;
  return body?.data ?? body;
};

const getProductName = (item) =>
  item?.name ??
  item?.product_name ??
  item?.product?.name ??
  item?.product?.product_name ??
  "";

const normalizeName = (name) =>
  String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const getProductId = (item) => {
  const rawId =
    item?.product_id ??
    item?.productId ??
    item?.product?.product_id ??
    item?.product?.productId ??
    item?.product?.id;

  const id = Number(rawId);

  return Number.isInteger(id) && id > 0 ? id : null;
};

// A cart row ID is not necessarily the product ID.
const getCartRowId = (item) =>
  item?.cart_item_id ?? item?.cartItemId ?? item?.id;

const getQuantity = (item) => {
  const quantity = Number(item?.quantity);
  return Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
};

const getPrice = (item) => {
  const price = Number(item?.price ?? item?.product?.price ?? 0);
  return Number.isFinite(price) && price >= 0 ? price : 0;
};

const getImage = (item) =>
  item?.image ??
  item?.product?.image ??
  "https://placehold.co/120x120?text=Product";

const extractProducts = (response) => {
  const data = getResponseData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const getCatalogProductId = (product) => {
  const rawId = product?.product_id ?? product?.productId ?? product?.id;

  const id = Number(rawId);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const getAddressLabel = (address) =>
  [
    address?.name,
    address?.address_line ?? address?.address_line1,
    address?.address_line2,
    address?.landmark,
    address?.city,
    address?.state,
    address?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

const CartPage = ({
  cartItems = [],
  loading = false,
  error = "",
  updateQuantity,
  removeItem,
  onBack,
  onProceedToPay,
}) => {
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [addressLoading, setAddressLoading] = useState(true);
  const [addressError, setAddressError] = useState("");

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressFormMessage, setAddressFormMessage] = useState("");
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);

  const storedUserId = localStorage.getItem("userId");
  const userId = Number(storedUserId);
  const validUserId = Number.isInteger(userId) && userId > 0;

  // Load addresses for the logged-in user.
  useEffect(() => {
    let cancelled = false;

    const fetchAddresses = async () => {
      setAddressLoading(true);
      setAddressError("");

      if (!validUserId) {
        setAddresses([]);
        setSelectedAddressId("");
        setAddressError("Please log in to view your saved addresses.");
        setAddressLoading(false);
        return;
      }

      try {
        const response = await api.get("/addresses");
        const data = getResponseData(response);

        const addressList = Array.isArray(data)
          ? data
          : Array.isArray(data?.addresses)
            ? data.addresses
            : [];

        const userAddresses = addressList.filter(
          (address) => Number(address.user_id) === userId,
        );

        if (cancelled) return;

        setAddresses(userAddresses);

        const defaultAddress = userAddresses.find(
          (address) =>
            address.is_default === true || Number(address.is_default) === 1,
        );

        setSelectedAddressId(
          String((defaultAddress ?? userAddresses[0])?.id ?? ""),
        );

        if (userAddresses.length === 0) {
          setAddressError(
            "No saved addresses found. Please add a delivery address.",
          );
        }
      } catch (err) {
        console.error(
          "Address fetch error:",
          err.response?.data || err.message,
        );

        if (!cancelled) {
          setAddresses([]);
          setSelectedAddressId("");
          setAddressError(
            err.response?.data?.message ||
              err.response?.data?.error ||
              "Unable to load saved addresses. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setAddressLoading(false);
        }
      }
    };

    fetchAddresses();

    return () => {
      cancelled = true;
    };
  }, [userId, validUserId]);

  // Calculate the total using the cart prices.
  // The backend calculates the final order amount from database prices.
  const subtotal = cartItems.reduce(
    (sum, item) => sum + getPrice(item) * getQuantity(item),
    0,
  );

  const totalItems = cartItems.reduce(
    (sum, item) => sum + getQuantity(item),
    0,
  );

  const total = subtotal;

  const updateAddressField = (event) => {
    const { name, value, type, checked } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Save a new address.
  const handleSaveAddress = async (event) => {
    event.preventDefault();
    setAddressFormMessage("");
    setCheckoutError("");

    if (!validUserId) {
      setAddressFormMessage("Please log in before saving an address.");
      return;
    }

    if (!/^\d{10}$/.test(addressForm.phone)) {
      setAddressFormMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!/^\d{6}$/.test(addressForm.pincode)) {
      setAddressFormMessage("Please enter a valid 6-digit pincode.");
      return;
    }

    setSavingAddress(true);

    try {
      const payload = {
        ...addressForm,
        user_id: userId,
        is_default: addressForm.is_default ? 1 : 0,
      };

      const response = await api.post("/addresses", payload);
      const data = getResponseData(response);
      const newAddress = data?.address ?? data;

      if (!newAddress?.id) {
        throw new Error("The server did not return the saved address ID.");
      }

      const savedAddress = {
        ...newAddress,
        user_id: Number(newAddress.user_id ?? userId),
      };

      setAddresses((previous) => {
        const existing = previous.filter(
          (address) => Number(address.id) !== Number(savedAddress.id),
        );

        const updated = addressForm.is_default
          ? existing.map((address) => ({
              ...address,
              is_default: 0,
            }))
          : existing;

        return [savedAddress, ...updated];
      });

      setSelectedAddressId(String(savedAddress.id));
      setAddressError("");
      setAddressFormMessage("Address saved successfully.");
      setAddressForm(EMPTY_ADDRESS);
      setShowAddressForm(false);
    } catch (err) {
      console.error("Save address error:", err.response?.data || err.message);

      setAddressFormMessage(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to save address. Please try again.",
      );
    } finally {
      setSavingAddress(false);
    }
  };

  // Match each cart item with the real product ID in the database.
  const resolveOrderItems = async () => {
    const response = await api.get("/products");
    const products = extractProducts(response);

    if (products.length === 0) {
      throw new Error(
        "Unable to load the product catalogue. Please refresh and try again.",
      );
    }

    return cartItems.map((item) => {
      const cartProductId = getProductId(item);
      const itemName = normalizeName(getProductName(item));

      let matchedProduct = null;

      // Prefer an ID only when it exists in the current product catalogue.
      if (cartProductId) {
        matchedProduct =
          products.find(
            (product) => getCatalogProductId(product) === cartProductId,
          ) ?? null;
      }

      // If a stale ID was stored in the cart, match by product name.
      if (!matchedProduct && itemName) {
        matchedProduct =
          products.find(
            (product) =>
              normalizeName(product.name ?? product.product_name) === itemName,
          ) ?? null;
      }

      const databaseProductId = matchedProduct
        ? getCatalogProductId(matchedProduct)
        : null;

      return {
        product_id: databaseProductId,
        quantity: getQuantity(item),
        name: getProductName(item),
      };
    });
  };

  // Place the order first, then clear the server cart.
  const handleCheckout = async () => {
    if (placingOrder) return;

    setCheckoutError("");
    setOrderSuccess("");

    if (loading) {
      setCheckoutError("Please wait while your cart is loading.");
      return;
    }

    if (!cartItems.length) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    const currentUserId = Number(localStorage.getItem("userId"));

    if (!Number.isInteger(currentUserId) || currentUserId <= 0) {
      setCheckoutError("Please log in before placing an order.");
      return;
    }

    if (addressLoading) {
      setCheckoutError("Please wait while your addresses are loading.");
      return;
    }

    const addressId = Number(selectedAddressId);

    const selectedAddress = addresses.find(
      (address) =>
        Number(address.id) === addressId &&
        Number(address.user_id) === currentUserId,
    );

    if (!Number.isInteger(addressId) || addressId <= 0 || !selectedAddress) {
      setCheckoutError("Please select a valid delivery address.");
      return;
    }

    setPlacingOrder(true);

    try {
      const resolvedItems = await resolveOrderItems();

      const invalidItem = resolvedItems.find(
        (item) =>
          !item.product_id ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1,
      );

      if (invalidItem) {
        const name = invalidItem.name || "An item in your cart";

        throw new Error(
          `${name} could not be matched to a valid product. Remove it and add the product again.`,
        );
      }

      const items = resolvedItems.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      }));

      const payload = {
        user_id: currentUserId,
        address_id: addressId,
        payment_method: "COD",
        items,
      };

      console.log("Creating order:", payload);

      const response = await api.post("/orders", payload);
      const data = getResponseData(response);

      const createdOrder = data?.order ?? data?.data?.order ?? data;
      const orderId =
        createdOrder?.id ?? createdOrder?.order_id ?? data?.order_id;

      if (!orderId) {
        console.error("Unexpected order response:", response?.data);

        throw new Error(
          "The server did not return an order ID. Please check the backend order API response.",
        );
      }

      setOrderSuccess(`Order #${orderId} placed successfully.`);

      try {
        await api.delete(`/cart/${currentUserId}/clear`);
      } catch (clearError) {
        console.error(
          "Order created, but cart clearing failed:",
          clearError.response?.data || clearError.message,
        );

        setCheckoutError(
          `Order #${orderId} was placed, but the cart could not be cleared. Please refresh the cart. Do not place the same order again.`,
        );
      }

      if (typeof onProceedToPay === "function") {
        try {
          onProceedToPay(createdOrder);
        } catch (callbackError) {
          console.error("Order callback error:", callbackError);
        }
      }
    } catch (err) {
      console.error("Order creation error:", err.response?.data || err.message);

      setCheckoutError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to place your order. Please try again.",
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleQuantityChange = (item, amount) => {
    const rowId = getCartRowId(item);

    if (rowId == null || typeof updateQuantity !== "function") {
      console.error("Cannot update quantity: cart row ID is missing.", item);
      setCheckoutError("Unable to update this item. Please refresh your cart.");
      return;
    }

    updateQuantity(rowId, amount);
  };

  const handleRemoveItem = (item) => {
    const rowId = getCartRowId(item);

    if (rowId == null || typeof removeItem !== "function") {
      console.error("Cannot remove item: cart row ID is missing.", item);
      setCheckoutError("Unable to remove this item. Please refresh your cart.");
      return;
    }

    removeItem(rowId);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-[#F8F9FA] pb-12 text-slate-800"
    >
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full p-2 hover:bg-slate-100"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <h1 className="text-lg font-extrabold text-emerald-800">
            DAILY USE KART
          </h1>

          <span className="text-sm font-semibold">Cart ({totalItems})</span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {(error || checkoutError || orderSuccess) && (
            <div
              role="status"
              className={`rounded-xl p-3 text-sm ${
                checkoutError || error
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-800"
              }`}
            >
              {checkoutError || error || orderSuccess}
            </div>
          )}

          {/* Delivery address */}
          <section className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">Delivery Address</h2>

            {addressLoading ? (
              <p className="text-sm text-slate-500">
                Loading saved addresses...
              </p>
            ) : addresses.length > 0 ? (
              <>
                <label
                  htmlFor="deliveryAddress"
                  className="mb-2 block text-sm font-semibold"
                >
                  Select Delivery Address
                </label>

                <select
                  id="deliveryAddress"
                  value={selectedAddressId}
                  onChange={(event) => {
                    setSelectedAddressId(event.target.value);
                    setCheckoutError("");
                    setOrderSuccess("");
                  }}
                  className="w-full rounded-xl border bg-white px-3 py-3 text-sm"
                >
                  <option value="">Choose an address</option>

                  {addresses.map((address) => (
                    <option key={address.id} value={String(address.id)}>
                      {getAddressLabel(address) ||
                        `Saved Address #${address.id}`}
                    </option>
                  ))}
                </select>

                {selectedAddressId && (
                  <div className="mt-3 flex items-start gap-3 rounded-xl bg-emerald-50 p-4">
                    <MapPin className="h-5 w-5 shrink-0 text-emerald-700" />

                    <div className="text-sm text-slate-700">
                      <p className="font-semibold">Selected Delivery Address</p>
                      <p>
                        {getAddressLabel(
                          addresses.find(
                            (address) =>
                              Number(address.id) === Number(selectedAddressId),
                          ),
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                {addressError ||
                  "No saved addresses found. Please add a delivery address."}
              </div>
            )}

            {addressError && addresses.length > 0 && (
              <p className="mt-2 text-sm text-red-600">{addressError}</p>
            )}

            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Phone className="h-4 w-4" />
              Please ensure your saved contact details are up to date.
            </p>

            <div className="mt-4 border-t pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowAddressForm((previous) => !previous);
                  setAddressFormMessage("");
                }}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                {showAddressForm ? "Cancel" : "+ Add New Address"}
              </button>

              {addressFormMessage && (
                <p
                  role="status"
                  className={`mt-3 text-sm ${
                    addressFormMessage.toLowerCase().includes("successfully")
                      ? "text-emerald-700"
                      : "text-red-700"
                  }`}
                >
                  {addressFormMessage}
                </p>
              )}

              {showAddressForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4"
                >
                  <h3 className="font-bold">Add Delivery Address</h3>

                  <input
                    name="name"
                    value={addressForm.name}
                    onChange={updateAddressField}
                    placeholder="Full Name"
                    required
                    minLength={2}
                    maxLength={100}
                    className="w-full rounded-lg border bg-white px-3 py-2"
                  />

                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    value={addressForm.phone}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        phone: event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10),
                      }))
                    }
                    placeholder="10-digit Phone Number"
                    required
                    pattern="[0-9]{10}"
                    title="Enter a valid 10-digit phone number"
                    className="w-full rounded-lg border bg-white px-3 py-2"
                  />

                  <textarea
                    name="address_line"
                    value={addressForm.address_line}
                    onChange={updateAddressField}
                    placeholder="House No., Street, Area"
                    required
                    maxLength={255}
                    rows={3}
                    className="w-full rounded-lg border bg-white px-3 py-2"
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      name="city"
                      value={addressForm.city}
                      onChange={updateAddressField}
                      placeholder="City"
                      required
                      maxLength={100}
                      className="w-full rounded-lg border bg-white px-3 py-2"
                    />

                    <input
                      name="state"
                      value={addressForm.state}
                      onChange={updateAddressField}
                      placeholder="State"
                      required
                      maxLength={100}
                      className="w-full rounded-lg border bg-white px-3 py-2"
                    />

                    <input
                      name="pincode"
                      inputMode="numeric"
                      value={addressForm.pincode}
                      onChange={(event) =>
                        setAddressForm((previous) => ({
                          ...previous,
                          pincode: event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6),
                        }))
                      }
                      placeholder="6-digit Pincode"
                      required
                      pattern="[0-9]{6}"
                      title="Enter a valid 6-digit pincode"
                      className="w-full rounded-lg border bg-white px-3 py-2"
                    />

                    <input
                      name="landmark"
                      value={addressForm.landmark}
                      onChange={updateAddressField}
                      placeholder="Landmark (Optional)"
                      maxLength={150}
                      className="w-full rounded-lg border bg-white px-3 py-2"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      name="is_default"
                      type="checkbox"
                      checked={addressForm.is_default}
                      onChange={updateAddressField}
                    />
                    Set as default address
                  </label>

                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="w-full rounded-lg bg-orange-500 px-4 py-3 font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingAddress ? "Saving Address..." : "Save Address"}
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* Cart items */}
          <section className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">
              Your Items ({cartItems.length})
            </h2>

            {loading ? (
              <p className="py-8 text-center text-slate-500">Loading cart...</p>
            ) : cartItems.length === 0 ? (
              <div className="py-10 text-center">
                <p className="mb-4 text-slate-500">Your cart is empty.</p>

                <button
                  type="button"
                  onClick={onBack}
                  className="rounded-full bg-emerald-700 px-5 py-2 font-semibold text-white"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                <AnimatePresence mode="popLayout">
                  {cartItems.map((item, index) => {
                    const quantity = getQuantity(item);
                    const price = getPrice(item);

                    return (
                      <motion.div
                        key={getCartRowId(item) ?? index}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex items-center gap-3 py-4"
                      >
                        <img
                          src={getImage(item)}
                          alt={getProductName(item) || "Product"}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              "https://placehold.co/120x120?text=Product";
                          }}
                          className="h-20 w-20 rounded-xl border bg-slate-100 object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold">
                            {getProductName(item) || "Product"}
                          </h3>

                          <p className="mt-1 text-sm font-bold text-emerald-800">
                            ₹{price.toFixed(2)} each
                          </p>

                          <div className="mt-3 flex items-center gap-3">
                            <div className="flex items-center gap-3 rounded-full bg-slate-100 p-1">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={quantity <= 1}
                                onClick={() => handleQuantityChange(item, -1)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-white disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </button>

                              <span className="text-sm font-semibold">
                                {quantity}
                              </span>

                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => handleQuantityChange(item, 1)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-white"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item)}
                              className="ml-auto flex items-center gap-1 text-xs text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove
                            </button>
                          </div>
                        </div>

                        <p className="text-sm font-bold">
                          ₹{(price * quantity).toFixed(2)}
                        </p>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </section>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-5">
          <section className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="border-b pb-3 text-lg font-bold">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Delivery Fee</span>
                <span className="font-semibold text-emerald-600">FREE</span>
              </div>
            </div>

            <div className="flex justify-between border-t pt-4">
              <span className="font-bold">Total</span>
              <span className="text-xl font-extrabold text-emerald-800">
                ₹{total.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <CreditCard className="h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-sm font-semibold">Payment Method</p>
                <p className="text-xs text-slate-500">Cash on Delivery (COD)</p>
              </div>
            </div>

            <button
              type="button"
              disabled={
                loading ||
                placingOrder ||
                cartItems.length === 0 ||
                addressLoading ||
                addresses.length === 0 ||
                !selectedAddressId
              }
              onClick={handleCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 py-3.5 font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {placingOrder ? "Placing Order..." : "Place Order (COD)"}
              </span>

              {!placingOrder && <ChevronRight className="h-4 w-4" />}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Secure checkout</span>
            </div>
          </section>
        </div>
      </main>
    </motion.div>
  );
};

export default CartPage;
