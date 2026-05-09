import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  Button,
  LoadingTransition,
  NotificationToast,
  PanelFrame,
  Quickbar,
  Tooltip,
  TopBar
} from "./Chrome";

describe("chrome primitives", () => {
  it("renders top bar resources with the locked capped state vocabulary", () => {
    render(
      <TopBar
        eyebrow="Rainline Watershed"
        title="Rainline Commons"
        resources={[
          {
            id: "biomass",
            label: "Biomass",
            value: "120/120",
            shortLabel: "Bio",
            state: "capped"
          }
        ]}
      />
    );

    const resource = screen.getByTitle("Biomass: 120/120");
    expect(resource.getAttribute("data-region")).toBe("top-bar-resource");
    expect(resource.getAttribute("data-state")).toBe("capped");
  });

  it("renders quickbar tiles and panel brass corner caps", () => {
    const onClose = vi.fn();
    render(
      <>
        <Quickbar
          items={[
            {
              id: "gate",
              label: "Gate",
              icon: "G",
              title: "Lantern Gate",
              state: "active",
              onClick: vi.fn()
            }
          ]}
        />
        <PanelFrame
          eyebrow="Building"
          title="Lantern Gate"
          onClose={onClose}
        >
          <p>Panel body</p>
        </PanelFrame>
      </>
    );

    expect(screen.getByTitle("Lantern Gate").getAttribute("data-state")).toBe(
      "active"
    );
    expect(
      document.querySelectorAll('[data-region="brass-corner-cap"]')
    ).toHaveLength(4);

    fireEvent.click(screen.getByRole("button", { name: "Close panel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders notification, tooltip, button, and reduced-motion loading contracts", () => {
    const onDismiss = vi.fn();
    render(
      <>
        <NotificationToast
          toast={{
            id: "drop-1",
            type: "drop",
            heading: "the locker brought something back.",
            body: "Brass hook"
          }}
          reducedMotion
          onDismiss={onDismiss}
        />
        <Tooltip size="rich">A slow warmth.</Tooltip>
        <Button variant="primary" state="pressed">
          Dispatch
        </Button>
        <LoadingTransition reducedMotion />
      </>
    );

    const toast = document.querySelector('[data-region="notification-toast"]');
    expect(toast).not.toBeNull();
    if (!toast) return;
    expect(toast.getAttribute("data-toast-type")).toBe("drop");
    expect(toast.getAttribute("data-reduced-motion")).toBe("true");
    fireEvent.click(
      within(toast as HTMLElement).getByRole("button", { name: /dismiss/i })
    );
    expect(onDismiss).toHaveBeenCalledWith("drop-1");

    expect(screen.getByRole("tooltip").getAttribute("data-tooltip-size")).toBe(
      "rich"
    );
    expect(screen.getByRole("button", { name: "Dispatch" }).getAttribute("data-state"))
      .toBe("pressed");
    expect(screen.getByText("loading...")).toBeTruthy();
  });
});
