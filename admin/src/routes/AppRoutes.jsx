
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";
import Dashboard from "../pages/dashboard/Dashboard";

import Products from "../pages/products/Products";
import AddProduct from "../pages/products/AddProduct";
import ProductDetails from "../pages/products/ProductDetails";
import EditProduct from "../pages/products/EditProduct";

import Categories from "../pages/categories/Categories";
import AddCategory from "../pages/categories/AddCategory";
import ViewCategory from "../pages/categories/ViewCategory";
import EditCategory from "../pages/categories/EditCategory";

import Order from "../pages/orders/Orders";
import Profile from "../profile/Profile";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";

import PendingRequests from "../pages/registrations/PendingRequests";

import Settings from "../pages/settings/Settings";
import SecuritySettings from "../pages/settings/SecuritySettings";
import StoreSettings from "../pages/settings/StoreSettings";
import NotificationSettings from "../pages/settings/NotificationSettings";
import Customers from "../pages/customers/Customers";
import Inventory from "../pages/inventory/Inventory";
import Coupons from "../pages/coupons/Coupons";
import Reports from "../pages/reports/Reports";

const getAdminToken = () => {
  return (
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("adminToken")
  );
};

const getAdminData = () => {
  try {
    return JSON.parse(
      localStorage.getItem("adminData") ||
      sessionStorage.getItem("adminData") ||
      "null"
    );
  } catch {
    return null;
  }
};

function ProtectedRoute() {
  const token = getAdminToken();

  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

function SuperAdminRoute() {
  const admin = getAdminData();

  if (admin?.role !== "super_admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

function PublicRoute() {
  const token = getAdminToken();

  return token ? <Navigate to="/dashboard" replace /> : <Login />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* AUTH ROUTES */}
      <Route path="/login" element={<PublicRoute />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* PROTECTED ADMIN ROUTES */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>

          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route path="/dashboard" element={<Dashboard />} />

          {/* PRODUCTS */}
          <Route path="/products" element={<Products />} />
          <Route path="/products/add" element={<AddProduct />} />
          <Route path="/products/:id/edit" element={<EditProduct />} />
          <Route path="/products/:id" element={<ProductDetails />} />

          {/* CATEGORIES */}
          <Route path="/categories" element={<Categories />} />
          <Route path="/categories/add" element={<AddCategory />} />
          <Route path="/categories/:id" element={<ViewCategory />} />
          <Route path="/categories/:id/edit" element={<EditCategory />} />

          {/* ORDERS */}
          <Route path="/orders" element={<Order />} />

          {/* INVENTORY */}
          <Route path="/inventory" element={<Inventory />} />

          {/* PROFILE */}
          <Route path="/profile" element={<Profile />} />

          {/* SUPER ADMIN ONLY */}
          <Route element={<SuperAdminRoute />}>
            <Route
              path="/user-management"
              element={<PendingRequests />}
            />

            <Route
              path="/registrations/pending"
              element={<Navigate to="/user-management" replace />}
            />
          </Route>

          {/* SETTINGS */}
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/profile" element={<Profile />} />
          <Route
            path="/settings/security"
            element={<SecuritySettings />}
          />
          <Route
            path="/settings/store"
            element={<StoreSettings />}
          />
          <Route
            path="/settings/notifications"
            element={<NotificationSettings />}
          />

          {/* CUSTOMERS */}
          <Route path="/customers" element={<Customers />} />

          {/* COUPONS */}
          <Route path="/coupons" element={<Coupons />} />

          {/* REPORTS */}
          <Route path="/reports" element={<Reports />} />

        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
