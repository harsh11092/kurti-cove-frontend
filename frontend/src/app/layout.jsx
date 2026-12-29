
import "./globals.css";

import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { RecentlyViewedProvider } from "@/context/RecentlyViewedContext";

import SiteShell from "@/components/layout/SiteShell";

export const metadata = {
  title: "CLOTHS | Fashion Store",
  description: "Discover your personal style with CLOTHS.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#FAF7F2] text-[#1A1716] antialiased">
        <CartProvider>
          <WishlistProvider>
            <RecentlyViewedProvider>
              <SiteShell>{children}</SiteShell>
            </RecentlyViewedProvider>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
