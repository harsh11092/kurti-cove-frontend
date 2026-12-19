function SkeletonBlock({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded bg-[#eee8eb] ${className}`}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <article aria-hidden="true" className="min-w-0">
      <SkeletonBlock className="aspect-[3/4] rounded-sm" />
      <SkeletonBlock className="mt-3 h-4 w-4/5 rounded-sm" />
      <SkeletonBlock className="mt-2 h-4 w-2/5 rounded-sm" />
      <SkeletonBlock className="mt-2 h-3 w-1/2 rounded-sm" />
    </article>
  );
}

export function ProductGridSkeleton({ count = 8, wishlist = false }) {
  return (
    <div
      aria-hidden="true"
      className={`grid ${
        wishlist
          ? "grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4"
          : "grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4"
      }`}
    >
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

function PageStatus({ label, children }) {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={`Loading ${label}`}
      className="min-h-[65vh] flex-1 bg-white"
    >
      <span className="sr-only">Loading {label}</span>
      <div aria-hidden="true">{children}</div>
    </main>
  );
}

export function HomePageSkeleton() {
  return (
    <PageStatus label="home page">
      <SkeletonBlock className="aspect-[1717/916] w-full rounded-none" />
      <SkeletonBlock className="h-10 w-full rounded-none" />
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-7">
        <SkeletonBlock className="mx-auto h-4 w-48 rounded-sm" />
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <SkeletonBlock
              key={index}
              className="aspect-[4/5] rounded-sm"
            />
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-[1440px] px-4 pb-8 sm:px-7">
        <SkeletonBlock className="aspect-[1595/985] w-full rounded-sm" />
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonBlock key={index} className="aspect-[4/5] rounded-sm" />
          ))}
        </div>
      </div>
      <section className="bg-[#f5f4f4] px-4 py-12 sm:px-7">
        <SkeletonBlock className="mx-auto h-7 w-56 rounded-sm" />
        <div className="mx-auto mt-8 grid max-w-[1320px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-3">
              <SkeletonBlock className="h-16 w-full rounded-sm" />
              <SkeletonBlock className="mx-auto h-40 w-4/5 rounded-sm" />
            </div>
          ))}
        </div>
      </section>
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-7">
        <SkeletonBlock className="mx-auto h-7 w-48 rounded-sm" />
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonBlock key={index} className="aspect-[4/3] rounded-sm" />
          ))}
        </div>
      </div>
    </PageStatus>
  );
}

export function ShopPageSkeleton() {
  return (
    <PageStatus label="products">
      <div className="mx-auto max-w-360 px-4 py-8 sm:px-7 lg:px-10">
        <div className="grid gap-7 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
          <div className="hidden space-y-4 md:block">
            <SkeletonBlock className="h-6 w-2/3 rounded-sm" />
            {Array.from({ length: 8 }, (_, index) => (
              <SkeletonBlock
                key={index}
                className="h-4 w-full rounded-sm"
              />
            ))}
          </div>
          <section>
            <SkeletonBlock className="h-8 w-2/3 rounded-sm sm:w-1/2" />
            <SkeletonBlock className="mt-3 h-4 w-4/5 rounded-sm sm:w-2/3" />
            <div className="my-6 flex justify-between border-b border-[#e9e1e2] pb-4">
              <SkeletonBlock className="h-4 w-20 rounded-sm" />
              <SkeletonBlock className="h-9 w-36 rounded-sm" />
            </div>
            <ProductGridSkeleton />
          </section>
        </div>
      </div>
    </PageStatus>
  );
}

export function ProductPageSkeleton() {
  return (
    <PageStatus label="product details">
      <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-6 sm:px-7 lg:px-10">
        <SkeletonBlock className="mb-8 h-4 w-2/3 rounded-sm sm:w-1/3" />
        <div className="grid gap-8 md:grid-cols-2 lg:gap-16">
          <SkeletonBlock className="aspect-[3/4] w-full rounded-sm" />
          <div className="space-y-5">
            <SkeletonBlock className="h-8 w-4/5 rounded-sm" />
            <SkeletonBlock className="h-4 w-1/3 rounded-sm" />
            <SkeletonBlock className="h-7 w-1/2 rounded-sm" />
            <SkeletonBlock className="mt-8 h-20 w-full rounded-sm" />
            <SkeletonBlock className="h-12 w-full rounded-full" />
            <SkeletonBlock className="h-16 w-full rounded-sm" />
            <SkeletonBlock className="h-28 w-full rounded-sm" />
          </div>
        </div>
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="space-y-3 border p-5">
              <SkeletonBlock className="h-4 w-1/3 rounded-sm" />
              <SkeletonBlock className="h-4 w-full rounded-sm" />
              <SkeletonBlock className="h-4 w-4/5 rounded-sm" />
            </div>
          ))}
        </div>
        <div className="mt-16">
          <ProductGridSkeleton count={4} />
        </div>
      </div>
    </PageStatus>
  );
}

