import {
  FiHome,
  FiGrid,
  FiShoppingBag,
  FiUser,
  FiDollarSign,
  FiClipboard,
} from "react-icons/fi";

const BottomNav = ({
  currentView,
  onChangeView,
  onOpenCart,
  cartCount,
}) => {
  const isRiderView =
    currentView === "riderDashboard" ||
    currentView === "riderProfile" ||
    currentView === "earning";

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-around px-3 py-2.5">

        {/* Home / Rider Dashboard */}
        <button
          type="button"
          onClick={() =>
            onChangeView(
              isRiderView ? "riderDashboard" : "home"
            )
          }
          className={`flex flex-col items-center gap-1 text-xs ${
            currentView === "home" ||
            currentView === "riderDashboard"
              ? "font-bold text-emerald-800"
              : "font-medium text-slate-500"
          }`}
        >
          <FiHome className="text-xl" />
          <span>{isRiderView ? "Dashboard" : "Home"}</span>
        </button>

        {/* Categories / Earning */}
        {isRiderView ? (
          <button
            type="button"
            onClick={() => onChangeView("earning")}
            className={`flex flex-col items-center gap-1 text-xs ${
              currentView === "earning"
                ? "font-bold text-emerald-800"
                : "font-medium text-slate-500"
            }`}
          >
            <FiDollarSign className="text-xl" />
            <span>Earning</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChangeView("categories")}
            className={`flex flex-col items-center gap-1 text-xs ${
              currentView === "categories"
                ? "font-bold text-emerald-800"
                : "font-medium text-slate-500"
            }`}
          >
            <FiGrid className="text-xl" />
            <span>Categories</span>
          </button>
        )}

        {/* Orders - Customer Only */}
        {!isRiderView && (
          <button
            type="button"
            onClick={() => onChangeView("orderHistory")}
            className={`flex flex-col items-center gap-1 text-xs ${
              currentView === "orderHistory" ||
              currentView === "trackOrder"
                ? "font-bold text-emerald-800"
                : "font-medium text-slate-500"
            }`}
          >
            <FiClipboard className="text-xl" />
            <span>Orders</span>
          </button>
        )}

        {/* Cart */}
        {!isRiderView && (
          <button
            type="button"
            onClick={onOpenCart}
            className={`relative flex flex-col items-center gap-1 text-xs ${
              currentView === "cart"
                ? "font-bold text-emerald-800"
                : "font-medium text-slate-500"
            }`}
          >
            <FiShoppingBag className="text-xl" />
            <span>Cart</span>

            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        )}

        {/* Account / Rider Profile */}
        <button
          type="button"
          onClick={() =>
            onChangeView(
              isRiderView ? "riderProfile" : "account"
            )
          }
          className={`flex flex-col items-center gap-1 text-xs ${
            currentView === "account" ||
            currentView === "riderProfile"
              ? "font-bold text-emerald-800"
              : "font-medium text-slate-500"
          }`}
        >
          <FiUser className="text-xl" />
          <span>{isRiderView ? "Profile" : "Account"}</span>
        </button>

      </div>
    </div>
  );
};

export default BottomNav;