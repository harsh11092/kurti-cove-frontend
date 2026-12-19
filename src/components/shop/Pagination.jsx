"use client";

import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const buttonClass =
  "flex items-center gap-2 border border-neutral-200 px-5 py-2.5 text-xs font-medium tracking-widest text-neutral-900 transition hover:border-black disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:border-neutral-200";

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-12 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className={buttonClass}
      >
        <FiChevronLeft size={14} />
        PREV
      </button>

      <span className="text-sm text-neutral-500">
        {currentPage} / {totalPages}
      </span>

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className={buttonClass}
      >
        NEXT
        <FiChevronRight size={14} />
      </button>
    </div>
  );
}