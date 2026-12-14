import { Dropdown } from "@/components/ui/Dropdown";

interface EventFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
  locations: string[];
}

export function EventFilters({
  search,
  onSearchChange,
  location,
  onLocationChange,
  locations,
}: EventFiltersProps) {
  const locationOptions = locations.map((value) => ({ label: value, value }));
  const hasFilters = Boolean(search || location);

  return (
    <div className="flex flex-wrap items-end gap-4">
      {/* E2: label associated with input via htmlFor */}
      <div className="flex flex-col gap-1">
        <label htmlFor="event-search" className="text-xs font-medium text-slate-500">
          Search
        </label>
        <input
          id="event-search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search events"
          className="w-64 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400"
        />
      </div>

      {/* E1: location filter uses accessible Dropdown component */}
      <div className="flex flex-col gap-1">
        <span id="location-label" className="text-xs font-medium text-slate-500">
          Location
        </span>
        <Dropdown
          options={locationOptions}
          value={location}
          onChange={onLocationChange}
          placeholder="All locations"
          aria-labelledby="location-label"
        />
      </div>

      {/* E3: real button with descriptive name instead of icon-only span.
          Always rendered so focus isn't lost to <body> after clearing. */}
      <button
        type="button"
        aria-disabled={!hasFilters}
        onClick={() => {
          if (!hasFilters) return;
          onSearchChange("");
          onLocationChange("");
        }}
        className={`pb-2 text-sm ${
          hasFilters
            ? "text-slate-400 hover:text-slate-600"
            : "cursor-not-allowed text-slate-300"
        }`}
        aria-label="Clear all filters"
      >
        Clear filters
      </button>
    </div>
  );
}
