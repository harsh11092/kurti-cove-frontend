import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { categories, getCategoryBySlug } from "@/lib/categories";
import { ShopPageSkeleton } from "@/components/Skeletons";

export function generateStaticParams() {
  return categories.map((c) => ({ categorySlug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);
  if (!category) return {};
  return { title: category.label, description: category.description };
}

async function CategoryRedirect({ params }) {
  const { categorySlug } = await params;
  if (!getCategoryBySlug(categorySlug)) notFound();
  redirect(`/shop/${categorySlug}`);
}

export default function CategoryPage({ params }) {
  return (
    <Suspense fallback={<ShopPageSkeleton />}>
      <CategoryRedirect params={params} />
    </Suspense>
  );
}