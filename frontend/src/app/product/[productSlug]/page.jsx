import { Suspense } from "react";
import { getProductBySlug } from "@/lib/products";
import ProductContent from "@/components/ProductContent";
import { ProductPageSkeleton } from "@/components/Skeletons";

export async function generateMetadata({ params }) {
  const { productSlug } = await params;
  const product = await getProductBySlug(productSlug);
  if (!product) return {};
  return { title: product.name, description: product.description };
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<ProductPageSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}