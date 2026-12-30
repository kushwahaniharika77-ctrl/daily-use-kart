import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  LoaderCircle,
  RefreshCw,
  Boxes,
  AlertTriangle,
  Package,
  Search,
  CheckCircle2,
} from "lucide-react";
import api from "../../api/api";

const readStockValue = (product) => {
  const values = [
    product?.stock,
    product?.quantity,
    product?.current_stock,
    product?.available_stock,
    product?.inventory_quantity,
    product?.inventory?.quantity,
    product?.inventory?.stock,
  ];

  const value = values.find(
    (item) => item !== undefined && item !== null && item !== ""
  );

  if (value === undefined) return null;

  const stock = Number(value);
  return Number.isFinite(stock) && stock >= 0 ? stock : 0;
};

const getStockValue = (product) => readStockValue(product) ?? 0;

const extractProducts = (response) => {
  const data = response?.data?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.rows)) return data.rows;

  return [];
};

const normalizeProduct = (product) => ({
  ...product,
  id: product.id,
  stock: getStockValue(product),
  category_name:
    product.category_name || product.category || product.categoryName || "General",
});

const SellerInventory = ({ onBack }) => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const requestControllers = useRef(new Set());

  // Use the same seller-specific endpoint as SellerProducts.jsx.
  // This ensures Inventory displays products belonging to the logged-in seller.
  const fetchInventory = useCallback(async () => {
    const controller = new AbortController();
    requestControllers.current.add(controller);

    try {
      setError("");
      const response = await api.get("/products/my-products", {
        signal: controller.signal,
      });

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Unable to load seller inventory."
        );
      }

      let sellerProducts = extractProducts(response);

      // Some seller list responses may omit stock. In that case, supplement
      // only the matching seller product IDs from the public catalogue.
      const hasMissingStock = sellerProducts.some(
        (product) => readStockValue(product) === null
      );

      if (hasMissingStock && sellerProducts.length > 0) {
        try {
          const catalogueResponse = await api.get("/products", {
            signal: controller.signal,
          });
          const catalogueProducts = extractProducts(catalogueResponse);
          const catalogueById = new Map(
            catalogueProducts.map((product) => [String(product.id), product])
          );

          sellerProducts = sellerProducts.map((product) => {
            if (readStockValue(product) !== null) return product;

            const catalogueProduct = catalogueById.get(String(product.id));
            const catalogueStock = readStockValue(catalogueProduct);

            return catalogueStock === null
              ? product
              : { ...product, stock: catalogueStock };
          });
        } catch (catalogueError) {
          if (catalogueError.code !== "ERR_CANCELED") {
            console.warn(
              "Could not supplement missing inventory stock values:",
              catalogueError.response?.data || catalogueError.message
            );
          }
        }
      }

      setProducts(sellerProducts.map(normalizeProduct));
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        console.error("Seller inventory loading error:", err.response?.data || err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load seller inventory."
        );
      }
    } finally {
      requestControllers.current.delete(controller);
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Schedule the initial fetch to avoid synchronous state updates inside an effect.
  // Refresh inventory automatically every 15 seconds.
  useEffect(() => {
    const initialFetchId = window.setTimeout(() => {
      void fetchInventory();
    }, 0);

    const intervalId = window.setInterval(() => {
      void fetchInventory();
    }, 15000);

    return () => {
      window.clearTimeout(initialFetchId);
      window.clearInterval(intervalId);
      requestControllers.current.forEach((controller) => controller.abort());
      // eslint-disable-next-line react-hooks/exhaustive-deps
      requestControllers.current.clear();
    };
  }, [fetchInventory]);

  const handleRefresh = () => {
    setLoading(true);
    setSuccess("");
    void fetchInventory();
  };

  const handleStockUpdate = async (productId, newStock) => {
    if (!Number.isInteger(newStock) || newStock < 0) return;

    setError("");
    setSuccess("");
    setUpdatingId(productId);

    try {
      const productToUpdate = products.find(
        (p) => String(p.id) === String(productId)
      );

      if (!productToUpdate) {
        throw new Error("Product not found in local state.");
      }

      // Send required fields along with the boolean-casted is_available value
      const response = await api.put(`/products/${productId}`, {
        name: productToUpdate.name,
        category_id: Number(productToUpdate.category_id || 1),
        price: Number(productToUpdate.price || 0),
        description: productToUpdate.description || "",
        image: productToUpdate.image || "",
        badge: productToUpdate.badge || "New",
        rating: Number(productToUpdate.rating || 0),
        reviews: Number(productToUpdate.reviews || 0),
        is_available: Boolean(productToUpdate.is_available),
        stock: newStock,
      });

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Unable to update product stock."
        );
      }

      // Refresh from the backend so the UI always reflects the saved database value.
      await fetchInventory();
      setSuccess("Product stock updated successfully.");
    } catch (err) {
      console.error("Seller inventory stock update error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update product stock."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;

    return products.filter((product) =>
      [product.name, product.category_name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [products, search]);

  const totalStock = useMemo(
    () => products.reduce((total, product) => total + getStockValue(product), 0),
    [products]
  );

  const lowStockCount = useMemo(
    () => products.filter((product) => getStockValue(product) <= 5).length,
    [products]
  );

  const inStockCount = products.filter(
    (product) => getStockValue(product) > 5
  ).length;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-5 pb-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
              aria-label="Back to seller dashboard"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Inventory Management
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Track and manage stock for your shop products
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#164b3b] hover:bg-emerald-50 disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <RefreshCw size={16} />
            )}
            Refresh
          </button>
        </header>

        {error && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              className="font-semibold"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={17} />
            {success}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Total Products</p>
              <Package className="text-emerald-700" size={20} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#164b3b]">
              {products.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Total Stock</p>
              <Boxes className="text-emerald-700" size={20} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#164b3b]">
              {totalStock.toLocaleString("en-IN")} units
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">In Stock Products</p>
              <CheckCircle2 className="text-emerald-700" size={20} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-emerald-600">
              {inStockCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Low Stock Alerts (≤ 5)</p>
              <AlertTriangle className="text-amber-600" size={20} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-amber-600">
              {lowStockCount}
            </p>
          </div>
        </div>

        {/* Inventory Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900">Stock Status</h2>
              <p className="mt-1 text-xs text-slate-500">
                Inventory is loaded from your seller product list
              </p>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <LoaderCircle className="mr-2 animate-spin text-emerald-700" size={20} />
              Loading inventory...
            </div>
          ) : products.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Boxes className="mx-auto text-slate-300" size={34} />
              <p className="mt-3 font-semibold text-slate-700">No seller products found</p>
              <p className="mt-1 text-sm text-slate-500">
                Add or assign products from My Products, then refresh this page.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              No products match your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-180 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-bold">Product</th>
                    <th className="px-5 py-3 font-bold">Category</th>
                    <th className="px-5 py-3 font-bold">Price</th>
                    <th className="px-5 py-3 font-bold">Stock Status</th>
                    <th className="px-5 py-3 text-right font-bold">Adjust Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((product) => {
                    const stock = getStockValue(product);
                    const isLow = stock <= 5;
                    const isUpdating = updatingId === product.id;

                    return (
                      <tr key={product.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-800">{product.name}</p>
                          <p className="mt-0.5 text-xs text-slate-400">ID: {product.id}</p>
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {product.category_name}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                              stock === 0
                                ? "bg-red-100 text-red-700"
                                : isLow
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {stock === 0
                              ? "Out of Stock"
                              : isLow
                                ? `${stock} units · Low Stock`
                                : `${stock} units · In Stock`}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isUpdating || stock <= 0}
                              onClick={() => void handleStockUpdate(product.id, stock - 1)}
                              aria-label={`Decrease ${product.name} stock`}
                              className="h-8 w-8 rounded-lg border border-slate-200 font-bold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              −
                            </button>
                            <span className="w-10 text-center font-bold text-slate-800">
                              {isUpdating ? (
                                <LoaderCircle size={16} className="mx-auto animate-spin" />
                              ) : (
                                stock
                              )}
                            </span>
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => void handleStockUpdate(product.id, stock + 1)}
                              aria-label={`Increase ${product.name} stock`}
                              className="h-8 w-8 rounded-lg border border-slate-200 font-bold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default SellerInventory;