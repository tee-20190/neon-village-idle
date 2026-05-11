import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FEATURE_FLAGS } from "../config/featureFlags";
import { createInitialGameState } from "../sim/state";
import HubZonePlate, {
  getHubZonePlateMountRegions,
  getHubZonePlateState
} from "./HubZonePlate";
import {
  HUB_ZONE_PLATE_OVERLAY_REGIONS,
  HUB_ZONE_PLATE_STATES,
  HUB_ZONE_PLATE_SVGS,
  HUB_ZONE_PLATE_ZONE_IDS
} from "./hubZonePlateArtifact";
import { getVillageVisualState } from "./visualState";
import type { VillageAssetId, VillageVisualState } from "./visualTypes";

const COMMONS_RAINLINE_ANCHORS = [
  "solder-nook",
  "lantern-gate",
  "project-board",
  "glowhouse"
] as const;

afterEach(() => {
  setCommonsPlazaV2Flag(true);
  cleanup();
});

describe("HubZonePlate", () => {
  it("extracts every V2 zone and state with the locked 960x540 SVG viewBox", () => {
    expect(HUB_ZONE_PLATE_ZONE_IDS).toEqual([
      "lantern-gate-plaza",
      "project-board-archive",
      "glowhouse-interior",
      "solder-nook-interior",
      "rainline-dock"
    ]);

    for (const zoneId of HUB_ZONE_PLATE_ZONE_IDS) {
      expect(HUB_ZONE_PLATE_SVGS[zoneId].base).toContain(
        'viewBox="0 0 960 540"'
      );
      for (const state of HUB_ZONE_PLATE_STATES) {
        expect(HUB_ZONE_PLATE_SVGS[zoneId].states[state]).toContain(
          'viewBox="0 0 960 540"'
        );
      }
    }
  });

  it("renders the selected zone state and preserves artifact overlay anchors", () => {
    const { container } = render(
      <HubZonePlate
        zoneId="lantern-gate-plaza"
        state="event-trigger"
        reducedMotion={false}
      />
    );

    const backdrop = container.querySelector('[data-region="zone-backdrop"]');
    expect(backdrop?.getAttribute("data-zone-id")).toBe("lantern-gate-plaza");
    expect(backdrop?.getAttribute("data-state")).toBe("event-trigger");
    expect(container.querySelector('svg[viewBox="0 0 960 540"]')).toBeTruthy();
    expect(
      container.querySelector('[data-overlay-id="dispatch-locker-mount"]')
    ).toBeTruthy();
    expect(
      container.querySelectorAll('[data-overlay-source="artifact"]').length
    ).toBe(HUB_ZONE_PLATE_OVERLAY_REGIONS["lantern-gate-plaza"].length);
  });

  it("renders commons-plaza through the shared plate shell and preserves Rainline anchors", () => {
    const { container } = render(
      <HubZonePlate
        zoneId="commons-plaza"
        state="active"
        reducedMotion={false}
      />
    );

    const backdrop = container.querySelector('[data-region="zone-backdrop"]');
    expect(backdrop?.getAttribute("data-zone-id")).toBe("commons-plaza");
    expect(backdrop?.getAttribute("data-state")).toBe("active");
    expect(
      container.querySelector('[data-region="root"][data-zone-id="commons-plaza"]')
    ).toBeTruthy();

    for (const anchorName of COMMONS_RAINLINE_ANCHORS) {
      expect(container.querySelector(`[data-anchor="${anchorName}"]`)).toBeTruthy();
    }

    const registryRegions = container.querySelectorAll(
      '[data-region="overlay-region"][data-zone-id="commons-plaza"][data-overlay-source="registry"]'
    );
    expect(registryRegions.length).toBe(
      getHubZonePlateMountRegions("commons-plaza").length
    );
    expect(
      container.querySelector('[data-overlay-id="registry-player-spawn"]')
    ).toBeTruthy();
  });

  it("renders the Commons Plaza V2 stack by default while keeping v1 fallback mounted", () => {
    const { container } = render(
      <HubZonePlate
        zoneId="commons-plaza"
        state="event-trigger"
        reducedMotion={false}
      />
    );

    expect(
      container.querySelector('[data-region="commons-plaza-v2-stack"]')
    ).toBeTruthy();
    expect(
      container.querySelector('[data-region="raster-fallback"]')
    ).toBeTruthy();
    expect(
      container.querySelector(
        '[data-overlay-id="commons.walk-plane.dispatch-crate"]'
      )
    ).toBeTruthy();
    expect(container.querySelector(".hub-zone-plate-shell-commons-v2"))
      .toBeTruthy();
  });

  it("falls back to the Rainline Plate v1 branch when Commons V2 is disabled", () => {
    setCommonsPlazaV2Flag(false);

    const { container } = render(
      <HubZonePlate
        zoneId="commons-plaza"
        state="active"
        reducedMotion={false}
      />
    );

    expect(
      container.querySelector('[data-region="commons-plaza-v2-stack"]')
    ).toBeNull();
    expect(
      container.querySelector('[data-region="root"][data-zone-id="commons-plaza"]')
    ).toBeTruthy();
    for (const anchorName of COMMONS_RAINLINE_ANCHORS) {
      expect(container.querySelector(`[data-anchor="${anchorName}"]`)).toBeTruthy();
    }
  });

  it("exposes at least twenty-four total mount anchors across V2 zones", () => {
    const artifactAnchorCount = Object.values(HUB_ZONE_PLATE_OVERLAY_REGIONS)
      .flat()
      .length;
    const totalMountCount = HUB_ZONE_PLATE_ZONE_IDS.flatMap((zoneId) =>
      getHubZonePlateMountRegions(zoneId)
    ).length;

    expect(artifactAnchorCount).toBe(22);
    expect(totalMountCount).toBeGreaterThanOrEqual(24);
    expect(totalMountCount).toBeGreaterThan(artifactAnchorCount);
  });

  it("derives all five plate states from visual state and reduced motion", () => {
    const baseVisual = getVillageVisualState(createInitialGameState(0));

    expect(
      getHubZonePlateState("solder-nook-interior", withVisual(baseVisual), false)
    ).toBe("idle");
    expect(
      getHubZonePlateState(
        "solder-nook-interior",
        withVisual(baseVisual, [], "workshop"),
        false
      )
    ).toBe("active");
    expect(
      getHubZonePlateState(
        "solder-nook-interior",
        withVisual(baseVisual, ["particle_workshop_conversion_sparks"]),
        false
      )
    ).toBe("event-trigger");
    expect(
      getHubZonePlateState(
        "solder-nook-interior",
        withVisual(baseVisual, ["lighting_change_condition_active_02"]),
        false
      )
    ).toBe("condition-applied");
    expect(
      getHubZonePlateState(
        "solder-nook-interior",
        withVisual(baseVisual, ["lighting_change_condition_active_02"]),
        true
      )
    ).toBe("reduced-motion");
    expect(
      getHubZonePlateState(
        "commons-plaza",
        withVisual(baseVisual, ["building_variant_glowhouse_t2"]),
        false
      )
    ).toBe("active");
    expect(
      getHubZonePlateState(
        "commons-plaza",
        withVisual(baseVisual, ["lighting_change_watershed_reset_blue_sheen"]),
        false
      )
    ).toBe("event-trigger");
  });
});

function withVisual(
  visualState: VillageVisualState,
  activeAssetIds: readonly VillageAssetId[] = [],
  targetBuildingId: VillageVisualState["objective"]["targetBuildingId"] = null
): VillageVisualState {
  return {
    ...visualState,
    objective: {
      ...visualState.objective,
      targetBuildingId
    },
    activeAssetIds
  };
}

function setCommonsPlazaV2Flag(enabled: boolean) {
  (FEATURE_FLAGS as { enableCommonsPlazaV2: boolean }).enableCommonsPlazaV2 =
    enabled;
}
