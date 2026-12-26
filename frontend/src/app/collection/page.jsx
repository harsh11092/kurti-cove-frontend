
"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCard from "@/components/common/ProductCard";
import ProductCardSkeleton from "@/components/ui/ProductCardSkeleton";

const API_URL = "https://dummyjson.com";

const categories = [
  {
    id: "watches",
    name: "Watches",
    description: "Timeless Luxury",
    image:
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=85",
    slugs: ["mens-watches", "womens-watches"],
  },
  {
    id: "bags",
    name: "Bags",
    description: "Everyday Elegance",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=85",
    slugs: ["womens-bags"],
  },
  {
    id: "jewellery",
    name: "Jewellery",
    description: "Precious Details",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=500&q=85",
    slugs: ["womens-jewellery"],
  },
  {
    id: "accessories",
    name: "Accessories",
    description: "Complete Your Look",
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&q=85",
    slugs: ["sunglasses"],
  },
];

export default function CollectionPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sortBy, setSortBy] = useState("high");
  const [selectedCategory, setSelectedCategory] = useState("watches");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await fetch(`${API_URL}/products?limit=194`);

      if (!response.ok) {
        throw new Error("Failed to fetch collection");
      }

      const data = await response.json();

      setProducts(data.products || []);
    } catch (err) {
      console.error("Collection API Error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const selectedCategoryData = categories.find(
    (category) => category.id === selectedCategory
  );

  const filteredProducts = useMemo(() => {
    const categorySlugs =
      categories.find((category) => category.id === selectedCategory)
        ?.slugs || [];

    return products.filter((product) =>
      categorySlugs.includes(product.category)
    );
  }, [products, selectedCategory]);

  const sortedProducts = useMemo(() => {
    const result = [...filteredProducts];

    if (sortBy === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "low") {
      result.sort((a, b) => a.price - b.price);
    }

    return result;
  }, [filteredProducts, sortBy]);

  return (
    <main className="min-h-screen bg-[#FAF7F2]">

      {/* Premium Collection Hero */}
      <section className="relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[#1A1716] px-5 text-center md:min-h-[480px]">

        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/60" />

        <div className="relative z-10">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.4em] text-[#C8A97E]">
            Exclusive Luxury Selection
          </p>

          <h1 className="font-serif text-5xl font-medium tracking-wide text-white md:text-7xl">
            The Premium
            <br />
            Collection
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
            Discover exceptional timepieces and timeless luxury.
            A carefully selected collection for those who appreciate
            extraordinary craftsmanship and refined style.
          </p>

          <div className="mx-auto mt-8 h-px w-20 bg-[#C8A97E]" />
        </div>
      </section>

      {/* Collection Section */}
      <section className="mx-auto max-w-[1600px] px-5 py-16 md:px-8 lg:px-12">

        {/* Collection Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#A88965]">
            Curated For Excellence
          </p>

          <h2 className="font-serif text-3xl text-[#1A1716] md:text-4xl">
            Explore Categories
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-gray-500">
            Discover our handpicked selection of timeless
            luxury and exceptional style.
          </p>
        </div>

        {/* Circular Category Selector */}
        <div className="mx-auto mb-16 grid max-w-3xl grid-cols-4 gap-3 sm:gap-8">

          {categories.map((category) => {
            const isActive = selectedCategory === category.id;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                aria-pressed={isActive}
                className="group flex flex-col items-center text-center"
              >
                <div
                  className={`relative mb-3 aspect-square w-full max-w-[145px] rounded-full p-[4px] transition-all duration-300 ${
                    isActive
                      ? "bg-[#A88965] shadow-lg shadow-[#A88965]/20"
                      : "bg-transparent group-hover:bg-[#C8A97E]/50"
                  }`}
                >
                  <div className="h-full w-full overflow-hidden rounded-full border-2 border-[#FAF7F2]">
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>

                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#FAF7F2] bg-[#A88965]" />
                  )}
                </div>

                <span
                  className={`text-xs font-semibold tracking-wide transition-colors sm:text-sm ${
                    isActive ? "text-[#A88965]" : "text-[#1A1716]"
                  }`}
                >
                  {category.name}
                </span>

                <span className="mt-1 hidden text-[10px] text-gray-500 sm:block">
                  {category.description}
                </span>
              </button>
            );
          })}

        </div>

        {/* Selected Category Heading */}
        <div className="mb-8 border-b border-[#E5DDD4] pb-5">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A88965]">
                {selectedCategoryData?.description}
              </p>

              <h3 className="font-serif text-2xl text-[#1A1716] md:text-3xl">
                {selectedCategoryData?.name}
              </h3>

              <p className="mt-2 text-xs text-gray-500">
                {loading
                  ? "Discovering products..."
                  : `${sortedProducts.length} products available`}
              </p>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-[#DDD2C7] bg-white px-4 py-3 text-sm text-[#1A1716] outline-none"
            >
              <option value="high">Price: High to Low</option>
              <option value="low">Price: Low to High</option>
            </select>

          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <h3 className="font-serif text-2xl text-[#1A1716]">
              Collection Unavailable
            </h3>

            <p className="mt-3 text-sm text-gray-500">
              We could not load our collection. Please try again.
            </p>

            <button
              onClick={fetchProducts}
              className="mt-6 bg-[#1A1716] px-8 py-3 text-sm text-white transition hover:bg-[#A88965]"
            >
              Try Again
            </button>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="py-20 text-center">
            <h3 className="font-serif text-2xl text-[#1A1716]">
              Products Coming Soon
            </h3>

            <p className="mt-3 text-sm text-gray-500">
              We are preparing something special for this category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:gap-x-8 lg:gap-y-14">
            {sortedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                source="collection"
              />
            ))}
          </div>
        )}

      </section>

      {/* Bottom Luxury Banner */}
      <section className="bg-[#1A1716] px-5 py-16 text-center md:py-20">

        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C8A97E]">
          The Art Of Luxury
        </p>

        <h2 className="mt-4 font-serif text-3xl text-white md:text-4xl">
          Quality Beyond Ordinary
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-gray-400">
          Every piece in our collection represents
          timeless elegance and exceptional value.
        </p>

      </section>

    </main>
  );
}
