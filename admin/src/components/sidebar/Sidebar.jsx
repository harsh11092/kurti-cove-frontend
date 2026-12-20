
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  BriefcaseBusiness,
  ClipboardList,
  Users,
  Package,
  Tags,
  Settings,
  BarChart3,
  UserCircle,
  UserPlus,
  LogOut,
  Leaf,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

const SERVER_URL = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const mainMenu = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Products", path: "/products", icon: ShoppingBag },
  { name: "Categories", path: "/categories", icon: BriefcaseBusiness },
  { name: "Orders", path: "/orders", icon: ClipboardList },
  { name: "Pending Requests", path: "/registrations/pending", icon: UserPlus },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Inventory", path: "/inventory", icon: Package },
  { name: "Coupons", path: "/coupons", icon: Tags },
  { name: "Settings", path: "/settings", icon: Settings },
];

const bottomMenu = [
  { name: "Reports", path: "/reports", icon: BarChart3 },
  { name: "Profile", path: "/profile", icon: UserCircle },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const [orderCount, setOrderCount] = useState(0);

  const [adminData, setAdminData] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("adminData") ||
          sessionStorage.getItem("adminData") ||
          "null"
      );
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        const [profileResponse, ordersResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get("/orders"),
        ]);

        const admin = profileResponse.data.admin;

        setAdminData(admin);

        localStorage.setItem("adminData", JSON.stringify(admin));
        sessionStorage.setItem("adminData", JSON.stringify(admin));

        setOrderCount(ordersResponse.data.orders?.length || 0);
      } catch (error) {
        console.error("Sidebar data fetch error:", error);
      }
    };

    const handleProfileUpdate = (event) => {
      if (event.detail) {
        setAdminData(event.detail);
      }
    };

    window.addEventListener("adminProfileUpdated", handleProfileUpdate);

    fetchSidebarData();

    return () => {
      window.removeEventListener(
        "adminProfileUpdated",
        handleProfileUpdate
      );
    };
  }, []);

  const profileImage = getImageUrl(adminData?.profileImage);

  const handleLogout = async () => {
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
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[247px] flex-col overflow-hidden bg-[#1D4933] text-[#F8F5E9]">

      {/* Logo */}
      <div className="flex flex-col items-center pt-7 pb-6">
        <div className="relative mb-1 flex h-12 w-28 items-center justify-center">
          <svg
            viewBox="0 0 120 65"
            className="h-full w-full"
            fill="none"
          >
            <path
              d="M60 5 C60 -2 74 0 74 10 C74 18 60 22 60 31"
              stroke="#F3F0D9"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <path
              d="M60 31 L17 52 L103 52 L60 31"
              stroke="#F3F0D9"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M75 34 C89 20 102 23 109 18 C106 35 98 49 82 48 C75 45 73 40 75 34Z"
              fill="#A8C78A"
            />

            <path
              d="M78 44 L101 25"
              stroke="#1D4933"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        <h1 className="font-serif text-[29px] font-bold leading-tight tracking-tight">
          Kurti Cover
        </h1>

        <p className="mt-1 text-[16px] text-[#E5E9D7]">
          Admin Panel
        </p>
      </div>

      {/* Main Menu */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-[15px] pt-1">

        {mainMenu
          .filter(
            (item) =>
              item.name !== "Pending Requests" ||
              adminData?.role === "super_admin"
          )
          .map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex h-[51px] items-center gap-5 rounded-[13px] px-[19px] transition-all duration-200 ${
                    isActive
                      ? "bg-[#4F984D] text-white shadow-sm"
                      : "text-[#F0F0DF] hover:bg-[#315D40]"
                  }`
                }
              >
                <Icon
                  size={25}
                  strokeWidth={2.5}
                  className="shrink-0"
                />

                <span className="flex-1 text-[15px] font-medium">
                  {item.name}
                </span>

                {item.name === "Orders" && orderCount > 0 && (
                  <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#E66B56] px-1.5 text-[11px] font-bold text-white">
                    {orderCount}
                  </span>
                )}
              </NavLink>
            );
          })}

        <div className="mx-3 my-4 border-t border-[#78917A]/60" />

        {/* Bottom Menu */}
        {bottomMenu.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex h-[42px] items-center gap-5 rounded-xl px-[19px] transition-all ${
                  isActive
                    ? "bg-[#4F984D] text-white"
                    : "text-[#F0F0DF] hover:bg-[#315D40]"
                }`
              }
            >
              {item.name === "Profile" ? (
                <div className="flex h-[27px] w-[27px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D5DEC8] bg-[#DCE8D2]">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserCircle
                      size={25}
                      className="text-[#315A40]"
                    />
                  )}
                </div>
              ) : (
                <Icon size={25} strokeWidth={2.5} />
              )}

              <span className="text-[15px] font-medium">
                {item.name}
              </span>
            </NavLink>
          );
        })}

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-[42px] w-full items-center gap-5 rounded-xl px-[19px] text-[#F0F0DF] transition hover:bg-[#315D40]"
        >
          <LogOut size={25} strokeWidth={2.5} />

          <span className="text-[15px] font-medium">
            Logout
          </span>
        </button>
      </nav>

      {/* Botanical Footer */}
      <div className="relative flex min-h-[150px] items-end justify-center overflow-hidden px-4 pb-8">
        <Leaf
          size={100}
          strokeWidth={1}
          className="absolute -bottom-7 -left-8 rotate-[-35deg] text-[#789B62]/40"
        />

        <Leaf
          size={75}
          strokeWidth={1}
          className="absolute bottom-1 left-7 rotate-[25deg] text-[#A5BC7C]/40"
        />

        <div className="relative z-10 -rotate-6 text-center">
          <p className="font-serif text-[19px] italic leading-6 text-[#F0EED9]">
            Grow Your Business
          </p>

          <p className="font-serif text-[19px] italic leading-6 text-[#F0EED9]">
            Fashion With Style
          </p>

          <span className="mt-1 block text-2xl">♡</span>
        </div>
      </div>
    </aside>
  );
};