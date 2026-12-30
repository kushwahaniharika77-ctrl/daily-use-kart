
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingBag,
  Boxes,
  BarChart3,
} from "lucide-react";

const Sidebar = ({
  activePage = "dashboard",
  onOpenDashboard,
  onOpenShop,
  onOpenProducts,
  onOpenOrders,
  onOpenInventory,
  onOpenAnalytics,
}) => {
  const menuItems = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      page: "dashboard",
      action: onOpenDashboard,
    },
    {
      label: "My Shop",
      icon: Store,
      page: "shop",
      action: onOpenShop,
    },
    {
      label: "Products",
      icon: Package,
      page: "products",
      action: onOpenProducts,
    },
    {
      label: "Orders",
      icon: ShoppingBag,
      page: "orders",
      action: onOpenOrders,
    },
    {
      label: "Inventory",
      icon: Boxes,
      page: "inventory",
      action: onOpenInventory,
    },
    {
      label: "Analytics",
      icon: BarChart3,
      page: "analytics",
      action: onOpenAnalytics,
    },
  ];

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-100 min-h-screen p-4">
      <h2 className="text-lg font-bold text-[#1B4D3E] px-3 py-4">
        DailyUseKart
      </h2>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.page;

          return (
            <button
              key={item.page}
              type="button"
              onClick={item.action}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
