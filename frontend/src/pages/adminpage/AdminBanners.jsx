
import { useEffect, useState } from "react";

import {
  Image as ImageIcon,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";

import api from "../../api/api";

// Initial Form Data
const initialForm = {
  title: "",
  description: "",
  image: "",
  link: "",
  is_active: true,
};

// Handle MySQL Boolean Values
const isBannerActive = (value) => {
  return value === true || value === 1 || value === "1";
};

const AdminBanners = () => {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Initial API Fetch
  useEffect(() => {
    let isMounted = true;

    api
      .get("/banners")
      .then((response) => {
        if (isMounted) {
          setBanners(response.data.data || []);
          setError("");
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Failed to fetch banners"
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch All Banners
  const fetchBanners = async () => {
    try {
      const response = await api.get("/banners");

      setBanners(response.data.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to fetch banners"
      );
    } finally {
      setLoading(false);
    }
  };

  // Refresh Banners
  const handleRefresh = async () => {
    setLoading(true);
    await fetchBanners();
  };

  // Open Add Modal
  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setShowModal(true);
  };

  // Open Edit Modal
  const handleEdit = (banner) => {
    setForm({
      title: banner.title || "",
      description: banner.description || "",
      image: banner.image || "",
      link: banner.link || "",
      is_active: isBannerActive(banner.is_active),
    });

    setEditingId(banner.id);
    setError("");
    setShowModal(true);
  };

  // Close Modal
  const handleCloseModal = () => {
    if (saving) return;

    setShowModal(false);
    setForm(initialForm);
    setEditingId(null);
    setError("");
  };

  // Handle Form Input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add / Update Banner
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!form.image.trim()) {
        setError("Please enter banner image URL");
        return;
      }

      const bannerData = {
        title: form.title.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        link: form.link.trim(),
        is_active: form.is_active,
      };

      if (editingId !== null) {
        await api.patch(
          `/banners/${editingId}`,
          bannerData
        );

        setSuccess("Banner updated successfully");
      } else {
        await api.post("/banners", bannerData);

        setSuccess("Banner added successfully");
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchBanners();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save banner"
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Banner
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this banner?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/banners/${id}`);

      setSuccess("Banner deleted successfully");

      await fetchBanners();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete banner"
      );
    }
  };

  // Active / Inactive Toggle
  const handleToggleStatus = async (banner) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/banners/${banner.id}`, {
        is_active: !isBannerActive(banner.is_active),
      });

      setSuccess("Banner status updated successfully");

      await fetchBanners();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update banner status"
      );
    }
  };

  // Search Filter
  const filteredBanners = banners.filter((banner) =>
    `${banner.title || ""} ${banner.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Statistics
  const activeCount = banners.filter((banner) =>
    isBannerActive(banner.is_active)
  ).length;

  const inactiveCount = banners.length - activeCount;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <ImageIcon size={22} />
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              App Promotional Banners
            </h1>

            <p className="text-xs text-slate-500">
              Manage carousel and header banners
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-xl bg-[#164b3b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123b30]"
          >
            <Plus size={16} />
            Add Banner
          </button>

        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle size={18} />
          {success}

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && !showModal && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          <AlertCircle size={18} />
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Total Banners
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            {banners.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Active Banners
          </p>

          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {activeCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Inactive Banners
          </p>

          <h2 className="mt-2 text-2xl font-bold text-red-500">
            {inactiveCount}
          </h2>
        </div>

      </div>

      {/* Search */}
      <div className="relative max-w-md">

        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          placeholder="Search banners..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#164b3b]"
        />

      </div>

      {/* Banner List */}
      {loading ? (

        <div className="flex justify-center py-16">
          <Loader2
            size={32}
            className="animate-spin text-[#164b3b]"
          />
        </div>

      ) : filteredBanners.length === 0 ? (

        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">

          <ImageIcon
            size={42}
            className="mx-auto mb-3 text-slate-300"
          />

          <h3 className="font-bold text-slate-700">
            No banners found
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Add your first promotional banner.
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

          {filteredBanners.map((banner) => {
            const active = isBannerActive(banner.is_active);

            return (
              <div
                key={banner.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
              >

                {/* Banner Image */}
                <div className="relative h-48 bg-slate-100">

                  <img
                    src={banner.image}
                    alt={banner.title || "Promotional banner"}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                      active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {active ? "Active" : "Inactive"}
                  </span>

                </div>

                {/* Banner Content */}
                <div className="space-y-3 p-4">

                  <div>
                    <h3 className="font-bold text-slate-800">
                      {banner.title || "Untitled Banner"}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {banner.description || "No description"}
                    </p>
                  </div>

                  {banner.link && (
                    <a
                      href={banner.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                    >
                      Visit Link
                      <ExternalLink size={13} />
                    </a>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(banner)}
                      className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold ${
                        active
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-green-50 text-green-700 hover:bg-green-100"
                      }`}
                    >
                      {active ? (
                        <XCircle size={15} />
                      ) : (
                        <CheckCircle size={15} />
                      )}

                      {active ? "Deactivate" : "Activate"}
                    </button>

                    <div className="flex gap-2">

                      <button
                        type="button"
                        onClick={() => handleEdit(banner)}
                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        title="Edit Banner"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(banner.id)}
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        title="Delete Banner"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5">

          <div className="my-auto max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5">

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId !== null ? "Edit Banner" : "Add New Banner"}
                </h2>

                <p className="text-xs text-slate-500">
                  Enter banner details below
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>

            </div>

            {/* Banner Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-5"
            >

              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              {/* Title */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Banner Title
                </label>

                <input
                  type="text"
                  name="title"
                  maxLength={150}
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter banner title"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  name="description"
                  rows="3"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter banner description"
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Banner Image URL *
                </label>

                <input
                  type="url"
                  name="image"
                  required
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/banner.jpg"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
                />
              </div>

              {/* Image Preview */}
              {form.image && (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <img
                    src={form.image}
                    alt="Banner preview"
                    className="h-40 w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    onLoad={(e) => {
                      e.currentTarget.style.display = "block";
                    }}
                  />
                </div>
              )}

              {/* Redirect Link */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Redirect Link
                </label>

                <input
                  type="url"
                  name="link"
                  value={form.link}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
                />
              </div>

              {/* Active Status */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-3">

                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#164b3b]"
                />

                <span className="text-sm font-semibold text-slate-700">
                  Make this banner active
                </span>

              </label>

              {/* Form Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-6 py-3 text-sm font-semibold text-white hover:bg-[#123b30] disabled:opacity-60"
                >
                  {saving && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Banner"
                      : "Add Banner"}

                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
};

export default AdminBanners;
