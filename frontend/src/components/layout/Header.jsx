
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  Heart,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function Header() {
  const pathname = usePathname();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFixed, setIsFixed] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const searchInputRef = useRef(null);

  const { cartCount, isLoaded } = useCart();
  const { wishlistCount, isWishlistReady } = useWishlist();

  // Wait until the browser has completed hydration.
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Show stored counts only after hydration and context loading.
  const displayedCartCount =
    isHydrated && isLoaded ? cartCount : 0;

  const displayedWishlistCount =
    isHydrated && isWishlistReady ? wishlistCount : 0;

  // Keep header permanently fixed on all account pages.
  const isAccountPage = pathname?.startsWith("/account");

  // Other pages retain the existing 35% scroll behaviour.
  const shouldFixHeader = isAccountPage || isFixed;

  // Header fixed after 35% page scroll on non-account pages.
  useEffect(() => {
    const handleScroll = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      if (scrollableHeight <= 0) {
        setIsFixed(false);
        return;
      }

      const scrollPercentage =
        (window.scrollY / scrollableHeight) * 100;

      setIsFixed(scrollPercentage >= 35);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // Focus search input when it opens.
  useEffect(() => {
    if (isSearchOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [isSearchOpen]);

  // Close search and mobile menu with Escape.
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setSearchTerm("");
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Collection", href: "/collection" },
    { name: "Contact", href: "/contact" },
  ];

  // Close search.
  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchTerm("");
  };

  // Close mobile menu.
  const closeMobileMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Spacer prevents page content from going underneath fixed header. */}
      {shouldFixHeader && <div className="h-20 w-full" />}

      <header
        className={`z-50 w-full bg-[#FAF7F2] transition-shadow duration-300 ${
          shouldFixHeader
            ? "fixed left-0 top-0 shadow-md"
            : "relative"
        }`}
      >
        <div className="flex h-20 items-center justify-between px-4 sm:px-5 md:px-10 lg:px-16">

          {/* Logo */}
          <Link
            href="/"
            className="shrink-0"
            onClick={closeSearch}
          >
            <h1 className="font-serif text-2xl font-medium tracking-[0.12em] text-[#1A1716] sm:text-3xl md:text-4xl">
              CLOTHS
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium tracking-wide text-[#746A5E] transition-colors duration-300 hover:text-[#1A1716]"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Header Actions */}
          <div
            className={`flex shrink-0 items-center ${
              isSearchOpen
                ? "gap-2 sm:gap-4"
                : "gap-3 sm:gap-5 md:gap-6"
            }`}
          >

            {/* Search Input + Search Button */}
            <div className="flex items-center">

              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isSearchOpen
                    ? "w-[112px] opacity-100 sm:w-[160px] md:w-[190px]"
                    : "w-0 opacity-0"
                }`}
              >
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search products"
                  tabIndex={isSearchOpen ? 0 : -1}
                  className="w-full border-b border-[#BEB3A5] bg-transparent px-1 py-2 text-sm text-[#1A1716] outline-none placeholder:text-[#A69A8B] focus:border-[#8B735B]"
                />
              </div>

              <button
                type="button"
                aria-label={isSearchOpen ? "Close search" : "Open search"}
                aria-expanded={isSearchOpen}
                onClick={() => {
                  if (isSearchOpen) {
                    closeSearch();
                  } else {
                    setIsSearchOpen(true);
                    setIsMenuOpen(false);
                  }
                }}
                className="shrink-0 text-[#1A1716] transition-opacity hover:opacity-60"
              >
                {isSearchOpen ? (
                  <X size={21} strokeWidth={1.5} />
                ) : (
                  <Search size={21} strokeWidth={1.5} />
                )}
              </button>
            </div>

            {/* Account */}
            <Link
              href="/account/dashboard?openMenu=1"
              aria-label="My Account"
              onClick={() => {
                setIsMenuOpen(false);
                closeSearch();
              }}
              className="shrink-0 text-[#1A1716] transition-opacity hover:opacity-60"
            >
              <UserRound size={21} strokeWidth={1.5} />
            </Link>

            {/* Wishlist - Desktop Only */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${displayedWishlistCount} items`}
              onClick={closeSearch}
              className="relative hidden shrink-0 text-[#1A1716] transition-opacity hover:opacity-60 lg:block"
            >
              <Heart size={21} strokeWidth={1.5} />

              {displayedWishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1A1716] px-1 text-[9px] text-white">
                  {displayedWishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Cart */}
            <Link
              href="/cart"
              aria-label={`Shopping cart, ${displayedCartCount} items`}
              onClick={closeSearch}
              className="relative shrink-0 text-[#1A1716] transition-opacity hover:opacity-60"
            >
              <ShoppingBag size={21} strokeWidth={1.5} />

              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1A1716] px-1 text-[9px] text-white">
                {displayedCartCount}
              </span>
            </Link>

            {/* Hamburger Menu */}
            <button
              type="button"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              onClick={() => {
                setIsMenuOpen(!isMenuOpen);
                closeSearch();
              }}
              className="shrink-0 text-[#1A1716] transition-opacity hover:opacity-60 lg:hidden"
            >
              {isMenuOpen ? (
                <X size={24} strokeWidth={1.5} />
              ) : (
                <Menu size={24} strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="absolute left-0 top-full z-40 flex w-full flex-col border-t border-[#DDD5C9] bg-[#FAF7F2] px-6 py-6 shadow-md lg:hidden">

            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMobileMenu}
                className="border-b border-[#DDD5C9] py-4 text-sm font-medium tracking-wide text-[#746A5E] hover:text-[#1A1716]"
              >
                {link.name}
              </Link>
            ))}

            {/* Wishlist - Inside Mobile Menu */}
            <Link
              href="/wishlist"
              onClick={closeMobileMenu}
              className="flex items-center gap-3 border-b border-[#DDD5C9] py-4 text-sm font-medium text-[#746A5E] hover:text-[#1A1716]"
            >
              <Heart size={19} strokeWidth={1.5} />
              My Wishlist ({displayedWishlistCount})
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
