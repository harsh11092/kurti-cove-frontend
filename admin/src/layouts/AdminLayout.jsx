
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar.jsx";
import Header from "../components/Header.jsx";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  const [appearance, setAppearance] = useState(() => {
    try {
      return {
        theme: "light",
        sidebarColor: "indigo",
        layout: "comfortable",
        fontSize: "medium",
        ...JSON.parse(localStorage.getItem("appearanceSettings") || "{}"),
      };
    } catch {
      return {
        theme: "light",
        sidebarColor: "indigo",
        layout: "comfortable",
        fontSize: "medium",
      };
    }
  });

  useEffect(() => {
    const loadAppearance = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("appearanceSettings") || "{}"
        );

        setAppearance({
          theme: "light",
          sidebarColor: "indigo",
          layout: "comfortable",
          fontSize: "medium",
          ...saved,
        });
      } catch {
        // Keep current appearance if saved data is invalid
      }
    };

    window.addEventListener("storage", loadAppearance);
    window.addEventListener("appearanceChanged", loadAppearance);

    return () => {
      window.removeEventListener("storage", loadAppearance);
      window.removeEventListener("appearanceChanged", loadAppearance);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      appearance.theme === "dark"
    );

    document.documentElement.style.fontSize =
      appearance.fontSize === "small"
        ? "14px"
        : appearance.fontSize === "large"
        ? "18px"
        : "16px";
  }, [appearance]);

  const sidebarWidth = collapsed ? 80 : 247;

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${
        appearance.theme === "dark"
          ? "bg-gray-950 text-white"
          : "bg-[#F5F3E8] text-gray-900"
      }`}
    >
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div
        style={{
          marginLeft: `${sidebarWidth}px`,
          width: `calc(100% - ${sidebarWidth}px)`,
        }}
        className="min-h-screen min-w-0 transition-[margin,width] duration-300 ease-in-out"
      >
        <Header />

        <main
          className={`w-full min-w-0 px-5 md:px-7 ${
            appearance.layout === "compact" ? "py-3" : "py-6"
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
