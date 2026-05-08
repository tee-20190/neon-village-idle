import { describe, expect, it } from "vitest";

import { HUB_ZONE_REGISTRY } from "./hubZones";
import {
  HUB_STORE_SCREENSHOT_CANDIDATES,
  getHubStoreScreenshotCandidates
} from "./hubPolish";

describe("hub polish metadata", () => {
  it("defines text-only store screenshot candidates for the critical M5 zones", () => {
    expect(getHubStoreScreenshotCandidates().map((candidate) => candidate.zoneId))
      .toEqual([
        "commons-plaza",
        "lantern-gate-plaza",
        "project-board-archive",
        "rainline-dock"
      ]);

    for (const candidate of HUB_STORE_SCREENSHOT_CANDIDATES) {
      expect(HUB_ZONE_REGISTRY[candidate.zoneId]).toBeTruthy();
      expect(candidate.label.length).toBeGreaterThan(0);
      expect(candidate.purpose.length).toBeGreaterThan(0);
      expect(candidate.requiredStateBeat.length).toBeGreaterThan(0);
      expect(candidate.requiresFinalArt).toBe(false);
    }
  });
});
