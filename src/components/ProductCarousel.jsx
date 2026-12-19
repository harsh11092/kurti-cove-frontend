"use client";

import { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ProductCard from "@/components/ProductCard";

export default function ProductCarousel({ products }) {
  const trackRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(2);
  const [activeIndex, setActiveIndex] = useState(0);
  const pageCount = Math.max(1, products.length - visibleCount + 1);

  useEffect(() => {
    const updateVisibleCount = () => {
      setVisibleCount(
        window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 3 : 2
      );
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  const scrollTo = (index) => {
    const track = trackRef.current;
    const card = track?.children[index];
    if (!track || !card) return;

    track.scrollTo({
      left: card.offsetLeft - track.children[0].offsetLeft,
      behavior: "smooth",
    });
    setActiveIndex(index);
  };

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.children[0];
    const secondCard = track.children[1];
    const distance = secondCard
      ? secondCard.offsetLeft - firstCard.offsetLeft
      : track.clientWidth;

    track.scrollBy({ left: distance * direction, behavior: "smooth" });
  };

  const updateActiveIndex = () => {
    const track = trackRef.current;
    if (!track) return;

    const trackLeft = track.getBoundingClientRect().left;
    const cards = Array.from(track.children);
    const nearestIndex = cards.reduce(
      (closest, card, index) => {
        const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
        return distance < closest.distance
          ? { index, distance }
          : closest;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY }
    ).index;

    setActiveIndex(Math.min(nearestIndex, pageCount - 1));
  };

  if (products.length === 0) return null;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-xs text-[#756a6e] sm:text-sm">A few more styles you might love</p>
        {pageCount > 1 && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={activeIndex === 0}
              aria-label="Previous products"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e1d6da] bg-white text-[#781d4f] transition hover:border-[#781d4f] hover:bg-[#781d4f] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={activeIndex >= pageCount - 1}
              aria-label="Next products"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e1d6da] bg-white text-[#781d4f] transition hover:border-[#781d4f] hover:bg-[#781d4f] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        onScroll={updateActiveIndex}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product.slug}
            className="w-[82%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => scrollTo(index)}
              aria-label={`Show product recommendations starting at ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all ${
                activeIndex === index
                  ? "w-6 bg-[#781d4f]"
                  : "w-2 bg-[#d9c4cd] hover:bg-[#b37a42]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
