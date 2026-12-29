
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useRecentlyViewed } from "@/context/RecentlyViewedContext";

import CartAnimationStage from "@/components/cart/CartAnimationStage";
import ImageSkeleton from "@/components/ui/ImageSkeleton";

export default function ProductDetails({ product }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Recently Viewed Context
  const { addViewedProduct } = useRecentlyViewed();

  // Previous page source
  const source = searchParams.get("from");

  const backUrl =
    source === "collection" ? "/collection" : "/shop";

  const backLabel =
    source === "collection" ? "Back to Collection" : "Back to Shop";

  const [selectedImage, setSelectedImage] = useState(
    product.images?.[0] || product.thumbnail
  );

  const [loadedImages, setLoadedImages] = useState({});
  const [selectedSize, setSelectedSize] = useState("M");
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(1);

  const productImage = selectedImage || product.thumbnail;
  const isFavorite = isWishlisted(product.id);

  // Save product to Recently Viewed when product page opens.
  useEffect(() => {
    addViewedProduct(product);
  }, [product, addViewedProduct]);

  const handleImageLoad = (imageUrl) => {
    setLoadedImages((prev) => ({
      ...prev,
      [imageUrl]: true,
    }));
  };

  const handleImageSelect = (image) => {
    setSelectedImage(image);
  };

  const handleWishlist = () => {
    toggleWishlist(product);
  };

  const handleAddToCart = () => {
    const cartProduct = {
      id: product.id,
      name: product.title,
      price: product.price,
      image: productImage,
      category: product.category,
      size: selectedSize,
      particleColors: ["#221C19", "#C8A97E", "#E8DDD5"],
    };

    addToCart(cartProduct);

    // Existing animation unchanged
    setShowAnimation(true);
  };

  return (
    <>
      <main className="min-h-screen bg-[#FAF7F2] px-4 py-12 md:px-8 lg:px-12">

        {/* Back Navigation */}
        <div className="mb-8">
          <Link
            href={backUrl}
            className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#746A5E] transition hover:text-[#A88965]"
          >
            <span className="text-lg">←</span>
            {backLabel}
          </Link>
        </div>

        <div className="grid gap-10 md:grid-cols-2 lg:gap-16">

          {/* Product Images */}
          <div className="space-y-4">

            {/* Main Product Image */}
            <div className="relative overflow-hidden bg-[#E9E3DA]">
              {!loadedImages[productImage] && (
                <ImageSkeleton
                  className="absolute inset-0 h-full w-full"
                  aspectRatio="auto"
                />
              )}

              <img
                src={productImage}
                alt={product.title}
                loading="eager"
                onLoad={() => handleImageLoad(productImage)}
                onError={() => handleImageLoad(productImage)}
                className={`h-[400px] w-full object-cover transition-opacity duration-500 md:h-[600px] ${
                  loadedImages[productImage]
                    ? "opacity-100"
                    : "opacity-0"
                }`}
              />
            </div>

            {/* Thumbnail Gallery */}
            <div className="grid grid-cols-4 gap-3">
              {product.images?.slice(0, 4).map((image, index) => {
                const thumbnailLoaded = loadedImages[image];

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleImageSelect(image)}
                    className={`relative overflow-hidden bg-[#E9E3DA] ${
                      selectedImage === image
                        ? "ring-2 ring-[#1A1716]"
                        : ""
                    }`}
                  >
                    {!thumbnailLoaded && (
                      <ImageSkeleton
                        className="absolute inset-0 h-full w-full"
                        aspectRatio="auto"
                      />
                    )}

                    <img
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      loading="lazy"
                      onLoad={() => handleImageLoad(image)}
                      onError={() => handleImageLoad(image)}
                      className={`h-24 w-full object-cover transition-opacity duration-500 ${
                        thumbnailLoaded
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">

            <p className="text-xs uppercase tracking-[3px] text-[#746A5E]">
              {product.category}
            </p>

            <h1 className="mt-4 font-serif text-3xl text-[#1A1716] md:text-5xl">
              {product.title}
            </h1>

            {/* Rating */}
            <div className="mt-5 flex items-center gap-2 text-sm">
              <span className="text-[#B08A52]">★★★★★</span>

              <span className="text-[#746A5E]">
                {product.rating} / 5 ({product.reviews?.length || 0} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="mt-6 flex items-center gap-3">
              <span className="text-2xl font-medium text-[#1A1716]">
                ${product.price}
              </span>

              {product.discountPercentage > 0 && (
                <span className="text-sm text-[#746A5E]">
                  {product.discountPercentage}% OFF
                </span>
              )}
            </div>

            <div className="my-7 h-px bg-[#E4DDD3]" />

            {/* Description */}
            <p className="text-sm leading-8 text-[#746A5E]">
              {product.description}
            </p>

            {/* Size Selection */}
            <div className="mt-7">
              <p className="mb-3 text-xs uppercase tracking-[2px] text-[#746A5E]">
                Select Size
              </p>

              <div className="flex gap-3">
                {["S", "M", "L", "XL"].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 w-12 border text-sm transition ${
                      selectedSize === size
                        ? "border-[#1A1716] bg-[#1A1716] text-white"
                        : "border-[#D8D0C7] text-[#1A1716] hover:border-[#1A1716]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Stock */}
            <p className="mt-6 text-sm text-[#746A5E]">
              Availability:{" "}
              <span
                className={
                  product.stock > 0
                    ? "text-green-700"
                    : "text-red-500"
                }
              >
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </span>
            </p>

            {/* Wishlist + Add To Cart */}
            <div className="mt-8 flex items-center gap-3">

              {/* Wishlist Button */}
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  isFavorite ? "Remove from wishlist" : "Add to wishlist"
                }
                aria-pressed={isFavorite}
                className={`flex flex-1 items-center justify-center gap-2 border px-4 py-5 text-xs font-semibold uppercase tracking-[2px] transition ${
                  isFavorite
                    ? "border-red-500 bg-red-50 text-red-500"
                    : "border-[#1A1716] text-[#1A1716] hover:bg-pink-500 hover:border-none hover:text-white"
                }`}
              >
                <Heart
                  size={18}
                  className={isFavorite ? "fill-red-500" : ""}
                />
                Wishlist
              </button>

              {/* Add To Cart Button */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex flex-1 items-center justify-center gap-2 bg-[#1A1716] px-4 py-5 text-xs uppercase tracking-[2px] text-white transition hover:bg-[#746A5E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag size={18} strokeWidth={1.7} />
                Add To Cart
              </button>

            </div>

            <p className="mt-5 text-center text-xs tracking-wide text-[#746A5E]">
              Premium Quality | Easy Shopping | Secure Checkout
            </p>

          </div>
        </div>
      </main>

      {/* Add To Cart Animation - Unchanged */}
      {showAnimation && (
        <CartAnimationStage
          mode="add"
          product={{
            id: product.id,
            name: product.title,
            price: product.price,
            image: productImage,
            size: selectedSize,
            quantity: 1,
            particleColors: ["#221C19", "#C8A97E", "#E8DDD5"],
          }}
          speed={animationSpeed}
          onSpeedChange={setAnimationSpeed}
          onClose={() => setShowAnimation(false)}
          onViewBag={() => router.push("/cart")}
        />
      )}
    </>
  );
}
