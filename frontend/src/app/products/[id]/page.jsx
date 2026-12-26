
import { notFound } from "next/navigation";
import ProductDetails from "@/components/product/ProductDetails";

// Allow this route to wait for uncached data during rendering
export const instant = false;

const API_URL = "https://dummyjson.com";

async function getProduct(id) {
  try {
    const response = await fetch(`${API_URL}/products/${id}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("Product API Error:", error);
    return null;
  }
}

export default async function ProductDetailsPage({ params }) {
  const { id } = await params;

  const product = await getProduct(id);

  if (!product || !product.id) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
