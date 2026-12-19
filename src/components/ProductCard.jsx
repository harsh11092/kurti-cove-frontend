import Image from "next/image";
import Link from "next/link";
import { FiTag } from "react-icons/fi";
import WishlistToggle from "@/components/WishlistToggle";

export default function ProductCard({ product }) {
  const title = product.title ?? product.name;
  const discount =
    product.discount ??
    (product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0);

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#f0e9e9]">
        <Link href={`/product/${product.slug}`} aria-label={`View ${title}`} className="absolute inset-0">
          <Image
            src={product.image}
            alt={title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 82vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>
        <span className="absolute left-2.5 top-2.5 rounded-full bg-[#781d4f] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-white">
          {discount > 0 ? `${discount}% off` : "New"}
        </span>
        <WishlistToggle
          productId={product._id ?? product.slug}
          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#43142d] shadow-sm transition hover:scale-105"
        />
      </div>
      <Link href={`/product/${product.slug}`} title={title} className="mt-3 line-clamp-2 block min-h-10 text-xs leading-5 text-[#43383d] transition-colors hover:text-[#781d4f] sm:text-sm">
        {title}
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        {product.mrp > product.price && (
          <span className="text-[11px] text-[#9a8b91] line-through sm:text-xs">
            ₹{product.mrp.toLocaleString("en-IN")}
          </span>
        )}
        <span className="text-sm font-semibold text-[#271d22] sm:text-base">
          ₹{product.price.toLocaleString("en-IN")}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#756a6e]">
        <FiTag size={12} className="text-[#a14d72]" aria-hidden="true" />
        <span className="capitalize">{product.category?.replaceAll("-", " ") ?? "Ethnic wear"}</span>
      </div>
    </article>
  );
}