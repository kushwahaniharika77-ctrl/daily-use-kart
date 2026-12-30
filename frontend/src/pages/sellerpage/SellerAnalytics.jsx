import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, RefreshCw, Boxes, AlertTriangle, Package } from "lucide-react";
import api from "../../api/api";

const SellerInventory = ({ onBack }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchInventory = useCallback(async (signal) => {
    try {
      setError("");
      // Dashboard stats se products list ya low-stock info fetch karna ya correct endpoint use karna
      const response = await api.get("/shops/dashboard/stats", { signal });
      if (response.data?.success) {
        // Agar backend stats mein products array ya list bhej raha hai
        const data = response.data.data;
        const fetchedProducts = Array.isArray(data?.products) 
          ? data.products 
          : Array.isArray(data) 
            ? data 
            : [];
        setProducts(fetchedProducts);
      } else {
        throw new Error(response.data?.message || "Unable to load inventory.");
      }
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setError(err.response?.data?.message || err.message || "Unable to load inventory.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchInventory(controller.signal);

    const intervalId = setInterval(() => {
      const intervalController = new AbortController();
      void fetchInventory(intervalController.signal);
    }, 15000);

    return () => {
      controller.abort();
      clearInterval(intervalId);
    };
  }, [fetchInventory]);

  const handleRefresh = () => {
    setLoading(true);
    const controller = new AbortController();
    void fetchInventory(controller.signal);
  };

  const handleStockUpdate = async (productId, newStock) => {
    if (newStock < 0) return;
    try {
      setUpdatingId(productId);
      const response = await api.put(`/products/${productId}`, { stock: newStock });
      if (response.data?.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update stock");
    } finally {
      setUpdatingId(null);
    }
  };

  const lowStockCount = products.filter((p) => Number(p.stock || 0) <= 5).length;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Inventory Management
              </h1>
              <p className="mt-1 text-xs text-slate-500">Track and manage stock levels</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#164b3b] hover:bg-emerald-50 disabled:opacity-50"
          >
            {loading ? <LoaderCircle size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            Refresh
          </button>
        </header>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Total Products</p>
              <Package className="text-emerald-700" size={20} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#164b3b]">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Low Stock Alerts (≤ 5)</p>
              <AlertTriangle className="text-amber-600" size={20} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-amber-600">{lowStockCount}</p>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-extrabold text-slate-900">Stock Status</h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <LoaderCircle className="mr-2 animate-spin text-emerald-700" size={20} />
              Loading inventory...
            </div>
          ) : products.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Boxes className="mx-auto text-slate-300" size={34} />
              <p className="mt-3 font-semibold text-slate-700">No products found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-150 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-bold">Product</th>
                    <th className="px-5 py-3 font-bold">Category</th>
                    <th className="px-5 py-3 font-bold">Price</th>
                    <th className="px-5 py-3 font-bold">Stock</th>
                    <th className="px-5 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => {
                    const stock = Number(product.stock || 0);
                    const isLow = stock <= 5;
                    return (
                      <tr key={product.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 font-bold text-slate-800">{product.name}</td>
                        <td className="px-5 py-4 text-slate-600">{product.category || "General"}</td>
                        <td className="px-5 py-4 text-slate-600">₹{product.price}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                              isLow ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {stock} in stock {isLow && "⚠️"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={updatingId === product.id}
                              onClick={() => handleStockUpdate(product.id, stock - 1)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold hover:bg-slate-100 disabled:opacity-50"
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-bold">{stock}</span>
                            <button
                              type="button"
                              disabled={updatingId === product.id}
                              onClick={() => handleStockUpdate(product.id, stock + 1)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold hover:bg-slate-100 disabled:opacity-50"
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
        </div>
      </div>
    </div>
  );
};

export default SellerInventory;