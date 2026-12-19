// components/ShopBanner.jsx
"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export const BANNER_SLIDES = [
  {
    src: "/images/banners/new-kurti-collection.jpg",
    alt: "New Kurti Collection - Fresh Styles, Vibrant Hues, Everyday Elegance",
  },
  {
    src: "/images/banners/short-kurti-combos.webp",
    alt: "Short Kurti Combos - Trendy Cuts. Timeless Vibes.",
  },
  {
    src: "/images/banners/flat-60-off.jpg",
    alt: "Flat 60% Off on your favourite kurtis",
  },
];

export default function ShopBanner({
  title = "Shop All Kurtis",
  subtitle = "Handpicked ethnic wear for every occasion",
  slides = BANNER_SLIDES,
  interval = 4000,
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + count) % count),
    [count]
  );

  // Auto-slide (hover par pause hota hai)
  useEffect(() => {
    if (paused || count < 2) return;
    const id = setInterval(next, interval);
    return () => clearInterval(id);
  }, [paused, next, interval, count]);

  return (
    <section>
      {/* Heading */}
      <header className="mb-5">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a14d72]">The Kurti Cove edit</p>
        <h1 className="font-serif text-3xl font-medium text-[#271d22] md:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#756a6e]">{subtitle}</p>
      </header>

      {/* Carousel */}
      <div
        className="group relative aspect-[2/1] w-full overflow-hidden rounded-sm bg-[#f0e9e9] sm:aspect-[2.8/1]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 70vw, 100vw"
              className="object-cover object-center"
            />
          </div>
        ))}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous banner"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#43142d] shadow transition hover:scale-105 hover:bg-white"
            >
              <FiChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={next}
              aria-label="Next banner"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#43142d] shadow transition hover:scale-105 hover:bg-white"
            >
              <FiChevronRight size={18} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}