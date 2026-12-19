import Image from "next/image";
import Link from "next/link";
import { FiTag } from "react-icons/fi";
import WishlistToggle from "@/components/WishlistToggle";

export default function ProductCard({ product }) {
  const { slug, image, title, price, mrp, discount, category } = product;

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#f0e9e9]">
        <Link href={`/product/${slug}`} aria-label={`View ${title}`} className="absolute inset-0">
          <Image
            src={image}
            alt={title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>
        <span className="absolute left-2.5 top-2.5 rounded-full bg-[#781d4f] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-white sm:left-3 sm:top-3">
          {discount > 0 ? `${discount}% off` : "New"}
        </span>
        <WishlistToggle
          productId={product._id ?? slug}
          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#43142d] shadow-sm transition hover:scale-105 hover:bg-white sm:right-3 sm:top-3"
        />
      </div>

      <Link
        href={`/product/${slug}`}
        title={title}
        className="mt-3 line-clamp-2 block min-h-10 text-xs leading-5 text-[#43383d] transition-colors hover:text-[#781d4f] sm:text-sm"
      >
        {title}
      </Link>

      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        {mrp > price && (
          <span className="text-[11px] text-[#9a8b91] line-through sm:text-xs">
            ₹{mrp.toLocaleString("en-IN")}
          </span>
        )}
        <span className="text-sm font-semibold text-[#271d22] sm:text-base">
          ₹{price.toLocaleString("en-IN")}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#756a6e]">
        <FiTag size={12} className="text-[#a14d72]" aria-hidden="true" />
        <span className="capitalize">{category?.replaceAll("-", " ") ?? "Ethnic wear"}</span>
      </div>
    </article>
  );
}