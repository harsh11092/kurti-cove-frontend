import { Suspense } from "react";
import WishlistContent from "@/components/WishlistContent";
import { getAllProducts } from "@/lib/products";
import { WishlistPageSkeleton } from "@/components/Skeletons";

export const metadata = {
  title: "My Wishlist",
  description: "View the Kurti Cove styles you have saved.",
};

export const dynamic = "force-dynamic";

async function WishlistPageContent() {
  const products = await getAllProducts();
  return <WishlistContent products={products} />;
}

export default function WishlistPage() {
  return (
    <Suspense fallback={<WishlistPageSkeleton />}>
      <WishlistPageContent />
    </Suspense>
  );
}
