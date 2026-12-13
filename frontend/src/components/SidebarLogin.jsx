// components/SidebarLogin.jsx
"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { FiUser, FiX, FiChevronRight } from "react-icons/fi";

const menuItems = [
  { label: "Shop by Categories", href: "/shop", hasSubmenu: true },
  { label: "New Arrivals", href: "/shop?collection=new-arrivals", hasSubmenu: true },
  { label: "Best Sellers", href: "/shop?collection=best-sellers", hasSubmenu: true },
  { label: "Sale", href: "/shop?collection=on-sale", hasSubmenu: true },
  { label: "All Products", href: "/shop", hasSubmenu: false },
];

export default function SidebarLogin({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-55 bg-[#211019]/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar */}
      <aside
        id="main-menu-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Main menu"
        className={`fixed left-0 top-0 z-60 flex h-full w-80 max-w-[88%] flex-col border-r border-[#eadfe3] bg-[#fffdfa] shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top: login + close */}
        <div className="flex items-center justify-between border-b border-[#eadfe3] px-5 py-5">
          <Link
            href="/login"
            onClick={onClose}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#781d4f] text-white">
              <FiUser size={20} />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43142d]">
              Your account
              <span className="mt-1 block text-[9px] font-normal normal-case tracking-normal text-[#8b7c82]">Sign in for a more personal edit</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#43142d] transition hover:bg-[#f7edf0]"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Menu links */}
        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={onClose}
              className="flex items-center justify-between border-b border-[#f0e8eb] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#43383d] transition hover:bg-[#f8f2f3] hover:text-[#781d4f]"
            >
              {item.label}
              {item.hasSubmenu && (
                <FiChevronRight size={16} className="text-neutral-400" />
              )}
            </Link>
          ))}

          <Link
            href="/contact"
            onClick={onClose}
            className="mt-2 block border-b border-t border-[#f0e8eb] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#43383d] transition hover:bg-[#f8f2f3] hover:text-[#781d4f]"
          >
            Contact Us
          </Link>
        </nav>
      </aside>
    </>
  );
}