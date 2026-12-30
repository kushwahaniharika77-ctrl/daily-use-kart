
import { useCallback, useEffect, useState } from "react";
import api from "../api/api";

import Header from "../components/Header";
import SearchBar from "../components/SearchBar";
import BannerCarousel from "../components/BannerCarousel/BannerCarousel";
import CategoryGrid from "../components/CategoryNav/CategoryGrid";
import TopRatedShops from "../components/TopRatedShops/TopRatedShops";
import BottomNav from "../components/BottomNav";
import ProductGrid from "../components/ProductGrid/ProductGrid";

import RiderDashboard from "../components/RiderDashboard";
import DeliveryNavigation from "../components/DeliveryNavigation";
import PickupDetails from "../components/PickupDetails";
import BusinessAnalytics from "../components/BusinessAnalytics";
import SellerEarnings from "./sellerpage/SellerEarnings";
import { SampleProducts } from "../data/SampleProducts";

import SellerDashboard from "./sellerpage/SellerDashboard";
import SellerShop from "./sellerpage/SellerShop";
import SellerProducts from "./sellerpage/SellerProducts";
import SellerOrders from "./sellerpage/SellerOrders";
import SellerInventory from "./sellerpage/SellerInventory";

// Admin
import AdminMainPage from "../components/admin/AdminMainPage";

import CartPage from "./CartPage";
import ShopDetailPage from "./ShopDetailPage";
import ProductDetailPage from "./ProductDetailPage";
import TrackOrderPage from "./TrackOrderPage";
import OrderHistoryPage from "./OrderHistoryPage";
import AccountPage from "./AccountPage";
import EarningsPage from "./EarningsPage";
import ManagerDashboard from "./ManagerDashboard";

import LoginPage from "./LoginPage";
import SignupPage from "./SignupPage";

// Select dashboard according to user role.
const getDashboardByRole = (role) => {
  switch (String(role || "").toLowerCase()) {
    case "rider":
      return "riderDashboard";

    case "shop_owner":
    case "seller":
      return "sellerDashboard";

    case "manager":
      return "managerDashboard";

    case "admin":
      return "adminDashboard";

    case "customer":
    default:
      return "home";
  }
};

