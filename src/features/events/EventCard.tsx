import type { EventItem } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";

interface EventCardProps {
  event: EventItem;
  onOpen?: (eventId: string) => void;
  onDismiss?: (eventId: string) => void;
  badge?: string;
}

/**
 * Accessible event card.
 * - When clickable, renders as an <a> element for proper link semantics (D4 / E4)
 * - Image has descriptive alt text (G6)
 * - Dismiss button is a real button with accessible name (D5)
 */
export function EventCard({ event, onOpen, onDismiss, badge }: EventCardProps) {
  const clickable = typeof onOpen === "function";

  return (
    <div
      tabIndex={clickable ? undefined : 0}
      className={`relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-shadow ${
        clickable
          ? "has-[:focus-visible]:shadow-[0_0_0_3px_#6d28d9]"
          : "focus-visible:outline focus-visible:outline-4 focus-visible:outline-black outline-offset-2"
      }`}
    >
      {onDismiss && (
        /* D5: dismiss button is already a real button; ensure it doesn't propagate to parent */
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss(event.id);
          }}
          aria-label={`Remove ${event.name} from my events`}
          className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/60 text-white hover:bg-slate-900/80"
        >
          ×
        </button>
      )}
      {/* G4: make the whole card keyboard-operable when clickable */}
      {clickable ? (
        <a
          href={`/events/${event.id}`}
          onKeyDown={(e) => {
            // Links natively ignore Space (it scrolls the page); open details like a button would.
            if (e.key === " ") {
              e.preventDefault();
              onOpen(event.id);
            }
          }}
          className="flex flex-1 flex-col gap-2 rounded-lg p-4 transition-shadow"
        >
          <img
            src={event.image}
            alt={`${event.name} event poster`}
            className="h-36 w-full object-cover"
          />
          {badge && (
            <span className="absolute left-2 top-2 rounded bg-brand-500 px-2 py-0.5 text-xs font-medium text-white">
              {badge}
            </span>
          )}
          <div className="text-base font-semibold text-slate-800">
            {event.name}
          </div>
          <div className="text-xs text-slate-400">{event.location}</div>
          <div className="text-xs text-slate-500">
            {formatDate(event.startDateTime)}
          </div>
          <div className="mt-auto pt-2 text-sm font-medium text-brand-600">
            {formatCurrency(event.price)}
          </div>
        </a>
      ) : (
        <>
          <img
            src={event.image}
            alt={event.name ? `${event.name} event poster` : ""}
            className="h-36 w-full object-cover"
          />
          {badge && (
            <span className="absolute left-2 top-2 rounded bg-brand-500 px-2 py-0.5 text-xs font-medium text-white">
              {badge}
            </span>
          )}
          <div className="flex flex-1 flex-col gap-2 p-4">
            <div className="text-base font-semibold text-slate-800">
              {event.name}
            </div>
            <div className="text-xs text-slate-400">{event.location}</div>
            <div className="text-xs text-slate-500">
              {formatDate(event.startDateTime)}
            </div>
            <div className="mt-auto pt-2 text-sm font-medium text-brand-600">
              {formatCurrency(event.price)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
