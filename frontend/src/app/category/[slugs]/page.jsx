"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ProductCardSkeleton from "@/components/ui/ProductCardSkeleton";
import ImageSkeleton from "@/components/ui/ImageSkeleton";

const API_URL = "https://dummyjson.com";

function CategoryContent() {
  const params = useParams();
  const slug = params.slugs; // folder [slugs] ke hisaab se

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadedImages, setLoadedImages] = useState({});

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    const fetchCategoryProducts = async () => {
      try {
        setLoading(true);
        setError("");
        setLoadedImages({});

        const response = await fetch(
          `${API_URL}/products/category/${encodeURIComponent(slug)}`
        );

        if (!response.ok) {
          throw new Error("Failed to load category products");
        }

        const result = await response.json();
        setProducts(result.products || []);
      } catch (err) {
        console.error("Category Products Error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, [slug]);

  const handleImageLoad = (productId) => {
    setLoadedImages((prev) => ({
      ...prev,
      [productId]: true,
    }));
  };

  const categoryTitle = slug
    ? slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
    : "Category";

  return (
    <main className="min-h-screen bg-[#FAF7F2]">

      {/* Category Hero */}
      <section className="relative flex min-h-[280px] items-center justify-center bg-[#1A1716] px-5 text-center md:min-h-[350px]">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-[#C8A97E]">
            Explore Our Collection
          </p>

          <h1 className="font-serif text-4xl text-white md:text-6xl">
            {categoryTitle}
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-gray-300">
            Discover thoughtfully selected styles made for your wardrobe.
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="mx-auto max-w-[1600px] px-5 py-14 md:px-8 lg:px-12">

        {/* Heading */}
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A88965]">
              CLOTHS COLLECTION
            </p>

            <h2 className="text-3xl font-semibold text-[#1A1716]">
              {categoryTitle} Products
            </h2>
          </div>

          <Link
            href="/shop"
            className="text-sm text-[#746A5E] underline underline-offset-4"
          >
            ← Back to Shop
          </Link>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-x-6">
            {Array.from({ length: 10 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-20 text-center">
            <p className="text-red-500">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-4 bg-[#1A1716] px-6 py-3 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty Products */}
        {!loading && !error && products.length === 0 && (
          <div className="py-20 text-center">
            <h3 className="text-xl font-semibold text-[#1A1716]">
              No Products Found
            </h3>

            <p className="mt-3 text-sm text-gray-500">
              No products are available in this category.
            </p>

            <Link
              href="/shop"
              className="mt-5 inline-block border-b border-[#A88965] pb-1 text-sm text-[#A88965]"
            >
              Explore All Products
            </Link>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && products.length > 0 && (
          <>
            <p className="mb-6 text-sm text-gray-500">
              Showing {products.length} Products
            </p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-x-6">
              {products.map((product) => {
                const isLoaded = loadedImages[product.id];

                return (
                  <Link
                    href={`/products/${product.id}`}
                    key={product.id}
                    className="group"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#E8DDD5]">

                      {/* Image Skeleton */}
                      {!isLoaded && (
                        <ImageSkeleton
                          className="absolute inset-0 h-full w-full"
                          aspectRatio="auto"
                        />
                      )}

                      {/* Product Image */}
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        loading="lazy"
                        onLoad={() => handleImageLoad(product.id)}
                        onError={() => handleImageLoad(product.id)}
                        className={`h-full w-full object-cover transition-all duration-700 group-hover:scale-105 ${
                          isLoaded ? "opacity-100" : "opacity-0"
                        }`}
                      />

                      {/* Category Badge */}
                      <span className="absolute left-3 top-3 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#1A1716]">
                        {product.category}
                      </span>

                      {/* Hover Button */}
                      <div className="absolute inset-x-0 bottom-0 translate-y-full bg-[#1A1716] py-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white transition-transform duration-300 group-hover:translate-y-0">
                        View Product →
                      </div>
                    </div>

                    {/* Product Details */}
                    <div className="pt-4">
                      <h3 className="truncate text-sm font-medium text-[#1A1716]">
                        {product.title}
                      </h3>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#A88965]">
                          ${product.price}
                        </p>

                        <p className="text-xs text-gray-500">
                          ★ {product.rating}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[50vh] items-center justify-center bg-[#FAF7F2] text-[#A88965]">
          Loading...
        </main>
      }
    >
      <CategoryContent />
    </Suspense>
  );
}