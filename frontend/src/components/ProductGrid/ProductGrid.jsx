
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiStar, FiShoppingBag, FiCheck } from "react-icons/fi";
import api from "../../api/api";

const productDetails = [
  {
    name: "Wireless Noise Cancelling Headphones",
    originalPrice: "$199",
    fallbackImage:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Classic Denim Jacket",
    originalPrice: "$79",
    fallbackImage:
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Matte Finish Lipstick & Gloss",
    originalPrice: "$29",
    fallbackImage:
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Fresh Organic Avocados (Pack of 4)",
    originalPrice: "$12.99",
    fallbackImage:
      "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=400&q=80",
  },
];

const ProductGrid = () => {
  const [products, setProducts] = useState([]);
  const [addedProductId, setAddedProductId] = useState(null);
  const [loadingProductId, setLoadingProductId] = useState(null);
  const [error, setError] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setError("");

        const response = await api.get("/products");

        if (!response.data?.success) {
          throw new Error(
            response.data?.message || "Products could not be fetched."
          );
        }

        const databaseProducts = response.data.data || [];

        const selectedProducts = productDetails
          .map((details) => {
            const dbProduct = databaseProducts.find(
              (item) => item.name === details.name
            );

            if (!dbProduct) {
              return null;
            }

            return {
              ...dbProduct,
              category: dbProduct.category_name || "Products",
              price: "$" + Number(dbProduct.price).toFixed(2),
              originalPrice: details.originalPrice,
              rating: Number(dbProduct.rating || 0).toFixed(1),
              image: dbProduct.image || details.fallbackImage,
            };
          })
          .filter(Boolean);

        setProducts(selectedProducts);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load products."
        );
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, []);

  // Fetch cart count
  useEffect(() => {
    const fetchCartCount = async () => {
      const userId = Number(localStorage.getItem("userId"));

      if (!userId) {
        setCartCount(0);
        return;
      }

      try {
        const response = await api.get("/cart/" + userId);

        if (response.data?.success) {
          const items = response.data.data?.items || [];

          const count = items.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
          );

          setCartCount(count);
        }
      } catch (err) {
        console.error("Unable to fetch cart count:", err);
      }
    };

    fetchCartCount();
  }, []);

  // Add product to cart
  const handleAddToCart = async (product) => {
    setError("");

    const userId = Number(localStorage.getItem("userId"));

    if (!userId) {
      setError("Please login before adding products to your cart.");
      return;
    }

    if (!product.id) {
      setError("Product database ID is missing.");
      return;
    }

    try {
      setLoadingProductId(product.id);

      const response = await api.post("/cart", {
        user_id: userId,
        product_id: product.id,
        quantity: 1,
      });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Could not add product to cart."
        );
      }

      const items = response.data.data?.items || [];

      const count = items.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      );

      setCartCount(count);
      setAddedProductId(product.id);

      window.dispatchEvent(
        new CustomEvent("cartUpdated", {
          detail: {
            cart: response.data.data,
            count: count,
          },
        })
      );

      setTimeout(() => {
        setAddedProductId((current) =>
          current === product.id ? null : current
        );
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to add product to cart."
      );
    } finally {
      setLoadingProductId(null);
    }
  };

  return (
    <section className="px-4 sm:px-8 my-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-900">
          Trending Products
        </h3>

        <div className="text-xs font-bold text-emerald-800">
          Cart: {cartCount}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {loadingProducts ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No products available.
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((product) => (
            <motion.div
              key={product.id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col justify-between group"
            >
              <div>
                <div className="relative overflow-hidden rounded-xl bg-slate-100 aspect-square mb-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />

                  <span className="absolute top-2 left-2 bg-emerald-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {product.category}
                  </span>
                </div>

                <div className="flex items-center space-x-1 mb-1">
                  <FiStar className="text-xs fill-amber-500 stroke-none" />

                  <span className="text-xs font-bold text-slate-700">
                    {product.rating}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                  {product.name}
                </h4>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div>
                  <span className="text-sm font-black text-slate-900">
                    {product.price}
                  </span>

                  <span className="text-[10px] text-slate-400 line-through ml-1">
                    {product.originalPrice}
                  </span>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  disabled={
                    loadingProductId === product.id ||
                    Number(product.stock) <= 0
                  }
                  onClick={() => handleAddToCart(product)}
                  aria-label={"Add " + product.name + " to cart"}
                  className={
                    (addedProductId === product.id
                      ? "bg-emerald-600"
                      : "bg-orange-500 hover:bg-orange-600") +
                    " text-white p-2 rounded-xl shadow transition disabled:opacity-60"
                  }
                >
                  {loadingProductId === product.id ? (
                    <span className="text-xs">...</span>
                  ) : addedProductId === product.id ? (
                    <FiCheck className="text-sm" />
                  ) : (
                    <FiShoppingBag className="text-sm" />
                  )}
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductGrid;
