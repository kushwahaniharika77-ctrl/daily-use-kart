import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  X,
  Image as ImageIcon,
  RefreshCw,
  ShoppingBag,
  Boxes,
} from "lucide-react";

import api from "../../api/api";

const initialProduct = {
  name: "",
  category_id: "",
  price: "",
  stock: "",
  image: "",
  description: "",
};

// Read stock safely from the field names commonly returned by product APIs.
// Return null when the API did not include any stock field, so a missing field
// is not confused with a real stock value of zero.
const readProductStock = (product) => {
  const possibleValues = [
    product?.stock,
    product?.quantity,
    product?.current_stock,
    product?.available_stock,
    product?.inventory_quantity,
    product?.inventory?.quantity,
    product?.inventory?.stock,
  ];

  const value = possibleValues.find(
    (item) => item !== undefined && item !== null && item !== "",
  );

  if (value === undefined) return null;

  const stock = Number(value);
  return Number.isFinite(stock) && stock >= 0 ? stock : 0;
};

const getProductStock = (product) => readProductStock(product) ?? 0;

const isProductAvailable = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  return ["1", "true", "yes"].includes(String(value).toLowerCase());
};

const normalizeProduct = (product) => ({
  ...product,
  id: product.id,
  stock: getProductStock(product),
  is_available: isProductAvailable(product.is_available),
});

const extractArray = (response) => {
  const data = response?.data?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};

// The seller endpoint is the source of the seller's product list. If it omits
// stock, use the existing public catalogue endpoint to fill stock values for
// those same product IDs only. This does not add unrelated catalogue products.
const fetchSellerProducts = async () => {
  const response = await api.get("/products/my-products");

  if (response.data?.success === false) {
    throw new Error(
      response.data?.message || "Unable to load seller products.",
    );
  }

  let sellerProducts = extractArray(response);
  const hasMissingStock = sellerProducts.some(
    (product) => readProductStock(product) === null,
  );

  if (hasMissingStock && sellerProducts.length > 0) {
    try {
      const catalogueResponse = await api.get("/products");
      const catalogueProducts = extractArray(catalogueResponse);
      const catalogueById = new Map(
        catalogueProducts.map((product) => [String(product.id), product]),
      );

      sellerProducts = sellerProducts.map((product) => {
        if (readProductStock(product) !== null) return product;

        const catalogueProduct = catalogueById.get(String(product.id));
        const catalogueStock = readProductStock(catalogueProduct);

        return catalogueStock === null
          ? product
          : { ...product, stock: catalogueStock };
      });
    } catch (catalogueError) {
      console.warn(
        "Could not supplement missing seller stock values:",
        catalogueError?.response?.data || catalogueError?.message,
      );
    }
  }

  return sellerProducts.map(normalizeProduct);
};

