
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useRecentlyViewed } from "@/context/RecentlyViewedContext";

import CartAnimationStage from "@/components/cart/CartAnimationStage";
import ImageSkeleton from "@/components/ui/ImageSkeleton";
import ProductCard from "@/components/common/ProductCard";

export default function ProductDetails({ product }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { addViewedProduct } = useRecentlyViewed();

  const source = searchParams.get("from");

  const backUrl =
    source === "collection" ? "/collection" : "/shop";

  const backLabel =
    source === "collection" ? "Back to Collection" : "Back to Shop";

  const images =
    product.images?.length > 0
      ? product.images
      : [product.thumbnail].filter(Boolean);

  const [selectedImage, setSelectedImage] = useState(
    images[0] || product.thumbnail
  );

  const [loadedImages, setLoadedImages] = useState({});
  const [selectedSize, setSelectedSize] = useState("M");
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(1);

  // Related Products State
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);

  useEffect(() => {
    setSelectedImage(images[0] || product.thumbnail);
    setLoadedImages({});
  }, [product.id]);

  useEffect(() => {
    addViewedProduct(product);
  }, [product, addViewedProduct]);

  // Fetch dynamically related products from the same category
  useEffect(() => {
    const controller = new AbortController();

    const fetchRelatedProducts = async () => {
      if (!product.category) {
        setRelatedProducts([]);
        setRelatedLoading(false);
        return;
      }

      setRelatedLoading(true);
      setRelatedProducts([]);

      try {
        const response = await fetch(
          `https://dummyjson.com/products/category/${encodeURIComponent(
            product.category
          )}?limit=8`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch related products");
        }

        const data = await response.json();

        const filteredProducts = (data.products || [])
          .filter((item) => item.id !== product.id)
          .slice(0, 4);

        setRelatedProducts(filteredProducts);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Related products error:", error);
          setRelatedProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setRelatedLoading(false);
        }
      }
    };

    fetchRelatedProducts();

    return () => controller.abort();
  }, [product.id, product.category]);

  const productImage = selectedImage || product.thumbnail;
  const isFavorite = isWishlisted(product.id);

  const originalPrice = Number(product.price) || 0;
  const discountPercentage = Number(product.discountPercentage) || 0;

  const discountedPrice =
    originalPrice * (1 - discountPercentage / 100);

  const formattedPrice = discountedPrice.toFixed(2);
  const formattedOriginalPrice = originalPrice.toFixed(2);

  const reviews = Array.isArray(product.reviews)
    ? product.reviews
    : [];

  const rating = Number(product.rating) || 0;
  const stock = Number(product.stock) || 0;

  const isAvailable = stock > 0;

  const category = product.category || "Product";
  const brand = product.brand || "CLOTHS";

  const isClothing =
    /shirt|dress|clothing|tops|apparel|fashion/i.test(category);

  const handleImageLoad = (imageUrl) => {
    setLoadedImages((prev) => ({
      ...prev,
      [imageUrl]: true,
    }));
  };

  const handleWishlist = () => {
    toggleWishlist(product);
  };

  const handleAddToCart = () => {
    const cartProduct = {
      id: product.id,
      name: product.title,
      price: Number(formattedPrice),
      image: productImage,
      category: product.category,
      size: selectedSize,
      particleColors: ["#221C19", "#C8A97E", "#E8DDD5"],
    };

    addToCart(cartProduct);

    // Existing Add To Cart animation unchanged.
    setShowAnimation(true);
  };

  const formatReviewDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <>
      <main className="min-h-screen bg-[#FAF7F2] px-3 py-8 sm:px-4 md:px-6 lg:px-8">

        {/* Back Navigation */}
        <div className="mx-auto mb-7 max-w-[1500px]">
          <Link
            href={backUrl}
            className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#746A5E] transition hover:text-[#A88965]"
          >
            <span className="text-lg">←</span>
            {backLabel}
          </Link>
        </div>

        {/* Main Product Section */}
        <section className="mx-auto grid w-full max-w-[1500px] gap-8 md:grid-cols-2 lg:gap-12 xl:gap-16">

          {/* Product Gallery */}
          <div className="space-y-4">

            {/* Main Image */}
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
              {images.slice(0, 4).map((image, index) => {
                const thumbnailLoaded = loadedImages[image];

                return (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View product image ${index + 1}`}
                    className={`relative overflow-hidden bg-[#E9E3DA] ${
                      selectedImage === image
                        ? "ring-2 ring-[#A88965]"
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

            <p className="text-xs uppercase tracking-[3px] text-[#A88965]">
              {category}
            </p>

            <h1 className="mt-3 font-serif text-3xl text-[#1A1716] md:text-4xl lg:text-5xl">
              {product.title}
            </h1>

            {/* Rating */}
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="flex items-center gap-1 text-[#B08A52]">
                <Star size={17} fill="currentColor" />
                {rating.toFixed(2)}
              </span>

              <span className="text-[#746A5E]">
                ({reviews.length} Customer Reviews)
              </span>
            </div>

            {/* Description */}
            <p className="mt-5 text-sm leading-8 text-[#746A5E]">
              {product.description ||
                "Description is currently unavailable."}
            </p>

            {/* Pricing */}
            <div className="mt-6 flex flex-wrap items-center gap-3">

              <span className="text-2xl font-semibold text-[#1A1716]">
                ${formattedPrice}
              </span>

              {discountPercentage > 0 && (
                <>
                  <span className="text-sm text-[#968A7D] line-through">
                    ${formattedOriginalPrice}
                  </span>

                  <span className="bg-[#EEE5D9] px-3 py-1 text-xs font-semibold text-[#8A6742]">
                    {discountPercentage.toFixed(2)}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Availability */}
            <div className="mt-5 space-y-3 text-sm">

              <p className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isAvailable ? "bg-green-700" : "bg-red-500"
                  }`}
                />

                <span
                  className={
                    isAvailable ? "text-green-700" : "text-red-500"
                  }
                >
                  {product.availabilityStatus ||
                    (isAvailable ? "In Stock" : "Out of Stock")}
                </span>
              </p>

              <p className="text-[#746A5E]">
                Brand:{" "}
                <span className="font-medium text-[#1A1716]">
                  {brand}
                </span>
              </p>

              <p className="text-[#746A5E]">
                Available Stock:{" "}
                <span className="font-medium text-[#1A1716]">
                  {stock}
                </span>
              </p>

            </div>

            {/* Size Selection */}
            {isClothing && (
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
                          : "border-[#D8D0C7] text-[#1A1716] hover:border-[#A88965] hover:text-[#A88965]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Only Two Buttons: Add To Cart + Wishlist */}
            <div className="mt-8 grid grid-cols-2 gap-3">

              {/* Add To Cart */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isAvailable}
                className="flex items-center justify-center gap-2 bg-[#1A1716] px-3 py-4 text-xs font-semibold uppercase tracking-wide text-white transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
              >
                <ShoppingBag size={17} />
                Add To Cart
              </button>

              {/* Wishlist */}
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  isFavorite
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                aria-pressed={isFavorite}
                className={`flex items-center justify-center gap-2 border px-3 py-4 cursor-pointer text-xs font-semibold uppercase tracking-wide transition sm:px-4 ${
                  isFavorite
                    ? "border-red-400 bg-red-50 text-red-600"
                    : "border-[#D8D0C7] text-[#1A1716] hover:border-[#A88965] hover:bg-[#F0E9DF] hover:text-[#8A6742]"
                }`}
              >
                <Heart
                  size={18}
                  className={isFavorite ? "fill-red-500" : ""}
                />

                {isFavorite ? "Wishlisted" : "Wishlist"}
              </button>

            </div>

            {/* Delivery Information */}
            <div className="mt-7 space-y-4 border-t border-[#E4DDD3] pt-5 text-sm text-[#746A5E]">

              <p className="flex items-center gap-3">
                <Truck
                  size={17}
                  className="shrink-0 text-[#A88965]"
                />
                {product.shippingInformation ||
                  "Shipping information unavailable"}
              </p>

              <p className="flex items-center gap-3">
                <ShieldCheck
                  size={17}
                  className="shrink-0 text-[#A88965]"
                />
                {product.warrantyInformation ||
                  "Warranty information unavailable"}
              </p>

              <p className="flex items-center gap-3">
                <RotateCcw
                  size={17}
                  className="shrink-0 text-[#A88965]"
                />
                {product.returnPolicy ||
                  "Return policy information unavailable"}
              </p>

            </div>

          </div>
        </section>

        {/* Customer Reviews */}
        <section className="mx-auto mt-16 max-w-[1500px] border border-[#E4DDD3] bg-[#FFFEFC] p-5 sm:p-7 md:p-9">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

            <div>
              <p className="text-xs uppercase tracking-[2px] text-[#A88965]">
                Customer Feedback
              </p>

              <h2 className="mt-2 font-serif text-2xl text-[#1A1716] md:text-3xl">
                What Our Customers Say
              </h2>
            </div>

            <div className="flex items-center gap-3 border border-[#EAE1D5] bg-[#FAF7F2] px-5 py-3">
              <Star
                size={30}
                fill="#B08A52"
                color="#B08A52"
              />

              <div>
                <p className="text-2xl font-bold text-[#1A1716]">
                  {rating.toFixed(2)}
                </p>

                <p className="text-xs text-[#746A5E]">
                  Overall Product Rating
                </p>
              </div>
            </div>

          </div>

          {/* Customer Reviews */}
          {reviews.length > 0 ? (
            <div className="mt-8 grid gap-4 md:grid-cols-2">

              {reviews.map((review, index) => {
                const reviewerName =
                  review.reviewerName || "Customer";

                const reviewRating =
                  Number(review.rating) || 0;

                return (
                  <article
                    key={`${review.reviewerName || "review"}-${index}`}
                    className="border border-[#EAE3DA] bg-[#FAF7F2] p-5 transition hover:border-[#C8A97E]"
                  >

                    <div className="flex items-center justify-between gap-3">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E9E0D4] text-sm font-semibold text-[#806344]">
                          {reviewerName.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-[#1A1716]">
                            {reviewerName}
                          </h3>

                          <p className="text-xs text-[#968A7D]">
                            Customer Feedback
                          </p>
                        </div>

                      </div>

                      <div className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#B08A52]">
                        <Star size={15} fill="currentColor" />
                        {reviewRating}/5
                      </div>

                    </div>

                    <p className="mt-5 text-sm leading-7 text-[#746A5E]">
                      "{review.comment || "No comment provided."}"
                    </p>

                    <p className="mt-4 text-xs text-[#968A7D]">
                      {formatReviewDate(review.date)}
                    </p>

                  </article>
                );
              })}

            </div>
          ) : (
            <div className="mt-8 border border-dashed border-[#D8D0C7] py-12 text-center">

              <Star
                size={30}
                className="mx-auto text-[#B08A52]"
              />

              <p className="mt-3 text-sm font-medium text-[#1A1716]">
                No customer reviews yet
              </p>

              <p className="mt-2 text-xs text-[#746A5E]">
                Customer reviews will appear here when available.
              </p>

            </div>
          )}

        </section>

        {/* Related Products */}
        <section className="mx-auto mt-16 max-w-[1500px]">

          <div className="mb-8">
            <p className="text-xs uppercase tracking-[3px] text-[#A88965]">
              You May Also Like
            </p>

            <h2 className="mt-2 font-serif text-2xl text-[#1A1716] md:text-3xl">
              Related Products
            </h2>

            <p className="mt-2 text-sm text-[#746A5E]">
              Discover more products from the same category.
            </p>
          </div>

          {relatedLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="h-[220px] bg-[#E9E3DA] sm:h-[260px] md:h-[300px]" />
                  <div className="mt-4 h-4 w-3/4 bg-[#E9E3DA]" />
                  <div className="mt-3 h-4 w-1/3 bg-[#E9E3DA]" />
                </div>
              ))}
            </div>
          ) : relatedProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  source="related"
                />
              ))}
            </div>
          ) : (
            <p className="border border-dashed border-[#D8D0C7] py-10 text-center text-sm text-[#746A5E]">
              No related products available in this category.
            </p>
          )}

        </section>

      </main>

      {/* Add To Cart Animation - Existing Component Unchanged */}
      {showAnimation && (
        <CartAnimationStage
          mode="add"
          product={{
            id: product.id,
            name: product.title,
            price: Number(formattedPrice),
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
