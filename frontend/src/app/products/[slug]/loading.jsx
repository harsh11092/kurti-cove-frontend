
import ImageSkeleton from "@/components/ui/ImageSkeleton";

export default function ProductLoading() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] px-4 py-12 md:px-8 lg:px-12">
      <div className="mx-auto max-w-[1400px]">

        {/* Back Button Skeleton */}
        <div className="mb-8 h-5 w-28 animate-pulse rounded bg-[#E9E3DA]" />

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">

          {/* Product Image Skeleton */}
          <div>
            <ImageSkeleton className="w-full" aspectRatio="3/4" />

            <div className="mt-4 grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <ImageSkeleton
                  key={index}
                  className="w-full"
                  aspectRatio="1/1"
                />
              ))}
            </div>
          </div>

          {/* Product Details Skeleton */}
          <div className="animate-pulse py-4">
            <div className="mb-5 h-3 w-28 rounded bg-[#E9E3DA]" />

            <div className="mb-4 h-10 w-3/4 rounded bg-[#E9E3DA]" />

            <div className="mb-8 h-5 w-32 rounded bg-[#E9E3DA]" />

            <div className="mb-4 h-8 w-28 rounded bg-[#E9E3DA]" />

            <div className="mb-3 h-4 w-full rounded bg-[#E9E3DA]" />
            <div className="mb-3 h-4 w-5/6 rounded bg-[#E9E3DA]" />
            <div className="mb-8 h-4 w-2/3 rounded bg-[#E9E3DA]" />

            <div className="mb-4 h-5 w-24 rounded bg-[#E9E3DA]" />

            <div className="mb-8 flex gap-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-12 w-12 rounded bg-[#E9E3DA]"
                />
              ))}
            </div>

            <div className="h-14 w-full rounded bg-[#E9E3DA]" />
          </div>

        </div>
      </div>
    </main>
  );
}
