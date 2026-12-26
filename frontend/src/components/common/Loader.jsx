export default function Loader() {
  return (
    <div className="flex min-h-[280px] w-full flex-col items-center justify-center bg-[#FAF7F2]">

      {/* Loader Animation */}
      <div className="relative flex h-16 w-16 items-center justify-center">

        <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#E9E3DA] border-t-[#746A5E]" />

        <div className="absolute inset-2 animate-[spin_2s_linear_infinite_reverse] rounded-full border border-[#C8B9A7]" />

        <span className="font-serif text-xl font-semibold text-[#1A1716]">
          L
        </span>
      </div>

      {/* Loading Text */}
      <div className="mt-6 text-center">
        <p className="font-serif text-lg tracking-wide text-[#1A1716]">
          Curating Your Style
        </p>

        <p className="mt-2 text-[10px] uppercase tracking-[4px] text-[#746A5E]">
          Please Wait
        </p>
      </div>

      {/* Animated Progress */}
      <div className="relative mt-5 h-[2px] w-24 overflow-hidden bg-[#E9E3DA]">
        <div className="absolute h-full w-1/2 animate-pulse bg-[#746A5E]" />
      </div>

    </div>
  );
}