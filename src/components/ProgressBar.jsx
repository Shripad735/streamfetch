import { cn } from "../lib/cn";

const TONE_CLASSES = {
  info: "bg-app-accent",
  success: "bg-app-successText",
  warning: "bg-app-warningText",
  error: "bg-app-dangerText",
  muted: "bg-app-borderStrong"
};

function ProgressBar({ value, label, tone = "info", indeterminate = false }) {
  const safeValue = Math.max(0, Math.min(100, Number(value || 0)));

  return (
    <section
      className="flex w-full flex-col gap-2"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : Math.round(safeValue)}
      aria-label={label || "Download progress"}
    >
      {label && <div className="text-xs font-medium text-app-muted">{label}</div>}
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-app-subtleBg">
        {indeterminate ? (
          <div className="absolute inset-y-0 left-0 w-1/3 animate-pulse rounded-full bg-app-accent/70" />
        ) : (
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-300 ease-out",
              TONE_CLASSES[tone] || TONE_CLASSES.info
            )}
            style={{ width: `${safeValue}%` }}
          />
        )}
      </div>
    </section>
  );
}

export default ProgressBar;
