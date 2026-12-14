import type { ReactNode } from "react";
import { useCarousel } from "@/hooks/useCarousel";

interface CarouselProps<T> {
  items: T[];
  perView?: number;
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
}

/**
 * Accessible windowed carousel (WCAG 2.1.1 / 4.1.2 / 4.1.3).
 * - Prev/next are real buttons with accessible names
 * - Announces current slide position for screen readers (4.1.3)
 */
export function Carousel<T>({
  items,
  perView = 4,
  getKey,
  renderItem,
}: CarouselProps<T>) {
  const { visibleItems, canGoPrev, canGoNext, next, prev } = useCarousel(
    items,
    perView,
  );

  // Calculate which items are visible (for aria-label)
  const firstIndex = items.indexOf(visibleItems[0]);
  const lastIndex = items.indexOf(visibleItems[visibleItems.length - 1]);
  const totalItems = items.length;

  return (
    <div className="flex items-center gap-3">
      {/* D2: real button instead of div+onClick */}
      <button
        type="button"
        onClick={canGoPrev ? prev : undefined}
        disabled={!canGoPrev}
        aria-label="Previous slide"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-lg ${
          canGoPrev
            ? "cursor-pointer text-slate-600 hover:bg-slate-100"
            : "text-slate-300"
        }`}
      >
        ‹
      </button>

      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleItems.map((item) => (
          <div key={getKey(item)}>{renderItem(item)}</div>
        ))}
      </div>

      {/* D2: real button instead of div+onClick */}
      <button
        type="button"
        onClick={canGoNext ? next : undefined}
        disabled={!canGoNext}
        aria-label="Next slide"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-lg ${
          canGoNext
            ? "cursor-pointer text-slate-600 hover:bg-slate-100"
            : "text-slate-300"
        }`}
      >
        ›
      </button>

      {/* D3: announce slide position to screen readers */}
      {totalItems > 0 && (
        <span className="sr-only">
          Showing items {firstIndex + 1} through {Math.min(lastIndex + 1, totalItems)} of {totalItems}
        </span>
      )}
    </div>
  );
}
