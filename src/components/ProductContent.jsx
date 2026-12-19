import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { getCategoryBySlug } from "@/lib/categories";
import ProductCarousel from "@/components/ProductCarousel";
import ProductGallery from "@/components/ProductGallery";
import ProductPurchase from "@/components/ProductPurchase";
import { FiChevronRight, FiShield, FiTruck, FiRefreshCw } from "react-icons/fi";

const sampleReviews = [
  {
    name: "Aanya R.",
    text: "The fabric feels light and comfortable, and the colour looks lovely in person.",
  },
  {
    name: "Riya S.",
    text: "An easy piece to style for the day. The fit is comfortable and the finish looks neat.",
  },
  {
    name: "Kavya M.",
    text: "A lovely pick for the price. It felt comfortable to wear and was just what I expected.",
  },
];

export default async function ProductContent({ params }) {
  const { productSlug } = await params;
  const product = await getProductBySlug(productSlug);

  if (!product) notFound();

  const category = getCategoryBySlug(product.category);
  const related = await getRelatedProducts(product);

  return (
    <main className="flex-1 bg-[#fffdfa]">
      <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-6 sm:px-7 sm:pt-8 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 overflow-hidden text-[10px] font-medium uppercase tracking-[0.1em] text-[#95868d] sm:mb-8 sm:text-[11px]">
          <Link href="/" className="shrink-0 transition hover:text-[#781d4f]">Home</Link>
          <FiChevronRight className="shrink-0" size={13} aria-hidden="true" />
          {category && (
            <>
            <Link href={`/shop/${category.slug}`} className="shrink-0 transition hover:text-[#781d4f]">
              {category.label}
            </Link>
            <FiChevronRight className="shrink-0" size={13} aria-hidden="true" />
            </>
          )}
          <span className="truncate text-[#43383d]">{product.name}</span>
        </nav>

        <div className="grid min-w-0 items-start gap-8 md:grid-cols-2 md:gap-10 lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          <div className="min-w-0 rounded-sm bg-white p-0 md:sticky md:top-40 md:p-1">
            <ProductPurchase product={product} />
            <Link href="#reviews" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f8f2f3] px-3 py-2 text-xs text-[#756a6e] transition hover:bg-[#f1e4e9]">
              <span className="text-[#b37a42]" aria-label="Rated 4.7 out of 5">★★★★★</span>
              <span>4.7 · {sampleReviews.length} sample reviews</span>
            </Link>
            <div className="mt-6 grid grid-cols-3 gap-2 border-y border-[#eee6e8] py-4">
              {[
                { label: "Easy returns", Icon: FiRefreshCw },
                { label: "Secure pay", Icon: FiShield },
                { label: "Fast shipping", Icon: FiTruck },
              ].map(({ label, Icon }) => (
                <div key={label} className="flex flex-col items-center gap-2 text-center text-[9px] font-medium uppercase tracking-[0.08em] text-[#756a6e] sm:text-[10px]">
                  <Icon size={17} className="text-[#781d4f]" aria-hidden="true" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <section id="reviews" className="mt-16 border-y border-[#e9e1e2] bg-[#f8f2f3] px-5 py-10 sm:mt-20 sm:px-8 sm:py-12">
          <div className="grid gap-8 md:grid-cols-[220px_1fr] md:gap-12">
            <div className="text-center md:text-left">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#781d4f]">
                Customer Reviews
              </h2>
              <p className="mt-4 font-serif text-5xl font-medium text-[#271d22]">4.7</p>
              <p className="mt-1 text-lg tracking-[0.15em] text-[#b37a42]" aria-hidden="true">
                ★★★★★
              </p>
              <p className="mt-2 text-xs text-gray-500">
                {sampleReviews.length} sample reviews
              </p>
              <p className="mt-4 text-xs leading-5 text-[#8b7c82]">
                Demo content for preview. Replace with verified customer reviews.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sampleReviews.map((review) => (
                <article key={review.name} className="rounded-sm border border-[#eadfe3] bg-white p-5 shadow-[0_8px_24px_rgba(48,22,34,0.035)]">
                  <p className="text-sm tracking-widest text-[#b37a42]" aria-label="5 out of 5 stars">
                    ★★★★★
                  </p>
                  <p className="mt-3 text-sm leading-6 text-gray-600">{review.text}</p>
                  <p className="mt-4 text-xs font-semibold text-[#1f1f1f]">{review.name}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">Sample review</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-16">
            <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.3em] text-[#e84d88]">
              You may also like
            </p>
            <h2 className="mb-6 text-center font-serif text-2xl font-semibold text-[#1f1f1f]">
              Similar Products
            </h2>
            <ProductCarousel products={related} />
          </section>
        )}
      </div>
    </main>
  );
}
