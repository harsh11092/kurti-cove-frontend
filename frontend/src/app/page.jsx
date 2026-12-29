
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Hero from "@/components/home/Hero";
import ShopByCategory from "@/components/home/ShopByCategory";
import NewArrivals from "@/components/home/NewArrivals";
import Collections from "@/components/home/Collections";
import CustomerReviews from "@/components/home/CustomerReviews";
import ShopTheLook from "@/components/home/ShopTheLook";
import RecentlyViewed from "@/components/home/RecentlyViewed";
import Newsletter from "@/components/home/Newsletter";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <ShopByCategory />
      <FeaturedProducts />
      <NewArrivals />
      <Collections />
      <CustomerReviews />
      <ShopTheLook />

      {/* Recently Viewed Products */}
      <RecentlyViewed />

      <Newsletter />
    </main>
  );
}
