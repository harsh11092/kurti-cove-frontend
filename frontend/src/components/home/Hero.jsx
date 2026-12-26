
"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

const slides = [
  "/images/hero1.jpg",
  "/images/hero2.jpg",
  "/images/hero3.jpg",
  "/images/hero4.jpg",
  "/images/hero5.jpg",
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative h-[calc(100svh-5rem)] min-h-[500px] w-full overflow-hidden bg-[#FAF7F2]">

      {/* Hero Image Slider */}
      {slides.map((image, index) => (
        <img
          key={image}
          src={image}
          alt={`CLOTHS fashion campaign ${index + 1}`}
          fetchPriority={index === 0 ? "high" : "auto"}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
            activeIndex === index
              ? "z-10 opacity-100"
              : "z-0 opacity-0"
          }`}
        />
      ))}

      {/* Scroll Down Indicator */}
      <a
        href="#next-section"
        aria-label="Scroll down"
        className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 text-white transition-opacity duration-300 hover:opacity-60"
      >
        <span className="text-[9px] font-medium uppercase tracking-[0.3em]">
          Scroll Down
        </span>

        <ChevronDown
          size={25}
          strokeWidth={1.5}
          className="motion-safe:animate-bounce"
        />
      </a>

    </section>
  );
}
