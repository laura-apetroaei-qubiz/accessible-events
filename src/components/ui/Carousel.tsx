import { useEffect, useId, useRef, useState } from "react";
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
  const { visibleItems, startIndex, canGoPrev, canGoNext, next, prev } = useCarousel(
    items,
    perView,
  );

  const itemsId = useId();
  const previousWindow = useRef<{ keys: string[]; start: number; total: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const keys = visibleItems.map(getKey);
    const previous = previousWindow.current;
    if (previous && previous.start === startIndex && previous.total === items.length &&
        previous.keys.length === keys.length && keys.every((key, index) => key === previous.keys[index])) {
      return;
    }
    const newCount = keys.filter((key) => !previous?.keys.includes(key)).length;
    const range = keys.length
      ? `Showing items ${startIndex + 1} through ${startIndex + keys.length} of ${items.length}.`
      : "No items to show.";
    setAnnouncement(
      previous && keys.length
        ? `${range} ${newCount} newly shown ${newCount === 1 ? "item" : "items"}.`
        : range,
    );
    previousWindow.current = { keys, start: startIndex, total: items.length };
  }, [visibleItems, startIndex, items.length, getKey]);

  return (
    <div className="flex items-center gap-3">
      {/* D2: real button instead of div+onClick */}
      <button
        type="button"
        onClick={canGoPrev ? prev : undefined}
        aria-disabled={!canGoPrev}
        aria-controls={itemsId}
        aria-label="Previous slide"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-lg ${
          canGoPrev
            ? "cursor-pointer text-slate-600 hover:bg-slate-100"
            : "text-slate-300"
        }`}
      >
        ‹
      </button>

      <div id={itemsId} className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleItems.map((item) => (
          <div key={getKey(item)}>{renderItem(item)}</div>
        ))}
      </div>

      {/* D2: real button instead of div+onClick */}
      <button
        type="button"
        onClick={canGoNext ? next : undefined}
        aria-disabled={!canGoNext}
        aria-controls={itemsId}
        aria-label="Next slide"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-lg ${
          canGoNext
            ? "cursor-pointer text-slate-600 hover:bg-slate-100"
            : "text-slate-300"
        }`}
      >
        ›
      </button>

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
