import Image from "next/image";
import Link from "next/link";
import { Poppins } from "next/font/google";
import { FiArrowRight, FiMapPin } from "react-icons/fi";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const stores = [
  { name: "Karachi Center", image: "/images/stores/karachi.jpg", href: "/stores/karachi" },
  { name: "Lahore Mall", image: "/images/stores/lahore.jpg", href: "/stores/lahore" },
  { name: "Islamabad Plaza", image: "/images/stores/islamabad.jpg", href: "/stores/islamabad" },
  { name: "Peshawar Square", image: "/images/stores/peshawar.jpg", href: "/stores/peshawar" },
];

export default function VisitStores() {
  return (
    <section className={`${poppins.className} bg-white py-14 sm:py-18`}>
      <div className="mx-auto mb-9 max-w-[1440px] px-4 text-center sm:px-7">
        <h2 className="text-2xl font-semibold uppercase tracking-[0.12em] text-gray-900 sm:text-3xl">
          Visit Our Stores
        </h2>
      </div>

      <div className="mx-auto grid max-w-300 grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4">
        {stores.map((store) => (
          <div key={store.name} className="flex flex-col items-center text-center">
            <div className="relative group aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#f0e9e9]">
              <Image
                src={store.image}
                alt={store.name}
                fill
                sizes="(min-width: 1024px) 288px, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>

            <h3 className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#43142d]">
              <FiMapPin size={14} className="text-[#a14d72]" /> {store.name}
            </h3>

            <Link
              href="/contact"
              className="mt-2 inline-block border-b border-[#cdbec4] text-[10px] font-medium uppercase tracking-[0.15em] text-[#756a6e] transition hover:border-[#781d4f] hover:text-[#781d4f]"
            >
              Visit Store
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full border border-[#781d4f]/30 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#781d4f] transition hover:bg-[#781d4f] hover:text-white"
        >
          View All
          <FiArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}