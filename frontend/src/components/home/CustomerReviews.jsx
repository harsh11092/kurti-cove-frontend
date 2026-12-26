
const reviews = [
  {
    name: "Aarav Sharma",
    location: "Jaipur, India",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop",
    review:
      "Amazing quality and beautiful fitting. The fabric feels premium and the overall experience was excellent.",
    product: "Premium Casual Wear",
  },
  {
    name: "Ananya Verma",
    location: "Delhi, India",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop",
    review:
      "I absolutely love the collection. The design, comfort and finishing are exactly what I was looking for.",
    product: "Elegant Everyday Wear",
  },
  {
    name: "Rohan Mehta",
    location: "Mumbai, India",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop",
    review:
      "Great style and comfortable fabric. CLOTHS has become one of my favourite fashion stores.",
    product: "Classic Collection",
  },
];

export default function CustomerReviews() {
  return (
    <section className="bg-[#F4EFE8] px-5 py-20 md:px-10 lg:px-16 lg:py-28">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-14 text-center">
          <p className="text-xs uppercase tracking-[5px] text-[#9A8065]">
            CUSTOMER STORIES
          </p>

          <h2 className="mt-4 font-serif text-4xl text-[#1A1716] md:text-6xl">
            Loved by Our Customers
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#746A5E]">
            Real style, real comfort and beautiful experiences.
            Discover what makes our customers love CLOTHS.
          </p>
        </div>

        {/* Main Layout */}
        <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">

          {/* Fashion Image */}
          <div className="group relative min-h-[450px] overflow-hidden md:min-h-[600px]">
            <img
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&auto=format&fit=crop"
              alt="Luxury fashion editorial"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 p-8 md:p-12">
              <p className="text-xs uppercase tracking-[4px] text-[#E8DDD5]">
                THE CLOTHS EXPERIENCE
              </p>

              <h3 className="mt-4 max-w-sm font-serif text-4xl leading-tight text-white md:text-5xl">
                Style that makes you feel special.
              </h3>

              <p className="mt-5 text-sm text-white/80">
                Made for your everyday moments.
              </p>
            </div>
          </div>

          {/* Reviews */}
          <div className="flex flex-col gap-5">
            {reviews.map((review, index) => (
              <article
                key={review.name}
                className="flex flex-1 flex-col justify-between border border-[#DED6CD] bg-[#FAF7F2] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg md:p-8"
              >
                <div>
                  <div className="flex gap-1 text-[#B58A50]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>

                  <p className="mt-5 font-serif text-lg leading-8 text-[#302923] md:text-xl">
                    "{review.review}"
                  </p>
                </div>

                <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#DED6CD] pt-5">
                  <div className="flex items-center gap-4">
                    <img
                      src={review.image}
                      alt={review.name}
                      className="h-12 w-12 rounded-full object-cover"
                    />

                    <div>
                      <h4 className="text-sm font-semibold text-[#1A1716]">
                        {review.name}
                      </h4>

                      <p className="mt-1 text-xs text-[#746A5E]">
                        {review.location}
                      </p>
                    </div>
                  </div>

                  <span className="hidden text-right text-[10px] uppercase tracking-wider text-[#9A8065] sm:block">
                    {review.product}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Text */}
        <div className="mt-14 text-center">
          <p className="font-serif text-2xl text-[#1A1716]">
            Your trust. Our inspiration.
          </p>
          <p className="mt-3 text-xs uppercase tracking-[3px] text-[#9A8065]">
            Thank you for choosing CLOTHS
          </p>
        </div>

      </div>
    </section>
  );
}