export function WishlistPageSkeleton() {
  return (
    <PageStatus label="wishlist">
      <div className="mx-auto max-w-[1320px] px-5 pb-12 pt-8 sm:px-7 lg:px-10">
        <SkeletonBlock className="mb-8 h-4 w-32 rounded-sm" />
        <div className="mb-8 flex items-center justify-between gap-4">
          <SkeletonBlock className="h-9 w-56 rounded-sm" />
          <SkeletonBlock className="h-4 w-32 rounded-sm" />
        </div>
        <ProductGridSkeleton count={8} wishlist />
      </div>
    </PageStatus>
  );
}

export function CartPageSkeleton() {
  return (
    <PageStatus label="shopping bag">
      <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-9 sm:px-7 lg:px-10">
        <div className="border-b border-[#e9e1e2] pb-6">
          <SkeletonBlock className="mb-3 h-3 w-36 rounded-sm" />
          <SkeletonBlock className="h-9 w-64 rounded-sm" />
        </div>
        <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <div className="space-y-4">
            {Array.from({ length: 2 }, (_, index) => (
              <div
                key={index}
                className="flex gap-4 border-y border-[#e9e1e2] p-4 sm:gap-6 sm:p-6"
              >
                <SkeletonBlock className="aspect-[3/4] w-24 shrink-0 rounded-sm sm:w-32" />
                <div className="flex flex-1 flex-col gap-3 py-1">
                  <SkeletonBlock className="h-4 w-4/5 rounded-sm" />
                  <SkeletonBlock className="h-3 w-1/3 rounded-sm" />
                  <SkeletonBlock className="h-4 w-1/4 rounded-sm" />
                  <SkeletonBlock className="mt-auto h-9 w-24 rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-5 border p-6">
            <SkeletonBlock className="h-6 w-1/2 rounded-sm" />
            <SkeletonBlock className="h-4 w-full rounded-sm" />
            <SkeletonBlock className="h-4 w-full rounded-sm" />
            <SkeletonBlock className="h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    </PageStatus>
  );
}

export function ContactPageSkeleton() {
  return (
    <PageStatus label="contact page">
      <div className="mx-auto max-w-[1120px] px-5 pb-8 pt-8 sm:px-8">
        <SkeletonBlock className="mb-5 h-4 w-32 rounded-sm" />
        <SkeletonBlock className="h-9 w-3/4 rounded-sm sm:w-1/2" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-2xl rounded-sm" />
      </div>
      <div className="bg-[#fafafa] px-5 py-8 sm:px-8">
        <div className="mx-auto grid max-w-[1120px] gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <SkeletonBlock key={index} className="h-20 rounded-sm" />
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-[1120px] gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <SkeletonBlock className="h-12 w-full rounded-sm" />
          <SkeletonBlock className="h-12 w-full rounded-sm" />
          <SkeletonBlock className="h-32 w-full rounded-sm" />
          <SkeletonBlock className="h-12 w-40 rounded-full" />
        </div>
        <SkeletonBlock className="h-72 rounded-sm" />
      </div>
    </PageStatus>
  );
}

export function LoginPageSkeleton() {
  return (
    <PageStatus label="sign in">
      <div className="mx-auto flex min-h-[calc(100vh-68px)] max-w-3xl flex-col items-center px-5 pb-16 pt-16 sm:pt-24">
        <SkeletonBlock className="mb-8 h-12 w-40 rounded-sm" />
        <SkeletonBlock className="h-9 w-48 rounded-sm" />
        <SkeletonBlock className="mt-3 h-4 w-40 rounded-sm" />
        <div className="mt-10 w-full max-w-[500px] space-y-6 border border-[#e6e6e6] px-6 py-8 sm:px-10 sm:py-10">
          <SkeletonBlock className="h-16 w-full rounded-sm" />
          <SkeletonBlock className="h-16 w-full rounded-sm" />
          <SkeletonBlock className="h-14 w-full rounded-sm" />
          <SkeletonBlock className="mx-auto h-4 w-3/4 rounded-sm" />
        </div>
      </div>
    </PageStatus>
  );
}
