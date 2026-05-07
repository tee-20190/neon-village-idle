import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly onReload?: () => void;
}

interface ErrorBoundaryState {
  readonly error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[neon-village] Render crashed", error, info.componentStack);
  }

  private tryAgain = () => {
    this.setState({ error: null });
  };

  private reload = () => {
    if (this.props.onReload) {
      this.props.onReload();
      return;
    }
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main className="app-error-shell" role="alert">
        <section className="app-error-panel">
          <div className="app-error-eyebrow">Recovery</div>
          <h1>Rainline Commons paused</h1>
          <p>
            This screen crashed before it could render. Your local save remains
            stored on this device.
          </p>
          <div className="app-error-actions">
            <button onClick={this.tryAgain}>Try again</button>
            <button onClick={this.reload}>Reload app</button>
          </div>
        </section>
      </main>
    );
  }
}
