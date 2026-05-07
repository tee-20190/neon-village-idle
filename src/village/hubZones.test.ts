import { describe, expect, it } from "vitest";

import { createInitialGameState } from "../sim/state";
import type { BuildingId } from "../sim/types";
import {
  DEFAULT_HUB_ZONE_ID,
  HUB_BUILDING_TARGET_ZONE_IDS,
  HUB_ZONE_IDS,
  HUB_ZONE_REGISTRY,
  getHubZoneTransitionsFrom,
  getPanelTriggerForBuilding,
  isTransitionUnlocked,
  type HubZoneId
} from "./hubZones";

describe("HubZoneRegistry", () => {
  it("defines the six canonical hub zones and only those zones", () => {
    expect(HUB_ZONE_IDS).toEqual([
      "commons-plaza",
      "solder-nook-interior",
      "glowhouse-interior",
      "project-board-archive",
      "lantern-gate-plaza",
      "rainline-dock"
    ]);
    expect(DEFAULT_HUB_ZONE_ID).toBe("commons-plaza");
    expect(Object.keys(HUB_ZONE_REGISTRY).sort()).toEqual(
      [...HUB_ZONE_IDS].sort()
    );
  });

  it("keeps every registry entry non-empty and scene-sized", () => {
    for (const zoneId of HUB_ZONE_IDS) {
      const entry = HUB_ZONE_REGISTRY[zoneId];
      expect(entry.zoneId).toBe(zoneId);
      expect(entry.displayName.length).toBeGreaterThan(0);
      expect(entry.sceneDimensions).toEqual({ width: 960, height: 540 });
      expect(entry.transitions.length).toBeGreaterThan(0);
      expect(entry.fallbackPlateColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(entry.audioBedKey.length).toBeGreaterThan(0);
    }
  });

  it("keeps every transition pointed at a valid fromZone and toZone", () => {
    for (const entry of Object.values(HUB_ZONE_REGISTRY)) {
      for (const trigger of entry.transitions) {
        expect(HUB_ZONE_IDS).toContain(trigger.fromZone);
        expect(HUB_ZONE_IDS).toContain(trigger.toZone);
        expect(trigger.fromZone).toBe(entry.zoneId);
        expect(trigger.reducedMotionTransitionsImmediately).toBe(true);
      }
    }
  });

  it("maps every commons building hit-zone to an in-zone panel trigger", () => {
    const commonsTransitions = getHubZoneTransitionsFrom("commons-plaza").filter(
      (trigger) => trigger.triggerKind === "building_hit_zone"
    );

    expect(commonsTransitions).toHaveLength(4);
    for (const [buildingId, targetZone] of Object.entries(
      HUB_BUILDING_TARGET_ZONE_IDS
    ) as Array<[BuildingId, HubZoneId]>) {
      expect(
        commonsTransitions.find(
          (trigger) =>
            trigger.sourceBuildingId === buildingId &&
            trigger.toZone === targetZone &&
            trigger.gating?.kind === "always"
        )
      ).toBeDefined();
      expect(getPanelTriggerForBuilding(targetZone, buildingId)).toBeDefined();
    }
  });

  it("keeps panel triggers in interiors and out of the plaza and dock", () => {
    expect(HUB_ZONE_REGISTRY["commons-plaza"].panelTriggers).toHaveLength(0);
    expect(HUB_ZONE_REGISTRY["rainline-dock"].panelTriggers).toHaveLength(0);
    expect(
      getPanelTriggerForBuilding("glowhouse-interior", "greenhouse")?.label
    ).toBe("Planter Table");
    expect(
      getPanelTriggerForBuilding("solder-nook-interior", "workshop")?.label
    ).toBe("Workbench");
    expect(
      getPanelTriggerForBuilding("project-board-archive", "project_board")?.label
    ).toBe("The Board");
    expect(
      getPanelTriggerForBuilding("lantern-gate-plaza", "expedition_gate")?.label
    ).toBe("Dispatch Lectern");
  });

  it("gates the Rainline Dock edge transition on first Watershed completion", () => {
    const dockTransition = getHubZoneTransitionsFrom("lantern-gate-plaza").find(
      (trigger) => trigger.toZone === "rainline-dock"
    );
    expect(dockTransition?.gating).toEqual({
      kind: "first_watershed_complete"
    });

    const defaultState = createInitialGameState(0);
    expect(isTransitionUnlocked(dockTransition!, defaultState)).toBe(false);

    const afterWatershed = {
      ...defaultState,
      prestige: {
        ...defaultState.prestige,
        watershed: {
          ...defaultState.prestige.watershed,
          generation: 1,
          lifetimeMarks: 1
        }
      }
    };
    expect(isTransitionUnlocked(dockTransition!, afterWatershed)).toBe(true);
  });

  it("wires Miri and sister anchors into the registry without rendering sister yet", () => {
    expect(
      HUB_ZONE_REGISTRY["commons-plaza"].npcAnchors.find(
        (anchor) => anchor.npcId === "miri"
      )?.priority
    ).toBe(10);
    expect(
      HUB_ZONE_REGISTRY["project-board-archive"].npcAnchors.find(
        (anchor) => anchor.npcId === "miri"
      )?.priority
    ).toBe(8);
    expect(
      HUB_ZONE_REGISTRY["lantern-gate-plaza"].npcAnchors.find(
        (anchor) => anchor.npcId === "miri"
      )?.priority
    ).toBe(6);
    expect(
      HUB_ZONE_REGISTRY["rainline-dock"].npcAnchors.find(
        (anchor) => anchor.npcId === "sister"
      )?.priority
    ).toBe(10);
  });
});
