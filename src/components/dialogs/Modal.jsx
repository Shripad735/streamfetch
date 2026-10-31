import { useEffect, useRef } from "react";
import Icon from "../ui/Icon";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Modal({ title, children, footer, width = "max-w-lg", onClose }) {
  const cardRef = useRef(null);
  const previouslyFocused = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    previouslyFocused.current = document.activeElement;
    const node = cardRef.current;
    const focusable = node?.querySelectorAll(FOCUSABLE_SELECTOR);
    const firstFocusable = focusable && focusable.length > 0 ? focusable[0] : null;

    if (firstFocusable) {
      firstFocusable.focus();
    } else {
      node?.focus?.();
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && onCloseRef.current) {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || !node) return;

      const items = node.querySelectorAll(FOCUSABLE_SELECTOR);
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      previouslyFocused.current?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && onCloseRef.current) {
          onCloseRef.current();
        }
      }}
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
        tabIndex={-1}
        className={`flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-2xl border border-app-border bg-app-card p-5 shadow-card focus:outline-none`}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-app-text">{title}</h3>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="-mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-app-muted transition-colors hover:bg-app-cardMuted hover:text-app-text"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-auto">{children}</div>
        {footer && <div className="mt-4 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export default Modal;
