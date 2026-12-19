"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiArrowDown,
  FiArrowUp,
  FiChevronDown,
  FiMenu,
  FiX,
} from "react-icons/fi";
import ShopFilter from "@/components/shop/ShopFilter";
import ShopBanner from "@/components/shop/ShopBanner";
import ProductGrid from "@/components/shop/ProductGrid";
import Pagination from "@/components/shop/Pagination";
import { filterProducts, paginate, parseFilters } from "@/lib/shopFilters";

const sortOptions = [
  { value: "default", label: "Default" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "name", label: "Name" },
];

export default function ShopListing({
  products,
  categories,
  title,
  subtitle,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sortOpen, setSortOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const sortRef = useRef(null);
  const filterTriggerRef = useRef(null);
  const filterCloseRef = useRef(null);
  const filters = parseFilters(
    Object.fromEntries(searchParams.entries())
  );
  const sort = searchParams.get("sort") ?? "default";
  const selectedSort =
    sortOptions.find((option) => option.value === sort) ?? sortOptions[0];
  const filteredProducts = filterProducts(products, filters).sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "name") return (a.title ?? a.name).localeCompare(b.title ?? b.name);
    return 0;
  });
  const page = paginate(filteredProducts, filters.page);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!sortRef.current?.contains(event.target)) setSortOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSortOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  useEffect(() => {
    if (!mobileFilterOpen) return;

    const previousOverflow = document.body.style.overflow;
    const filterTrigger = filterTriggerRef.current;
    document.body.style.overflow = "hidden";
    filterCloseRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileFilterOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileFilterOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      if (window.innerWidth < 768) filterTrigger?.focus();
    };
  }, [mobileFilterOpen]);

  const changeSort = (value) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value === "default") params.delete("sort");
    else params.set("sort", value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setSortOpen(false);
  };

  const changePage = (nextPage) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="grid min-w-0 gap-7 md:grid-cols-[220px_minmax(0,1fr)] md:gap-7 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
      <ShopFilter
        categories={categories}
        className="hidden md:sticky md:top-36 md:block md:self-start"
      />

      <section className="min-w-0">
        <ShopBanner title={title} subtitle={subtitle} />
        <div className="mb-5 mt-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#e9e1e2] pb-4">
          <div className="flex items-center gap-3">
            <button
              ref={filterTriggerRef}
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={mobileFilterOpen}
              aria-controls="mobile-shop-filters"
              aria-label="Open product filters"
              className="inline-flex h-9 items-center gap-2 rounded-sm border border-[#e4d8dc] px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#43142d] transition hover:border-[#781d4f] hover:text-[#781d4f] md:hidden"
            >
              <FiMenu size={15} aria-hidden="true" />
              Filters
            </button>
            <p className="text-xs font-medium text-[#756a6e] sm:text-sm">
              <span className="font-semibold text-[#271d22]">{filteredProducts.length}</span>{" "}
              {filteredProducts.length === 1 ? "style" : "styles"}
            </p>
          </div>
          <div className="relative z-20 shrink-0" ref={sortRef}>
            <button
              type="button"
              aria-label={`Sort by ${selectedSort.label}`}
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              aria-controls="shop-sort-options"
              onClick={() => setSortOpen((open) => !open)}
              className="flex h-10 items-center gap-2 rounded-sm px-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition hover:bg-[#fff7f9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d84a75]"
            >
              <span className="flex flex-col items-center text-[#d84a75]" aria-hidden="true">
                <FiArrowUp size={9} />
                <FiArrowDown size={9} className="-mt-1" />
              </span>
              <span className="text-[#777]">Sort</span>
              <span className="text-[#d84a75]">{selectedSort.label}</span>
              <FiChevronDown
                size={13}
                className={`text-[#d84a75] transition-transform ${sortOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {sortOpen && (
              <div
                id="shop-sort-options"
                role="listbox"
                aria-label="Sort products"
                className="absolute right-0 top-full z-30 mt-1 w-[min(218px,calc(100vw-32px))] overflow-hidden border border-[#e8e2e4] bg-white shadow-[0_8px_24px_rgba(27,18,22,0.12)]"
              >
                {sortOptions.map((option, index) => (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={sort === option.value}
                    onClick={() => changeSort(option.value)}
                    className={`block w-full px-4 py-3 text-left text-[10px] uppercase tracking-[0.1em] transition-colors ${
                      index < sortOptions.length - 1 ? "border-b border-[#eee9eb]" : ""
                    } ${
                      sort === option.value
                        ? "font-semibold text-[#d84a75]"
                        : "text-[#333] hover:bg-[#fff7f9] hover:text-[#d84a75]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <ProductGrid
          products={page.items}
          emptyText="No styles match these filters. Try removing a filter to see more."
        />
        <Pagination
          currentPage={page.currentPage}
          totalPages={page.totalPages}
          onPageChange={changePage}
        />
      </section>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[70] md:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFilterOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <section
            id="mobile-shop-filters"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-shop-filters-title"
            className="absolute inset-y-0 left-0 flex w-[min(88vw,360px)] flex-col bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-[#e9e1e2] px-5 py-4">
              <h2
                id="mobile-shop-filters-title"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#271d22]"
              >
                Filter products
              </h2>
              <button
                ref={filterCloseRef}
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filter panel"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#43142d] transition hover:bg-[#f7edf0]"
              >
                <FiX size={19} aria-hidden="true" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-5 pb-6">
              <ShopFilter categories={categories} />
            </div>
            <footer className="border-t border-[#e9e1e2] p-4">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="h-12 w-full rounded-sm bg-[#781d4f] text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#43142d]"
              >
                Show {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "style" : "styles"}
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
