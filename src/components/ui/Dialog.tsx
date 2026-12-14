import { useLayoutEffect, useRef } from "react";
import type { DialogHTMLAttributes, RefObject } from "react";

interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "onClose"> {
  open: boolean;
  onClose: () => void;
  initialFocusRef?: RefObject<HTMLElement>;
}

const activeDialogs: HTMLDialogElement[] = [];

function getTabStops(dialog: HTMLDialogElement) {
  return Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]',
    ),
  ).filter((element) => {
    if (element.tabIndex < 0 || element.matches(':disabled, input[type="hidden"]') || element.closest("[hidden], [inert]")) {
      return false;
    }
    for (let node: HTMLElement | null = element; node && node !== dialog; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
    }
    return true;
  }).sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

/** Native modality makes the background inert, including for assistive technology. */
export function Dialog({ open, onClose, initialFocusRef, children, ...props }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    activeDialogs.push(dialog);
    const isTopmost = () => activeDialogs[activeDialogs.length - 1] === dialog;
    const focusInside = () => {
      const target = initialFocusRef?.current;
      const stops = getTabStops(dialog);
      (target && stops.includes(target)
        ? target
        : stops[0] ?? dialog).focus();
    };
    focusInside();

    const containFocus = (event: FocusEvent) => {
      if (isTopmost() && event.target instanceof Node && !dialog.contains(event.target)) {
        focusInside();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isTopmost()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
      }
      if (event.key !== "Tab") return;
      const stops = getTabStops(dialog);
      const first = stops[0] ?? dialog;
      const last = stops[stops.length - 1] ?? dialog;
      const activeElement = document.activeElement;
      // Elements focusable without being in `stops` (e.g. Chrome's keyboard-focusable
      // scroll containers) keep native Tab order instead of being bounced to the start.
      const isUntrackedInside = activeElement instanceof HTMLElement &&
        activeElement !== dialog && dialog.contains(activeElement) && !stops.includes(activeElement);
      if (isUntrackedInside) return;
      if (!stops.length || !(activeElement instanceof HTMLElement) || !stops.includes(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("focusin", containFocus);
    document.addEventListener("keydown", handleKeyDown, true);
    const observer = new MutationObserver(() => {
      if (isTopmost() && (!dialog.contains(document.activeElement) ||
          document.activeElement?.matches(":disabled, [hidden]"))) {
        focusInside();
      }
    });
    observer.observe(dialog, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden", "style", "class", "tabindex", "inert"],
    });
    return () => {
      const wasTopmost = isTopmost();
      activeDialogs.splice(activeDialogs.indexOf(dialog), 1);
      document.removeEventListener("focusin", containFocus);
      document.removeEventListener("keydown", handleKeyDown, true);
      observer.disconnect();
      dialog.close();
      if (wasTopmost && trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [open, initialFocusRef]);

  if (!open) return null;

  return (
    <dialog
      {...props}
      ref={dialogRef}
      tabIndex={-1}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        onCloseRef.current();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) {
          onCloseRef.current();
        }
      }}
    >
      {children}
    </dialog>
  );
}
