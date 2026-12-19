// components/shop/ShopFilter.jsx
"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiFilter, FiSearch, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { PRICE_RANGES } from "@/lib/shopFilters";
import { getCategoryByFilterValue } from "@/lib/categories";
import { showToast } from "@/lib/toast";

const COLLECTION_OPTIONS = [
  { value: "new-arrivals", label: "New Arrivals" },
  { value: "best-sellers", label: "Best Sellers" },
  { value: "on-sale", label: "On Sale" },
];

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];

function FilterSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#e9e1e2] py-5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-[10px] font-semibold tracking-[0.16em] text-[#43383d]"
      >
        {title}
        {open ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
      </button>

      {open && <div className="mt-4 space-y-3">{children}</div>}
    </div>
  );
}

function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-xs text-[#756a6e] hover:text-[#781d4f] sm:text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0 cursor-pointer accent-[#781d4f]"
      />
      {label}
    </label>
  );
}

export default function ShopFilter({ categories, className = "" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedPrices = (searchParams.get("price") ?? "")
    .split(",")
    .filter(Boolean);
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const selectedCollections = (searchParams.get("collection") ?? "")
    .split(",")
    .filter(Boolean);
  const selectedSizes = (searchParams.get("size") ?? "")
    .split(",")
    .filter(Boolean);
  const selectedCategories = [
    ...new Set(
      [
        ...(searchParams.get("category") ?? "").split(",").filter(Boolean),
        ...(searchParams.get("filter") ?? "")
          .split(",")
          .filter((value) => getCategoryByFilterValue(value)),
      ].map((value) => getCategoryByFilterValue(value)?.slug ?? value)
    ),
  ];

  // Filter badalne par page hamesha 1 par jaata hai
  const replaceParams = (mutate) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    mutate(params);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const onSearch = (value) => {
    replaceParams((params) =>
      value.trim() ? params.set("q", value.trim()) : params.delete("q")
    );
  };

  const togglePrice = (value) => {
    const next = selectedPrices.includes(value)
      ? selectedPrices.filter((v) => v !== value)
      : [...selectedPrices, value];

    replaceParams((p) =>
      next.length ? p.set("price", next.join(",")) : p.delete("price")
    );
  };

  const toggleParam = (key, selected, value) => {
    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];

    replaceParams((params) =>
      next.length ? params.set(key, next.join(",")) : params.delete(key)
    );
  };

  const toggleCategory = (value) => {
    const next = selectedCategories.includes(value)
      ? selectedCategories.filter((item) => item !== value)
      : [...selectedCategories, value];
    const remainingFilters = (searchParams.get("filter") ?? "")
      .split(",")
      .filter((item) => item && !getCategoryByFilterValue(item));

    replaceParams((params) => {
      if (remainingFilters.length) {
        params.set("filter", remainingFilters.join(","));
      } else {
        params.delete("filter");
      }
      if (next.length) params.set("category", [...new Set(next)].join(","));
      else params.delete("category");
    });
  };

  const clearAll = () => {
    router.replace(pathname, { scroll: false });
    showToast("success", "Filters cleared.");
  };

  const activeCount =
    selectedPrices.length +
    (searchParams.get("q") ? 1 : 0) +
    selectedCollections.length +
    selectedSizes.length +
    selectedCategories.length;

  return (
    <aside className={`w-full min-w-0 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
        <h2 className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-[#43142d]">
          <FiFilter size={15} className="text-[#781d4f]" />
          FILTER
        </h2>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-[10px] font-medium uppercase tracking-wide text-[#781d4f] underline underline-offset-4 hover:text-[#43142d]"
          >
            Clear ({activeCount})
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mt-5">
        <FiSearch
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        />
        <input
          type="text"
          value={searchParams.get("q") ?? ""}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search kurtis..."
          className="w-full rounded-full border border-[#e4d8dc] bg-white py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-[#781d4f] sm:text-sm"
        />
      </div>

      <div className="mt-2">
        <FilterSection title="COLLECTION">
          {COLLECTION_OPTIONS.map((option) => (
            <Checkbox
              key={option.value}
              label={option.label}
              checked={selectedCollections.includes(option.value)}
              onChange={() => toggleParam("collection", selectedCollections, option.value)}
            />
          ))}
        </FilterSection>

        <FilterSection title="SIZE">
          {SIZE_OPTIONS.map((size) => (
            <Checkbox
              key={size}
              label={size}
              checked={selectedSizes.includes(size)}
              onChange={() => toggleParam("size", selectedSizes, size)}
            />
          ))}
        </FilterSection>

        {categories.length > 0 && (
          <FilterSection title="CATEGORY" defaultOpen={false}>
            {categories.map((option) => (
              <Checkbox
                key={option.slug}
                label={option.label}
                checked={selectedCategories.includes(option.slug)}
                onChange={() => toggleCategory(option.slug)}
              />
            ))}
          </FilterSection>
        )}

        <FilterSection title="PRICE" defaultOpen={false}>
          {PRICE_RANGES.map((p) => (
            <Checkbox
              key={p.value}
              label={p.label}
              checked={selectedPrices.includes(p.value)}
              onChange={() => togglePrice(p.value)}
            />
          ))}
        </FilterSection>
      </div>
    </aside>
  );
}