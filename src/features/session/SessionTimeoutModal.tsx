import { useId, useRef } from "react";
import { Modal } from "@/components/ui/Modal";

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
  const bodyId = useId();

  return (
    <Modal
      open={open}
      title="Session expiring"
      onClose={onStay}
      role="alertdialog"
      describedBy={bodyId}
      initialFocusRef={stayBtnRef}
      closeLabel="Dismiss warning and stay signed in"
    >
      <div id={bodyId}>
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
    </Modal>
  );
}
