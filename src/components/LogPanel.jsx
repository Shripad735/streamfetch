import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Card from "./ui/Card";
import Icon from "./ui/Icon";
import { cn } from "../lib/cn";

const PROGRESS_LINE = /^\[download\]\s+\d/;

function toEntry(line, index) {
  if (typeof line === "string") {
    return { id: `line-${index}`, message: line, level: "info" };
  }
  return line || { id: `line-${index}`, message: "", level: "info" };
}

function formatEntry(entry) {
  const time = entry.at ? new Date(entry.at).toLocaleTimeString() : "";
  return time ? `${time}  ${entry.message}` : String(entry.message);
}

function LogPanel({ title, lines, suggestedFileName = "streamfetch-log.txt" }) {
  const [showProgress, setShowProgress] = useState(false);
  const [stickToBottom, setStickToBottom] = useState(true);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef(null);

  const entries = useMemo(() => (Array.isArray(lines) ? lines.map(toEntry) : []), [lines]);

  const visibleEntries = useMemo(() => {
    if (showProgress) return entries;
    return entries.filter((entry) => !PROGRESS_LINE.test(String(entry.message || "")));
  }, [entries, showProgress]);

  const hiddenCount = entries.length - visibleEntries.length;

  useEffect(() => {
    const node = scrollRef.current;
    if (!node || !stickToBottom) return;
    node.scrollTop = node.scrollHeight;
  }, [visibleEntries, stickToBottom]);

  const handleScroll = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    const distanceFromBottom = node.scrollHeight - node.scrollTop - node.clientHeight;
    setStickToBottom(distanceFromBottom < 48);
  }, []);

  const scrollToLatest = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
    setStickToBottom(true);
  }, []);

  const plainText = useMemo(() => visibleEntries.map(formatEntry).join("\n"), [visibleEntries]);

  const handleCopy = useCallback(async () => {
    if (!plainText) return;
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [plainText]);

  const handleExport = useCallback(async () => {
    if (!plainText || !window.electronAPI?.exportText) return;
    await window.electronAPI.exportText({ content: plainText, suggestedName: suggestedFileName });
  }, [plainText, suggestedFileName]);

  return (
    <Card as="section" className="flex min-h-0 min-w-0 flex-col p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-semibold text-app-text">{title || "Status logs"}</h3>
          <p className="mt-0.5 text-[11px] text-app-muted">
            {visibleEntries.length} lines
            {hiddenCount > 0 ? ` · ${hiddenCount} progress lines hidden` : ""}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setShowProgress((prev) => !prev)}
              className={cn(
                "rounded-lg px-2 py-1 text-[11px] font-medium transition-colors",
                showProgress
                  ? "bg-app-cardMuted text-app-text"
                  : "text-app-muted hover:bg-app-cardMuted hover:text-app-text"
              )}
            >
              {showProgress ? "Hide progress" : "Show progress"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy visible log lines"
            aria-label="Copy visible log lines"
            className="grid h-7 w-7 place-items-center rounded-lg text-app-muted transition-colors hover:bg-app-cardMuted hover:text-app-text"
          >
            <Icon name={copied ? "check" : "copy"} className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleExport}
            title="Save the log to a file"
            aria-label="Save the log to a file"
            className="grid h-7 w-7 place-items-center rounded-lg text-app-muted transition-colors hover:bg-app-cardMuted hover:text-app-text"
          >
            <Icon name="download" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-app-border bg-app-bg">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="h-full overflow-auto p-3 font-mono text-xs leading-5"
          tabIndex={0}
          role="log"
          aria-label="Download logs"
        >
          {visibleEntries.length === 0 ? (
            <p className="font-body text-sm text-app-muted">No logs yet.</p>
          ) : (
            visibleEntries.map((entry, index) => (
              <p
                key={entry.id || `entry-${index}`}
                className={cn(
                  "mb-1 break-all",
                  entry.level === "error" ? "text-app-dangerText" : entry.level === "warn" ? "text-app-warningText" : "text-app-text/90"
                )}
              >
                <span className="mr-2 select-none text-app-muted">{entry.at ? new Date(entry.at).toLocaleTimeString() : "--:--:--"}</span>
                {entry.message}
              </p>
            ))
          )}
        </div>

        {!stickToBottom && visibleEntries.length > 0 && (
          <button
            type="button"
            onClick={scrollToLatest}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-card px-3 py-1.5 text-[11px] font-medium text-app-text shadow-card transition-colors hover:border-app-accent/40"
          >
            <Icon name="chevronDown" className="h-3 w-3" />
            Latest
          </button>
        )}
      </div>
    </Card>
  );
}

export default LogPanel;
