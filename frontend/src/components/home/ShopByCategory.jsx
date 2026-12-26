"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ShopByCategory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://dummyjson.com/products?limit=5&skip=0"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const result = await response.json();
      setProducts(result.products || []);

    } catch (error) {
      console.error("Products API Error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <section className="px-4 py-12 md:px-8 lg:px-12">
        <p className="text-center text-[#746A5E]">
          Loading products...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="px-4 py-12 text-center">
        <p className="text-red-500">{error}</p>
        <button onClick={fetchProducts} className="mt-3 underline">
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="w-full overflow-hidden px-4 py-12 md:px-8 lg:px-12">
      <div className="flex gap-3 overflow-x-auto pb-4 md:gap-4 md:overflow-visible">

        {products.map((product) => (
          <div
            key={product.id}
            className="group relative h-[430px] min-w-[75vw] flex-1 overflow-hidden bg-[#E9E3DA] sm:min-w-[45vw] md:h-[500px] md:min-w-0"
          >
            <img
              src={product.images?.[0] || product.thumbnail}
              alt={product.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />

            <Link
              href={`/products/${product.id}`}
              className="absolute bottom-3 left-3 right-3 flex items-center gap-3 bg-[#FAF7F2]/95 p-3 backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1"
            >
              <img
                src={product.thumbnail}
                alt={product.title}
                className="h-20 w-16 shrink-0 object-cover"
              />

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="truncate font-serif text-lg text-[#1A1716]">
                  {product.title}
                </span>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#746A5E]">
                    ${product.price}
                  </span>

                  <span className="text-xs text-[#1A1716]">
                    Explore ↗
                  </span>
                </div>
              </div>
            </Link>
          </div>
        ))}

      </div>
    </section>
  );
}