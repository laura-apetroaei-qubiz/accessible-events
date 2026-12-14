import { useEffect, useRef, useCallback } from "react";

interface SessionTimeoutModalProps {
  open: boolean;
  secondsLeft: number;
  onStay: () => void;
  onLogout: () => void;
}

/**
 * Accessible session timeout warning modal (WCAG 2.1.2 / 2.4.3 / 4.1.2).
 * - Uses role="alertdialog" with aria-modal + aria-describedby
 * - Focus moves to "Stay signed in" button on open (ST3)
 * - Focus is trapped inside the dialog (2.1.2)
 * - Escape closes via stay-logged-in action (2.4.3)
 * - Buttons are real <button> elements (ST5)
 * - Countdown has role="timer" (ST4)
 */
export function SessionTimeoutModal({
  open,
  secondsLeft,
  onStay,
  onLogout,
}: SessionTimeoutModalProps) {
  const stayBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // ST3: move focus to "Stay signed in" button when modal opens
  useEffect(() => {
    if (open && stayBtnRef.current) {
      stayBtnRef.current.focus();
    }
  }, [open]);

  // Trap focus inside dialog (2.1.2)
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onStay();
        return;
      }
      if (e.key !== "Tab" || !open) return;
      const dialogEl = dialogRef.current;
      if (!dialogEl) return;
      const focusable = dialogEl.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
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
    [open, onStay],
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [open, handleKeyDown]);

  // Backdrop click → stay logged in
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onStay();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="presentation"
      onClick={handleBackdropClick}
    >
      {/* ST3: alertdialog semantics instead of plain div/modal */}
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-timeout-title"
        aria-describedby="session-timeout-body"
        tabIndex={-1}
        className="w-full max-w-lg rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <span id="session-timeout-title" className="text-lg font-semibold text-slate-800">
            Session expiring
          </span>
          {/* Allow closing via Escape or this button */}
          <button
            type="button"
            onClick={onStay}
            aria-label="Dismiss warning and stay signed in"
            className="rounded-md p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            ×
          </button>
        </div>
        <div id="session-timeout-body" className="px-5 py-4">
          <div className="flex flex-col gap-4">
            <p className="text-slate-700">
              You have been inactive. For your security, you will be automatically
              signed out in:
            </p>

            {/* ST4: role="timer" for the countdown */}
            <div
              role="timer"
              aria-label={`${secondsLeft} seconds remaining`}
              className="text-center text-3xl font-bold text-red-600"
            >
              {secondsLeft}s
            </div>

            <p className="text-sm text-slate-500">
              Click below to stay signed in, or log out now.
            </p>

            <div className="flex justify-end gap-2">
              {/* ST5: real buttons instead of spans */}
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 text-sm text-slate-500 hover:text-slate-700"
              >
                Log out now
              </button>

              <button
                ref={stayBtnRef}
                type="button"
                onClick={onStay}
                className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
              >
                Stay signed in
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
