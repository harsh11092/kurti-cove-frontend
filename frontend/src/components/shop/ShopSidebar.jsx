
"use client";

export default function ShopSidebar({
  categories = [],
  products = [],
  selectedCategory = "all",
  setSelectedCategory,
  minPrice = 0,
  setMinPrice,
  maxPrice = 1000,
  setMaxPrice,
  selectedBrand = "all",
  setSelectedBrand,
  minRating = 0,
  setMinRating,
  inStockOnly = false,
  setInStockOnly,
  onClearFilters,
  showHeader = true,
}) {
  // Remove duplicate categories using their slug.
  const uniqueCategories = Array.from(
    new Map(
      categories
        .filter((category) => category?.slug)
        .map((category) => [category.slug, category])
    ).values()
  );

  // Remove duplicate brands.
  const brands = [
    ...new Set(
      products.map((product) => product.brand).filter(Boolean)
    ),
  ];

  const availablePrices = products.map((product) => product.price);
  const highestPrice = Math.ceil(Math.max(1000, ...availablePrices));

  return (
    <aside className="w-full border border-[#E5DDD4] bg-white p-5 md:p-6">
      {showHeader && (
        <div className="mb-7 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-wide text-[#1A1716]">
            Filters
          </h2>

          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-semibold uppercase tracking-wider text-[#A88965] hover:text-[#1A1716]"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Categories */}
      <div className="border-b border-[#EAE3DC] pb-6">
        <h3 className="mb-4 text-sm font-semibold text-[#1A1716]">
          Categories
        </h3>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-600">
            <input
              type="radio"
              name="category"
              checked={selectedCategory === "all"}
              onChange={() => setSelectedCategory("all")}
              className="accent-[#A88965]"
            />
            All Products
          </label>

          {uniqueCategories.map((category) => (
            <label
              key={category.slug}
              className="flex cursor-pointer items-center gap-3 text-sm text-gray-600"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === category.slug}
                onChange={() => setSelectedCategory(category.slug)}
                className="accent-[#A88965]"
              />
              {category.name}
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="border-b border-[#EAE3DC] py-6">
        <h3 className="mb-4 text-sm font-semibold text-[#1A1716]">
          Price Range
        </h3>

        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="border border-[#E5DDD4] px-3 py-2 text-xs">
            ${minPrice}
          </span>

          <span className="text-gray-400">—</span>

          <span className="border border-[#E5DDD4] px-3 py-2 text-xs">
            ${maxPrice}
          </span>
        </div>

        <label className="mb-2 block text-xs text-gray-500">
          Minimum Price
        </label>

        <input
          type="range"
          min="0"
          max={highestPrice}
          value={minPrice}
          onChange={(e) => {
            setMinPrice(Math.min(Number(e.target.value), maxPrice));
          }}
          className="w-full accent-[#A88965]"
        />

        <label className="mb-2 mt-4 block text-xs text-gray-500">
          Maximum Price
        </label>

        <input
          type="range"
          min="0"
          max={highestPrice}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Math.max(Number(e.target.value), minPrice));
          }}
          className="w-full accent-[#A88965]"
        />
      </div>

      {/* Brands */}
      <div className="border-b border-[#EAE3DC] py-6">
        <h3 className="mb-4 text-sm font-semibold text-[#1A1716]">
          Brand
        </h3>

        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full border border-[#E5DDD4] bg-white px-3 py-3 text-sm outline-none focus:border-[#A88965]"
        >
          <option value="all">All Brands</option>

          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Rating */}
      <div className="border-b border-[#EAE3DC] py-6">
        <h3 className="mb-4 text-sm font-semibold text-[#1A1716]">
          Customer Rating
        </h3>

        {[4, 3, 2, 1].map((rating) => (
          <label
            key={rating}
            className="mb-3 flex cursor-pointer items-center gap-3 text-sm text-gray-600"
          >
            <input
              type="radio"
              name="rating"
              checked={minRating === rating}
              onChange={() => setMinRating(rating)}
              className="accent-[#A88965]"
            />

            <span className="text-[#C8A97E]">
              {"★".repeat(rating)}
              <span className="text-gray-300">
                {"★".repeat(5 - rating)}
              </span>
            </span>

            <span>& Up</span>
          </label>
        ))}

        <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-600">
          <input
            type="radio"
            name="rating"
            checked={minRating === 0}
            onChange={() => setMinRating(0)}
            className="accent-[#A88965]"
          />

          All Ratings
        </label>
      </div>

      {/* Availability */}
      <div className="pt-6">
        <h3 className="mb-4 text-sm font-semibold text-[#1A1716]">
          Availability
        </h3>

        <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-[#A88965]"
          />

          In Stock Only
        </label>
      </div>
    </aside>
  );
}
