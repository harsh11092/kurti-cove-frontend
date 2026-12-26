
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCardSkeleton from "@/components/ui/ProductCardSkeleton";
import ImageSkeleton from "@/components/ui/ImageSkeleton";

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadedImages, setLoadedImages] = useState({});

  const fetchNewArrivals = async () => {
    try {
      setLoading(true);
      setError("");
      setLoadedImages({});

      const response = await fetch(
        "https://dummyjson.com/products?limit=5&skip=10"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch new arrivals");
      }

      const result = await response.json();
      setProducts(result.products || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewArrivals();
  }, []);

  const handleImageLoad = (productId) => {
    setLoadedImages((prev) => ({
      ...prev,
      [productId]: true,
    }));
  };

  return (
    <section className="bg-[#FAF7F2] px-4 py-16 md:px-8 lg:px-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-[#746A5E]">
            Just Dropped
          </p>

          <h2 className="mt-2 font-serif text-3xl text-[#1A1716] md:text-4xl">
            New Arrivals
          </h2>
        </div>

        <Link
          href="/shop"
          className="text-sm text-[#746A5E] underline underline-offset-4"
        >
          View All
        </Link>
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
            onClick={fetchNewArrivals}
            className="mt-3 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-2 items-stretch gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-x-6">
          {products.map((product) => (
            <Link
              href={`/products/${product.id}`}
              key={product.id}
              className="group flex flex-col"
            >
              <div className="relative h-[220px] overflow-hidden bg-[#E9E3DA] sm:h-[260px] md:h-[300px] lg:h-[320px]">
                <span className="absolute left-3 top-3 z-10 bg-[#1A1716] px-3 py-1 text-[10px] uppercase tracking-wider text-white">
                  New
                </span>

                {!loadedImages[product.id] && (
                  <ImageSkeleton
                    className="absolute inset-0 h-full w-full"
                    aspectRatio="auto"
                  />
                )}

                <img
                  src={product.thumbnail}
                  alt={product.title}
                  loading="lazy"
                  onLoad={() => handleImageLoad(product.id)}
                  onError={() => handleImageLoad(product.id)}
                  className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                    loadedImages[product.id]
                      ? "opacity-100"
                      : "opacity-0"
                  }`}
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-2 pt-3">
                <h3 className="line-clamp-2 min-h-[48px] font-serif text-base text-[#1A1716] sm:text-lg">
                  {product.title}
                </h3>

                <p className="text-sm font-medium text-[#746A5E]">
                  ${product.price}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};