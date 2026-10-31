import { useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import ScrollArea from "../ui/ScrollArea";
import DownloadCard from "../DownloadCard";
import LogPanel from "../LogPanel";
import PathActions from "../PathActions";
import ConfirmDialog from "../dialogs/ConfirmDialog";
import { statusLabel, statusTone } from "../../lib/app-formatters";

const TONE_TO_BADGE = {
  success: "success",
  info: "info",
  error: "error",
  warning: "warning",
  muted: "muted"
};

function SectionHeader({ title, count, children }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold text-app-text">{title}</h3>
        <Badge variant="muted">{count}</Badge>
      </div>
      {children}
    </div>
  );
}

function QueueView({
  jobs,
  activeJobs,
  selectedJob,
  selectedJobId,
  setSelectedJobId,
  onPause,
  onResume,
  onCancel,
  onClearFinished,
  onOpenFolder
}) {
  const queuedJobs = activeJobs.filter((job) => job.status === "queued");
  const inProgressJobs = activeJobs.filter((job) => ["downloading", "retrying", "paused"].includes(job.status));
  const finishedJobs = jobs.filter((job) => ["completed", "failed", "canceled"].includes(job.status)).slice(0, 12);
  const finishedCount = jobs.filter((job) => ["completed", "failed", "canceled"].includes(job.status)).length;
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  return (
    <div className="grid h-full min-h-0 gap-4 p-4 md:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.3fr)] md:p-6">
      <Card className="flex min-h-0 flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-app-border px-4 py-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-app-text">Queue</h2>
            <p className="mt-0.5 text-xs text-app-muted">
              {inProgressJobs.length} active · {queuedJobs.length} waiting · {finishedCount} finished
            </p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setConfirmClearOpen(true)}
            disabled={finishedCount === 0}
          >
            <Icon name="trash" className="h-3.5 w-3.5" />
            Clear
          </Button>
        </div>

        <ScrollArea className="min-h-0 flex-1 px-4 py-4">
          <div className="space-y-6">
            <section>
              <SectionHeader title="In progress" count={inProgressJobs.length} />
              <div className="space-y-3">
                {inProgressJobs.length === 0 && <p className="text-sm text-app-muted">Nothing downloading right now.</p>}
                {inProgressJobs.map((job) => (
                  <DownloadCard
                    key={job.id}
                    job={job}
                    selected={selectedJobId === job.id}
                    onSelect={setSelectedJobId}
                    onPause={onPause}
                    onResume={onResume}
                    onCancel={onCancel}
                    onOpenFolder={onOpenFolder}
                  />
                ))}
              </div>
            </section>

            <section>
              <SectionHeader title="Queued next" count={queuedJobs.length} />
              <div className="space-y-3">
                {queuedJobs.length === 0 && <p className="text-sm text-app-muted">The queue is empty.</p>}
                {queuedJobs.map((job) => (
                  <DownloadCard
                    key={job.id}
                    job={job}
                    selected={selectedJobId === job.id}
                    onSelect={setSelectedJobId}
                    onPause={onPause}
                    onResume={onResume}
                    onCancel={onCancel}
                    onOpenFolder={onOpenFolder}
                  />
                ))}
              </div>
            </section>

            <section>
              <SectionHeader title="Recently finished" count={finishedJobs.length} />
              <div className="space-y-2">
                {finishedJobs.length === 0 && <p className="text-sm text-app-muted">Nothing has finished yet.</p>}
                {finishedJobs.map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => setSelectedJobId(job.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-app-cardMuted"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-app-text">{job.title || "Untitled"}</p>
                      <p className="mt-0.5 truncate text-xs text-app-muted">{job.outputFolder}</p>
                    </div>
                    <Badge variant={TONE_TO_BADGE[statusTone(job.status)]}>{statusLabel(job.status)}</Badge>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </ScrollArea>
      </Card>

      <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4">
        <Card className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-app-muted">Selected job</p>
              <h2 className="mt-1.5 line-clamp-2 font-display text-lg font-semibold text-app-text">
                {selectedJob?.title || "Pick a job"}
              </h2>
              <p className="mt-1 truncate text-xs text-app-muted" title={selectedJob?.outputFolder || ""}>
                {selectedJob
                  ? `Output folder: ${selectedJob.outputFolder}`
                  : "Logs, speed and recovery controls appear for the selected item."}
              </p>
            </div>
            {selectedJob && (
              <div className="flex flex-wrap gap-1.5">
                <Badge variant={TONE_TO_BADGE[statusTone(selectedJob.status)]}>
                  {statusLabel(selectedJob.status)}
                </Badge>
                <Badge variant="info">{Number(selectedJob.progress || 0).toFixed(1)}%</Badge>
                {selectedJob.speed && <Badge variant="muted">{selectedJob.speed}</Badge>}
                {selectedJob.eta && <Badge variant="muted">ETA {selectedJob.eta}</Badge>}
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
        message={`This removes ${finishedCount} finished ${
          finishedCount === 1 ? "job" : "jobs"
        } and their logs from the queue and history. Files already downloaded stay on disk.`}
        confirmLabel="Clear finished"
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearFinished();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}

export default QueueView;
