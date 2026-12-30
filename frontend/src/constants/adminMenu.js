
import {
  LayoutDashboard,
  Users,
  Store,
  ShoppingBag,
  Package,
  ShoppingCart,
  Tag,
  Bike,
  Truck,
  Boxes,
  BarChart3,
  CreditCard,
  Image,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";

// Admin sidebar menu items
export const ADMIN_MENU = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "users",
    label: "Users",
    icon: Users,
  },
  {
    id: "sellers",
    label: "Sellers",
    icon: Store,
  },
  {
    id: "shops",
    label: "Shops",
    icon: ShoppingBag,
  },
  {
    id: "products",
    label: "Products",
    icon: Package,
  },
  {
    id: "orders",
    label: "Orders",
    icon: ShoppingCart,
  },
  {
    id: "categories",
    label: "Categories",
    icon: Tag,
  },
  {
    id: "riders",
    label: "Riders",
    icon: Bike,
  },
  {
    id: "deliveries",
    label: "Deliveries",
    icon: Truck,
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: Boxes,
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
  },
  {
    id: "payments",
    label: "Payments",
    icon: CreditCard,
  },
  {
    id: "banners",
    label: "Banners",
    icon: Image,
  },
  {
    id: "reports",
    label: "Reports",
    icon: FileText,
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
  },
];

// Logout menu item
export const ADMIN_LOGOUT_ITEM = {
  id: "logout",
  label: "Logout",
  icon: LogOut,
};
