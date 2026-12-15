const items = [
  "Authentic Indian Ethnic Wear",
  "Handcrafted with Love",
  "New Arrivals Every Week",
  "Secure & Encrypted Checkout",
  "Free Shipping on Orders Above ₹999",
  "Cash on Delivery Available",
  "15-Day Easy Returns",
  "500+ Kurti Styles",
];

export default function PromoTicker() {
  // List ko do baar rakha hai taaki loop seamless lage
  const loop = [...items, ...items];

  return (
    <div className="overflow-hidden bg-[#2a0f1c] py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/90 sm:text-xs">
      <style>{`
        @keyframes kc-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .kc-marquee { animation: kc-marquee 30s linear infinite; }
        .kc-marquee:hover { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .kc-marquee { animation: none; }
        }
      `}</style>

      <div className="kc-marquee flex w-max">
        {loop.map((text, i) => (
          <span key={i} className="flex items-center whitespace-nowrap px-6">
            {text}
            <span className="ml-6 text-[#e8a6bd]">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
