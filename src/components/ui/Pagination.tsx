interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

/**
 * Accessible pagination (WCAG 1.4.1 / 4.1.2).
 * - Prev/next buttons have aria-labels instead of icon-only text
 * - Current page is conveyed with aria-current, not just colour
 */
export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <nav aria-label="Pagination">
      <div className="flex items-center justify-center gap-2 py-4">
        {/* U6: prev button with aria-label */}
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
          className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 disabled:text-slate-300"
        >
          ‹
        </button>

        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={pageNumber === page ? "page" : undefined}
            className={`h-8 w-8 rounded text-sm ${
              pageNumber === page
                ? "bg-brand-500 text-white"
                : "border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        {/* U6: next button with aria-label */}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === pageCount}
          aria-label="Next page"
          className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 disabled:text-slate-300"
        >
          ›
        </button>
      </div>
    </nav>
  );
}
