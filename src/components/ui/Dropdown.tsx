import { useEffect, useRef, useState, KeyboardEvent } from "react";

export interface DropdownOption<T extends string> {
  label: string;
  value: T;
}

interface DropdownProps<T extends string> {
  options: DropdownOption<T>[];
  value: T | "";
  onChange: (value: T) => void;
  placeholder?: string;
  ariaLabelledBy?: string;
}

/**
 * Accessible custom dropdown (WCAG 2.1.1 / 4.1.2).
 * - Opens/closes on Enter, Space, ArrowDown, Escape
 * - Arrow keys navigate items
 * - Click outside closes
 */
export function Dropdown<T extends string>({
  options,
  value,
  onChange,
  placeholder = "Select…",
  ariaLabelledBy,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const openList = () => {
    const idx = options.findIndex((o) => o.value === value);
    setHighlightedIndex(idx >= 0 ? idx : 0);
    setOpen(true);
  };

  const closeList = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  // Move DOM focus to the highlighted option so Enter/Space act on it.
  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.children[highlightedIndex];
    if (item instanceof HTMLElement) item.focus();
  }, [open, highlightedIndex]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: Event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleSelect = (next: T) => {
    onChange(next);
    closeList(true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      openList();
    } else if (e.key === "Escape") {
      setOpen(false);
      triggerRef.current?.blur();
    }
  };

  const handleItemKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelect(options[highlightedIndex].value);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeList(true);
    } else if (e.key === "Tab") {
      // Return focus to the trigger so the native Tab continues from there.
      closeList(true);
    }
  };

  const selected = options.find((option) => option.value === value);

  return (
    <div ref={containerRef} className="relative w-56">
      {/* E1: real button to open/close instead of div+onClick */}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={ariaLabelledBy}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className="flex w-full cursor-pointer items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
      >
        <span className={selected ? "" : "text-slate-400"}>
          {selected ? selected.label : placeholder}
        </span>
        <span className="text-slate-400" aria-hidden="true">▾</span>
      </button>

      {open && (
        <ul
          ref={listRef}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              tabIndex={index === highlightedIndex ? 0 : -1}
              onClick={() => handleSelect(option.value)}
              onMouseEnter={() => setHighlightedIndex(index)}
              className={`cursor-pointer px-3 py-2 text-sm text-slate-700 ${
                index === highlightedIndex
                  ? "bg-brand-50 font-medium"
                  : "hover:bg-brand-50"
              }`}
              onKeyDown={handleItemKeyDown}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
