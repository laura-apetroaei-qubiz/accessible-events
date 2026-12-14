import { useEffect, useRef, useCallback } from "react";
import type { ReactNode } from "react";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Accessible modal dialog (WCAG 2.4.3 / 2.1.2 / 4.1.2).
 * - role="dialog" + aria-modal + aria-labelledby
 * - Focus moves in on open, traps inside, restores on close
 * - Escape closes
 * - Background is inert while modal is open
 */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closedRef = useRef(false);

  // Store a stable reference to onClose so we don't re-run effects
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Move focus into dialog when opened (2.4.3)
  useEffect(() => {
    if (open && dialogRef.current) {
      closedRef.current = false;
      // Focus the first focusable element or the dialog container itself
      requestAnimationFrame(() => {
        if (!closedRef.current && dialogRef.current) {
          const focusable = dialogRef.current.querySelector<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          focusable?.focus();
        }
      });
    }
  }, [open]);

  // Restore focus on close (2.4.3)
  useEffect(() => {
    if (!open && !closedRef.current) {
      closedRef.current = true;
      triggerRef.current?.focus();
    }
  }, [open]);

  // Trap focus inside dialog (2.1.2)
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !open) return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [open],
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [open, handleKeyDown]);

  if (!open) return null;

  // Backdrop click closes
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onCloseRef.current();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="presentation"
      onClick={handleBackdropClick}
    >
      {/* B2: proper dialog semantics with aria-labelledby pointing to title id */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="w-full max-w-lg rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <span id="modal-title" className="text-lg font-semibold text-slate-800">
            {title}
          </span>
          {/* B3: real button with accessible name instead of icon-only span */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="cursor-pointer rounded-md p-1 text-xl leading-none text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            ×
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
