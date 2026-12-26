
"use client";

import { useState } from "react";
import Link from "next/link";
import ImageSkeleton from "@/components/ui/ImageSkeleton";

const collections = [
  {
    id: 1,
    title: "Everyday Essentials",
    subtitle: "EFFORTLESS EVERYDAY STYLE",
    description: "Discover timeless pieces for your everyday wardrobe.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200",
    href: "/shop",
  },
  {
    id: 2,
    title: "Modern Elegance",
    subtitle: "STYLE THAT SPEAKS",
    description: "Explore sophisticated styles for every occasion.",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200",
    href: "/shop",
  },
  {
    id: 3,
    title: "Minimal Classics",
    subtitle: "LESS BUT BETTER",
    description: "Beautifully simple styles that never go out of fashion.",
    image:
      "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=1200",
    href: "/shop",
  },
];

export default function Collections() {
  const [loadedImages, setLoadedImages] = useState([]);

  const handleImageLoad = (id) => {
    setLoadedImages((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  };

  return (
    <section className="bg-[#FAF7F2] px-4 py-16 md:px-8 lg:px-12">
      {/* Section Heading */}
      <div className="mb-10 text-center">
        <p className="text-xs uppercase tracking-[4px] text-[#746A5E]">
          Discover Your Style
        </p>

        <h2 className="mt-3 font-serif text-3xl text-[#1A1716] md:text-5xl">
          Explore Our Collections
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#746A5E]">
          Thoughtfully curated collections designed to bring elegance
          and individuality to your wardrobe.
        </p>
      </div>

      {/* Collections Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {collections.map((collection, index) => {
          const isLoaded = loadedImages.includes(collection.id);

          return (
            <Link
              href={collection.href}
              key={collection.id}
              className={`group relative block h-[420px] overflow-hidden bg-[#E9E3DA] md:h-[500px] ${
                index === 0 ? "md:col-span-2" : ""
              }`}
            >
              {/* Image Skeleton */}
              {!isLoaded && (
                <ImageSkeleton
                  className="absolute inset-0 h-full w-full"
                  aspectRatio="auto"
                />
              )}

              {/* Background Image */}
              <img
                src={collection.image}
                alt={collection.title}
                loading="lazy"
                onLoad={() => handleImageLoad(collection.id)}
                onError={() => handleImageLoad(collection.id)}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-105 ${
                  isLoaded ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-black/25 transition-colors duration-500 group-hover:bg-black/40" />

              {/* Collection Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center text-white">
                <p className="text-[10px] tracking-[4px] md:text-xs">
                  {collection.subtitle}
                </p>

                <h3 className="mt-4 font-serif text-3xl md:text-5xl">
                  {collection.title}
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-6 text-white/90">
                  {collection.description}
                </p>

                <span className="mt-7 border-b border-white pb-2 text-xs uppercase tracking-[3px] transition-all duration-300 group-hover:tracking-[5px]">
                  Explore Collection ↗
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};