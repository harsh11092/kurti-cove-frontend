import Hero from "@/components/Hero";
import PromoTicker from "@/components/PromoTicker";
import FeaturedCategories from "@/components/FeaturedCategories";
import VisitStores from "@/components/VisitStores";
import CustomerReviews from "@/components/CustomerReviews";
import CategoryTiles from "@/components/CategoryTiles";

export default function Home() {
  return (
    <main>
      <Hero />
      <PromoTicker />
      <FeaturedCategories />
      <CategoryTiles />
      <CustomerReviews />
      <VisitStores />
    </main>
  );
}
