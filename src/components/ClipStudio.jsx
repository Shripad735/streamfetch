import { useMemo } from "react";
import { cn } from "../lib/cn";
import { formatSecondsToClock, parseTimeInputToSeconds } from "../lib/time";

const HANDLE_RANGE_CLASSES =
  "pointer-events-none absolute inset-x-0 top-0 h-14 appearance-none bg-transparent " +
  "[&::-webkit-slider-runnable-track]:h-14 [&::-webkit-slider-runnable-track]:bg-transparent " +
  "[&::-moz-range-track]:h-14 [&::-moz-range-track]:bg-transparent " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-3 " +
  "[&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:w-8 [&::-webkit-slider-thumb]:appearance-none " +
  "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[5px] [&::-webkit-slider-thumb]:border-app-card [&::-webkit-slider-thumb]:bg-current [&::-webkit-slider-thumb]:shadow-[0_8px_18px_rgba(15,23,42,0.18)] " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-8 [&::-moz-range-thumb]:w-8 " +
  "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[5px] [&::-moz-range-thumb]:border-app-card [&::-moz-range-thumb]:bg-current [&::-moz-range-thumb]:shadow-[0_8px_18px_rgba(15,23,42,0.18)]";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function toPercent(value, durationSeconds) {
  if (!durationSeconds) return 0;
  return (value / durationSeconds) * 100;
}

function formatTick(value) {
  const safe = Math.max(0, Math.floor(Number(value) || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function MetricPill({ tone = "muted", label, value }) {
  const toneClasses =
    tone === "start"
      ? "bg-app-successBg text-app-successText ring-app-successBorder/60"
      : tone === "end"
        ? "bg-app-infoBg text-app-infoText ring-app-infoBorder/60"
        : "bg-app-card text-app-text ring-app-border/60";

  return (
    <div className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] ring-1", toneClasses)}>
      <span className="text-[9px] font-semibold uppercase tracking-[0.12em] opacity-70">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

function ClipStudio({ durationSeconds, startValue, endValue, onStartChange, onEndChange, disabled }) {
  const safeDuration = Math.max(0, Math.floor(Number(durationSeconds) || 0));
  const startParsed = parseTimeInputToSeconds(startValue);
  const endParsed = parseTimeInputToSeconds(endValue);

  const timelineState = useMemo(() => {
    if (!safeDuration) {
      return { start: 0, end: 0 };
    }

    const fallbackStart = startParsed.seconds ?? 0;
    const fallbackEnd = endParsed.seconds ?? safeDuration;
    const clampedStart = clamp(fallbackStart, 0, Math.max(0, safeDuration - 1));
    const clampedEnd = clamp(fallbackEnd, clampedStart + 1, safeDuration);

    return { start: clampedStart, end: clampedEnd };
  }, [endParsed.seconds, safeDuration, startParsed.seconds]);

  const applyStartChange = (rawValue) => {
    if (!safeDuration || disabled) return;
    const nextEnd = clamp(timelineState.end, 1, safeDuration);
    const nextStart = clamp(Math.round(rawValue), 0, Math.max(0, nextEnd - 1));
    onStartChange(formatSecondsToClock(nextStart));
  };

  const applyEndChange = (rawValue) => {
    if (!safeDuration || disabled) return;
    const nextStart = clamp(timelineState.start, 0, Math.max(0, safeDuration - 1));
    const nextEnd = clamp(Math.round(rawValue), Math.min(safeDuration, nextStart + 1), safeDuration);
    onEndChange(formatSecondsToClock(nextEnd));
  };

  const startPercent = toPercent(timelineState.start, safeDuration);
  const endPercent = toPercent(timelineState.end, safeDuration);
  const selectionWidth = Math.max(0, endPercent - startPercent);
  const selectedDuration = Math.max(0, timelineState.end - timelineState.start);
  const midpointSeconds = safeDuration > 1 ? Math.floor(safeDuration / 2) : 0;

  return (
    <div className="rounded-xl border border-app-border bg-app-bg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <MetricPill tone="start" label="Start" value={formatSecondsToClock(timelineState.start)} />
          <MetricPill tone="end" label="End" value={formatSecondsToClock(timelineState.end)} />
          <MetricPill label="Length" value={formatSecondsToClock(selectedDuration)} />
        </div>
        <p className="text-[11px] text-app-muted">Drag the handles, or type exact times below.</p>
      </div>

      {safeDuration > 0 ? (
        <>
          <div className="relative mt-3 h-14">
            <div className="absolute inset-x-0 top-[23px] h-2.5 rounded-full bg-app-border" />
            <div
              className="absolute top-[23px] h-2.5 rounded-full bg-app-accent"
              style={{ left: `${startPercent}%`, width: `${selectionWidth}%` }}
            />

            <input
              type="range"
              min="0"
              max={safeDuration}
              step="1"
              value={timelineState.start}
              onChange={(event) => applyStartChange(Number(event.target.value))}
              className={`${HANDLE_RANGE_CLASSES} text-app-successText [&::-webkit-slider-thumb]:bg-app-successText [&::-moz-range-thumb]:bg-app-successText`}
              disabled={disabled}
              aria-label="Clip start handle"
            />
            <input
              type="range"
              min="0"
              max={safeDuration}
              step="1"
              value={timelineState.end}
              onChange={(event) => applyEndChange(Number(event.target.value))}
              className={`${HANDLE_RANGE_CLASSES} text-app-accent [&::-webkit-slider-thumb]:bg-app-accent [&::-moz-range-thumb]:bg-app-accent`}
              disabled={disabled}
              aria-label="Clip end handle"
            />
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px] font-medium tabular-nums text-app-muted">
            <span>{formatTick(0)}</span>
            <span>{formatTick(midpointSeconds)}</span>
            <span>{formatTick(safeDuration)}</span>
          </div>
        </>
      ) : (
        <p className="mt-3 text-sm text-app-muted">
          Duration is unavailable for this item, so the range has to be typed in manually.
        </p>
      )}
    </div>
  );
}

export default ClipStudio;
