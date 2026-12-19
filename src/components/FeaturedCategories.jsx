import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/categories";

export default function FeaturedCategories() {
  return (
    <section className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center text-lg font-bold uppercase tracking-[0.28em] text-gray-900 sm:mb-12 sm:text-xl">
          Featured Categories
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?${category.queryKey ?? "category"}=${encodeURIComponent(category.filterValue)}`}
              aria-label={`Shop ${category.label}`}
              className="group relative aspect-[3/4] overflow-hidden bg-gray-100"
            >
              <Image
                src={category.image}
                alt={category.label}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden bg-black/0 opacity-0 backdrop-blur-0 transition-all duration-500 md:block md:group-hover:bg-black/40 md:group-hover:opacity-100 md:group-hover:backdrop-blur-[2px] md:group-focus-visible:bg-black/40 md:group-focus-visible:opacity-100 md:group-focus-visible:backdrop-blur-[2px]"
              />
              <span className="absolute left-3 top-3 z-10 bg-white/95 px-3 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-gray-900 transition-all duration-500 ease-out sm:left-4 sm:top-4 sm:text-xs md:group-hover:left-1/2 md:group-hover:top-1/2 md:group-hover:-translate-x-1/2 md:group-hover:-translate-y-1/2 md:group-hover:bg-transparent md:group-hover:px-2 md:group-hover:text-white md:group-hover:shadow-none md:group-hover:scale-110 md:group-focus-visible:left-1/2 md:group-focus-visible:top-1/2 md:group-focus-visible:-translate-x-1/2 md:group-focus-visible:-translate-y-1/2 md:group-focus-visible:bg-transparent md:group-focus-visible:px-2 md:group-focus-visible:text-white md:group-focus-visible:scale-110">
                {category.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
