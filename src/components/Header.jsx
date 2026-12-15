"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FiHeart,
  FiMenu,
  FiSearch,
  FiShoppingCart,
  FiUser,
  FiX,
} from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import SidebarLogin from "@/components/SidebarLogin";
import { showToast } from "@/lib/toast";
import { useCart } from "@/lib/cartStore";
import { useWishlist } from "@/lib/wishlistStore";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const cart = useCart();
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const wishlistCount = useWishlist().length;
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  useEffect(() => {
    if (!isHomePage) return;

    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [isHomePage]);

  return (
    <>
      <header className={`${isHomePage ? "fixed inset-x-0 top-0" : "sticky top-0"} z-50 border-b text-[#271d22] transition-colors ${
        isHomePage && !isScrolled
          ? "border-transparent bg-transparent"
          : "border-[#eadfe3] bg-[#fffdfa]/95 shadow-[0_4px_20px_rgba(48,22,34,0.04)] backdrop-blur-xl"
      }`}>
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7 lg:px-10">
          <div className="flex items-center gap-2 sm:gap-5">
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-expanded={isMenuOpen}
              aria-controls="main-menu-sidebar"
              aria-label="Open menu"
              className={`flex h-10 items-center gap-2 rounded-full p-2 transition sm:px-3 ${
                isHomePage && !isScrolled ? "text-white hover:bg-white/20" : "text-[#43142d] hover:bg-[#f7edf0]"
              }`}
            >
              <FiMenu size={20} />
              <span className="hidden text-[11px] font-semibold uppercase tracking-[0.12em] sm:inline">Menu</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSearchOpen((open) => !open)}
              aria-expanded={isSearchOpen}
              aria-label={isSearchOpen ? "Close search" : "Search"}
              className={`flex h-10 items-center gap-2 rounded-full p-2 transition sm:px-3 ${
                isHomePage && !isScrolled ? "text-white hover:bg-white/20" : "text-[#43142d] hover:bg-[#f7edf0]"
              }`}
            >
              {isSearchOpen ? <FiX size={19} /> : <FiSearch size={19} />}
              <span className="hidden text-[11px] font-semibold uppercase tracking-[0.12em] sm:inline">Search</span>
            </button>
          </div>

          <Link href="/" aria-label="KurtiCove home" className="absolute left-1/2 -translate-x-1/2">
            <Image
              className="w-[105px] sm:w-[128px]"
              src="/images/kurticove.png"
              alt="KurtiCove"
              width={128}
              height={40}
              priority
            />
          </Link>

          <div className={`flex items-center gap-1 sm:gap-2 ${
            isHomePage && !isScrolled ? "text-white" : "text-[#43142d]"
          }`}>
            <Link href="/contact"             className={`mr-2 hidden rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.13em] transition md:block ${
              isHomePage && !isScrolled ? "hover:bg-white/20" : "hover:bg-[#f7edf0]"
            }`}>
              Contact
            </Link>
            <Link
              href="/login"
              aria-label="Account"
              className={`hidden h-10 w-10 items-center justify-center rounded-full transition sm:flex ${
                isHomePage && !isScrolled ? "hover:bg-white/20" : "hover:bg-[#f7edf0]"
              }`}
            >
              <FiUser size={18} />
            </Link>
            <Link
              href="/wishlist"
              aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} saved ${wishlistCount === 1 ? "item" : "items"}` : ""}`}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
                isHomePage && !isScrolled ? "hover:bg-white/20" : "hover:bg-[#f7edf0]"
              }`}
            >
              <FiHeart size={18} />
              {wishlistCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#781d4f] px-1 text-[9px] font-bold text-white"
                >
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Link>
            <Link
              href="/cart"
              aria-label={`Shopping bag${cartCount ? `, ${cartCount} ${cartCount === 1 ? "item" : "items"}` : ""}`}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
                isHomePage && !isScrolled ? "hover:bg-white/20" : "hover:bg-[#f7edf0]"
              }`}
            >
              <FiShoppingCart size={19} />
              {cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#781d4f] px-1 text-[9px] font-bold text-white">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
        {isSearchOpen && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const query = searchValue.trim();
              if (!query) {
                showToast("warning", "Enter a product name to search.");
                return;
              }
              setIsSearchOpen(false);
              router.push(`/shop?q=${encodeURIComponent(query)}`);
            }}
            className="absolute inset-x-0 top-full border-t border-[#eadfe3] bg-[#fffdfa] px-4 py-4 shadow-lg sm:px-7"
          >
            <div className="mx-auto flex max-w-[720px] gap-3 rounded-full border border-[#e6d9de] bg-white px-4">
              <FiSearch className="mt-3.5 shrink-0 text-[#9b7886]" size={17} aria-hidden="true" />
              <input
                autoFocus
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search kurtis..."
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-neutral-900 outline-none"
              />
              <button
                type="submit"
                className="my-1 rounded-full bg-[#781d4f] px-5 text-[10px] font-semibold uppercase tracking-wider text-white transition hover:bg-[#43142d]"
              >
                Search
              </button>
            </div>
          </form>
        )}
      </header>
      <SidebarLogin isOpen={isMenuOpen} onClose={closeMenu} />
    </>
  );
}
