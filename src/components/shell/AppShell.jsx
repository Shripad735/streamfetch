import Button from "../ui/Button";
import Icon from "../ui/Icon";
import { cn } from "../../lib/cn";

const NAV_ICONS = {
  "new-download": "plus",
  "active-queue": "queue",
  history: "history",
  settings: "settings"
};

function WindowControl({ label, onClick, danger = false, icon }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex h-8 w-9 items-center justify-center rounded-lg text-app-muted transition-colors duration-150 hover:bg-app-cardMuted hover:text-app-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/25",
        danger && "hover:bg-app-dangerBg hover:text-app-dangerText"
      )}
      onClick={onClick}
    >
      <Icon name={icon} className="h-4 w-4" strokeWidth={1.6} />
    </button>
  );
}

function navBadge(item, counts, hasUpdate) {
  if (item.id === "active-queue") return counts.active > 0 ? String(counts.active) : "";
  if (item.id === "history") return counts.history > 0 ? String(counts.history) : "";
  if (item.id === "settings") return hasUpdate ? "new" : "";
  return "";
}

function AppShell({
  currentView,
  setCurrentView,
  viewItems,
  viewMeta,
  children,
  runningJobId,
  counts,
  hasUpdate = false,
  hasElectron,
  theme,
  onThemeToggle,
  onOpenRepo,
  onMinimize,
  onToggleMaximize,
  onClose,
  maximized
}) {
  const activeItem = viewItems.find((item) => item.id === currentView) || viewItems[0];
  const nextThemeLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <div className="h-screen bg-app-canvas p-3">
      <div className="mx-auto grid h-full max-w-[1680px] grid-cols-1 overflow-hidden rounded-[28px] border border-app-border bg-app-bg shadow-shell lg:grid-cols-[272px_minmax(0,1fr)]">
        <aside className="hidden border-r border-app-border bg-app-sidebar lg:flex lg:flex-col">
          <div className="px-5 pb-4 pt-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-app-accent text-white shadow-button">
                <Icon name="download" className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-semibold text-app-text">StreamFetch</p>
                <p className="truncate text-xs text-app-muted">Desktop downloader</p>
              </div>
            </div>
          </div>

          <nav className="mt-2 space-y-1 px-3" aria-label="Workspace">
            {viewItems.map((item) => {
              const badge = navBadge(item, counts, hasUpdate);
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentView(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/30",
                    isActive
                      ? "bg-app-card text-app-text shadow-card"
                      : "text-app-muted hover:bg-app-cardMuted hover:text-app-text"
                  )}
                >
                  <span
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg border",
                      isActive
                        ? "border-app-accent/25 bg-app-accent/10 text-app-accent"
                        : "border-transparent bg-transparent text-app-muted"
                    )}
                  >
                    <Icon name={NAV_ICONS[item.id]} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.label}</span>
                    <span className="block truncate text-[11px] text-app-muted">{item.hint}</span>
                  </span>
                  {badge && (
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]",
                        item.id === "settings" ? "bg-app-accent text-white" : "bg-app-cardMuted text-app-muted"
                      )}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3 p-3">
            <div className="rounded-xl border border-app-border bg-app-card p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-app-muted">Engine</p>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    runningJobId ? "bg-app-successText" : "bg-app-borderStrong"
                  )}
                />
                <span className="text-sm font-medium text-app-text">{runningJobId ? "Downloading" : "Idle"}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-app-border pt-3">
                <div>
                  <p className="text-lg font-semibold leading-none text-app-text">{counts.active}</p>
                  <p className="mt-1 text-[11px] text-app-muted">active</p>
                </div>
                <div>
                  <p className="text-lg font-semibold leading-none text-app-text">{counts.history}</p>
                  <p className="mt-1 text-[11px] text-app-muted">archived</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                className="flex-1 justify-start text-xs text-app-muted"
                onClick={onOpenRepo}
                title="Open the project repository"
              >
                <Icon name="external" className="h-3.5 w-3.5" />
                Source
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="justify-center text-xs text-app-muted"
                onClick={onThemeToggle}
                title={nextThemeLabel}
                aria-label={nextThemeLabel}
              >
                <Icon name={theme === "dark" ? "sun" : "moon"} className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </aside>

        <section className="flex min-h-0 flex-col">
          <header
            className="border-b border-app-border px-4 py-3 md:px-6"
            style={{ WebkitAppRegion: "drag" }}
            onDoubleClick={() => onToggleMaximize?.()}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-app-muted">Workspace</p>
                <div className="mt-1 flex min-w-0 items-center gap-2.5">
                  <h1 className="truncate font-display text-xl font-semibold text-app-text">{activeItem.label}</h1>
                  <span className="hidden shrink-0 rounded-full bg-app-cardMuted px-2.5 py-1 text-[11px] font-medium text-app-muted sm:inline-flex">
                    {viewMeta}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1" style={{ WebkitAppRegion: "no-drag" }}>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-app-muted md:hidden"
                  onClick={onThemeToggle}
                  aria-label={nextThemeLabel}
                  title={nextThemeLabel}
                >
                  <Icon name={theme === "dark" ? "sun" : "moon"} className="h-4 w-4" />
                </Button>
                {hasElectron && (
                  <>
                    <span className="mx-1 hidden h-6 w-px bg-app-border md:block" aria-hidden="true" />
                    <WindowControl label="Minimize" icon="minimize" onClick={onMinimize} />
                    <WindowControl
                      label={maximized ? "Restore" : "Maximize"}
                      icon={maximized ? "restore" : "maximize"}
                      onClick={onToggleMaximize}
                    />
                    <WindowControl label="Close" icon="close" onClick={onClose} danger />
                  </>
                )}
              </div>
            </div>
          </header>

          <div className="border-b border-app-border px-3 py-2 lg:hidden">
            <div className="flex gap-2 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {viewItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentView(item.id)}
                  aria-current={currentView === item.id ? "page" : undefined}
                  className={cn(
                    "shrink-0 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/30",
                    currentView === item.id
                      ? "border-app-accent/30 bg-app-card text-app-text"
                      : "border-app-border bg-app-bg text-app-muted"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1">{children}</div>
        </section>
      </div>
    </div>
  );
}

export default AppShell;
