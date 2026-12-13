import { Suspense } from "react";
import ShopListing from "@/components/shop/ShopListing";
import { ProductGridSkeleton } from "@/components/Skeletons";

export default function ShopContent({
  title = "Shop All Kurtis",
  subtitle = "Handpicked ethnic wear for every occasion",
  products,
  categories = [],
}) {
  return (
    <main className="flex-1 bg-white">
      <div className="mx-auto max-w-360 px-4 pb-16 pt-8 sm:px-7 md:pt-10 lg:px-10">
        <Suspense
          fallback={
            <div className="mt-10" role="status" aria-label="Loading products">
              <span className="sr-only">Loading products</span>
              <ProductGridSkeleton />
            </div>
          }
        >
          <ShopListing
            products={products}
            categories={categories}
            title={title}
            subtitle={subtitle}
          />
        </Suspense>
      </div>
    </main>
  );
}
