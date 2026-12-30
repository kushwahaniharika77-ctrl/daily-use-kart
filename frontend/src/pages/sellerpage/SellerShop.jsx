
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Store,
  MapPin,
  Phone,
  FileText,
  Image as ImageIcon,
  Power,
  Save,
  LoaderCircle,
} from "lucide-react";

import api from "../../api/api";

const initialForm = {
  name: "",
  description: "",
  address: "",
  phone: "",
  image: "",
  is_open: true,
};

const SellerShop = ({ onBack }) => {
  const [form, setForm] = useState(initialForm);
  const [shopId, setShopId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch logged-in seller's shop
  useEffect(() => {
    let active = true;

    const fetchShop = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/shops/my");

        if (!active) return;

        const shop = response.data.data;

        if (shop) {
          setShopId(shop.id);

          setForm({
            name: shop.name || "",
            description: shop.description || "",
            address: shop.address || "",
            phone: shop.phone || "",
            image: shop.image || "",
            is_open: Boolean(shop.is_open),
          });
        } else {
          setShopId(null);
          setForm(initialForm);
        }
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
          "Unable to fetch shop details"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchShop();

    return () => {
      active = false;
    };
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Create or update shop
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Shop name is required");
      return;
    }

    try {
      setSaving(true);

      let response;

      if (shopId) {
        response = await api.put(`/shops/${shopId}`, form);
      } else {
        response = await api.post("/shops", form);
      }

      const savedShop = response.data.data;

      setShopId(savedShop.id);

      setForm({
        name: savedShop.name || "",
        description: savedShop.description || "",
        address: savedShop.address || "",
        phone: savedShop.phone || "",
        image: savedShop.image || "",
        is_open: Boolean(savedShop.is_open),
      });

      setMessage(
        shopId
          ? "Shop updated successfully"
          : "Shop created successfully"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save shop details"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoaderCircle className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="ml-3 text-slate-600">
          Loading shop details...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-slate-100"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              My Shop
            </h1>
            <p className="text-sm text-slate-500">
              Manage your shop information
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 sm:p-6">
        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Card Heading */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                <Store className="w-6 h-6 text-emerald-700" />
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-900">
                  Shop Information
                </h2>
                <p className="text-sm text-slate-500">
                  Update your shop details
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-600 text-sm">
                  {error}
                </div>
              )}

              {message && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
                  {message}
                </div>
              )}

              {/* Shop Name */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Shop Name *
                </label>

                <div className="relative">
                  <Store className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter shop name"
                    required
                    maxLength={150}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter 10-digit phone number"
                    maxLength={10}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Shop Address
                </label>

                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />

                  <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter shop address"
                    maxLength={255}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Shop Description
                </label>

                <div className="relative">
                  <FileText className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your shop"
                    rows={4}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 resize-none"
                  />
                </div>
              </div>

              {/* Image */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Shop Image URL
                </label>

                <div className="relative">
                  <ImageIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />

                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="Enter shop image URL"
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Shop Status */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                <div className="flex items-center gap-3">
                  <Power className="w-5 h-5 text-emerald-700" />

                  <div>
                    <p className="font-semibold text-slate-800">
                      Shop Status
                    </p>
                    <p className="text-xs text-slate-500">
                      {form.is_open ? "Your shop is open" : "Your shop is closed"}
                    </p>
                  </div>
                </div>

                <input
                  type="checkbox"
                  name="is_open"
                  checked={form.is_open}
                  onChange={handleChange}
                  className="w-5 h-5 accent-emerald-600"
                />
              </div>

              {/* Save Button */}
              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle className="w-5 h-5 animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}

                  {saving
                    ? "Saving..."
                    : shopId
                      ? "Save Changes"
                      : "Create Shop"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default SellerShop;
