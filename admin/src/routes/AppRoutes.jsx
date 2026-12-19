
import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";
import Dashboard from "../pages/dashboard/Dashboard";
import Products from "../pages/products/Products";
import AddProduct from "../pages/products/AddProduct";
import ProductDetails from "../pages/products/ProductDetails";
import EditProduct from "../pages/products/EditProduct";

export default function AppRoutes() {
  return (
    <>
      <Routes>
        {/* Default Route */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* Admin Layout */}
        <Route element={<AdminLayout />}>
          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Products */}
          <Route
            path="/products"
            element={<Products />}
          />

          {/* Add New Product */}
          <Route
            path="/products/add"
            element={<AddProduct />}
          />

          {/* Product Details */}
          <Route
            path="/products/:id"
            element={<ProductDetails />}
          />

          {/* Edit Product */}
          <Route
            path="/products/:id/edit"
            element={<EditProduct />}
          />
        </Route>

        {/* Invalid URL */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </>
  );
}
