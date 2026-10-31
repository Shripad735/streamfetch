import Badge from "./ui/Badge";
import Icon from "./ui/Icon";
import { cn } from "../lib/cn";
import { statusLabel, statusTone } from "../lib/app-formatters";

const TONE_TO_BADGE = {
  success: "success",
  info: "info",
  error: "error",
  warning: "warning",
  muted: "muted"
};

function formatDayLabel(date) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function groupByDay(entries) {
  const groups = [];

  entries.forEach((item) => {
    const date = new Date(item.updatedAt || item.createdAt || Date.now());
    const key = date.toDateString();
    const last = groups[groups.length - 1];

    if (last && last.key === key) {
      last.items.push(item);
      return;
    }

    groups.push({ key, label: formatDayLabel(date), items: [item] });
  });

  return groups;
}

function HistoryRow({ item, selected, onSelect, onOpenFolder }) {
  const date = new Date(item.updatedAt || item.createdAt || Date.now());
  const meta = [
    item.mode === "audio" ? "Audio MP3" : `Video ${item.quality || "best"}`,
    date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  ].join(" · ");

  return (
    <article
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={() => onSelect(item.id)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onSelect(item.id);
      }}
      className={cn(
        "cursor-pointer rounded-xl border p-2.5 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-app-accent/30",
        selected
          ? "border-app-accent/40 bg-app-accent/5"
          : "border-app-border bg-app-bg hover:border-app-borderStrong hover:bg-app-cardMuted"
      )}
    >
      <div className="flex items-start gap-2.5">
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-10 w-16 shrink-0 rounded-md bg-app-cardMuted object-cover"
          />
        ) : (
          <span className="grid h-10 w-16 shrink-0 place-items-center rounded-md bg-app-cardMuted text-app-muted">
            <Icon name={item.mode === "audio" ? "music" : "film"} className="h-4 w-4" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="line-clamp-2 text-sm font-medium leading-5 text-app-text">{item.title || "Untitled"}</p>
            <Badge variant={TONE_TO_BADGE[statusTone(item.status)]}>{statusLabel(item.status)}</Badge>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-app-muted">{meta}</p>
          <div className="mt-1 flex items-center gap-1">
            <p
              className="min-w-0 flex-1 truncate text-[11px] text-app-muted"
              title={item.outputPath || item.outputFolder}
            >
              {item.outputPath || item.outputFolder}
            </p>
            {item.outputPath && (
              <button
                type="button"
                title="Open folder"
                aria-label="Open folder"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenFolder?.(item.outputPath);
                }}
                className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-app-muted transition-colors hover:bg-app-card hover:text-app-text"
              >
                <Icon name="folder" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function HistoryList({ entries, onSelect, onOpenFolder, selectedJobId = "" }) {
  const groups = groupByDay(entries);

  if (entries.length === 0) {
    return (
      <div className="grid place-items-center rounded-xl border border-dashed border-app-border px-4 py-10 text-center">
        <p className="text-sm text-app-muted">Nothing here yet. Finished, failed and canceled jobs land here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <section key={group.key}>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-app-muted">{group.label}</h4>
          <div className="space-y-2">
            {group.items.map((item) => (
              <HistoryRow
                key={item.id}
                item={item}
                selected={selectedJobId === item.id}
                onSelect={onSelect}
                onOpenFolder={onOpenFolder}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default HistoryList;
