"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({ images, name }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];

  if (!activeImage) {
    return <div className="aspect-[3/4] w-full bg-[#f0e9e9]" aria-label="Product image unavailable" />;
  }

  return (
    <div className="min-w-0">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#f0e9e9]">
        <Image
          src={activeImage}
          alt={`${name}${images.length > 1 ? `, image ${activeIndex + 1}` : ""}`}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          priority
        />
        <span className="absolute left-4 top-4 rounded-full bg-[#fffdfa]/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#43142d] backdrop-blur-sm">
          Made for your moments
        </span>
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View ${name} image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`relative aspect-[3/4] overflow-hidden border-2 ${
                activeIndex === index ? "border-[#781d4f]" : "border-transparent"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 640px) 96px, 20vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
