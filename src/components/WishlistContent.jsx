"use client";

import Link from "next/link";
import { FiHeart } from "react-icons/fi";
import WishlistProductCard from "@/components/WishlistProductCard";
import { useWishlist } from "@/lib/wishlistStore";

export default function WishlistContent({ products }) {
  const savedIds = useWishlist();
  const savedProducts = savedIds
    .map((id) => products.find((product) => product._id === id))
    .filter(Boolean);

  return (
    <main className="flex-1 bg-white">
      <div className="mx-auto max-w-[1320px] px-5 pb-12 pt-8 sm:px-7 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#756a6e]">
          <Link href="/" className="transition hover:text-[#781d4f]">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#271d22]">Wishlist</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold text-[#171717] sm:text-4xl">
            <FiHeart fill="currentColor" size={25} aria-hidden="true" />
            My Wishlist
          </h1>
          <p className="text-sm text-[#8b7c82]">
            {savedProducts.length === 0
              ? "No items saved yet"
              : `${savedProducts.length} ${savedProducts.length === 1 ? "item" : "items"} saved`}
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <section className="flex min-h-[440px] flex-col items-center justify-center px-4 text-center">
            <FiHeart size={54} strokeWidth={1.6} className="text-[#e7e7e7]" aria-hidden="true" />
            <h2 className="mt-7 font-serif text-2xl font-semibold text-[#171717]">
              Your wishlist is empty
            </h2>
            <p className="mt-3 text-sm text-[#888]">
              Save items you love and come back to them anytime
            </p>
            <Link
              href="/shop?collection=new-arrivals"
              className="mt-8 inline-flex min-h-12 items-center justify-center bg-[#141414] px-9 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#781d4f]"
            >
              Shop New Arrivals
            </Link>
          </section>
        ) : (
          <section aria-label="Saved products" className="mt-8 grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {savedProducts.map((product) => (
              <WishlistProductCard key={product._id} product={product} />
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
