
import { useState, useEffect, useCallback, useRef, useMemo } from "react";

import {
  Layers,
  Plus,
  Trash2,
  Search,
  RefreshCw,
  X,
  Pencil,
  ImagePlus,
  Loader2,
  AlertCircle,
  Tag,
} from "lucide-react";

import api from "../../api/api";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    image: "",
  });

  // Fetch All Categories
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories");

      if (response.data?.success) {
        setCategories(response.data.data || []);
      } else {
        setCategories([]);
        setError(
          response.data?.message || "Failed to fetch categories"
        );
      }
    } catch (err) {
      console.error("Fetch Categories Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Avoid effect dependency warning
  const fetchCategoriesRef = useRef(fetchCategories);

  useEffect(() => {
    fetchCategoriesRef.current = fetchCategories;
  }, [fetchCategories]);

  useEffect(() => {
    fetchCategoriesRef.current();
  }, []);

  // Search Categories
  const filteredCategories = useMemo(() => {
    return categories.filter((category) =>
      category.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [categories, search]);

  // Open Add Modal
  const handleAddClick = () => {
    setEditingCategory(null);

    setFormData({
      name: "",
      image: "",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open Edit Modal
  const handleEditClick = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name || "",
      image: category.image || "",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Handle Input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add / Update Category
  const handleSubmit = async (e) => {
    e.preventDefault();

    const categoryName = formData.name.trim();

    if (categoryName.length < 2 || categoryName.length > 100) {
      setError("Category name must contain 2 to 100 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: categoryName,
        image: formData.image.trim(),
      };

      let response;

      if (editingCategory) {
        response = await api.put(
          `/categories/${editingCategory.id}`,
          payload
        );
      } else {
        response = await api.post("/categories", payload);
      }

      if (response.data?.success) {
        setSuccess(
          editingCategory
            ? "Category updated successfully"
            : "Category added successfully"
        );

        setShowModal(false);

        setFormData({
          name: "",
          image: "",
        });

        setEditingCategory(null);

        await fetchCategories();
      } else {
        setError(
          response.data?.message || "Unable to save category"
        );
      }
    } catch (err) {
      console.error("Save Category Error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to save category"
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Category
  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(category.id);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/categories/${category.id}`
      );

      if (response.data?.success) {
        setSuccess("Category deleted successfully");
        await fetchCategories();
      } else {
        setError(
          response.data?.message || "Failed to delete category"
        );
      }
    } catch (err) {
      console.error("Delete Category Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete category. It may be linked to existing products."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            Categories Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your store product categories
          </p>
        </div>

        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103b2e]"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <Layers size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Categories
            </p>

            <h2 className="text-2xl font-extrabold text-slate-900">
              {categories.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Tag size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Search Results
            </p>

            <h2 className="text-2xl font-extrabold text-slate-900">
              {filteredCategories.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Search and Refresh */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#164b3b]"
          />
        </div>

        <button
          onClick={fetchCategories}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Categories List */}
      {loading ? (
        <div className="flex min-h-52 items-center justify-center gap-3 text-slate-500">
          <Loader2 size={24} className="animate-spin" />
          <span className="text-sm font-medium">
            Loading categories...
          </span>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
          <Layers
            size={42}
            className="mx-auto mb-3 text-slate-300"
          />

          <h3 className="font-bold text-slate-800">
            {search ? "No categories found" : "No categories available"}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {search
              ? "Try searching with another category name."
              : "Add your first category to get started."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              {/* Category Image */}
              <div className="flex h-36 items-center justify-center overflow-hidden bg-slate-100">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <Layers
                    size={42}
                    className="text-slate-300"
                  />
                )}
              </div>

              {/* Category Details */}
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-slate-900">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Category ID: #{category.id}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => handleEditClick(category)}
                    title="Edit Category"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => handleDelete(category)}
                    disabled={deletingId === category.id}
                    title="Delete Category"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    {deletingId === category.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-6">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {editingCategory
                    ? "Edit Category"
                    : "Add New Category"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter category details below
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Category Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  minLength={2}
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
                />
              </div>

              {/* Category Image */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <ImagePlus size={16} />
                  Image URL (Optional)
                </label>

                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#164b3b]"
                />

                {formData.image.trim() && (
                  <div className="mt-3 h-28 overflow-hidden rounded-xl border border-slate-200">
                    <img
                      src={formData.image}
                      alt="Category preview"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

              {error && (
                <p className="text-sm text-red-600">
                  {error}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103b2e] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {editingCategory ? "Update" : "Add Category"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
