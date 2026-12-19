
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar.jsx";
import Header from "../components/Header.jsx";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F3E8]">

      {/* Fixed Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Main Content */}
      <div
        className={`min-h-screen min-w-0 transition-all duration-300 ${
          collapsed
            ? "ml-[82px] w-[calc(100%-82px)]"
            : "ml-[247px] w-[calc(100%-247px)]"
        }`}
      >
        <Header />

        <main className="w-full min-w-0 px-5 py-6 md:px-7">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
