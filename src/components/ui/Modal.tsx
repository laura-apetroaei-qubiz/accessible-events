import { useId } from "react";
import type { ReactNode, RefObject } from "react";
import { Dialog } from "./Dialog";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  role?: "dialog" | "alertdialog";
  describedBy?: string;
  initialFocusRef?: RefObject<HTMLElement>;
  closeLabel?: string;
}

export function Modal({
  open, title, onClose, children, role = "dialog", describedBy,
  initialFocusRef, closeLabel = "Close dialog",
}: ModalProps) {
  const titleId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      initialFocusRef={initialFocusRef}
      className="m-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 id={titleId} className="text-lg font-semibold text-slate-800">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="cursor-pointer rounded-md p-1 text-xl leading-none text-slate-400 hover:text-slate-600 hover:bg-slate-100"
        >
          ×
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
    </Dialog>
  );
}
