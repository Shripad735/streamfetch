import { useState } from "react";
import ClipStudio from "../ClipStudio";
import VideoInfoCard from "../VideoInfoCard";
import VideoInfoSkeleton from "../VideoInfoSkeleton";
import FormatPickerDialog from "../dialogs/FormatPickerDialog";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import Input from "../ui/Input";
import ScrollArea from "../ui/ScrollArea";
import Separator from "../ui/Separator";
import Switch from "../ui/Switch";
import { CONCURRENT_FRAGMENT_OPTIONS, QUALITY_OPTIONS } from "../../lib/app-constants";
import { formatSecondsToClock } from "../../lib/time";

function OptionSummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span>{label}</span>
      <span className="truncate text-right font-medium text-app-text">{value}</span>
    </div>
  );
}

function NewDownloadView({
  hasElectron,
  appUpdateState,
  onOpenAppUpdate,
  url,
  setUrl,
  fetchingInfo,
  fetchStatus,
  onFetchInfo,
  onPasteFromClipboard,
  clipboardWatcherEnabled,
  onToggleClipboardWatcher,
  videoInfo,
  mode,
  setMode,
  quality,
  setQuality,
  selectedFormatId,
  setSelectedFormatId,
  formats,
  selectedFormatLabel,
  hasFfmpeg,
  clipEnabled,
  setClipEnabled,
  clipStart,
  setClipStart,
  clipEnd,
  setClipEnd,
  clipRangeState,
  concurrentFragments,
  setConcurrentFragments,
  downloadFolder,
  onChooseFolder,
  onQueueDownload,
  errorMessage,
  activeCookieBrowser,
  activeCookiesFile
}) {
  const [formatPickerOpen, setFormatPickerOpen] = useState(false);
  const turboEnabled = concurrentFragments > 1;
  const trimmedUrl = url.trim();
  const urlLooksValid = !trimmedUrl || /^https?:\/\//i.test(trimmedUrl);
  const clipReady =
    clipEnabled && clipRangeState.valid && clipRangeState.normalizedStart && clipRangeState.normalizedEnd;
  const canQueue =
    Boolean(trimmedUrl) && urlLooksValid && Boolean(downloadFolder) && (!clipEnabled || clipRangeState.valid);
  const itemCountLabel = videoInfo?.isPlaylist ? `${videoInfo.playlistCount || 0} playlist items` : "1 item";

  const handleToggleClip = () => {
    if (clipEnabled) {
      setClipEnabled(false);
      setClipStart("");
      setClipEnd("");
      return;
    }

    const duration = Number(videoInfo?.duration || 0) || 0;
    setClipStart("00:00:00");
    setClipEnd(duration ? formatSecondsToClock(duration) : "");
    setClipEnabled(true);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-4 xl:flex-row xl:p-6">
      <ScrollArea className="min-h-0 min-w-0 flex-1 pr-1">
        <div className="space-y-4 pb-2">
          {!hasElectron && (
            <div className="rounded-2xl border border-app-dangerBorder bg-app-dangerBg px-4 py-3 text-sm text-app-dangerText">
              Electron bridge unavailable. Run inside the desktop app.
            </div>
          )}

          {hasElectron && appUpdateState.updateAvailable && !appUpdateState.dismissed && (
            <Card className="border-app-infoBorder bg-app-infoBg p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-app-infoText">Update available</p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-app-text">
                    StreamFetch {appUpdateState.latestTag || appUpdateState.latestVersion || "latest"} is ready
                  </h3>
                  <p className="mt-1 text-sm text-app-muted">
                    Installed {appUpdateState.currentVersion || "--"} | Latest {appUpdateState.latestVersion || "--"}
                  </p>
                </div>
                <Button size="sm" onClick={onOpenAppUpdate}>
                  Download update
                </Button>
              </div>
            </Card>
          )}

          <Card className="p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-end">
              <Input
                id="video-url-input"
                className="flex-1"
                label="Video or playlist URL"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  if (event.ctrlKey || event.metaKey) {
                    onQueueDownload();
                    return;
                  }
                  onFetchInfo();
                }}
                placeholder="Paste a link from YouTube or any yt-dlp supported site"
                spellCheck={false}
                autoComplete="off"
                autoFocus
              />
              <div className="flex gap-2">
                <Button variant="secondary" size="lg" onClick={onPasteFromClipboard} title="Paste from clipboard">
                  <Icon name="paste" className="h-4 w-4" />
                  Paste
                </Button>
                <Button size="lg" onClick={onFetchInfo} disabled={!url.trim() || fetchingInfo}>
                  {fetchingInfo ? "Fetching..." : "Inspect"}
                </Button>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-app-muted">
              Enter to inspect · Ctrl+Enter to queue · drag a link anywhere in the window
            </p>
            {fetchingInfo && fetchStatus && (
              <p className="mt-2 flex items-center gap-2 text-xs text-app-infoText">
                <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-app-infoText" />
                <span className="truncate">{fetchStatus}</span>
              </p>
            )}
            {!urlLooksValid && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-app-dangerText">
                <Icon name="alert" className="h-3.5 w-3.5" />
                That does not look like a link. It should start with http:// or https://.
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2 rounded-xl border border-app-border bg-app-cardMuted px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-2 text-sm text-app-muted">
                <Icon name="clipboard" className="h-4 w-4 shrink-0" />
                <span className="truncate">Auto-detect YouTube links copied to the clipboard</span>
              </div>
              <Switch
                className="shrink-0 scale-90 sm:scale-100"
                checked={clipboardWatcherEnabled}
                onCheckedChange={onToggleClipboardWatcher}
                disabled={!hasElectron}
              />
            </div>

            {(activeCookieBrowser || activeCookiesFile) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {activeCookieBrowser && <Badge variant="info">Auth via {activeCookieBrowser}</Badge>}
                {activeCookiesFile && <Badge variant="warning">Cookies file attached</Badge>}
              </div>
            )}
          </Card>

          {fetchingInfo && <VideoInfoSkeleton />}
          {!fetchingInfo && videoInfo && (
            <VideoInfoCard
              title={videoInfo.title}
              thumbnail={videoInfo.thumbnail}
              extractor={videoInfo.extractor}
              duration={videoInfo.duration}
              isPlaylist={videoInfo.isPlaylist}
              playlistCount={videoInfo.playlistCount}
            />
          )}

          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-app-text">Download options</h3>
                <p className="mt-1 text-sm text-app-muted">Pick a format, trim the clip, then queue it.</p>
              </div>
              <Badge variant="muted">{videoInfo?.isPlaylist ? "Playlist" : "Single item"}</Badge>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <Input as="select" value={mode} onChange={(event) => setMode(event.target.value)} label="Format type">
                <option value="video">Video MP4</option>
                <option value="audio">Audio MP3</option>
              </Input>

              <Input
                as="select"
                value={quality}
                onChange={(event) => setQuality(event.target.value)}
                disabled={mode === "audio" || selectedFormatId !== "auto"}
                label="Quality"
              >
                {QUALITY_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Input>

              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-app-muted">Format</span>
                <Button
                  variant="secondary"
                  className="h-10 justify-between px-3.5 text-left font-normal"
                  onClick={() => setFormatPickerOpen(true)}
                  disabled={!formats.length}
                  title={selectedFormatId === "auto" ? "Pick a specific format or stream" : selectedFormatId}
                >
                  <span className="truncate text-[13px]">{selectedFormatLabel}</span>
                  <Icon name="chevronDown" className="h-4 w-4 shrink-0 opacity-60" />
                </Button>
              </div>
            </div>

            {selectedFormatId !== "auto" && (
              <p className="mt-2 text-[11px] text-app-muted">
                A specific format is selected, so the quality cap is ignored. Pick Automatic to use it again.
              </p>
            )}

            <Separator className="my-5" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-app-text">Clip range</p>
                <p className="mt-1 text-sm text-app-muted">
                  {videoInfo?.isPlaylist
                    ? "Available for single videos only."
                    : "Download just the part you need instead of the whole video."}
                </p>
              </div>
              <Button
                size="sm"
                variant={clipEnabled ? "primary" : "secondary"}
                disabled={Boolean(videoInfo?.isPlaylist)}
                onClick={handleToggleClip}
              >
                {clipEnabled ? "Range on" : "Range off"}
              </Button>
            </div>

            {clipEnabled && !videoInfo?.isPlaylist && (
              <div className="mt-4">
                <ClipStudio
                  durationSeconds={videoInfo?.duration || 0}
                  startValue={clipStart}
                  endValue={clipEnd}
                  onStartChange={setClipStart}
                  onEndChange={setClipEnd}
                  disabled={!videoInfo?.duration}
                />
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <Input
                    label="Start time"
                    value={clipStart}
                    onChange={(event) => setClipStart(event.target.value)}
                    placeholder="00:00:00"
                  />
                  <Input
                    label="End time"
                    value={clipEnd}
                    onChange={(event) => setClipEnd(event.target.value)}
                    placeholder={videoInfo?.duration ? formatSecondsToClock(videoInfo.duration) : "00:30"}
                  />
                </div>
                {!clipRangeState.valid ? (
                  <p className="mt-3 text-sm text-app-dangerText">{clipRangeState.error}</p>
                ) : clipReady ? (
                  <p className="mt-3 text-sm font-medium text-app-accent">
                    Clip: {clipRangeState.normalizedStart} to {clipRangeState.normalizedEnd}
                  </p>
                ) : null}
              </div>
            )}

            <Separator className="my-5" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-app-text">Turbo acceleration</p>
                <p className="mt-1 text-sm text-app-muted">
                  {turboEnabled
                    ? "Requests several fragments at once on compatible streams."
                    : "Standard single-fragment download."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl border border-app-border bg-app-cardMuted p-1">
                  <button
                    type="button"
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      !turboEnabled ? "bg-app-card text-app-text shadow-sm" : "text-app-muted hover:text-app-text"
                    }`}
                    aria-pressed={!turboEnabled}
                    onClick={() => setConcurrentFragments(1)}
                  >
                    Off
                  </button>
                  <button
                    type="button"
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      turboEnabled ? "bg-app-accent text-white shadow-sm" : "text-app-muted hover:text-app-text"
                    }`}
                    aria-pressed={turboEnabled}
                    onClick={() => setConcurrentFragments((prev) => (prev > 1 ? prev : 8))}
                  >
                    On
                  </button>
                </div>
                <select
                  className="h-9 rounded-xl border border-app-border bg-app-card px-2 text-xs font-medium text-app-text outline-none focus:border-app-accent/45 focus:ring-2 focus:ring-app-accent/12 disabled:opacity-50"
                  value={String(concurrentFragments)}
                  disabled={!turboEnabled}
                  onChange={(event) => setConcurrentFragments(Number(event.target.value))}
                  aria-label="Fragment count"
                >
                  {CONCURRENT_FRAGMENT_OPTIONS.filter((item) => item > 1).map((item) => (
                    <option key={item} value={item}>
                      {item} fragments
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
        </div>
      </ScrollArea>

      <aside className="flex w-full flex-col gap-4 xl:w-[360px] xl:shrink-0">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-app-text">Destination</h3>
              <p className="mt-1 text-sm text-app-muted">Where the finished file lands.</p>
            </div>
            <Button size="sm" variant="secondary" onClick={onChooseFolder}>
              <Icon name="folder" className="h-4 w-4" />
              Browse
            </Button>
          </div>

          <div
            className="mt-4 truncate rounded-xl border border-app-border bg-app-cardMuted px-3 py-2.5 text-sm text-app-text"
            title={downloadFolder || ""}
          >
            {downloadFolder || <span className="text-app-muted">No folder selected</span>}
          </div>

          <div className="mt-4 space-y-1.5 border-t border-app-border pt-4 text-xs text-app-muted">
            <OptionSummaryRow
              label="Format"
              value={
                mode === "audio"
                  ? selectedFormatId === "auto"
                    ? "MP3 audio"
                    : selectedFormatLabel
                  : selectedFormatId === "auto"
                    ? `MP4 video · ${quality}`
                    : selectedFormatLabel
              }
            />
            <OptionSummaryRow label="Turbo" value={turboEnabled ? `${concurrentFragments} fragments` : "Off"} />
            <OptionSummaryRow label="Items" value={itemCountLabel} />
            {clipReady && (
              <OptionSummaryRow
                label="Clip"
                value={`${clipRangeState.normalizedStart} – ${clipRangeState.normalizedEnd}`}
              />
            )}
          </div>

          {errorMessage && (
            <div className="mt-4 flex gap-2 rounded-xl border border-app-dangerBorder bg-app-dangerBg px-3 py-2.5 text-xs text-app-dangerText">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="break-words">{errorMessage}</span>
            </div>
          )}

          <Button className="mt-4 w-full" size="lg" onClick={onQueueDownload} disabled={!canQueue}>
            <Icon name="download" className="h-4 w-4" />
            Add to queue
          </Button>
          {!canQueue && (
            <p className="mt-2 text-center text-[11px] text-app-muted">
              {!trimmedUrl
                ? "Paste a link to continue"
                : !urlLooksValid
                  ? "The link looks invalid"
                  : !downloadFolder
                    ? "Choose an output folder"
                    : "Fix the clip range to continue"}
            </p>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-app-border bg-app-cardMuted text-app-accent">
              <Icon name="layers" className="h-4 w-4" />
            </span>
            <div className="min-w-0 text-xs leading-5 text-app-muted">
              <p className="font-semibold text-app-text">Works with any yt-dlp site</p>
              <p className="mt-1">
                YouTube, Vimeo, SoundCloud and thousands more. Update yt-dlp from Settings when a site changes shape.
              </p>
            </div>
          </div>
        </Card>
      </aside>

      <FormatPickerDialog
        open={formatPickerOpen}
        mode={mode}
        formats={formats}
        hasFfmpeg={hasFfmpeg}
        selectedFormatId={selectedFormatId}
        onSelect={setSelectedFormatId}
        onClose={() => setFormatPickerOpen(false)}
      />
    </div>
  );
}

export default NewDownloadView;
