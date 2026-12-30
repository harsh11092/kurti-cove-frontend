
import { notFound } from "next/navigation";
import ProductDetails from "@/components/product/ProductDetails";

const API_URL = "https://dummyjson.com";

async function getProduct(slug) {
  try {
    // DummyJSON product ID ke through product fetch hoga
    const productId = encodeURIComponent(slug);

    const response = await fetch(
      `${API_URL}/products/${productId}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return null;
    }

    const product = await response.json();

    if (!product || !product.id) {
      return null;
    }

    return product;
  } catch (error) {
    console.error("Product API Error:", error);
    return null;
  }
}

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;

  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
