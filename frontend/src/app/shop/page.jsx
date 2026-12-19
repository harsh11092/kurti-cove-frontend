import { Suspense } from "react";
import ShopContent from "@/components/shop/ShopContent";
import { ShopPageSkeleton } from "@/components/Skeletons";
import { getAllProducts, getProductCategories } from "@/lib/products";
import { getCategoryByFilterValue } from "@/lib/categories";

export const metadata = {
  title: "Shop All Kurtis",
  description: "Shop kurtis and ethnic wear for every occasion.",
};

export const dynamic = "force-dynamic";

async function ShopPageContent({ searchParams }) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getProductCategories(),
  ]);
  const categoryValues = [
    ...String(params?.category ?? "").split(",").filter(Boolean),
    ...String(params?.filter ?? "")
      .split(",")
      .filter((value) => getCategoryByFilterValue(value)),
  ];
  const category =
    categoryValues.length === 1
      ? getCategoryByFilterValue(categoryValues[0])
      : null;
  return (
    <ShopContent
      title={category?.label ?? "Shop All Kurtis"}
      subtitle={category?.description ?? "Handpicked ethnic wear for every occasion"}
      products={products}
      categories={categories}
    />
  );
}

export default function ShopPage({ searchParams }) {
  return (
    <Suspense
      fallback={<ShopPageSkeleton />}
    >
      <ShopPageContent searchParams={searchParams} />
    </Suspense>
  );
}
