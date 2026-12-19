"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Poppins } from "next/font/google";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const reviews = [
  {
    name: "Priya Sharma",
    text: "Absolutely love the quality! The fabric is so soft and the fit is perfect. Will definitely order again.",
    image: "/images/reviews/priya.jpg",
    rotate: "-rotate-2",
  },
  {
    name: "Anjali Singh",
    text: "Beautiful kurti, the embroidery detail is stunning. Got so many compliments at the function!",
    image: "/images/reviews/anjali.jpg",
    rotate: "rotate-2",
  },
  {
    name: "Meera Patel",
    text: "No words needed, the outfit says it all. Packaging was great and delivery was super fast.",
    image: "/images/reviews/meera.jpg",
    rotate: "-rotate-1",
  },
  {
    name: "Ritika Joshi",
    text: "Getting ready felt like a whole Bollywood scene! The colors are so vibrant and true to the photos.",
    image: "/images/reviews/ritika.jpg",
    rotate: "rotate-1",
  },
  {
    name: "Kavya Nair",
    text: "My festive wardrobe just got an upgrade. Breathable, breezy and oh-so-easy on the pocket!",
    image: "/images/reviews/kavya.jpg",
    rotate: "-rotate-2",
  },
  {
    name: "Sneha Gupta",
    text: "Ordered 3 kurtis and all of them fit perfectly. The stitching quality is excellent. Highly recommend!",
    image: "/images/reviews/sneha.jpg",
    rotate: "rotate-2",
  },
];

// Desktop par kitne cards ek sath dikhenge
const PAD = 4;
const total = reviews.length;
const AUTOPLAY_MS = 5000;

// Loop ke liye track: aage aur peeche clones
const track = Array.from(
  { length: total + 2 * PAD },
  (_, k) => reviews[(((k - PAD) % total) + total) % total]
);

function ReviewCard({ review }) {
  return (
    <article className="flex flex-col items-center text-center">
      <p className="min-h-18 text-[13px] leading-6 text-neutral-800">
        {review.text}
      </p>

      {/* Polaroid frame */}
      <div
        className={`mt-4 w-full max-w-50 bg-white p-2.5 pb-7 shadow-[0_2px_8px_rgba(0,0,0,0.12)] ${review.rotate}`}
      >
        <div className="relative aspect-4/5 w-full overflow-hidden">
          <Image
            src={review.image}
            alt={`Review by ${review.name}`}
            fill
            sizes="200px"
            className="object-cover"
          />
        </div>
      </div>

      <div className="mt-5 text-[11px] tracking-[3px] text-neutral-900">
        ★★★★★
      </div>
      <p className="mt-1 text-xs font-semibold text-neutral-900">
        {review.name}
      </p>
    </article>
  );
}

export default function CustomerReviews() {
  const [pos, setPos] = useState(PAD);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAD);
  const dots = Math.max(1, total - visibleCount + 1);

  const startIndex = (((pos - PAD) % total) + total) % total;
  const activeDot = startIndex % dots;

  useEffect(() => {
    const updateVisibleCount = () => {
      setVisibleCount(window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 2 : 1);
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount, { passive: true });
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  // Auto-play, hover par ruk jata hai
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setPos((p) => p + 1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused]);

  // Jump ke baad animation wapas on karo
  useEffect(() => {
    if (animate) return;
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, [animate]);

  const jumpTo = (target) => {
    setAnimate(false);
    setPos(target);
  };

  // Clone area se asli area me bina animation ke wapas aao
  const handleTransitionEnd = (e) => {
    if (e.target !== e.currentTarget) return;
    if (pos >= PAD + total) jumpTo(pos - total);
    else if (pos < PAD) jumpTo(pos + total);
  };

  const prev = () => setPos((p) => p - 1);
  const next = () => setPos((p) => p + 1);

  const goToDot = (i) => {
    const diff = (((i - activeDot) % dots) + dots) % dots;
    setPos((p) => p + diff);
  };

  return (
    <section className={`${poppins.className} bg-gray-100 py-14 sm:py-18`}>
      <div className="mx-auto mb-9 max-w-[1440px] px-4 text-center sm:px-7">
        <h2 className="text-2xl font-semibold uppercase tracking-[0.12em] text-gray-900 sm:text-3xl">
          Customer Reviews
        </h2>
      </div>

      <div
        className="relative mx-auto max-w-[1320px] px-10"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="overflow-hidden">
          <div
            className={`flex ${
              animate ? "transition-transform duration-700 ease-in-out" : ""
            }`}
            style={{ transform: `translateX(-${(pos * 100) / visibleCount}%)` }}
            onTransitionEnd={handleTransitionEnd}
          >
            {track.map((review, i) => (
              <div key={i} className="w-full shrink-0 px-3 sm:w-1/2 lg:w-1/4">
                <ReviewCard review={review} />
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={prev}
          aria-label="Previous reviews"
          className="absolute left-0 top-[40%] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#d9cbd0] bg-white text-[#781d4f] shadow-sm transition hover:border-[#781d4f] hover:bg-[#781d4f] hover:text-white"
        >
          <FiChevronLeft size={16} />
        </button>

        <button
          type="button"
          onClick={next}
          aria-label="Next reviews"
          className="absolute right-0 top-[40%] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#d9cbd0] bg-white text-[#781d4f] shadow-sm transition hover:border-[#781d4f] hover:bg-[#781d4f] hover:text-white"
        >
          <FiChevronRight size={16} />
        </button>
      </div>

      <div className="mt-10 flex justify-center gap-2">
        {Array.from({ length: dots }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goToDot(i)}
            aria-label={`Go to reviews ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === activeDot               ? "w-6 bg-[#781d4f]" : "w-1.5 bg-[#cdbec4]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}