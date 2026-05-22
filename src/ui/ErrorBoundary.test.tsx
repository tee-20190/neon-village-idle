import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ErrorBoundary } from "./ErrorBoundary";

function Crashy({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error("boom");
  return <p>Recovered village</p>;
}

describe("ErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a recovery surface and can retry the child tree", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const onReload = vi.fn();
    const { rerender } = render(
      <ErrorBoundary onReload={onReload}>
        <Crashy shouldThrow />
      </ErrorBoundary>
    );

    expect(screen.getByText("What Turns Above paused")).toBeTruthy();
    expect(screen.getByText(/local save remains stored/i)).toBeTruthy();

    rerender(
      <ErrorBoundary onReload={onReload}>
        <Crashy shouldThrow={false} />
      </ErrorBoundary>
    );
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));

    expect(screen.getByText("Recovered village")).toBeTruthy();
  });

  it("delegates reload to the shell callback", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const onReload = vi.fn();
    render(
      <ErrorBoundary onReload={onReload}>
        <Crashy shouldThrow />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole("button", { name: /reload app/i }));

    expect(onReload).toHaveBeenCalledTimes(1);
  });
});
