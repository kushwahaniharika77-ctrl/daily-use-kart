
import {
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from "react";

import {
  Package,
  RefreshCw,
  Search,
  Store,
  User,
  Tag,
  IndianRupee,
  AlertCircle,
  CheckCircle,
  XCircle,
  Star,
  Boxes,
} from "lucide-react";

import api from "../../api/api";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Fetch all products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin/products");

      if (res.data?.success) {
        setProducts(res.data.data || []);
      } else {
        setError(
          res.data?.message || "Failed to fetch products"
        );
      }
    } catch (err) {
      console.error("Fetch Admin Products Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load products"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Keep latest fetch function
  const fetchProductsRef = useRef(fetchProducts);

  useEffect(() => {
    fetchProductsRef.current = fetchProducts;
  }, [fetchProducts]);

  // Fetch on component mount
  useEffect(() => {
    fetchProductsRef.current();
  }, []);

  // Unique categories
  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => product.category_name)
          .filter(Boolean)
      ),
    ];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (product.name || "")
          .toLowerCase()
          .includes(searchText) ||
        (product.shop_name || "")
          .toLowerCase()
          .includes(searchText) ||
        (product.owner_name || "")
          .toLowerCase()
          .includes(searchText);

      const matchesCategory =
        categoryFilter === "ALL" ||
        product.category_name === categoryFilter;

      const available =
        Number(product.is_available) === 1;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "AVAILABLE" && available) ||
        (statusFilter === "UNAVAILABLE" && !available) ||
        (statusFilter === "OUT_OF_STOCK" &&
          Number(product.stock) <= 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [products, search, categoryFilter, statusFilter]);

  // Summary counts
  const availableProducts = products.filter(
    (product) => Number(product.is_available) === 1
  ).length;

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) <= 0
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5
  ).length;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Products Catalog
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage all platform products
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProducts}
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
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Total Products
            </p>
            <Package size={19} className="text-blue-500" />
          </div>

          <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
            {products.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Available
            </p>
            <CheckCircle
              size={19}
              className="text-emerald-500"
            />
          </div>

          <h2 className="mt-3 text-2xl font-extrabold text-emerald-600">
            {availableProducts}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Out of Stock
            </p>
            <XCircle size={19} className="text-red-500" />
          </div>

          <h2 className="mt-3 text-2xl font-extrabold text-red-600">
            {outOfStockProducts}
          </h2>
        </div>

        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Low Stock
            </p>
            <Boxes size={19} className="text-amber-500" />
          </div>

          <h2 className="mt-3 text-2xl font-extrabold text-amber-600">
            {lowStockProducts}
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">

        {/* Search */}
        <div className="relative md:col-span-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product, shop or seller..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#164b3b] focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#164b3b]"
        >
          <option value="ALL">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#164b3b]"
        >
          <option value="ALL">All Status</option>
          <option value="AVAILABLE">Available</option>
          <option value="UNAVAILABLE">Unavailable</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
      </div>

      {/* Results Count */}
      {!loading && !error && (
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-bold text-slate-800">
            {filteredProducts.length}
          </span>{" "}
          of {products.length} products
        </p>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16">
          <RefreshCw
            size={30}
            className="animate-spin text-[#164b3b]"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading products...
          </p>
        </div>
      )}

      {/* Error */}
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
            onClick={fetchProducts}
            className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty Products */}
      {!loading && !error && products.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <Package
            size={45}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-3 font-bold text-slate-800">
            No Products Found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Products will appear here when sellers add them.
          </p>
        </div>
      )}

      {/* No Filter Results */}
      {!loading &&
        !error &&
        products.length > 0 &&
        filteredProducts.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">
            <Search
              size={35}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-3 font-bold text-slate-800">
              No Matching Products
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        )}

      {/* Product Cards */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {filteredProducts.map((product) => {
            const available =
              Number(product.is_available) === 1;

            const stock = Number(product.stock || 0);

            const stockLabel =
              stock <= 0
                ? "Out of Stock"
                : stock <= 5
                  ? "Low Stock"
                  : "In Stock";

            const stockStyle =
              stock <= 0
                ? "bg-red-100 text-red-700"
                : stock <= 5
                  ? "bg-amber-100 text-amber-700"
                  : "bg-emerald-100 text-emerald-700";

            return (
              <div
                key={product.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >

                {/* Product Image */}
                <div className="relative flex h-44 items-center justify-center bg-slate-100">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <Package
                      size={45}
                      className="text-slate-300"
                    />
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                      available
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {available ? "Available" : "Unavailable"}
                  </span>
                </div>

                {/* Product Details */}
                <div className="space-y-4 p-4">

                  {/* Name and ID */}
                  <div>
                    <h3 className="truncate text-base font-extrabold text-slate-900">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Product ID: #{product.id}
                    </p>
                  </div>

                  {/* Price and Rating */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 font-extrabold text-emerald-700">
                      <IndianRupee size={17} />
                      <span>{Number(product.price).toFixed(2)}</span>
                    </div>

                    <div className="flex items-center gap-1 text-sm text-amber-500">
                      <Star size={15} fill="currentColor" />
                      <span className="font-bold">
                        {product.rating ?? "0.0"}
                      </span>
                      <span className="text-xs text-slate-400">
                        ({product.reviews ?? 0})
                      </span>
                    </div>
                  </div>

                  {/* Category */}
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Tag
                      size={16}
                      className="shrink-0 text-slate-400"
                    />
                    <span>
                      {product.category_name || "Uncategorized"}
                    </span>
                  </div>

                  {/* Shop */}
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Store
                      size={16}
                      className="shrink-0 text-slate-400"
                    />
                    <span className="truncate">
                      {product.shop_name || "No Shop Assigned"}
                    </span>
                  </div>

                  {/* Seller */}
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <User
                      size={16}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />

                    <div className="min-w-0">
                      <p className="truncate">
                        {product.owner_name || "Seller unavailable"}
                      </p>

                      <p className="break-all text-xs text-slate-400">
                        {product.owner_email || "Email unavailable"}
                      </p>
                    </div>
                  </div>

                  {/* Stock */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        Available Stock
                      </p>

                      <p className="mt-1 font-extrabold text-slate-800">
                        {stock} units
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${stockStyle}`}
                    >
                      {stockLabel}
                    </span>
                  </div>

                  {/* Shop Approval */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">
                      Shop Approval
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        product.approval_status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-700"
                          : product.approval_status === "REJECTED"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {product.approval_status || "N/A"}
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

export default AdminProducts;
