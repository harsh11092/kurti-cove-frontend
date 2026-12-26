
const looks = [
  {
    id: 1,
    title: "Everyday Elegance",
    subtitle: "Effortless style for everyday moments.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=85",
  },
  {
    id: 2,
    title: "Urban Classics",
    subtitle: "Modern looks. Timeless confidence.",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1000&q=85",
  },
  {
    id: 3,
    title: "Weekend Mood",
    subtitle: "Relaxed outfits, elevated style.",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&q=85",
  },
];

export default function ShopTheLook() {
  return (
    <section className="bg-[#FAF7F2] px-5 py-20 md:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#A88965]">
            Find Your Inspiration
          </p>

          <h2 className="text-3xl font-semibold tracking-tight text-[#1A1716] md:text-5xl">
            Shop the Look
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 md:text-base">
            Discover thoughtfully styled outfits and find your next
            favourite look with CLOTHS.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {looks.map((look) => (
            <div key={look.id} className="group">
              <div className="relative h-[430px] overflow-hidden bg-[#E8DDD5] md:h-[480px]">
                <img
                  src={look.image}
                  alt={look.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                <div className="absolute bottom-0 left-0 w-full p-7 text-white">
                  <h3 className="text-2xl font-medium">
                    {look.title}
                  </h3>

                  <p className="mt-2 text-sm text-white/80">
                    {look.subtitle}
                  </p>

                  <a
                    href="/shop"
                    className="mt-6 inline-flex items-center gap-3 border-b border-white pb-2 text-xs font-semibold uppercase tracking-[0.2em] transition-all hover:gap-5"
                  >
                    Shop This Look
                    <span>→</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
