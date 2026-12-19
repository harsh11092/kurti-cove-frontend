import { Suspense } from "react";
import { categories, getCategoryBySlug } from "@/lib/categories";
import CategoryContent from "@/components/CategoryContent";
import { ShopPageSkeleton } from "@/components/Skeletons";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return categories.map((category) => ({ categorySlug: category.slug }));
}

export async function generateMetadata({ params }) {
  const { categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) return {};

  return {
    title: `${category.label} | Shop`,
    description: category.description,
  };
}

export default function ShopCategoryPage({ params }) {
  return (
    <Suspense fallback={<ShopPageSkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
