
"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/common/ProductCard";
import ProductCardSkeleton from "@/components/ui/ProductCardSkeleton";

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeaturedProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://dummyjson.com/products?limit=5&skip=5"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch featured products");
      }

      const result = await response.json();
      setProducts(result.products || []);
    } catch (error) {
      console.error("Featured Products Error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  return (
    <section className="px-4 py-12 md:px-8 lg:px-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-[#746A5E]">
            Curated For You
          </p>

          <h2 className="mt-2 font-serif text-3xl text-[#1A1716]">
            Featured Products
          </h2>
        </div>

        <a
          href="/shop"
          className="text-sm text-[#746A5E] underline underline-offset-4"
        >
          View All
        </a>
      </div>

      {loading && (
        <div className="grid grid-cols-2 items-stretch gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-x-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="py-8 text-center">
          <p className="text-red-500">{error}</p>

          <button
            onClick={fetchFeaturedProducts}
            className="mt-3 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-2 items-stretch gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-x-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};