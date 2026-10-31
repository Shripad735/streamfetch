import { useMemo, useState } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import ScrollArea from "../ui/ScrollArea";
import HistoryList from "../HistoryList";
import LogPanel from "../LogPanel";
import PathActions from "../PathActions";
import ConfirmDialog from "../dialogs/ConfirmDialog";
import { cn } from "../../lib/cn";
import { statusLabel, statusTone } from "../../lib/app-formatters";

const TONE_TO_BADGE = {
  success: "success",
  info: "info",
  error: "error",
  warning: "warning",
  muted: "muted"
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "failed", label: "Failed" },
  { id: "canceled", label: "Canceled" }
];

function HistoryView({
  historyJobs,
  historyQuery,
  setHistoryQuery,
  selectedJob,
  selectedJobId,
  onSelect,
  onClear,
  onOpenFolder,
  onRetry
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const counts = useMemo(() => {
    return historyJobs.reduce(
      (accumulator, job) => {
        accumulator.all += 1;
        if (accumulator[job.status] !== undefined) accumulator[job.status] += 1;
        return accumulator;
      },
      { all: 0, completed: 0, failed: 0, canceled: 0 }
    );
  }, [historyJobs]);

  const filteredHistory = useMemo(() => {
    const query = historyQuery.trim().toLowerCase();

    return historyJobs.filter((job) => {
      if (statusFilter !== "all" && job.status !== statusFilter) return false;
      if (!query) return true;
      const haystack = [job.title, job.outputFolder, job.outputPath, job.mode, job.status].join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }, [historyJobs, historyQuery, statusFilter]);

  const canRetry = selectedJob && ["failed", "canceled", "paused"].includes(selectedJob.status);

  return (
    <div className="grid h-full min-h-0 gap-4 p-4 md:grid-cols-[minmax(340px,0.95fr)_minmax(0,1.25fr)] md:p-6">
      <Card className="flex min-h-0 flex-col overflow-hidden">
        <div className="border-b border-app-border px-4 py-3.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-app-text">History</h2>
              <p className="mt-0.5 text-xs text-app-muted">
                {counts.completed} completed · {counts.failed} failed · {counts.canceled} canceled
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmClearOpen(true)}
              disabled={historyJobs.length === 0}
            >
              <Icon name="trash" className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>

          <div className="mt-3">
            <Input
              id="history-search"
              value={historyQuery}
              onChange={(event) => setHistoryQuery(event.target.value)}
              placeholder="Search title, folder or path..."
              aria-label="Search history"
            />
          </div>

          <div className="mt-2 flex flex-wrap gap-1">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setStatusFilter(filter.id)}
                aria-pressed={statusFilter === filter.id}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                  statusFilter === filter.id
                    ? "bg-app-accent text-white"
                    : "bg-app-cardMuted text-app-muted hover:text-app-text"
                )}
              >
                {filter.label}
                <span className={cn("ml-1.5 tabular-nums", statusFilter === filter.id ? "opacity-80" : "opacity-60")}>
                  {counts[filter.id]}
                </span>
              </button>
            ))}
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1 px-4 py-4">
          <HistoryList
            entries={filteredHistory}
            onSelect={onSelect}
            onOpenFolder={onOpenFolder}
            selectedJobId={selectedJobId}
          />
        </ScrollArea>
      </Card>

      <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4">
        <Card className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-app-muted">Details</p>
              <h2 className="mt-1.5 line-clamp-2 font-display text-lg font-semibold text-app-text">
                {selectedJob?.title || "Pick a finished job"}
              </h2>
              <p className="mt-1 text-xs text-app-muted">
                {selectedJob
                  ? `${selectedJob.mode === "audio" ? "Audio MP3" : `Video ${selectedJob.quality || "best"}`} · ${new Date(
                      selectedJob.updatedAt || selectedJob.createdAt || Date.now()
                    ).toLocaleString()}`
                  : "Select an item to read its logs and reopen the file."}
              </p>
            </div>

            {selectedJob && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant={TONE_TO_BADGE[statusTone(selectedJob.status)]}>{statusLabel(selectedJob.status)}</Badge>
                {canRetry && (
                  <Button size="sm" variant="secondary" onClick={() => onRetry?.(selectedJob.id)}>
                    <Icon name="refresh" className="h-3.5 w-3.5" />
                    Retry
                  </Button>
                )}
              </div>
            )}
          </div>

          {selectedJob?.outputPath && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-app-border bg-app-cardMuted px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-xs text-app-muted" title={selectedJob.outputPath}>
                {selectedJob.outputPath}
              </span>
              <PathActions path={selectedJob.outputPath} onOpenFolder={onOpenFolder} compact />
            </div>
          )}
        </Card>

        <LogPanel
          title={selectedJob ? `Logs | ${selectedJob.title}` : "Logs"}
          lines={selectedJob?.logs || []}
          suggestedFileName={`${(selectedJob?.title || "streamfetch").slice(0, 60)}.log`}
        />
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear finished jobs?"
        message={`This removes ${historyJobs.length} finished ${
          historyJobs.length === 1 ? "job" : "jobs"
        } and their logs from the queue and history. Files already downloaded stay on disk.`}
        confirmLabel="Clear history"
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClear?.();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}

export default HistoryView;
