"use client";

import { useState, useEffect } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";

const slides = [
  { src: "/images/hero-1.jpg", href: "/shop?collection=on-sale" },
  { src: "/images/hero-2.jpg", href: "/shop?collection=new-arrivals" },
  { src: "/images/hero-3.jpg", href: "/shop/festive-kurtis" },
  { src: "/images/hero-4.jpg", href: "/shop" },
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % slides.length);

  return (
    <section className="relative w-full overflow-hidden bg-pink-50">
      {/* Aspect ratio banner ke original size jaisa rakha hai, isliye image crop nahi hogi */}
      <div className="relative w-full aspect-1717/916">
        {slides.map((slide, index) => (
          <Link
            key={slide.src}
            href={slide.href}
            aria-label={`Explore collection ${index + 1}`}
            aria-hidden={index !== currentSlide}
            tabIndex={index === currentSlide ? 0 : -1}
            className={`absolute inset-0 transition-opacity duration-700 ${
              index === currentSlide ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={slide.src}
              alt={`Kurti Cove collection ${index + 1}`}
              fill
              priority={index === 0}
              sizes="100vw"
              className="object-contain"
            />
          </Link>
        ))}
      </div>

      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white"
      >
        <FiChevronLeft size={24} />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white"
      >
        <FiChevronRight size={24} />
      </button>

      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2.5 w-2.5 rounded-full transition ${
              index === currentSlide ? "bg-pink-700" : "bg-white/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
