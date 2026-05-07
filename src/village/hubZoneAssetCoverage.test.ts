import { describe, expect, it } from "vitest";

import { VILLAGE_VISUAL_ASSET_MANIFEST } from "./visualAssetManifest";
import {
  HUB_ZONE_ASSET_COVERAGE,
  HUB_ZONE_IDS,
  type HubZoneId
} from "./hubZones";
import type { VillageAssetId } from "./visualTypes";

describe("Hub zone visual asset coverage", () => {
  it("maps every village visual asset manifest entry to at least one primary zone", () => {
    const manifestAssetIds = Object.keys(
      VILLAGE_VISUAL_ASSET_MANIFEST
    ) as VillageAssetId[];
    const orphanedAssetIds = manifestAssetIds.filter(
      (assetId) => !HUB_ZONE_ASSET_COVERAGE[assetId]
    );

    expect(orphanedAssetIds).toEqual([]);
    for (const assetId of manifestAssetIds) {
      const coverage = HUB_ZONE_ASSET_COVERAGE[assetId];
      expect(HUB_ZONE_IDS).toContain(coverage.primaryZone);
      for (const echoZone of coverage.echoZones ?? []) {
        expect(HUB_ZONE_IDS).toContain(echoZone as HubZoneId);
      }
    }
  });
});
