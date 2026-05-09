import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button, ErrorToast } from "./chrome";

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
          <ErrorToast
            title="something did not land."
            detail="This screen crashed before it could render. Your local save remains stored on this device."
          />
          <div className="app-error-actions">
            <Button variant="primary" onClick={this.tryAgain}>
              Try again
            </Button>
            <Button variant="secondary" onClick={this.reload}>
              Reload app
            </Button>
          </div>
        </section>
      </main>
    );
  }
}
