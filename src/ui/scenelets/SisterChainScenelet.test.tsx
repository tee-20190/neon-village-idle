import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SisterChainScenelet } from "./SisterChainScenelet";

afterEach(() => {
  cleanup();
});

describe("SisterChainScenelet", () => {
  it("renders the canonical Sister dock scenelet contract", () => {
    render(
      <SisterChainScenelet
        sceneId="sister.dock_first_watershed"
        triggerType="first_watershed_seal"
        title="Dock lantern raised"
        line="Sister raises a lantern toward the rainline."
      />
    );

    const root = screen.getByLabelText(
      "Sister-Chain Anchor Scenelet - Watershed Recognition Moment"
    );
    expect(root.getAttribute("data-region")).toBe("root");
    expect(root.getAttribute("data-scene-id")).toBe(
      "sister.dock_first_watershed"
    );
    expect(root.getAttribute("data-trigger-type")).toBe("first_watershed_seal");
    expect(root.getAttribute("data-scenelet-state")).toBe("canonical");
    expect(root.getAttribute("data-scenelet-variant")).toBe("canonical");
    expect(root.getAttribute("data-audio-cue-key")).toBe(
      "sfx_sister_recognition"
    );

    for (const region of [
      "sky",
      "rainline-arc",
      "distant-pylon",
      "rain-streaks",
      "water",
      "water-ripple",
      "lantern-reflection",
      "plank-floor",
      "plank-line",
      "dock",
      "dock-posts",
      "dock-railing",
      "dock-lantern",
      "dock-lantern-halo",
      "dock-lantern-bulb",
      "sister-silhouette",
      "sister-rim-light",
      "sister-lantern",
      "sister-lantern-halo",
      "sister-lantern-bulb",
      "empty-dock-inset",
      "postcard-in-hand-inset"
    ]) {
      expect(root.querySelector(`[data-region="${region}"]`)).toBeTruthy();
    }
    expect(root.querySelectorAll('[data-region="rain-streak"]')).toHaveLength(
      16
    );
    expect(root.querySelectorAll('[data-region="dock-post"]')).toHaveLength(5);
  });

  it("maps route evidence and Greenline triggers to the postcard-in-hand variant", () => {
    render(
      <SisterChainScenelet
        sceneId="sister.first_evidence_line"
        triggerType="route_evidence"
        title="Evidence laid flat"
        line="Proof is not comfort."
      />
    );

    const root = screen.getByLabelText(
      "Sister-Chain Anchor Scenelet - Watershed Recognition Moment"
    );
    expect(root.getAttribute("data-scenelet-state")).toBe("postcard-in-hand");
    expect(root.getAttribute("data-scenelet-variant")).toBe("postcard-in-hand");
    expect(root.querySelectorAll('[data-region="postcard-cue"]').length)
      .toBeGreaterThanOrEqual(2);
  });

  it("renders empty-dock and reduced-motion states without requiring a scene id", () => {
    render(
      <SisterChainScenelet
        forceState="empty-dock"
        reducedMotion
        title="Empty dock"
        line="The dock waits."
      />
    );

    const root = screen.getByLabelText("Sister-Chain Anchor Scenelet - Empty Dock");
    expect(root.getAttribute("data-scene-id")).toBe("empty-dock");
    expect(root.getAttribute("data-scenelet-state")).toBe("reduced-motion");
    expect(root.getAttribute("data-scenelet-variant")).toBe("empty-dock");
    expect(root.querySelector('[data-region="empty-dock-inset"]')).toBeTruthy();
    expect(root.querySelector('[data-region="sister-silhouette"]')).toBeTruthy();
  });
});
