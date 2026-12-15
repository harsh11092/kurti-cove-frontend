"use client";

import Image from "next/image";
import Link from "next/link";
import { FiShoppingCart } from "react-icons/fi";
import Swal from "sweetalert2";
import { addCartItem } from "@/lib/cartStore";
import { showToast } from "@/lib/toast";
import WishlistToggle from "@/components/WishlistToggle";

const defaultSizes = ["XS", "S", "M", "L", "XL", "XXL"];

export default function WishlistProductCard({ product }) {
  const discount =
    product.discount ??
    (product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0);

  const addToCart = async () => {
    const sizes = product.sizes?.length ? product.sizes : defaultSizes;
    const result = await Swal.fire({
      title: "Select a size",
      input: "select",
      inputOptions: Object.fromEntries(sizes.map((size) => [size, size])),
      inputPlaceholder: "Choose a size",
      showCancelButton: true,
      confirmButtonText: "Add to cart",
      confirmButtonColor: "#141414",
      inputValidator: (size) =>
        size ? undefined : "Please select a size before adding this product.",
    });

    if (!result.isConfirmed) return;

    try {
      addCartItem({
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: product.price,
        size: result.value,
        quantity: 1,
      });
      showToast("success", `${product.name} added to your bag.`);
    } catch {
      showToast("error", "Could not add this product to your bag.");
    }
  };

  return (
    <article className="mx-auto w-full max-w-[330px]">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f0e9e9]">
        <Link href={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw"
            className="object-cover"
          />
        </Link>
        <span className="absolute left-2 top-2 bg-[#141414] px-2 py-1 text-[9px] font-bold uppercase text-white">
          {discount > 0 ? `${discount}% off` : "New"}
        </span>
        <WishlistToggle
          productId={product._id ?? product.slug}
          iconSize={15}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#ef4444] shadow-sm"
        />
      </div>

      <Link
        href={`/product/${product.slug}`}
        title={product.name}
        className="mt-2 block truncate text-xs text-[#172033] hover:underline"
      >
        {product.name}
      </Link>
      <div className="mt-1 flex items-baseline gap-1.5 text-xs">
        {product.mrp > product.price && (
          <span className="text-[10px] text-[#777] line-through">
            ₹{product.mrp.toLocaleString("en-IN")}
          </span>
        )}
        <span className="font-semibold text-[#171717]">
          ₹{product.price.toLocaleString("en-IN")}
        </span>
        {discount > 0 && (
          <span className="text-[10px] text-[#ef4444]">{discount}% off</span>
        )}
      </div>
      <button
        type="button"
        onClick={addToCart}
        className="mt-4 flex h-[35px] w-full items-center justify-center gap-2 bg-[#141414] text-[10px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#333]"
      >
        <FiShoppingCart size={13} aria-hidden="true" />
        Add to cart
      </button>
    </article>
  );
}
