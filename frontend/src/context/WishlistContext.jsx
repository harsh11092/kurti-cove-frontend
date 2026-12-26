
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [isWishlistReady, setIsWishlistReady] = useState(false);

  // Load wishlist from localStorage
  useEffect(() => {
    try {
      const savedWishlist = localStorage.getItem("cloths-wishlist");

      if (savedWishlist) {
        const parsedWishlist = JSON.parse(savedWishlist);

        if (Array.isArray(parsedWishlist)) {
          setWishlistItems(parsedWishlist);
        }
      }
    } catch (error) {
      console.error("Wishlist loading error:", error);
    } finally {
      setIsWishlistReady(true);
    }
  }, []);

  // Save wishlist to localStorage
  useEffect(() => {
    if (!isWishlistReady) return;

    try {
      localStorage.setItem(
        "cloths-wishlist",
        JSON.stringify(wishlistItems)
      );
    } catch (error) {
      console.error("Wishlist saving error:", error);
    }
  }, [wishlistItems, isWishlistReady]);

  // Add or remove product from wishlist
  const toggleWishlist = (product) => {
    if (!product || product.id === undefined || product.id === null) {
      return;
    }

    setWishlistItems((prevItems) => {
      const alreadyExists = prevItems.some(
        (item) => item.id === product.id
      );

      if (alreadyExists) {
        return prevItems.filter(
          (item) => item.id !== product.id
        );
      }

      return [...prevItems, product];
    });
  };

  // Remove product from wishlist
  const removeFromWishlist = (productId) => {
    setWishlistItems((prevItems) =>
      prevItems.filter((item) => item.id !== productId)
    );
  };

  // Check whether product is wishlisted
  const isWishlisted = (productId) => {
    return wishlistItems.some(
      (item) => item.id === productId
    );
  };

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        toggleWishlist,
        removeFromWishlist,
        isWishlisted,
        isWishlistReady,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used within a WishlistProvider"
    );
  }

  return context;
};