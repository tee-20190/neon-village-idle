import { afterEach, describe, expect, it } from "vitest";

import {
  getDevHubScreenshotParamsFromLocation,
  getDevQaStateFromLocation
} from "./qaState";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("dev QA screenshot params", () => {
  it("provides a whole-app initial village visual QA fixture", () => {
    window.history.pushState(null, "", "/?qaState=visual-initial-village");

    const fixture = getDevQaStateFromLocation();
    expect(fixture?.activePanel).toBeNull();
    expect(fixture?.state.onboarding.viewedPanelIds).toContain("greenhouse");
    expect(fixture?.state.buildings.greenhouse.quickbarAvailable).toBe(true);
  });

  it("accepts valid hub zone and plate state params without persisting UI panels", () => {
    window.history.pushState(
      null,
      "",
      "/?qaHubZone=rainline-dock&qaHubState=event-trigger"
    );

    expect(getDevHubScreenshotParamsFromLocation()).toEqual({
      zoneId: "rainline-dock",
      plateState: "event-trigger",
      reducedMotion: false
    });
    const fixture = getDevQaStateFromLocation();
    expect(fixture?.activePanel).toBeNull();
    expect(fixture?.state.currentZoneId).toBe("rainline-dock");
  });

  it("maps reduced-motion plate state to reduced motion rendering", () => {
    window.history.pushState(
      null,
      "",
      "/?qaHubZone=commons-plaza&qaHubState=reduced-motion"
    );

    expect(getDevHubScreenshotParamsFromLocation()).toEqual({
      zoneId: "commons-plaza",
      plateState: "reduced-motion",
      reducedMotion: true
    });
  });

  it("ignores invalid screenshot params", () => {
    window.history.pushState(
      null,
      "",
      "/?qaHubZone=unknown&qaHubState=event-trigger"
    );

    expect(getDevHubScreenshotParamsFromLocation()).toBeNull();
    expect(getDevQaStateFromLocation()).toBeNull();
  });
});
