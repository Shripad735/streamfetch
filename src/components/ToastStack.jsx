import Icon from "./ui/Icon";
import { cn } from "../lib/cn";

const TONE_BORDER = {
  error: "border-app-dangerBorder",
  warn: "border-app-warningBorder",
  success: "border-app-successBorder",
  info: "border-app-infoBorder"
};

const TONE_ICON = {
  error: "alert",
  warn: "alert",
  success: "check",
  info: "eye"
};

const TONE_TEXT = {
  error: "text-app-dangerText",
  warn: "text-app-warningText",
  success: "text-app-successText",
  info: "text-app-infoText"
};

function ToastStack({ toasts, onDismiss }) {
  return (
    <section
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <article
          key={toast.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-xl border bg-app-card p-3 shadow-card",
            TONE_BORDER[toast.type] || "border-app-border"
          )}
        >
          <span className={cn("mt-0.5 shrink-0", TONE_TEXT[toast.type] || "text-app-muted")}>
            <Icon name={TONE_ICON[toast.type] || "eye"} className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-app-text">{toast.title}</h4>
            {toast.message && <p className="mt-0.5 break-words text-xs text-app-muted">{toast.message}</p>}
            {toast.actionLabel && typeof toast.onAction === "function" && (
              <button
                type="button"
                className="mt-2 inline-flex h-7 items-center justify-center rounded-lg border border-app-border bg-app-cardMuted px-2.5 text-[11px] font-semibold text-app-text transition-colors duration-150 hover:border-app-accent/40 hover:text-app-accent"
                onClick={() => toast.onAction()}
              >
                {toast.actionLabel}
              </button>
            )}
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
            className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-app-muted transition-colors duration-150 hover:bg-app-cardMuted hover:text-app-text"
          >
            <Icon name="close" className="h-3.5 w-3.5" />
          </button>
        </article>
      ))}
    </section>
  );
}

export default ToastStack;
