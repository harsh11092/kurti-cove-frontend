
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ShopSidebar from "@/components/shop/ShopSidebar";
import ProductCardSkeleton from "@/components/ui/ProductCardSkeleton";
import ImageSkeleton from "@/components/ui/ImageSkeleton";

const API_URL = "https://dummyjson.com";

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [loadedImages, setLoadedImages] = useState({});

  // Mobile filter drawer
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(false);
      setLoadedImages({});

      const [productRes, categoryRes] = await Promise.all([
        fetch(`${API_URL}/products?limit=194`),
        fetch(`${API_URL}/products/categories`),
      ]);

      if (!productRes.ok || !categoryRes.ok) {
        throw new Error("Failed to load products");
      }

      const productData = await productRes.json();
      const categoryData = await categoryRes.json();

      setProducts(productData.products || []);
      setCategories(categoryData);
    } catch (err) {
      console.error("Shop API Error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Prevent background scrolling when drawer is open
  useEffect(() => {
    if (!isFilterOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsFilterOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isFilterOpen]);

  const handleImageLoad = (productId) => {
    setLoadedImages((prev) => ({
      ...prev,
      [productId]: true,
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setSelectedCategory("all");
    setMinPrice(0);
    setMaxPrice(1000);
    setSelectedBrand("all");
    setMinRating(0);
    setInStockOnly(false);
    setSortBy("default");
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "all") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    result = result.filter(
      (product) =>
        product.price >= minPrice && product.price <= maxPrice
    );

    if (selectedBrand !== "all") {
      result = result.filter(
        (product) => product.brand === selectedBrand
      );
    }

    if (minRating > 0) {
      result = result.filter(
        (product) => product.rating >= minRating
      );
    }

    if (inStockOnly) {
      result = result.filter(
        (product) => product.stock > 0
      );
    }

    if (sortBy === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [
    products,
    selectedCategory,
    minPrice,
    maxPrice,
    selectedBrand,
    minRating,
    inStockOnly,
    sortBy,
  ]);

  // Active filter count
  const activeFilterCount = [
    selectedCategory !== "all",
    minPrice > 0,
    maxPrice < 1000,
    selectedBrand !== "all",
    minRating > 0,
    inStockOnly,
  ].filter(Boolean).length;

  // Shared sidebar props
  const sidebarProps = {
    categories,
    products,
    selectedCategory,
    setSelectedCategory,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    selectedBrand,
    setSelectedBrand,
    minRating,
    setMinRating,
    inStockOnly,
    setInStockOnly,
    onClearFilters: clearFilters,
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2]">

      {/* Hero */}
      <section className="relative flex min-h-[340px] items-center justify-center overflow-hidden bg-[#1A1716] px-5 text-center md:min-h-[420px]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=85')",
          }}
        />

        <div className="relative z-10">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-[#C8A97E]">
            Discover Your Style
          </p>

          <h1 className="text-5xl font-semibold tracking-tight text-white md:text-7xl">
            The Shop
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-gray-300 md:text-base">
            Explore timeless essentials and contemporary fashion
            curated for your everyday lifestyle.
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="mx-auto max-w-[1600px] px-5 py-10 md:px-8 md:py-16 lg:px-12">

        {/* Collection Heading */}
        <div className="mb-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A88965]">
            Our Collection
          </p>

          <h2 className="text-3xl font-semibold text-[#1A1716] md:text-4xl">
            Explore All Products
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Find something that feels like you.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">

          {/* Desktop Sidebar */}
          <div className="hidden w-full lg:sticky lg:top-24 lg:block">
            <ShopSidebar {...sidebarProps} />
          </div>

          {/* Right Product Area */}
          <div className="min-w-0">

            {/* Toolbar */}
            <div className="mb-7 border-b border-[#E5DDD4] pb-4">

              {/* Filter and Sort Row */}
              <div className="flex items-center gap-3">

                {/* Mobile Filter Button */}
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(true)}
                  className="flex flex-1 items-center justify-center gap-2 border border-[#DDD2C7] bg-white px-3 py-3 text-sm font-medium text-[#1A1716] transition-colors hover:border-[#A88965] lg:hidden"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 7h16" />
                    <path d="M7 12h10" />
                    <path d="M10 17h4" />
                  </svg>

                  Filters

                  {activeFilterCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#A88965] px-1 text-[10px] text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {/* Sort Dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="min-w-0 flex-1 border border-[#DDD2C7] bg-white px-3 py-3 text-sm text-[#1A1716] outline-none focus:border-[#A88965] sm:px-4"
                >
                  <option value="default">Sort By: Default</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>

              </div>

              {/* Total Products */}
              <p className="mt-4 text-sm text-gray-500">
                Showing {filteredProducts.length} Products
              </p>

            </div>

            {/* Loading Skeleton */}
            {loading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <ProductCardSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <div className="py-20 text-center">
                <h3 className="text-xl font-semibold">
                  Unable to load products
                </h3>

                <p className="mt-3 text-sm text-gray-500">
                  Please check your internet connection and try again.
                </p>

                <button
                  onClick={fetchProducts}
                  className="mt-6 bg-[#1A1716] px-7 py-3 text-sm text-white"
                >
                  Try Again
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-20 text-center text-gray-500">
                No products found. Try changing your filters.

                <button
                  onClick={clearFilters}
                  className="mx-auto mt-5 block border-b border-[#A88965] pb-1 text-sm font-semibold text-[#A88965]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">

                {filteredProducts.map((product) => {
                  const isLoaded = loadedImages[product.id];

                  return (
                    <Link
                      href={`/products/${product.id}`}
                      key={product.id}
                      className="group"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-[#E8DDD5]">

                        {/* Image Skeleton */}
                        {!isLoaded && (
                          <ImageSkeleton
                            className="absolute inset-0 h-full w-full"
                            aspectRatio="auto"
                          />
                        )}

                        {/* Product Image */}
                        <img
                          src={product.thumbnail}
                          alt={product.title}
                          loading="lazy"
                          onLoad={() => handleImageLoad(product.id)}
                          onError={() => handleImageLoad(product.id)}
                          className={`h-full w-full object-cover transition-all duration-700 group-hover:scale-105 ${
                            isLoaded ? "opacity-100" : "opacity-0"
                          }`}
                        />

                        {/* Category Badge */}
                        <span className="absolute left-3 top-3 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#1A1716]">
                          {product.category}
                        </span>

                        {/* Hover Button */}
                        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-[#1A1716] py-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white transition-transform duration-300 group-hover:translate-y-0">
                          View Product →
                        </div>
                      </div>

                      {/* Product Details */}
                      <div className="pt-4">
                        <h3 className="truncate text-sm font-medium text-[#1A1716]">
                          {product.title}
                        </h3>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#A88965]">
                            ${product.price}
                          </p>

                          <p className="text-xs text-gray-500">
                            ★ {product.rating}
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })}

              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">

          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setIsFilterOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/50"
          />

          {/* Drawer */}
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-[380px] flex-col bg-[#FAF7F2] shadow-2xl animate-[slideIn_0.3s_ease-out]">

            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#E5DDD4] bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[#1A1716]">
                  Filters
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Refine your collection
                </p>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold uppercase tracking-wider text-[#A88965]"
                >
                  Clear All
                </button>

                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  aria-label="Close filter panel"
                  className="flex h-9 w-9 items-center justify-center border border-[#E5DDD4] text-[#1A1716] hover:bg-[#FAF7F2]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <ShopSidebar
                {...sidebarProps}
                showHeader={false}
              />
            </div>

            {/* Drawer Footer */}
            <div className="border-t border-[#E5DDD4] bg-white p-4">
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="w-full bg-[#1A1716] px-5 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#A88965]"
              >
                Apply Filters ({filteredProducts.length} Products)
              </button>
            </div>

          </div>
        </div>
      )}

    </main>
  );
}
