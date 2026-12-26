
"use client";

export default function ImageSkeleton({
  className = "",
  aspectRatio = "3/4",
}) {
  return (
    <div
      className={`relative overflow-hidden bg-[#E9E3DA] ${className}`}
      style={{ aspectRatio }}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}
