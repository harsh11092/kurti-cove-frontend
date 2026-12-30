
"use client";

import Link from "next/link";
import { useRecentlyViewed } from "@/context/RecentlyViewedContext";

export default function RecentlyViewed() {
  const {
    recentlyViewed,
    isRecentlyViewedReady,
  } = useRecentlyViewed();

  // Remove duplicate products using their IDs.
  const uniqueRecentlyViewed = Array.from(
    new Map(
      recentlyViewed
        .filter(
          (product) =>
            product &&
            product.id !== undefined &&
            product.id !== null
        )
        .map((product) => [String(product.id), product])
    ).values()
  );

  // Wait until localStorage data is loaded.
  if (!isRecentlyViewedReady || uniqueRecentlyViewed.length === 0) {
    return null;
  }

  return (
    <section className="bg-[#FAF7F2] px-4 py-16 md:px-8 md:py-20 lg:px-12">
      <div className="mx-auto max-w-[1500px]">

        {/* Section Heading */}
        <div className="mb-9 flex items-end justify-between border-b border-[#E4DDD3] pb-5">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[3px] text-[#A88965]">
              YOUR BROWSING HISTORY
            </p>

            <h2 className="font-serif text-3xl text-[#1A1716] md:text-4xl">
              Recently Viewed
            </h2>

            <p className="mt-2 text-sm text-[#746A5E]">
              Pick up where you left off.
            </p>
          </div>

          <span className="hidden text-xs uppercase tracking-[2px] text-[#746A5E] sm:block">
            {uniqueRecentlyViewed.length} Products
          </span>
        </div>

        {/* Recently Viewed Products */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
          {uniqueRecentlyViewed.map((product) => (
            <Link
              href={`/products/${product.id}`}
              key={String(product.id)}
              className="group block"
            >
              {/* Product Image */}
              <div className="relative aspect-[3/4] overflow-hidden bg-[#E9E3DA]">
                {product.thumbnail ? (
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-[#746A5E]">
                    Image unavailable
                  </div>
                )}

                <span className="absolute left-3 top-3 bg-white/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[1.5px] text-[#746A5E]">
                  Viewed
                </span>
              </div>

              {/* Product Information */}
              <div className="pt-4">
                {product.category && (
                  <p className="mb-1 text-[10px] uppercase tracking-[2px] text-[#A88965]">
                    {product.category}
                  </p>
                )}

                <h3 className="line-clamp-2 min-h-[40px] text-sm font-medium text-[#1A1716] transition-colors group-hover:text-[#A88965] md:text-base">
                  {product.title}
                </h3>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1A1716]">
                    ${product.price}
                  </p>

                  {product.rating > 0 && (
                    <span className="text-xs text-[#A88965]">
                      ★ {product.rating}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
