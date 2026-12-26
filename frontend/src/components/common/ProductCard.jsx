
"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import ImageSkeleton from "@/components/ui/ImageSkeleton";
import { useWishlist } from "@/context/WishlistContext";

export default function ProductCard({ product, source = "shop" }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  const { toggleWishlist, isWishlisted } = useWishlist();
  const isFavorite = isWishlisted(product.id);

  const productHref = `/products/${product.id}?from=${source}`;

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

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

        <Link href={productHref}>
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

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            isFavorite ? "Remove from wishlist" : "Add to wishlist"
          }
          aria-pressed={isFavorite}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-all duration-300 hover:scale-110"
        >
          <Heart
            size={20}
            strokeWidth={1.7}
            className={
              isFavorite
                ? "fill-red-500 text-red-500"
                : "text-[#1A1716]"
            }
          />
        </button>
      </div>

      {/* Product Details */}
      <Link
        href={productHref}
        className="flex flex-1 flex-col justify-between gap-2 pt-3"
      >
        <h3 className="line-clamp-2 min-h-[48px] font-serif text-base text-[#1A1716] sm:text-lg">
          {product.title}
        </h3>

        <p className="text-sm font-medium text-[#746A5E]">
          ${product.price}
        </p>
      </Link>
    </div>
  );
}
