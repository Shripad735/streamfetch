import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Icon from "./ui/Icon";
import ProgressBar from "./ProgressBar";
import PathActions from "./PathActions";
import { cn } from "../lib/cn";
import { statusLabel, statusTone } from "../lib/app-formatters";

const TONE_TO_BADGE = {
  success: "success",
  info: "info",
  error: "error",
  warning: "warning",
  muted: "muted"
};

function DownloadCard({ job, selected, onSelect, onPause, onResume, onCancel, onOpenFolder }) {
  const progress = Math.max(0, Math.min(100, Number(job.progress || 0)));
  const status = job.status || "queued";
  const clipSummary =
    job.clipEnabled && job.clipStart && job.clipEnd ? ` · clip ${job.clipStart} to ${job.clipEnd}` : "";
  const turboEnabled = Number(job.concurrentFragments || 1) > 1;
  const canPause = status === "downloading" || status === "queued";
  const canResume = status === "paused" || status === "failed" || status === "canceled";
  const canCancel = status === "downloading" || status === "queued" || status === "paused" || status === "retrying";

  return (
    <Card
      as="article"
      onClick={() => onSelect(job.id)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onSelect(job.id);
      }}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      className={cn(
        "cursor-pointer p-4 transition-colors duration-150 hover:border-app-borderStrong hover:bg-app-cardMuted focus-visible:ring-2 focus-visible:ring-app-accent/30",
        selected && "border-app-accent/35 ring-2 ring-app-accent/15"
      )}
    >
      <header className="mb-2 flex items-start justify-between gap-3">
        <h4 className="line-clamp-2 font-display text-sm font-semibold text-app-text" title={job.title}>
          {job.title || "Untitled"}
        </h4>
        <Badge variant={TONE_TO_BADGE[statusTone(status)]}>{(job.phase === "merging" ? "Merging" : "") || statusLabel(status)}</Badge>
      </header>

      <p className="mb-3 truncate text-xs text-app-muted">
        {job.mode === "audio" ? "Audio MP3" : `Video ${job.quality || "best"}`}
        {clipSummary}
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge variant="info">{progress.toFixed(1)}%</Badge>
        {job.speed && <Badge variant="muted">{job.speed}</Badge>}
        {job.eta && <Badge variant="muted">ETA {job.eta}</Badge>}
        {job.sizeLabel && <Badge variant="muted">{job.sizeLabel}</Badge>}
        {Number(job.trackIndex || 0) > 1 && <Badge variant="muted">Track {job.trackIndex}</Badge>}
        {turboEnabled && <Badge variant="warning">Turbo x{job.concurrentFragments}</Badge>}
      </div>

      <ProgressBar value={progress} tone={statusTone(status)} indeterminate={job.phase === "merging"} />

      {status === "completed" && (
        <PathActions path={job.outputPath} onOpenFolder={onOpenFolder} className="mt-3" compact />
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Button size="sm" variant="secondary" onClick={(event) => { event.stopPropagation(); onPause(job.id); }} disabled={!canPause}>
          <Icon name="minimize" className="h-3.5 w-3.5" />
          Pause
        </Button>
        <Button size="sm" variant="secondary" onClick={(event) => { event.stopPropagation(); onResume(job.id); }} disabled={!canResume}>
          <Icon name="refresh" className="h-3.5 w-3.5" />
          Resume
        </Button>
        <Button size="sm" variant="danger" onClick={(event) => { event.stopPropagation(); onCancel(job.id); }} disabled={!canCancel}>
          <Icon name="close" className="h-3.5 w-3.5" />
          Cancel
        </Button>
      </div>
    </Card>
  );
}

export default DownloadCard;
