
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
import PendingRequests from "../pages/registrations/PendingRequests";

// Get token from both storage locations
const getAdminToken = () => {
  return (
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("adminToken")
  );
};

// Protect admin routes
function ProtectedRoute() {
  const token = getAdminToken();

  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

// Prevent logged-in admin from opening login page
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
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/products/:id/edit" element={<EditProduct />} />

          {/* CATEGORIES */}
          <Route path="/categories" element={<Categories />} />
          <Route path="/categories/add" element={<AddCategory />} />
          <Route path="/categories/:id" element={<ViewCategory />} />
          <Route path="/categories/:id/edit" element={<EditCategory />} />

          {/* ORDERS */}
          <Route path="/orders" element={<Order />} />

          {/* PROFILE */}
          <Route path="/profile" element={<Profile />} />

          {/* REGISTRATION REQUESTS */} 
          <Route path="/registrations/pending" element={<PendingRequests />} />

        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />

    </Routes>
  );
}
