
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  UserCircle,
  Settings,
  LogOut,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../api/axios";

const SERVER_URL = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const readStoredAdmin = () => {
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

export default function Header() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [adminData, setAdminData] = useState(readStoredAdmin);

  // Notification data
  const [notifications, setNotifications] = useState({
    orders: { total: 0, new: 0 },
    products: { total: 0, new: 0 },
    customers: { total: 0, new: 0 },
    totalNew: 0,
  });

  // Fetch admin profile
  useEffect(() => {
    const updateAdmin = (admin) => {
      if (!admin) return;

      setAdminData(admin);
      localStorage.setItem("adminData", JSON.stringify(admin));
      sessionStorage.setItem("adminData", JSON.stringify(admin));
    };

    const fetchAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        updateAdmin(response.data.admin);
      } catch (error) {
        console.error("Header profile fetch error:", error);
      }
    };

    const handleProfileUpdate = (event) => {
      updateAdmin(event.detail);
    };

    window.addEventListener("adminProfileUpdated", handleProfileUpdate);
    fetchAdmin();

    return () => {
      window.removeEventListener(
        "adminProfileUpdated",
        handleProfileUpdate
      );
    };
  }, []);

  // Fetch notifications every 30 seconds
  useEffect(() => {
    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const response = await api.get("/notifications/summary");

        if (isMounted && response.data.success) {
          setNotifications(response.data.notifications);
        }
      } catch (error) {
        console.error(
          "Notification fetch error:",
          error.response?.data || error.message
        );
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const adminName = adminData?.name || "Admin";

  const adminRole =
    adminData?.role === "super_admin"
      ? "Super Admin"
      : adminData?.role === "staff"
      ? "Staff"
      : "Admin";

  const profileImage = getImageUrl(adminData?.profileImage);

  // Open notification page
  const openNotificationPage = (path) => {
    setShowNotifications(false);
    navigate(path);
  };

  // Logout
  const handleLogout = async () => {
    setShowProfile(false);

    const result = await Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout from Kurti Cover Admin?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#194C35",
      cancelButtonColor: "#999999",
    });

    if (result.isConfirmed) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminData");
      sessionStorage.removeItem("adminToken");
      sessionStorage.removeItem("adminData");

      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-30 h-[88px] w-full overflow-visible border-b border-[#E8E5D7] bg-[#F5F3E8]">
      <div className="relative flex h-full items-center justify-between gap-4 px-5 md:px-8">

        {/* Decorative SVG */}
        <div className="pointer-events-none absolute right-[150px] top-[-45px] hidden h-[145px] w-[260px] opacity-70 lg:block">
          <svg viewBox="0 0 260 145" fill="none" className="h-full w-full">
            <path d="M125 130 C130 90 155 45 215 5" stroke="#789C68" strokeWidth="2" />
            <path d="M153 85 C115 76 103 49 105 23 C137 28 158 48 153 85Z" fill="#A8BF83" />
            <path d="M171 64 C158 30 174 8 198 0 C207 28 196 51 171 64Z" fill="#789C68" />
            <path d="M191 39 C202 12 225 5 247 14 C238 38 218 49 191 39Z" fill="#9BB879" />
            <path d="M130 107 C97 105 78 85 77 61 C108 64 128 81 130 107Z" fill="#C1D19B" />
            <path d="M153 85 L105 23 M171 64 L198 0 M191 39 L247 14 M130 107 L77 61" stroke="#789C68" strokeWidth="1" />
          </svg>
        </div>

        {/* Search */}
        <div className="relative z-10 w-full max-w-[440px]">
          <Search
            size={22}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-[#455447]"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search anything... (Ctrl + K)"
            className="h-[51px] w-full rounded-full border border-[#E9E6D9] bg-[#FFFEF8] pl-[66px] pr-5 text-[15px] text-[#263B2D] outline-none placeholder:text-[#85877F] focus:border-[#789B70] focus:ring-2 focus:ring-[#789B70]/20"
          />
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-4 md:gap-7">

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfile(false);
              }}
              aria-label="Notifications"
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-[#1D4933] transition hover:bg-[#E9EBDD]"
            >
              <Bell size={27} />

              {notifications.totalNew > 0 && (
                <span className="absolute right-0 top-0 flex h-[21px] min-w-[21px] items-center justify-center rounded-full border-2 border-[#F5F3E8] bg-[#D95E4D] px-1 text-[11px] font-bold text-white">
                  {notifications.totalNew > 99
                    ? "99+"
                    : notifications.totalNew}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-14 z-50 w-[290px] rounded-xl border border-[#E7E3D5] bg-[#FFFEF8] p-4 shadow-xl">

                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold text-[#1D4933]">
                    Notifications
                  </h3>

                  <span className="rounded-full bg-[#E9EBDD] px-2 py-1 text-xs font-semibold text-[#194C35]">
                    {notifications.totalNew} New
                  </span>
                </div>

                <div className="space-y-2 text-sm text-[#526052]">

                  {/* Orders */}
                  <button
                    type="button"
                    onClick={() => openNotificationPage("/orders")}
                    className="w-full rounded-lg border-b border-[#EAE7DC] px-2 pb-3 text-left transition hover:bg-[#E9EBDD]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1D4933]">
                        Orders
                      </span>
                      <span className="font-semibold text-[#D95E4D]">
                        {notifications.orders.new} New
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#85877F]">
                      Total Orders: {notifications.orders.total}
                    </p>

                    <p className="mt-1 text-xs text-[#789075]">
                      Click to view orders
                    </p>
                  </button>

                  {/* Products */}
                  <button
                    type="button"
                    onClick={() => openNotificationPage("/products")}
                    className="w-full rounded-lg border-b border-[#EAE7DC] px-2 pb-3 text-left transition hover:bg-[#E9EBDD]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1D4933]">
                        Products
                      </span>
                      <span className="font-semibold text-[#D95E4D]">
                        {notifications.products.new} New
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#85877F]">
                      Total Products: {notifications.products.total}
                    </p>

                    <p className="mt-1 text-xs text-[#789075]">
                      Click to view products
                    </p>
                  </button>

                  {/* Customers */}
                  <button
                    type="button"
                    onClick={() => openNotificationPage("/customers")}
                    className="w-full rounded-lg px-2 pb-2 text-left transition hover:bg-[#E9EBDD]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1D4933]">
                        Customers
                      </span>
                      <span className="font-semibold text-[#D95E4D]">
                        {notifications.customers.new} New
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#85877F]">
                      Total Customers: {notifications.customers.total}
                    </p>

                    <p className="mt-1 text-xs text-[#789075]">
                      Click to view customers
                    </p>
                  </button>

                </div>
              </div>
            )}
          </div>

          <div className="h-[34px] w-px bg-[#BFC4B4]" />

          {/* Admin Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowProfile(!showProfile);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition hover:bg-[#E9EBDD] md:gap-3"
            >
              <div className="flex h-[47px] w-[47px] items-center justify-center overflow-hidden rounded-full border-[2px] border-[#D5DEC8] bg-[#DCE8D2]">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Admin"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserCircle size={39} className="text-[#315A40]" />
                )}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[140px] truncate text-[15px] font-semibold text-[#1D3828]">
                  {adminName}
                </p>

                <p className="text-xs text-[#789075]">
                  {adminRole}
                </p>
              </div>

              <ChevronDown size={18} className="text-[#1D3828]" />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-14 z-50 w-[220px] rounded-xl border border-[#E7E3D5] bg-[#FFFEF8] p-2 shadow-xl">

                <div className="border-b border-[#E7E3D5] px-3 py-3">
                  <p className="truncate text-sm font-semibold text-[#194C35]">
                    {adminName}
                  </p>

                  <p className="mt-1 truncate text-xs text-[#92958A]">
                    {adminData?.email || ""}
                  </p>

                  <p className="mt-2 text-xs font-medium text-[#28633F]">
                    {adminRole}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowProfile(false);
                    navigate("/profile");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-[#263B2D] hover:bg-[#E9EBDD]"
                >
                  <UserCircle size={18} />
                  My Profile
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowProfile(false);
                    navigate("/settings");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-[#263B2D] hover:bg-[#E9EBDD]"
                >
                  <Settings size={18} />
                  Settings
                </button>

                <div className="my-1 border-t border-[#E7E3D5]" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>

              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