const SellerProducts = ({ onBack }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState(initialProduct);

  const [activeTab, setActiveTab] = useState("existing");
  const [existingProducts, setExistingProducts] = useState([]);
  const [existingSearch, setExistingSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [assigningId, setAssigningId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load the logged-in seller's products and categories.
  const loadSellerData = useCallback(async () => {
    try {
      setError("");

      const [productData, categoriesResponse] = await Promise.all([
        fetchSellerProducts(),
        api.get("/categories"),
      ]);

      if (categoriesResponse.data?.success === false) {
        throw new Error(
          categoriesResponse.data?.message || "Unable to load categories.",
        );
      }

      const categoryData = extractArray(categoriesResponse);
      setProducts(productData);
      setCategories(categoryData);
    } catch (err) {
      console.error("Load seller data error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load seller data.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSellerData();
  }, [loadSellerData]);

  const refreshProducts = useCallback(async () => {
    const productData = await fetchSellerProducts();
    setProducts(productData);
    return productData;
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      await loadSellerData();
    } finally {
      setRefreshing(false);
    }
  };

  // Fetch catalogue products that can be assigned to this seller's shop.
  const fetchExistingProducts = async (searchValue = "") => {
    try {
      setLoadingExisting(true);
      setError("");

      const response = await api.get("/products/available", {
        params: { search: searchValue },
      });

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Unable to fetch existing products.",
        );
      }

      setExistingProducts(extractArray(response).map(normalizeProduct));
    } catch (err) {
      console.error(
        "Fetch existing products error:",
        err.response?.data || err,
      );
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to fetch existing products.",
      );
    } finally {
      setLoadingExisting(false);
    }
  };

  const handleExistingSearch = (value) => {
    setExistingSearch(value);
    void fetchExistingProducts(value);
  };

  // Assign an existing catalogue product to the logged-in seller's shop.
  const handleAssignProduct = async (product) => {
    setError("");
    setSuccess("");

    try {
      setAssigningId(product.id);
      const response = await api.post(`/products/${product.id}/assign`);

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Unable to add product to your shop.",
        );
      }

      setSuccess(`${product.name} added to your shop successfully.`);
      await refreshProducts();
      await fetchExistingProducts(existingSearch);
    } catch (err) {
      console.error("Assign product error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to add product to your shop.",
      );
    } finally {
      setAssigningId(null);
    }
  };

  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        String(product.name || "")
          .toLowerCase()
          .includes(searchText) ||
        String(product.category_name || "")
          .toLowerCase()
          .includes(searchText);

      const matchesCategory =
        selectedCategory === "All" ||
        String(product.category_id) === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  const totalStock = useMemo(
    () =>
      products.reduce((total, product) => total + getProductStock(product), 0),
    [products],
  );

  const activeProducts = products.filter(
    (product) => product.is_available,
  ).length;
  const lowStockProducts = products.filter(
    (product) => product.is_available && getProductStock(product) <= 5,
  ).length;

  const resetForm = () => {
    setNewProduct(initialProduct);
    setEditingProduct(null);
    setShowForm(false);
    setActiveTab("existing");
    setExistingSearch("");
    setExistingProducts([]);
    setError("");
  };

  const openAddForm = () => {
    setError("");
    setSuccess("");
    setEditingProduct(null);
    setNewProduct({
      ...initialProduct,
      category_id: categories.length ? String(categories[0].id) : "",
    });
    setExistingSearch("");
    setExistingProducts([]);
    setActiveTab("existing");
    setShowForm(true);
    void fetchExistingProducts("");
  };

  const openCreateTab = () => {
    setError("");
    setSuccess("");
    setEditingProduct(null);
    setNewProduct({
      ...initialProduct,
      category_id: categories.length ? String(categories[0].id) : "",
    });
    setActiveTab("new");
  };

  const handleEdit = (product) => {
    setError("");
    setSuccess("");
    setEditingProduct(product);
    setNewProduct({
      name: product.name || "",
      category_id: String(product.category_id || ""),
      price: product.price ?? "",
      stock: getProductStock(product),
      image: product.image || "",
      description: product.description || "",
    });
    setShowForm(true);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setNewProduct((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const price = Number(newProduct.price);
    const stock = Number(newProduct.stock);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a valid non-negative whole number.");
      return;
    }

    const payload = {
      category_id: Number(newProduct.category_id),
      name: newProduct.name.trim(),
      description: newProduct.description.trim(),
      price,
      image: newProduct.image.trim(),
      stock, // <-- Stock quantity passed directly
      is_available: true,
    };

    try {
      setSaving(true);
      let response;
      if (editingProduct) {
        response = await api.put(`/products/${editingProduct.id}`, payload);
      } else {
        response = await api.post("/products", payload);
      }

      if (response.data?.success) {
        setSuccess(
          editingProduct ? "Stock updated!" : "Product added with high stock!",
        );
        setShowForm(false);
        await refreshProducts(); // Refresh seller product state
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update product stock.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setDeletingId(product.id);
      const response = await api.delete(`/products/${product.id}`);

      if (response.data?.success === false) {
        throw new Error(response.data?.message || "Unable to delete product.");
      }

      setProducts((previous) =>
        previous.filter((item) => String(item.id) !== String(product.id)),
      );
      setSuccess("Product deleted successfully.");
    } catch (err) {
      console.error("Delete product error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete product.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getProductStatus = (product) => {
    if (!product.is_available) return "Inactive";
    if (getProductStock(product) <= 5) return "Low Stock";
    return "Active";
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 pb-24 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
              My Products
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your shop products and inventory
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            aria-label="Refresh products"
            title="Refresh products"
          >
            <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            onClick={openAddForm}
            disabled={!categories.length}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={19} />
            Add Product
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Products</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {products.length}
              </h2>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Package size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Stock</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {totalStock.toLocaleString("en-IN")}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Units across your products
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Boxes size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active Products</p>
          <h2 className="mt-2 text-3xl font-bold text-emerald-600">
            {activeProducts}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Low Stock Products</p>
          <h2 className="mt-2 text-3xl font-bold text-orange-500">
            {lowStockProducts}
          </h2>
        </div>
      </div>

      {/* Messages */}
      {error && !showForm && (
        <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Search and Category Filters */}
      <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your products..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium ${selectedCategory === "All" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                type="button"
                key={category.id}
                onClick={() => setSelectedCategory(String(category.id))}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium ${selectedCategory === String(category.id) ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Seller Product List */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className="text-center">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-emerald-600"
            />
            <p className="mt-3 text-sm text-slate-500">
              Loading your products...
            </p>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white px-4 py-16 text-center shadow-sm">
          <Package size={48} className="mx-auto text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-700">
            No Products Found
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            {products.length === 0
              ? "You have not added any products yet."
              : "Try changing your search or category filter."}
          </p>
          {products.length === 0 && (
            <button
              type="button"
              onClick={openAddForm}
              disabled={!categories.length}
              className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <span className="inline-flex items-center gap-2">
                <Plus size={18} />
                Add Your First Product
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => {
            const status = getProductStatus(product);
            const stock = getProductStock(product);

            return (
              <div
                key={product.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative flex h-48 items-center justify-center bg-slate-100">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-slate-400">
                      <ImageIcon size={38} />
                      <span className="mt-2 text-xs">No product image</span>
                    </div>
                  )}
                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${status === "Active" ? "bg-emerald-100 text-emerald-700" : status === "Low Stock" ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"}`}
                  >
                    {status}
                  </span>
                </div>

                <div className="p-5">
                  <div className="mb-3">
                    <p className="text-xs font-medium text-emerald-600">
                      {product.category_name || "Uncategorized"}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-800">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {product.description}
                      </p>
                    )}
                  </div>

                  <div className="mb-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">Price</p>
                      <p className="mt-1 text-xl font-bold text-slate-800">
                        ₹{Number(product.price || 0).toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Available Stock</p>
                      <p
                        className={`mt-1 text-lg font-semibold ${stock <= 5 ? "text-orange-600" : "text-slate-700"}`}
                      >
                        {stock} units
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      disabled={deletingId === product.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      {deletingId === product.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {editingProduct ? "Edit Product" : "Add Product"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Add an existing product or create a new one
                </p>
              </div>
              <button
                type="button"
                onClick={resetForm}
                disabled={saving || assigningId !== null}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            {!editingProduct && (
              <div className="flex gap-2 border-b border-slate-100 px-5 pt-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("existing");
                    setError("");
                  }}
                  className={`rounded-t-xl px-4 py-3 text-sm font-semibold ${activeTab === "existing" ? "border-b-2 border-emerald-600 text-emerald-700" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <span className="flex items-center gap-2">
                    <ShoppingBag size={17} />
                    Existing Products
                  </span>
                </button>
                <button
                  type="button"
                  onClick={openCreateTab}
                  className={`rounded-t-xl px-4 py-3 text-sm font-semibold ${activeTab === "new" ? "border-b-2 border-emerald-600 text-emerald-700" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <span className="flex items-center gap-2">
                    <Plus size={17} />
                    Create New Product
                  </span>
                </button>
              </div>
            )}

            {!editingProduct && activeTab === "existing" && (
              <div className="p-5 sm:p-6">
                <div className="relative mb-5">
                  <Search
                    size={19}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={existingSearch}
                    onChange={(event) =>
                      handleExistingSearch(event.target.value)
                    }
                    placeholder="Search existing products..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {loadingExisting ? (
                  <div className="flex min-h-48 items-center justify-center">
                    <div className="text-center">
                      <RefreshCw
                        size={28}
                        className="mx-auto animate-spin text-emerald-600"
                      />
                      <p className="mt-3 text-sm text-slate-500">
                        Searching products...
                      </p>
                    </div>
                  </div>
                ) : existingProducts.length === 0 ? (
                  <div className="py-12 text-center">
                    <Package size={42} className="mx-auto text-slate-300" />
                    <h3 className="mt-3 font-semibold text-slate-700">
                      No Existing Products Found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Try another product name or create a new product.
                    </p>
                    <button
                      type="button"
                      onClick={openCreateTab}
                      className="mt-4 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Create New Product
                    </button>
                  </div>
                ) : (
                  <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
                    {existingProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 p-2.5 transition hover:border-emerald-300"
                      >
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon size={24} className="text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-medium text-emerald-600">
                            {product.category_name || "Uncategorized"}
                          </p>
                          <h3 className="truncate text-sm font-semibold text-slate-800">
                            {product.name}
                          </h3>
                          <div className="mt-1 flex items-center gap-3">
                            <span className="text-sm font-bold text-slate-800">
                              ₹{Number(product.price || 0).toFixed(2)}
                            </span>
                            <span className="text-xs text-slate-500">
                              Stock: {getProductStock(product)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAssignProduct(product)}
                          disabled={assigningId !== null}
                          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {assigningId === product.id ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <Plus size={15} />
                          )}
                          {assigningId === product.id ? "Adding..." : "Add"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(activeTab === "new" || editingProduct) && (
              <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newProduct.name}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Category *
                  </label>
                  <select
                    name="category_id"
                    value={newProduct.category_id}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={newProduct.price}
                      onChange={handleInputChange}
                      placeholder="Enter price"
                      min="0.01"
                      step="0.01"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={newProduct.stock}
                      onChange={handleInputChange}
                      placeholder="Enter stock"
                      min="0"
                      step="1"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Image URL
                  </label>
                  <input
                    type="url"
                    name="image"
                    value={newProduct.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={newProduct.description}
                    onChange={handleInputChange}
                    placeholder="Enter product description"
                    rows="3"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {saving && <RefreshCw size={16} className="animate-spin" />}
                    {saving
                      ? "Saving..."
                      : editingProduct
                        ? "Update Product"
                        : "Save Product"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProducts;
