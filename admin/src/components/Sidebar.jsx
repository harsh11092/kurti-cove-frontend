
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FiBarChart2,
  FiShoppingBag,
  FiLifeBuoy,
  FiMessageCircle,
  FiCalendar,
  FiMail,
  FiEdit,
  FiUser,
  FiChevronDown,
  FiChevronUp,
  FiShoppingCart,
  FiList,
} from "react-icons/fi";

// Reusable menu link
function SidebarLink({ to, icon: Icon, label, currentPath }) {
  const isActive = currentPath === to;

  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
        ${
          isActive
            ? "bg-[#185f53] text-white"
            : "text-gray-800 hover:bg-gray-100"
        }`}
    >
      <Icon
        size={21}
        className={isActive ? "text-green-300" : "text-gray-500"}
      />
      <span>{label}</span>
    </Link>
  );
}

export default function Sidebar() {
  // Get current URL
  const location = useLocation();
  const currentPath = location.pathname;

  // Only state used: collapse/expand Ecommerce submenu
  const [ecommerceOpen, setEcommerceOpen] = useState(true);

  // Check if current route belongs to Ecommerce
  const ecommerceActive = currentPath.startsWith("/admin/ecommerce");

  return (
    <aside className="w-70 h-screen overflow-y-auto bg-white border-r border-gray-200 px-5 py-6 shrink-0">

      {/* Logo */}
      <div className="flex items-center gap-3 pb-6 border-b border-gray-200">
        <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center">
          <div className="w-5 h-5 rounded-full bg-white relative overflow-hidden">
            <div className="w-5 h-5 rounded-full bg-black absolute -right-2 -top-1" />
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-gray-900">
          NiceDash
        </h1>
      </div>

      {/* Dashboards */}
      <div className="mt-6">
        <p className="text-xs tracking-wider text-gray-500 mb-3">
          DASHBOARDS
        </p>

        <div className="space-y-1">
          <SidebarLink
            to="/admin/analytics"
            icon={FiBarChart2}
            label="Analytics"
            currentPath={currentPath}
          />

          <SidebarLink
            to="/admin/ecommerce"
            icon={FiShoppingBag}
            label="eCommerce"
            currentPath={currentPath}
          />

          <SidebarLink
            to="/admin/modern"
            icon={FiLifeBuoy}
            label="Modern"
            currentPath={currentPath}
          />
        </div>
      </div>

      {/* Apps */}
      <div className="mt-7 pt-5 border-t border-gray-200">
        <p className="text-xs tracking-wider text-gray-500 mb-3">
          APPS
        </p>

        <div className="space-y-1">

          <SidebarLink
            to="/admin/chat"
            icon={FiMessageCircle}
            label="Chat"
            currentPath={currentPath}
          />

          <SidebarLink
            to="/admin/calendar"
            icon={FiCalendar}
            label="Calendar"
            currentPath={currentPath}
          />

          <SidebarLink
            to="/admin/email"
            icon={FiMail}
            label="Email"
            currentPath={currentPath}
          />

          <SidebarLink
            to="/admin/kanban"
            icon={FiEdit}
            label="Kanban"
            currentPath={currentPath}
          />

          {/* User Profile - No Dropdown */}
          <SidebarLink
            to="/admin/profile"
            icon={FiUser}
            label="User Profile"
            currentPath={currentPath}
          />

          {/* Ecommerce Toggle */}
          <button
            onClick={() => setEcommerceOpen(!ecommerceOpen)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all
              ${
                ecommerceActive
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-800 hover:bg-gray-100"
              }`}
          >
            <span className="flex items-center gap-3">
              <FiShoppingCart size={21} className="text-gray-500" />
              <span>Ecommerce</span>
            </span>

            <span className="flex items-center gap-2">
              <span className="text-xs border border-green-800 text-green-800 px-2 py-1 rounded-full">
                New
              </span>

              {ecommerceOpen ? <FiChevronUp /> : <FiChevronDown />}
            </span>
          </button>

          {/* Ecommerce Submenu */}
          {ecommerceOpen && (
            <div className="ml-5 space-y-1">
              <SidebarLink
                to="/admin/ecommerce/products"
                icon={FiList}
                label="Product List"
                currentPath={currentPath}
              />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
