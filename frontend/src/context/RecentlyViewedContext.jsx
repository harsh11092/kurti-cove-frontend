
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const RecentlyViewedContext = createContext(null);

const STORAGE_KEY = "cloths-recently-viewed";
const MAX_RECENT_PRODUCTS = 8;

export function RecentlyViewedProvider({ children }) {
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [isRecentlyViewedReady, setIsRecentlyViewedReady] =
    useState(false);

  // Load recently viewed products from localStorage.
  useEffect(() => {
    try {
      const savedProducts = localStorage.getItem(STORAGE_KEY);

      if (savedProducts) {
        const parsedProducts = JSON.parse(savedProducts);

        if (Array.isArray(parsedProducts)) {
          setRecentlyViewed(parsedProducts.slice(0, MAX_RECENT_PRODUCTS));
        }
      }
    } catch (error) {
      console.error("Recently Viewed Loading Error:", error);
    } finally {
      setIsRecentlyViewedReady(true);
    }
  }, []);

  // Save products whenever the list changes.
  useEffect(() => {
    if (!isRecentlyViewedReady) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(recentlyViewed)
      );
    } catch (error) {
      console.error("Recently Viewed Saving Error:", error);
    }
  }, [recentlyViewed, isRecentlyViewedReady]);

  // Add a product to recently viewed.
  const addViewedProduct = useCallback(
    (product) => {
      if (!isRecentlyViewedReady || !product?.id) return;

      const productData = {
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail || product.images?.[0] || "",
        category: product.category || "",
        rating: product.rating || 0,
      };

      setRecentlyViewed((previousProducts) => {
        const updatedProducts = [
          productData,
          ...previousProducts.filter(
            (item) => item.id !== productData.id
          ),
        ];

        return updatedProducts.slice(0, MAX_RECENT_PRODUCTS);
      });
    },
    [isRecentlyViewedReady]
  );

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
  }, []);

  return (
    <RecentlyViewedContext.Provider
      value={{
        recentlyViewed,
        addViewedProduct,
        clearRecentlyViewed,
        isRecentlyViewedReady,
      }}
    >
      {children}
    </RecentlyViewedContext.Provider>
  );
}

export function useRecentlyViewed() {
  const context = useContext(RecentlyViewedContext);

  if (!context) {
    throw new Error(
      "useRecentlyViewed must be used within a RecentlyViewedProvider"
    );
  }

  return context;
}
