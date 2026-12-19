import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";

const festiveBanner =
  "https://res.cloudinary.com/arerzgij/image/upload/f_auto,q_auto/v1790331654/ecommerce/festive-look/landscape1.png";

const tiles = [
  { label: "Co-ords", image: "/images/tiles/co-ord.jpg", href: "/shop/co-ord-kurti-sets" },
  { label: "Embroidery", image: "/images/tiles/embroidery.jpg", href: "/shop/embroidered-kurties" },
  { label: "Printed", image: "/images/tiles/printed.jpg", href: "/shop/printed-kurties" },
  { label: "Short", image: "/images/tiles/short.jpg", href: "/shop/short-kurties" },
];

export default function CategoryTiles() {
  return (
    <section className="bg-white pb-12 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 text-center sm:px-6 sm:pb-10 sm:pt-16 lg:px-8">
        <h2 className="text-lg font-bold uppercase tracking-[0.28em] text-gray-900 sm:text-xl">
          Festive Looks We Love
        </h2>
      </div>

      <Link
        href="/shop?category=festive"
        aria-label="Shop Festive Looks"
        className="group relative block aspect-[1595/985] overflow-hidden bg-[#eee5e4]"
      >
        <Image
          src={festiveBanner}
          alt="Festive Looks We Love"
          fill
          sizes="100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="grid grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Link
            key={tile.label}
            href={tile.href}
            className="group relative block aspect-[4/5] overflow-hidden bg-[#efe7e1]"
          >
            <Image
              src={tile.image}
              alt={tile.label}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#1b1015]/65 via-transparent to-transparent opacity-90" />
            <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.16em] text-white sm:bottom-6 sm:left-6 sm:right-6 sm:text-sm">
              {tile.label}
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/70 transition group-hover:bg-white group-hover:text-[#781d4f]">
                <FiArrowUpRight size={17} />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}