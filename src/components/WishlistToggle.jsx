"use client";

import { FiHeart } from "react-icons/fi";
import { toggleWishlist, useWishlist } from "@/lib/wishlistStore";
import { showToast } from "@/lib/toast";

export default function WishlistToggle({
  productId,
  className = "",
  iconSize = 16,
}) {
  const savedIds = useWishlist();
  const isSaved = savedIds.includes(productId);

  return (
    <button
      type="button"
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isSaved}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const saved = toggleWishlist(productId);
        showToast(
          "success",
          saved ? "Added to your wishlist." : "Removed from your wishlist."
        );
      }}
      className={className}
    >
      <FiHeart
        size={iconSize}
        fill={isSaved ? "currentColor" : "none"}
        aria-hidden="true"
      />
    </button>
  );
}
