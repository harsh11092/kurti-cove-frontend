import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/categories";
import { getProductCategories, getProductsByCategory } from "@/lib/products";
import ShopContent from "@/components/shop/ShopContent";

export default async function CategoryContent({ params }) {
  const { categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) notFound();

  const [items, shopCategories] = await Promise.all([
    getProductsByCategory(category.slug),
    getProductCategories(),
  ]);

  return (
    <ShopContent
      title={category.label}
      subtitle={category.description}
      products={items}
      categories={shopCategories}
    />
  );
}