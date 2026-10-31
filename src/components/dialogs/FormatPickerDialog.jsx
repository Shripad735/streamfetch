import { useMemo } from "react";
import Modal from "../dialogs/Modal";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import { cn } from "../../lib/cn";
import { formatBytesShort, formatCodecLabel, formatResolutionLabel } from "../../lib/app-formatters";

const MAX_ROWS_PER_GROUP = 40;

function buildSelector(format, kind) {
  if (kind === "video-only") return `${format.formatId}+ba`;
  return format.formatId;
}

function buildGroups(formats, mode, hasFfmpeg) {
  const list = Array.isArray(formats) ? formats : [];

  if (mode === "audio") {
    const audioOnly = list
      .filter((item) => item.hasAudio && !item.hasVideo)
      .sort((a, b) => Number(b.abr || b.tbr || 0) - Number(a.abr || a.tbr || 0))
      .slice(0, MAX_ROWS_PER_GROUP)
      .map((item) => ({ format: item, kind: "audio", selectable: true }));

    return [{ id: "audio", title: "Audio tracks", note: "Will be converted to MP3.", rows: audioOnly }];
  }

  const av = list
    .filter((item) => item.hasVideo && item.hasAudio)
    .sort((a, b) => Number(b.height || 0) - Number(a.height || 0) || Number(b.tbr || 0) - Number(a.tbr || 0))
    .slice(0, MAX_ROWS_PER_GROUP)
    .map((item) => ({ format: item, kind: "av", selectable: true }));

  const videoOnly = list
    .filter((item) => item.hasVideo && !item.hasAudio)
    .sort((a, b) => Number(b.height || 0) - Number(a.height || 0) || Number(b.tbr || 0) - Number(a.tbr || 0))
    .slice(0, MAX_ROWS_PER_GROUP)
    .map((item) => ({ format: item, kind: "video-only", selectable: hasFfmpeg }));

  return [
    { id: "av", title: "Video + audio", note: "Ready to play, no merging needed.", rows: av },
    {
      id: "video-only",
      title: "Video only",
      note: hasFfmpeg
        ? "Merged with the best audio track by FFmpeg."
        : "Requires FFmpeg, which was not found on this machine.",
      rows: videoOnly
    }
  ];
}

function FormatRow({ row, selected, onSelect }) {
  const { format, kind, selectable } = row;
  const selector = buildSelector(format, kind);
  const size = formatBytesShort(format.sizeBytes);
  const bitrate = format.tbr ? `${Math.round(Number(format.tbr))} kbps` : "";
  const secondary = [format.fps ? `${format.fps} fps` : "", formatCodecLabel(format), format.ext?.toUpperCase() || ""]
    .filter(Boolean)
    .join(" · ");

  return (
    <button
      type="button"
      disabled={!selectable}
      onClick={() => selectable && onSelect(selector)}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150",
        selected
          ? "border-app-accent/45 bg-app-accent/5"
          : "border-app-border bg-app-bg hover:border-app-borderStrong hover:bg-app-cardMuted",
        !selectable && "cursor-not-allowed opacity-45"
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          className={cn(
            "grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[10px] font-semibold leading-none",
            kind === "audio" ? "bg-app-infoBg text-app-infoText" : "bg-app-cardMuted text-app-text"
          )}
        >
          {kind === "audio" ? <Icon name="music" className="h-3.5 w-3.5" /> : format.height || "?"}
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className="text-sm font-semibold text-app-text">{formatResolutionLabel(format)}</span>
            {kind === "video-only" && <Badge variant="muted">+ audio</Badge>}
            {selected && <Badge variant="info">Selected</Badge>}
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-app-muted">
            {secondary}
            {format.formatNote ? ` · ${format.formatNote}` : ""}
          </span>
        </span>
      </span>

      <span className="shrink-0 text-right">
        <span className="block text-xs font-medium text-app-text">{size || "size n/a"}</span>
        <span className="mt-0.5 block text-[11px] text-app-muted">
          {bitrate || `id ${format.formatId}`}
        </span>
      </span>
    </button>
  );
}

function FormatPickerDialog({ open, mode, formats, hasFfmpeg, selectedFormatId, onSelect, onClose }) {
  const groups = useMemo(() => buildGroups(formats, mode, hasFfmpeg), [formats, hasFfmpeg, mode]);
  const totalRows = groups.reduce((sum, group) => sum + group.rows.length, 0);

  if (!open) return null;

  return (
    <Modal
      title="Choose a format"
      width="max-w-2xl"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={() => onSelect("auto")}>
            Use automatic
          </Button>
          <Button onClick={onClose}>Done</Button>
        </>
      }
    >
      {totalRows === 0 ? (
        <p className="text-sm text-app-muted">
          No formats are available yet. Inspect a link first, then pick a format.
        </p>
      ) : (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => onSelect("auto")}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
              selectedFormatId === "auto"
                ? "border-app-accent/45 bg-app-accent/5"
                : "border-app-border bg-app-bg hover:bg-app-cardMuted"
            )}
          >
            <span>
              <span className="block text-sm font-semibold text-app-text">Automatic</span>
              <span className="mt-0.5 block text-[11px] text-app-muted">
                Best video and audio for the selected quality, with smart fallbacks.
              </span>
            </span>
            {selectedFormatId === "auto" && <Badge variant="info">Selected</Badge>}
          </button>

          {groups.map((group) =>
            group.rows.length === 0 ? null : (
              <section key={group.id}>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <h4 className="text-sm font-semibold text-app-text">{group.title}</h4>
                  <span className="text-[11px] text-app-muted">{group.note}</span>
                </div>
                <div className="space-y-1.5">
                  {group.rows.map((row) => (
                    <FormatRow
                      key={`${row.kind}-${row.format.formatId}`}
                      row={row}
                      selected={selectedFormatId === buildSelector(row.format, row.kind)}
                      onSelect={onSelect}
                    />
                  ))}
                </div>
              </section>
            )
          )}
        </div>
      )}
    </Modal>
  );
}

export default FormatPickerDialog;
