import { Component } from "react";

class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("StreamFetch renderer crashed", error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="grid h-screen place-items-center bg-app-bg p-8 text-app-text">
        <div className="w-full max-w-md rounded-2xl border border-app-dangerBorder bg-app-card p-6 text-center shadow-card">
          <h1 className="font-display text-lg font-semibold">The interface hit an error</h1>
          <p className="mt-2 text-sm text-app-muted">
            Reloading usually fixes it. Any download already running keeps going in the background.
          </p>
          <pre className="mt-4 max-h-32 overflow-auto rounded-xl border border-app-border bg-app-bg p-3 text-left text-[11px] text-app-dangerText">
            {String(error?.message || error)}
          </pre>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-app-accent bg-app-accent px-4 text-sm font-semibold text-white"
          >
            Reload window
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