const Home = () => {
  // Restore logged-in user.
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));

      if (savedUser?.id && savedUser?.role) {
        return {
          ...savedUser,
          id: Number(savedUser.id),
          role: String(savedUser.role).toLowerCase(),
        };
      }

      return null;
    } catch {
      return null;
    }
  });

  // Restore dashboard after refresh.
  const [currentView, setCurrentView] = useState(() => {
    try {
      const token = localStorage.getItem("token");
      const savedUser = JSON.parse(localStorage.getItem("user"));

      if (token && savedUser?.id && savedUser?.role) {
        return getDashboardByRole(savedUser.role);
      }

      return "login";
    } catch {
      return "login";
    }
  });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackOrderSource, setTrackOrderSource] = useState("cart");

  const [selectedProduct, setSelectedProduct] = useState(
    SampleProducts.groceries
  );

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  // Normalize backend cart response.
  const normalizeCartItems = useCallback((items = []) => {
    return items.map((item) => {
      const product =
        item.product ??
        item.products ??
        item.product_details ??
        item.productDetails ??
        item.product_data ??
        item.productData ??
        item.details?.product ??
        {};

      const productId =
        item.product_id ??
        item.productId ??
        item.product?.product_id ??
        item.product?.productId ??
        item.product?.id ??
        item.products?.product_id ??
        item.products?.productId ??
        item.products?.id ??
        item.product_details?.product_id ??
        item.product_details?.id ??
        item.productDetails?.product_id ??
        item.productDetails?.id ??
        product.product_id ??
        product.productId ??
        product.id;

      const cartRowId =
        item.cart_item_id ?? item.cartItemId ?? item.id ?? productId;

      const rawPrice =
        item.price ?? product.price ?? item.product_price ?? 0;

      const parsedPrice =
        typeof rawPrice === "string"
          ? Number(rawPrice.replace(/[^0-9.-]/g, ""))
          : Number(rawPrice);

      return {
        ...item,
        id: cartRowId,
        cart_item_id: cartRowId,
        product_id: Number(productId) || null,

        name:
          item.name ??
          item.product_name ??
          item.productName ??
          item.title ??
          product.name ??
          product.product_name ??
          product.productName ??
          product.title ??
          "Product",

        price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
        quantity: Math.max(1, Number(item.quantity) || 1),

        image:
          item.image ??
          product.image ??
          "/images/product-placeholder.png",

        product,
      };
    });
  }, []);

  // Refresh customer cart.
  const refreshCart = useCallback(
    async (userId) => {
      const id = Number(userId);

      if (!Number.isInteger(id) || id <= 0) {
        setCartItems([]);
        setCartLoading(false);
        return;
      }

      setCartLoading(true);

      try {
        const response = await api.get(`/cart/${id}`);

        if (response.data?.success === false) {
          throw new Error(
            response.data?.message || "Unable to load your cart."
          );
        }

        const cartData = response.data?.data;

        const items = Array.isArray(cartData?.items)
          ? cartData.items
          : Array.isArray(cartData)
            ? cartData
            : [];

        setCartItems(normalizeCartItems(items));
      } catch (error) {
        console.error(
          "Unable to load cart:",
          error.response?.data || error.message
        );

        setCartItems([]);
      } finally {
        setCartLoading(false);
      }
    },
    [normalizeCartItems]
  );

  // Load cart after login or refresh.
  useEffect(() => {
    if (currentUser?.role !== "customer") {
      return;
    }

    let isMounted = true;

    const loadCart = async () => {
      const id = Number(currentUser.id);

      if (!Number.isInteger(id) || id <= 0) {
        if (isMounted) {
          setCartItems([]);
          setCartLoading(false);
        }
        return;
      }

      if (isMounted) {
        setCartLoading(true);
      }

      try {
        const response = await api.get(`/cart/${id}`);

        if (!isMounted) return;

        if (response.data?.success === false) {
          throw new Error(
            response.data?.message || "Unable to load your cart."
          );
        }

        const cartData = response.data?.data;

        const items = Array.isArray(cartData?.items)
          ? cartData.items
          : Array.isArray(cartData)
            ? cartData
            : [];

        setCartItems(normalizeCartItems(items));
      } catch (error) {
        if (!isMounted) return;

        console.error(
          "Unable to load cart:",
          error.response?.data || error.message
        );

        setCartItems([]);
      } finally {
        if (isMounted) {
          setCartLoading(false);
        }
      }
    };

    void loadCart();

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id, currentUser?.role, normalizeCartItems]);

  // Listen for cart updates.
  useEffect(() => {
    if (currentUser?.role !== "customer") {
      return undefined;
    }

    const handleCartUpdated = (event) => {
      const cartData = event.detail?.cart;

      const items = Array.isArray(cartData?.items)
        ? cartData.items
        : Array.isArray(cartData)
          ? cartData
          : null;

      if (items) {
        setCartItems(normalizeCartItems(items));
      } else {
        void refreshCart(currentUser.id);
      }
    };

    window.addEventListener("cartUpdated", handleCartUpdated);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdated);
    };
  }, [currentUser, refreshCart, normalizeCartItems]);

  // Login success.
  const handleLoginSuccess = (user) => {
    if (!user?.id || !user?.role) {
      console.error("Invalid user details received after login.");
      return;
    }

    const normalizedUser = {
      ...user,
      id: Number(user.id),
      role: String(user.role).toLowerCase(),
    };

    setCurrentUser(normalizedUser);

    const dashboard = getDashboardByRole(normalizedUser.role);
    setCurrentView(dashboard);

    if (normalizedUser.role !== "customer") {
      setCartItems([]);
      setCartLoading(false);
    }
  };

  // Signup success.
  const handleSignupSuccess = () => {
    setCurrentView("login");
  };

  // Logout.
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userId");

    setCurrentUser(null);
    setCartItems([]);
    setCartLoading(false);
    setSelectedOrder(null);
    setTrackOrderSource("cart");

    setCurrentView("login");
  };

  // Update cart quantity.
  const updateQuantity = (id, delta) => {
    setCartItems((previous) =>
      previous.map((item) => {
        if (item.id === id) {
          const newQuantity = item.quantity + delta;

          return newQuantity > 0
            ? { ...item, quantity: newQuantity }
            : item;
        }

        return item;
      })
    );
  };

  // Remove cart item.
  const removeItem = (id) => {
    setCartItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // Add product to cart.
  const handleAddToCart = (productToAdd) => {
    if (currentUser?.role !== "customer") {
      window.alert(
        "Please log in with a customer account to add products."
      );
      setCurrentView("login");
      return;
    }

    const productId =
      productToAdd?.product_id ??
      productToAdd?.productId ??
      productToAdd?.product?.product_id ??
      productToAdd?.product?.id ??
      productToAdd?.products?.product_id ??
      productToAdd?.products?.id ??
      productToAdd?.product_details?.product_id ??
      productToAdd?.id;

    if (!productId) {
      window.alert("Product ID is missing. Cannot add this product.");
      return;
    }

    const normalizedProduct = {
      ...productToAdd,
      id: productToAdd?.id ?? productId,
      product_id: Number(productId),

      quantity:
        Number(productToAdd?.quantity) > 0
          ? Number(productToAdd.quantity)
          : 1,

      name:
        productToAdd?.name ??
        productToAdd?.product_name ??
        productToAdd?.productName ??
        productToAdd?.product?.name ??
        productToAdd?.products?.name ??
        productToAdd?.product_details?.name,

      price:
        productToAdd?.price ??
        productToAdd?.product?.price ??
        productToAdd?.products?.price,

      image:
        productToAdd?.image ??
        productToAdd?.product?.image ??
        productToAdd?.products?.image,
    };

    setCartItems((previous) => {
      const existing = previous.find(
        (item) =>
          Number(item.product_id ?? item.productId) ===
          Number(productId)
      );

      if (existing) {
        return previous.map((item) =>
          item === existing
            ? {
                ...item,
                quantity:
                  Number(item.quantity || 0) +
                  normalizedProduct.quantity,
              }
            : item
        );
      }

      return [...previous, normalizedProduct];
    });

    setCurrentView("cart");
  };

  // Select product.
  const handleSelectProduct = (
    product = SampleProducts.groceries
  ) => {
    setSelectedProduct(product);
    setCurrentView("productDetail");
  };

  // Open order tracking.
  const handleTrackOrder = (order) => {
    setSelectedOrder(order);
    setTrackOrderSource("orderHistory");
    setCurrentView("trackOrder");
  };

  // Render application pages.
  const renderContent = () => {
    switch (currentView) {
      // SIGNUP
      case "signup":
        return (
          <SignupPage
            onSignupSuccess={handleSignupSuccess}
            onGoToLogin={() => setCurrentView("login")}
          />
        );

      // LOGIN
      case "login":
        return (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onGoToSignup={() => setCurrentView("signup")}
          />
        );

      // CUSTOMER CART
      case "cart":
        return (
          <CartPage
            cartItems={cartItems}
            loading={cartLoading}
            updateQuantity={updateQuantity}
            removeItem={removeItem}
            onBack={() => setCurrentView("home")}
            onProceedToPay={(createdOrder) => {
              const payload = createdOrder?.data ?? createdOrder;
              const order = payload?.order ?? payload;

              if (!order?.id) {
                window.alert(
                  "The order could not be created because the order ID was not received."
                );
                return;
              }

              setSelectedOrder(order);
              setTrackOrderSource("cart");
              setCurrentView("trackOrder");
            }}
          />
        );

      // CUSTOMER ORDER HISTORY
      case "orderHistory":
        return (
          <OrderHistoryPage
            onBack={() => setCurrentView("home")}
            onTrackOrder={handleTrackOrder}
          />
        );

      // ORDER TRACKING
      case "trackOrder":
        return (
          <TrackOrderPage
            key={selectedOrder?.id ?? "no-order"}
            order={selectedOrder}
            onBack={() => setCurrentView(trackOrderSource)}
          />
        );

      // PRODUCT DETAILS
      case "productDetail":
        return (
          <ProductDetailPage
            product={selectedProduct}
            onBack={() => setCurrentView("home")}
            onAddToCart={handleAddToCart}
            onSelectCategoryProduct={(product) =>
              setSelectedProduct(product)
            }
          />
        );

      // SHOP DETAILS
      case "shopDetail":
        return (
          <ShopDetailPage
            onBack={() => setCurrentView("home")}
            onOpenCart={() => setCurrentView("cart")}
            cartCount={cartItems.length}
          />
        );

      // CATEGORIES - CUSTOMER AND ADMIN
      case "categories":
        if (currentUser?.role === "admin") {
          return <AdminMainPage onLogout={handleLogout} />;
        }

        if (currentUser?.role === "customer") {
          return (
            <div className="max-w-7xl mx-auto px-4 py-6">
              <h2 className="text-xl font-bold mb-4">
                All Categories
              </h2>

              <CategoryGrid />

              <div
                onClick={() =>
                  handleSelectProduct(SampleProducts.fashion)
                }
              >
                <ProductGrid />
              </div>
            </div>
          );
        }

        return null;

      // ACCOUNT
      case "account":
        return (
          <AccountPage
            onSwitchToRider={() => {
              if (currentUser?.role === "rider") {
                setCurrentView("riderDashboard");
              }
            }}
            onSwitchToManager={() => {
              if (currentUser?.role === "manager") {
                setCurrentView("managerDashboard");
              }
            }}
            onSwitchToSeller={() => {
              if (
                currentUser?.role === "shop_owner" ||
                currentUser?.role === "seller"
              ) {
                setCurrentView("sellerDashboard");
              }
            }}
            onBack={() => setCurrentView("home")}
          />
        );

      // SELLER DASHBOARD
      case "sellerDashboard":
        if (
          currentUser?.role !== "shop_owner" &&
          currentUser?.role !== "seller"
        ) {
          return null;
        }

        return (
          <SellerDashboard
            onOpenShop={() => setCurrentView("sellerShop")}
            onOpenProducts={() => setCurrentView("sellerProducts")}
            onOpenOrders={() => setCurrentView("sellerOrders")}
            onOpenInventory={() => setCurrentView("sellerInventory")}
            onOpenAnalytics={() => setCurrentView("sellerAnalytics")}
            onOpenProfile={() => setCurrentView("account")}
            onOpenEarnings={() => setCurrentView("sellerEarnings")}
            onLogout={handleLogout}
          />
        );

      case "sellerEarnings":
        return (
          currentUser?.role === "shop_owner" ||
          currentUser?.role === "seller"
        ) ? (
          <SellerEarnings
            onBack={() => setCurrentView("sellerDashboard")}
          />
        ) : null;

      case "sellerShop":
        return (
          currentUser?.role === "shop_owner" ||
          currentUser?.role === "seller"
        ) ? (
          <SellerShop
            onBack={() => setCurrentView("sellerDashboard")}
          />
        ) : null;

      case "sellerProducts":
        return (
          currentUser?.role === "shop_owner" ||
          currentUser?.role === "seller"
        ) ? (
          <SellerProducts
            onBack={() => setCurrentView("sellerDashboard")}
          />
        ) : null;

      case "sellerOrders":
        return (
          currentUser?.role === "shop_owner" ||
          currentUser?.role === "seller"
        ) ? (
          <SellerOrders
            onBack={() => setCurrentView("sellerDashboard")}
          />
        ) : null;

      case "sellerInventory":
        return (
          currentUser?.role === "shop_owner" ||
          currentUser?.role === "seller"
        ) ? (
          <SellerInventory
            onBack={() => setCurrentView("sellerDashboard")}
          />
        ) : null;

      case "sellerAnalytics":
        return (
          currentUser?.role === "shop_owner" ||
          currentUser?.role === "seller"
        ) ? (
          <BusinessAnalytics
            role="seller"
            onBack={() => setCurrentView("sellerDashboard")}
          />
        ) : null;

      // MANAGER DASHBOARD
      case "managerDashboard":
        return currentUser?.role === "manager" ? (
          <ManagerDashboard
            onBack={() => setCurrentView("account")}
            onOpenInventory={() => setCurrentView("inventory")}
            onOpenAnalytics={() =>
              setCurrentView("businessAnalytics")
            }
          />
        ) : null;

      case "businessAnalytics":
        return currentUser?.role === "manager" ? (
          <BusinessAnalytics
            role="manager"
            onBack={() => setCurrentView("managerDashboard")}
          />
        ) : null;

      // RIDER DASHBOARD
      case "riderDashboard":
        return currentUser?.role === "rider" ? (
          <RiderDashboard
            onBack={() => setCurrentView("account")}
            onOpenProfile={() => setCurrentView("riderProfile")}
            onStartDelivery={() =>
              setCurrentView("pickupDetails")
            }
            onLogout={handleLogout}
          />
        ) : null;

      case "pickupDetails":
        return currentUser?.role === "rider" ? (
          <PickupDetails
            onBack={() => setCurrentView("riderDashboard")}
            onConfirmPickup={() =>
              setCurrentView("deliveryNavigation")
            }
          />
        ) : null;

      case "deliveryNavigation":
        return currentUser?.role === "rider" ? (
          <DeliveryNavigation
            onBack={() => setCurrentView("pickupDetails")}
            onCompleteOrder={() =>
              setCurrentView("riderDashboard")
            }
          />
        ) : null;

      case "riderProfile":
      case "earning":
        return currentUser?.role === "rider" ? (
          <EarningsPage
            onBack={() => setCurrentView("riderDashboard")}
            onChangeView={(view) => setCurrentView(view)}
          />
        ) : null;

      // ADMIN DASHBOARD AND SUB-PAGES
      // Categories is handled separately above.
      case "adminDashboard":
      case "users":
      case "sellers":
      case "shops":
      case "products":
      case "orders":
      case "riders":
      case "deliveries":
      case "delivery":
      case "inventory":
      case "analytics":
      case "payments":
      case "banners":
      case "reports":
      case "settings":
        if (currentUser?.role !== "admin") {
          return null;
        }

        return <AdminMainPage onLogout={handleLogout} />;

      // CUSTOMER HOME
      case "home":
      default:
        if (currentUser?.role !== "customer") {
          return null;
        }

        return (
          <>
            <Header
              onOpenCart={() => setCurrentView("cart")}
              cartCount={cartItems.length}
            />

            {currentUser && (
              <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
                <p className="text-sm text-slate-700">
                  Welcome,{" "}
                  <span className="font-semibold">
                    {currentUser.name}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-green-600 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
                >
                  Logout
                </button>
              </div>
            )}

            <SearchBar />
            <BannerCarousel />
            <CategoryGrid />

            <div
              onClick={() =>
                handleSelectProduct(SampleProducts.groceries)
              }
            >
              <ProductGrid />
            </div>

            <div onClick={() => setCurrentView("shopDetail")}>
              <TopRatedShops />
            </div>
          </>
        );
    }
  };

  // Full-page views.
  const isFullPage =
    currentView === "login" ||
    currentView === "signup" ||
    currentView === "deliveryNavigation" ||
    currentView === "pickupDetails" ||
    currentView === "businessAnalytics" ||
    currentView === "sellerAnalytics" ||
    currentView === "adminDashboard" ||
    currentView === "users" ||
    currentView === "sellers" ||
    currentView === "shops" ||
    currentView === "products" ||
    currentView === "categories" ||
    currentView === "orders" ||
    currentView === "riders" ||
    currentView === "deliveries" ||
    currentView === "delivery" ||
    currentView === "inventory" ||
    currentView === "analytics" ||
    currentView === "payments" ||
    currentView === "banners" ||
    currentView === "reports" ||
    currentView === "settings";

  // Customer bottom navigation.
  const showBottomNav =
    currentUser?.role === "customer" && !isFullPage;

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-800 pb-24">
      {renderContent()}

      {showBottomNav && (
        <BottomNav
          currentView={currentView}
          onChangeView={(view) => setCurrentView(view)}
          onOpenCart={() => setCurrentView("cart")}
          cartCount={cartItems.length}
        />
      )}
    </div>
  );
};

export default Home;
