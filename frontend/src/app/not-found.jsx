import Link from "next/link";
import { FiArrowRight, FiSearch } from "react-icons/fi";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-20 text-center">
      <div className="max-w-lg">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f7edf0] text-[#781d4f]">
          <FiSearch size={25} />
        </span>
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a14d72]">A little detour</p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-[#271d22]">We can’t find that page</h1>
        <p className="mt-3 text-sm leading-6 text-[#756a6e]">The page may have moved, or the link may be out of date. Let’s find you something lovely instead.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="inline-flex items-center gap-2 rounded-full bg-[#781d4f] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#43142d]">
            Explore the shop <FiArrowRight size={15} />
          </Link>
          <Link href="/" className="rounded-full border border-[#d9cbd0] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#43142d] transition hover:bg-[#f8f2f3]">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
