
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  Heart,
  ArrowUpRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [isFixed, setIsFixed] = useState(false);

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  // Header fixed after 35% page scroll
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

  // Fetch products when search opens
  useEffect(() => {
    if (!isSearchOpen || products.length > 0) return;

    const fetchProducts = async () => {
      setIsLoading(true);
      setSearchError(false);

      try {
        const response = await fetch(
          "https://dummyjson.com/products?limit=194"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        setProducts(data.products || []);
      } catch (error) {
        setSearchError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [isSearchOpen, products.length]);

  // Close search with Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setSearchTerm("");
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

  const popularSearches = [
    "Watches",
    "Bags",
    "Jewellery",
    "Sunglasses",
  ];

  const filteredProducts = searchTerm.trim()
    ? products.filter((product) => {
        const query = searchTerm.toLowerCase().trim();

        return (
          product.title?.toLowerCase().includes(query) ||
          product.category?.toLowerCase().includes(query) ||
          product.brand?.toLowerCase().includes(query)
        );
      }).slice(0, 6)
    : products.slice(0, 2);

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchTerm("");
  };

  return (
    <>
      {isFixed && <div className="h-20 w-full" />}

      <header
        className={`z-50 w-full bg-[#FAF7F2] transition-shadow duration-300 ${
          isFixed
            ? "fixed left-0 top-0 shadow-md"
            : "relative"
        }`}
      >
        <div className="flex h-20 items-center justify-between px-5 md:px-10 lg:px-16">

          {/* Logo */}
          <Link href="/" className="shrink-0">
            <h1 className="font-serif text-3xl font-medium tracking-[0.12em] text-[#1A1716] md:text-4xl">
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
          <div className="flex items-center gap-4 md:gap-6">

            {/* Search */}
            <button
              type="button"
              aria-label="Search"
              aria-expanded={isSearchOpen}
              onClick={() => {
                setIsSearchOpen(!isSearchOpen);
                setIsMenuOpen(false);
              }}
              className="text-[#1A1716] transition-opacity hover:opacity-60"
            >
              {isSearchOpen ? (
                <X size={21} strokeWidth={1.5} />
              ) : (
                <Search size={21} strokeWidth={1.5} />
              )}
            </button>

            {/* Account */}
            <Link
              href="/account"
              aria-label="Account"
              className="hidden text-[#1A1716] transition-opacity hover:opacity-60 sm:block"
            >
              <UserRound size={21} strokeWidth={1.5} />
            </Link>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="relative text-[#1A1716] transition-opacity hover:opacity-60"
            >
              <Heart size={21} strokeWidth={1.5} />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1A1716] px-1 text-[9px] text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Cart */}
            <Link
              href="/cart"
              aria-label={`Shopping cart, ${cartCount} items`}
              className="relative text-[#1A1716] transition-opacity hover:opacity-60"
            >
              <ShoppingBag size={21} strokeWidth={1.5} />

              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1A1716] px-1 text-[9px] text-white">
                {cartCount}
              </span>
            </Link>

            {/* Mobile Menu */}
            <button
              type="button"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              onClick={() => {
                setIsMenuOpen(!isMenuOpen);
                setIsSearchOpen(false);
              }}
              className="text-[#1A1716] lg:hidden"
            >
              {isMenuOpen ? (
                <X size={24} strokeWidth={1.5} />
              ) : (
                <Menu size={24} strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Search Dropdown */}
        {isSearchOpen && (
          <div className="absolute left-0 top-full z-50 w-full border-t border-[#DDD5C9] bg-[#FAF7F2] shadow-xl">
            <div className="mx-auto max-h-[75vh] max-w-5xl overflow-y-auto px-5 py-7 md:px-10">

              {/* Search Input */}
              <div className="flex items-center gap-3 border-b border-[#BEB3A5] pb-4">
                <Search
                  size={22}
                  strokeWidth={1.5}
                  className="shrink-0 text-[#8B735B]"
                />

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products..."
                  autoFocus
                  className="w-full bg-transparent text-base text-[#1A1716] outline-none placeholder:text-[#A69A8B] md:text-lg"
                />

                <button
                  type="button"
                  onClick={closeSearch}
                  className="text-xs font-semibold uppercase tracking-wider text-[#8B735B] hover:text-[#1A1716]"
                >
                  Close
                </button>
              </div>

              {/* Popular Searches */}
              {!searchTerm.trim() && (
                <div className="mt-7">
                  <p className="mb-4 text-[11px] font-semibold uppercase tracking-[2px] text-[#8B735B]">
                    Popular Searches
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {popularSearches.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSearchTerm(item)}
                        className="border border-[#DDD5C9] px-4 py-2 text-xs text-[#746A5E] transition hover:border-[#1A1716] hover:bg-[#1A1716] hover:text-white"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Results */}
              <div className="mt-8">
                <p className="mb-5 text-[11px] font-semibold uppercase tracking-[2px] text-[#8B735B]">
                  {searchTerm.trim()
                    ? `Search Results (${filteredProducts.length})`
                    : "Popular Products"}
                </p>

                {isLoading && (
                  <p className="py-8 text-center text-sm text-[#746A5E]">
                    Loading products...
                  </p>
                )}

                {searchError && (
                  <p className="py-8 text-center text-sm text-red-600">
                    Unable to load products. Please try again.
                  </p>
                )}

                {!isLoading &&
                  !searchError &&
                  filteredProducts.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {filteredProducts.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.id}?from=shop`}
                          onClick={closeSearch}
                          className="group flex items-center gap-4 border border-transparent p-2 transition hover:border-[#DDD5C9] hover:bg-white"
                        >
                          <div className="h-20 w-20 shrink-0 overflow-hidden bg-[#E9E3DA]">
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="line-clamp-2 text-sm font-medium text-[#1A1716]">
                              {product.title}
                            </h3>

                            <p className="mt-2 text-xs text-[#746A5E]">
                              ${product.price}
                            </p>
                          </div>

                          <ArrowUpRight
                            size={18}
                            className="shrink-0 text-[#8B735B] transition group-hover:-translate-y-1 group-hover:translate-x-1"
                          />
                        </Link>
                      ))}
                    </div>
                  )}

                {!isLoading &&
                  !searchError &&
                  searchTerm.trim() &&
                  filteredProducts.length === 0 && (
                    <div className="py-10 text-center">
                      <Search
                        size={30}
                        className="mx-auto mb-3 text-[#BEB3A5]"
                      />
                      <p className="font-serif text-xl text-[#1A1716]">
                        No products found
                      </p>
                      <p className="mt-2 text-sm text-[#746A5E]">
                        Try another product name or category.
                      </p>
                    </div>
                  )}
              </div>

              <p className="mt-7 border-t border-[#DDD5C9] pt-4 text-center text-[10px] uppercase tracking-[2px] text-[#A69A8B]">
                CLOTHS — Discover Your Style
              </p>
            </div>
          </div>
        )}

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="absolute left-0 top-full flex w-full flex-col border-t border-[#DDD5C9] bg-[#FAF7F2] px-6 py-6 shadow-md lg:hidden">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="border-b border-[#DDD5C9] py-4 text-sm font-medium tracking-wide text-[#746A5E] hover:text-[#1A1716]"
              >
                {link.name}
              </Link>
            ))}

            <Link
              href="/wishlist"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-3 border-b border-[#DDD5C9] py-4 text-sm font-medium text-[#746A5E] hover:text-[#1A1716]"
            >
              <Heart size={19} strokeWidth={1.5} />
              My Wishlist ({wishlistCount})
            </Link>

            <Link
              href="/account"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-3 py-4 text-sm font-medium text-[#746A5E]"
            >
              <UserRound size={19} strokeWidth={1.5} />
              My Account
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
