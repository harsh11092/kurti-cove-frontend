
import React, { useState } from "react";
import {
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  Menu,
  Settings,
  User,
  LogOut,
} from "lucide-react";

const AdminHeader = () => {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="w-full bg-white border-b border-gray-200 px-4 md:px-8 py-3">
      <div className="flex items-center justify-between gap-4">

        {/* Left Section */}
        <div className="flex items-center gap-3">
          <button className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white w-9 h-9 rounded-lg flex items-center justify-center font-bold">
              A
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-800">
                Admin Panel
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Dashboard Management
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search anything..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 sm:gap-4">

          {/* Help */}
          <button className="hidden sm:flex items-center gap-2 text-gray-500 hover:text-indigo-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition">
            <HelpCircle size={18} />
            <span className="text-sm">Help</span>
          </button>

          {/* Notifications */}
          <button className="relative p-2.5 rounded-xl text-gray-500 hover:bg-gray-100 transition">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          </button>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-gray-50 transition"
            >
              <img
                src="https://i.pravatar.cc/100?img=12"
                alt="Admin profile"
                className="w-9 h-9 rounded-full object-cover"
              />

              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-800">
                  John Admin
                </p>
                <p className="text-xs text-gray-500">
                  Super Admin
                </p>
              </div>

              <ChevronDown
                size={16}
                className="hidden sm:block text-gray-400"
              />
            </button>

            {/* Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-gray-200 shadow-lg py-2 z-50">
                <button className="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-gray-700 hover:bg-gray-50">
                  <User size={17} />
                  My Profile
                </button>

                <button className="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-gray-700 hover:bg-gray-50">
                  <Settings size={17} />
                  Settings
                </button>

                <div className="border-t border-gray-100 my-1" />

                <button className="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-red-500 hover:bg-red-50">
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
