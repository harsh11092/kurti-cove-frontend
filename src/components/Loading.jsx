export default function Loading() {
  return (
    <div
      className="fixed inset-0 z-[100] flex min-h-screen flex-col items-center justify-center bg-white"
      role="status"
      aria-live="polite"
      aria-label="Loading KurtiCove"
    >
      <div aria-hidden="true" className="mb-9 flex items-center">
        <span className="font-serif text-[38px] font-medium tracking-tight text-[#b20c61]">
          Kurti
        </span>
        <span className="-ml-1 font-serif text-[38px] italic font-light tracking-tight text-[#d34b9b]">
          Cove
        </span>
      </div>
      <div
        aria-hidden="true"
        className="mb-6 h-9 w-9 animate-spin rounded-full border border-gray-200 border-t-[#781d4f]"
      />
      <p className="text-[10px] font-medium uppercase tracking-[3px] text-gray-400">
        Loading your page
      </p>
    </div>
  );
}
