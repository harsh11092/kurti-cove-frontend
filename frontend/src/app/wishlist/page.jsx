
"use client";

import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import ImageSkeleton from "@/components/ui/ImageSkeleton";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { useState } from "react";

function WishlistProductCard({ product, onRemove }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="group flex h-full flex-col overflow-hidden">
      {/* Product Image */}
      <div className="relative h-[220px] w-full overflow-hidden bg-[#E9E3DA] sm:h-[260px] md:h-[300px] lg:h-[320px]">

        {!imageLoaded && (
          <ImageSkeleton
            className="absolute inset-0 h-full w-full"
            aspectRatio="auto"
          />
        )}

        <Link href={`/products/${product.id}`}>
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
            className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </Link>

        {/* Remove Wishlist Button */}
        <button
          type="button"
          onClick={() => onRemove(product.id)}
          aria-label={`Remove ${product.title} from wishlist`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2] text-[#1A1716] shadow-sm transition-all hover:bg-[#1A1716] hover:text-white"
        >
          <Trash2 size={16} strokeWidth={1.5} />
        </button>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between gap-3 pt-3">
        <div>
          <Link href={`/products/${product.id}`}>
            <h3 className="line-clamp-2 min-h-[48px] font-serif text-base text-[#1A1716] transition-colors hover:text-[#746A5E] sm:text-lg">
              {product.title}
            </h3>
          </Link>

          <p className="mt-2 text-sm font-medium text-[#746A5E]">
            ${product.price}
          </p>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="flex w-full items-center justify-center gap-2 border border-[#1A1716] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#1A1716] transition-colors duration-300 hover:bg-[#1A1716] hover:text-white"
        >
          View Product
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}

export default function WishlistPage() {
  const {
    wishlistItems,
    wishlistCount,
    removeFromWishlist,
    isWishlistReady,
  } = useWishlist();

  if (!isWishlistReady) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] px-5 py-16 md:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 space-y-3 text-center">
            <div className="mx-auto h-9 w-56 animate-pulse rounded bg-[#E9E3DA]" />
            <div className="mx-auto h-4 w-32 animate-pulse rounded bg-[#E9E3DA]" />
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <ImageSkeleton className="w-full" />
                <div className="mt-4 h-4 w-3/4 rounded bg-[#E9E3DA]" />
                <div className="mt-3 h-4 w-1/4 rounded bg-[#E9E3DA]" />
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] px-5 py-14 md:px-10 md:py-20 lg:px-16">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-12 text-center">
          <div className="mb-4 flex justify-center">
            <Heart
              size={30}
              strokeWidth={1.3}
              className="text-[#746A5E]"
            />
          </div>

          <h1 className="font-serif text-3xl tracking-wide text-[#1A1716] sm:text-4xl md:text-5xl">
            My Wishlist
          </h1>

          <p className="mt-3 text-sm text-[#746A5E]">
            Your favorite pieces, all in one place.
          </p>

          <div className="mx-auto mt-6 h-px w-16 bg-[#B8AA98]" />
        </div>

        {/* Wishlist Products */}
        {wishlistCount > 0 ? (
          <>
            <div className="mb-8 flex items-center justify-between border-b border-[#DDD5C9] pb-4">
              <p className="text-sm text-[#746A5E]">
                {wishlistCount} {wishlistCount === 1 ? "Item" : "Items"} Saved
              </p>

              <Link
                href="/shop"
                className="text-xs font-medium uppercase tracking-wider text-[#746A5E] transition-colors hover:text-[#1A1716]"
              >
                Continue Shopping
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {wishlistItems.map((product) => (
                <WishlistProductCard
                  key={product.id}
                  product={product}
                  onRemove={removeFromWishlist}
                />
              ))}
            </div>
          </>
        ) : (
          /* Empty Wishlist */
          <div className="mx-auto flex max-w-lg flex-col items-center py-12 text-center sm:py-20">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#E9E3DA]">
              <Heart
                size={34}
                strokeWidth={1.2}
                className="text-[#746A5E]"
              />
            </div>

            <h2 className="font-serif text-2xl text-[#1A1716] sm:text-3xl">
              Your Wishlist is Empty
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-[#746A5E]">
              You haven't saved any favorites yet.
              Explore our collection and find something you love.
            </p>

            <Link
              href="/shop"
              className="mt-8 inline-flex items-center gap-3 bg-[#1A1716] px-8 py-4 text-xs font-medium uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#746A5E]"
            >
              Explore Collection
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </main>
  );
};