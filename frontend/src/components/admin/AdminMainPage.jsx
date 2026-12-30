
import { useState } from "react";

// Import all Admin Pages
import AdminDashboard from "../../pages/adminpage/AdminDashboard";
import AdminUsers from "../../pages/adminpage/AdminUsers";
import AdminSellers from "../../pages/adminpage/AdminSellers";
import AdminShops from "../../pages/adminpage/AdminShops";
import AdminProducts from "../../pages/adminpage/AdminProducts";
import AdminOrders from "../../pages/adminpage/AdminOrders";
import AdminCategories from "../../pages/adminpage/AdminCategories";
import AdminRiders from "../../pages/adminpage/AdminRiders";
import AdminDelivery from "../../pages/adminpage/AdminDelivery";
import AdminInventory from "../../pages/adminpage/AdminInventory";
import AdminAnalytics from "../../pages/adminpage/AdminAnalytics";
import AdminPayments from "../../pages/adminpage/AdminPayments";
import AdminBanners from "../../pages/adminpage/AdminBanners";
import AdminReports from "../../pages/adminpage/AdminReports";
import AdminSettings from "../../pages/adminpage/AdminSettings";

const AdminMainPage = ({ onLogout }) => {
  const [activePage, setActivePage] = useState("overview");

  const renderActivePage = () => {
    switch (activePage) {
      case "overview":
      case "dashboard":
        return (
          <AdminDashboard
            onNavigatePage={setActivePage}
            onLogout={onLogout}
          />
        );

      case "users":
        return <AdminUsers />;

      case "sellers":
        return <AdminSellers />;

      case "shops":
        return <AdminShops />;

      case "products":
        return <AdminProducts />;

      case "orders":
        return <AdminOrders />;

      case "categories":
        return <AdminCategories />;

      case "riders":
        return <AdminRiders />;

      case "deliveries":
      case "delivery":
        return <AdminDelivery />;

      case "inventory":
        return <AdminInventory />;

      case "analytics":
        return <AdminAnalytics />;

      case "payments":
        return <AdminPayments />;

      case "banners":
        return <AdminBanners />;

      case "reports":
        return <AdminReports />;

      case "settings":
        return <AdminSettings />;

      default:
        return (
          <AdminDashboard
            onNavigatePage={setActivePage}
            onLogout={onLogout}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {renderActivePage()}
    </div>
  );
};

export default AdminMainPage;
