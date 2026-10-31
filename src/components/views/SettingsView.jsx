import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Switch from "../ui/Switch";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import ScrollArea from "../ui/ScrollArea";
import { CONCURRENT_FRAGMENT_OPTIONS, QUALITY_OPTIONS } from "../../lib/app-constants";

const TRACKED_KEYS = [
  "defaultMode",
  "defaultQuality",
  "defaultConcurrentFragments",
  "defaultOutputFolder",
  "globalSpeedLimit"
];

function StatusRow({ label, value, tone = "muted" }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-app-border py-2 last:border-b-0">
      <span className="text-xs text-app-muted">{label}</span>
      <Badge variant={tone}>{value}</Badge>
    </div>
  );
}

function SettingsView({
  preferences,
  settingsDraft,
  setSettingsDraft,
  onSave,
  onChooseDefaultFolder,
  onToggleClipboard,
  onThemeChange,
  ytDlpState,
  onCheckYtDlpUpdate,
  onRunYtDlpUpdate,
  appUpdateState,
  onOpenAppUpdate,
  onOpenRepo,
  capabilities,
  hasElectron
}) {
  const dirty = TRACKED_KEYS.some(
    (key) => String(settingsDraft[key] ?? "") !== String(preferences[key] ?? "")
  );
  const ffmpegAvailable = Boolean(capabilities?.ffmpeg);

  return (
    <ScrollArea className="h-full">
      <div className="grid min-h-full content-start gap-4 p-4 xl:grid-cols-[minmax(0,1fr)_340px] xl:p-6">
        <div className="grid content-start gap-4">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-app-text">Download defaults</h2>
                <p className="mt-1 text-sm text-app-muted">
                  These values hydrate the New Download workspace each time the app opens.
                </p>
              </div>
              {dirty && <Badge variant="warning">Unsaved changes</Badge>}
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Input
                as="select"
                label="Default mode"
                value={settingsDraft.defaultMode}
                onChange={(event) => setSettingsDraft((prev) => ({ ...prev, defaultMode: event.target.value }))}
              >
                <option value="video">Video MP4</option>
                <option value="audio">Audio MP3</option>
              </Input>

              <Input
                as="select"
                label="Default quality"
                value={settingsDraft.defaultQuality}
                onChange={(event) => setSettingsDraft((prev) => ({ ...prev, defaultQuality: event.target.value }))}
                disabled={settingsDraft.defaultMode === "audio"}
              >
                {QUALITY_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Input>

              <Input
                as="select"
                label="Default turbo fragments"
                value={String(settingsDraft.defaultConcurrentFragments)}
                onChange={(event) =>
                  setSettingsDraft((prev) => ({ ...prev, defaultConcurrentFragments: Number(event.target.value) }))
                }
              >
                {CONCURRENT_FRAGMENT_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item === 1 ? "1 fragment (Standard)" : `${item} fragments`}
                  </option>
                ))}
              </Input>

              <Input
                label="Global speed limit"
                value={settingsDraft.globalSpeedLimit}
                onChange={(event) => setSettingsDraft((prev) => ({ ...prev, globalSpeedLimit: event.target.value }))}
                placeholder="Optional: 500K, 2M, 1.5M"
              />
            </div>

            <div className="mt-3 flex flex-col gap-2 rounded-xl border border-app-border bg-app-cardMuted px-3 py-2.5 text-xs text-app-muted sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0 truncate" title={settingsDraft.defaultOutputFolder || ""}>
                {settingsDraft.defaultOutputFolder || "No default folder selected"}
              </span>
              <Button size="sm" variant="secondary" onClick={onChooseDefaultFolder}>
                <Icon name="folder" className="h-3.5 w-3.5" />
                Change folder
              </Button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-[11px] text-app-muted">
                The speed limit applies to downloads started after saving.
              </p>
              <Button onClick={onSave} disabled={!dirty}>
                <Icon name="check" className="h-4 w-4" />
                Save defaults
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-base font-semibold text-app-text">Appearance</h2>
            <p className="mt-1 text-sm text-app-muted">Changes apply immediately.</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Input
                as="select"
                label="Theme"
                value={settingsDraft.theme}
                onChange={(event) => {
                  const nextTheme = event.target.value;
                  setSettingsDraft((prev) => ({ ...prev, theme: nextTheme }));
                  onThemeChange?.(nextTheme);
                }}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </Input>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-app-text">Clipboard watcher</h3>
                <p className="mt-1 text-sm text-app-muted">
                  Offer a one-click fetch when a YouTube link is copied while StreamFetch is visible.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Badge variant={preferences.clipboardWatcherEnabled ? "success" : "muted"}>
                  {preferences.clipboardWatcherEnabled ? "On" : "Off"}
                </Badge>
                <Switch
                  checked={preferences.clipboardWatcherEnabled}
                  onCheckedChange={onToggleClipboard}
                  disabled={!hasElectron}
                />
              </div>
            </div>
          </Card>
        </div>

        <div className="grid content-start gap-4">
          <Card className="p-5">
            <h3 className="font-display text-base font-semibold text-app-text">System status</h3>
            <div className="mt-3">
              <StatusRow
                label="FFmpeg"
                value={ffmpegAvailable ? "Detected" : "Not found"}
                tone={ffmpegAvailable ? "success" : "error"}
              />
              <StatusRow label="yt-dlp" value={ytDlpState.currentVersion || "--"} tone="muted" />
              <StatusRow label="App version" value={appUpdateState.currentVersion || "--"} tone="muted" />
            </div>
            {!ffmpegAvailable && (
              <p className="mt-3 text-xs text-app-warningText">
                Without FFmpeg the app cannot merge separate video and audio streams, so quality is limited to
                single-file formats and clip range is unavailable.
              </p>
            )}
          </Card>

          <Card className="p-5">
            <h3 className="font-display text-base font-semibold text-app-text">yt-dlp updater</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge variant="muted">Current {ytDlpState.currentVersion || "--"}</Badge>
              <Badge variant={ytDlpState.updateAvailable ? "warning" : "success"}>
                Latest {ytDlpState.latestVersion || "--"}
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={onCheckYtDlpUpdate} disabled={ytDlpState.checking}>
                <Icon name="refresh" className="h-3.5 w-3.5" />
                {ytDlpState.checking ? "Checking..." : "Check"}
              </Button>
              <Button size="sm" onClick={onRunYtDlpUpdate} disabled={ytDlpState.updating}>
                <Icon name="download" className="h-3.5 w-3.5" />
                {ytDlpState.updating ? "Updating..." : "Update"}
              </Button>
            </div>
            {ytDlpState.output && (
              <pre className="mt-3 max-h-40 overflow-auto rounded-xl border border-app-border bg-app-bg p-2.5 text-[11px] text-app-muted">
                {ytDlpState.output}
              </pre>
            )}
          </Card>

          <Card className="p-5">
            <h3 className="font-display text-base font-semibold text-app-text">Application</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge variant="muted">Installed {appUpdateState.currentVersion || "--"}</Badge>
              <Badge variant={appUpdateState.updateAvailable ? "info" : "success"}>
                {appUpdateState.updateAvailable
                  ? `Update ${appUpdateState.latestVersion || appUpdateState.latestTag || "available"}`
                  : "Up to date"}
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={onOpenAppUpdate}>
                <Icon name="external" className="h-3.5 w-3.5" />
                Latest release
              </Button>
              <Button size="sm" variant="ghost" onClick={onOpenRepo}>
                Project repository
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </ScrollArea>
  );
}

export default SettingsView;
