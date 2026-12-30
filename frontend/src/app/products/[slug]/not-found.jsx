
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#FAF7F2] px-5 py-20">
      <div className="mx-auto max-w-xl text-center">

        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-[#A88965]">
          CLOTHS | COLLECTION
        </p>

        <h1 className="font-serif text-7xl font-medium text-[#1A1716] md:text-9xl">
          404
        </h1>

        <div className="mx-auto my-7 h-px w-20 bg-[#C8A97E]" />

        <h2 className="font-serif text-2xl text-[#1A1716] md:text-3xl">
          Product Not Found
        </h2>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#746A5E]">
          The product you are looking for may have been removed
          or is currently unavailable. Explore our collection
          to discover something special.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">

          <Link
            href="/shop"
            className="bg-[#1A1716] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#A88965]"
          >
            Explore Shop
          </Link>

          <Link
            href="/collection"
            className="border border-[#1A1716] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#1A1716] transition-colors duration-300 hover:bg-[#1A1716] hover:text-white"
          >
            View Collection
          </Link>

        </div>
      </div>
    </main>
  );
}
