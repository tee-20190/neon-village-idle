import { describe, expect, it } from "vitest";
import {
  BUILDING_ORDER,
  BUILDINGS,
  OFFLINE_CAP_MS,
  PRESTIGE_REQUIREMENTS,
  SAVE_VERSION
} from "./balance";
import {
  advanceGame,
  applyOfflineProgress,
  buyUpgrade,
  completeMajorExpedition,
  convertBiomassToParts,
  convertPartsToSupplies,
  createEmptyRouteCompletions,
  createInitialGameState,
  getAvailableRoutes,
  getMiriDialogue,
  getPrestigePreview,
  getQuickbarBuildingIds,
  getRates,
  getUpgradeCost,
  markBuildingVisited,
  talkToMiri,
  startExpedition
} from "./core";
import { deserializeGame, serializeGame } from "./save";

describe("simulation core", () => {
  it("creates the requested initial resource and building model", () => {
    const start = createInitialGameState(1000);

    expect(Object.keys(start.resources)).toEqual([
      "biomass",
      "parts",
      "supplies",
      "scrap",
      "routeData",
      "blueprints",
      "routeMemory"
    ]);
    expect(start.resources.biomass).toBe(0);
    expect(start.upgrades).toEqual({
      better_grow_lights: 0,
      recycled_tooling: 0,
      drone_packing: 0,
      village_routing_terminal: 0
    });
    expect(start.prestige).toEqual({
      runs: 0,
      currentRunBlueprints: 0,
      currentRunRouteCompletions: {
        market_alley_ruins: 0,
        flooded_server_farm: 0,
        old_arcology_door: 0
      },
      lifetimeRouteCompletions: {
        market_alley_ruins: 0,
        flooded_server_farm: 0,
        old_arcology_door: 0
      }
    });
    expect(BUILDING_ORDER).toEqual([
      "greenhouse",
      "workshop",
      "expedition_gate"
    ]);
    expect(Object.keys(start.buildings)).toEqual(BUILDING_ORDER);

    for (const buildingId of BUILDING_ORDER) {
      expect(start.buildings[buildingId]).toMatchObject({
        id: buildingId,
        displayName: BUILDINGS[buildingId].displayName,
        unlocked: true,
        visited: false,
        panelId: BUILDINGS[buildingId].panelId,
        quickbarAvailable: false
      });
    }
  });

  it("marks buildings visited before exposing them to quick access", () => {
    const start = createInitialGameState();
    const visited = markBuildingVisited(start, "workshop");

    expect(getQuickbarBuildingIds(start)).toEqual([]);
    expect(visited.buildings.workshop.visited).toBe(true);
    expect(visited.buildings.workshop.quickbarAvailable).toBe(true);
    expect(getQuickbarBuildingIds(visited)).toEqual(["workshop"]);
    expect(markBuildingVisited(visited, "workshop")).toBe(visited);
  });

  it("keeps Miri as a simple reactive NPC dialogue source", () => {
    const start = createInitialGameState();
    const withScrap = {
      ...start,
      resources: { ...start.resources, scrap: 1 }
    };
    const notified = talkToMiri(withScrap);

    expect(getMiriDialogue(start)).toContain("Miri:");
    expect(getMiriDialogue(withScrap)).toContain("Good scrap");
    expect(notified.notifications[0]).toBe(getMiriDialogue(withScrap));
  });

  it("produces biomass deterministically over time", () => {
    const start = createInitialGameState(1000);
    const after = advanceGame(start, 10_000);

    expect(getRates(start).biomassPerSecond).toBe(1);
    expect(after.resources.biomass).toBeCloseTo(10, 3);
  });

  it("applies route memory as a permanent production and expedition reward bonus", () => {
    const start = createInitialGameState();
    const withMemory = {
      ...start,
      resources: { ...start.resources, routeMemory: 3 }
    };

    expect(getRates(withMemory).biomassPerSecond).toBeCloseTo(1.15, 3);
    expect(getRates(withMemory).expeditionMultiplier).toBeCloseTo(1.15, 3);
  });

  it("buys upgrades only when resources are available", () => {
    const start = createInitialGameState();
    const funded = {
      ...start,
      resources: { ...start.resources, biomass: 25 }
    };
    const cost = getUpgradeCost(funded, "better_grow_lights");
    const upgraded = buyUpgrade(funded, "better_grow_lights");

    expect(cost).toEqual([{ resource: "biomass", amount: 25 }]);
    expect(upgraded.upgrades.better_grow_lights).toBe(1);
    expect(upgraded.resources.biomass).toBe(0);
    expect(getRates(upgraded).biomassPerSecond).toBe(2);

    const unchanged = buyUpgrade(start, "better_grow_lights");
    expect(unchanged).toBe(start);
    expect(unchanged.upgrades.better_grow_lights).toBe(0);
  });

  it("converts biomass into parts and parts into supplies at base workshop ratios", () => {
    const start = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, biomass: 10, parts: 5 }
    };
    const withParts = convertBiomassToParts(start);
    const withSupplies = convertPartsToSupplies(start);

    expect(getRates(start).biomassPerPart).toBe(10);
    expect(getRates(start).partsPerSupply).toBe(5);
    expect(withParts.resources.biomass).toBe(0);
    expect(withParts.resources.parts).toBe(6);
    expect(withParts.resources.supplies).toBe(start.resources.supplies);
    expect(withSupplies.resources.parts).toBe(0);
    expect(withSupplies.resources.supplies).toBe(start.resources.supplies + 1);
  });

  it("applies workshop upgrades to conversion and expedition rates", () => {
    const funded = {
      ...createInitialGameState(),
      resources: {
        biomass: 0,
        parts: 100,
        supplies: 100,
        scrap: 0,
        routeData: 10,
        blueprints: 0,
        routeMemory: 0
      }
    };

    const tooExpensiveDronePacking = {
      ...funded,
      resources: { ...funded.resources, supplies: 0 }
    };
    expect(buyUpgrade(tooExpensiveDronePacking, "drone_packing")).toBe(
      tooExpensiveDronePacking
    );

    const tooled = buyUpgrade(funded, "recycled_tooling");
    const packed = buyUpgrade(funded, "drone_packing");
    const routed = buyUpgrade(funded, "village_routing_terminal");

    expect(getRates(tooled).biomassPerPart).toBe(9);
    expect(getRates(packed).expeditionMultiplier).toBeGreaterThan(
      getRates(funded).expeditionMultiplier
    );
    expect(getRates(routed).expeditionSpeedMultiplier).toBeGreaterThan(
      getRates(funded).expeditionSpeedMultiplier
    );
  });

  it("starts and completes an expedition with deterministic rewards", () => {
    const start = {
      ...createInitialGameState(),
      resources: {
        biomass: 100,
        parts: 100,
        supplies: 100,
        scrap: 0,
        routeData: 0,
        blueprints: 0,
        routeMemory: 0
      }
    };
    const running = startExpedition(start, "market_alley_ruins");

    expect(running.expedition.active).toBe(true);
    expect(running.expedition).toMatchObject({
      routeId: "market_alley_ruins",
      startedAtMs: start.totalElapsedMs,
      remainingMs: 60_000,
      durationMs: 60_000,
      expectedCompletionAtMs: start.totalElapsedMs + 60_000,
      cost: { supplies: 1 }
    });
    expect(running.resources.supplies).toBe(99);

    const almostComplete = advanceGame(running, running.expedition.durationMs - 1);
    expect(almostComplete.expedition.active).toBe(true);

    const completed = advanceGame(running, running.expedition.durationMs);
    expect(completed.expedition.active).toBe(false);
    expect(completed.resources.scrap).toBeGreaterThan(running.resources.scrap);
    expect(
      completed.prestige.currentRunRouteCompletions.market_alley_ruins
    ).toBe(1);
    expect(
      completed.prestige.lifetimeRouteCompletions.market_alley_ruins
    ).toBe(1);
  });

  it("reveals route progression through first expedition rewards", () => {
    const start = createInitialGameState();

    expect(getAvailableRoutes(start)).toEqual(["market_alley_ruins"]);
    expect(startExpedition(start, "flooded_server_farm")).toBe(start);
    expect(startExpedition(start, "old_arcology_door")).toBe(start);

    const firstRun = startExpedition(start, "market_alley_ruins");
    const afterMarket = advanceGame(firstRun, firstRun.expedition.durationMs);
    expect(afterMarket.resources.scrap).toBeGreaterThan(0);
    expect(getAvailableRoutes(afterMarket)).toContain("flooded_server_farm");

    const withRouteData = {
      ...start,
      resources: { ...start.resources, routeData: 1 }
    };
    expect(getAvailableRoutes(withRouteData)).toContain("old_arcology_door");

    const running = startExpedition(afterMarket, "flooded_server_farm");
    const completed = advanceGame(running, running.expedition.durationMs);

    expect(completed.discoveries).toContain("flooded_server_farm");
    expect(completed.resources.routeData).toBeGreaterThan(start.resources.routeData);
    expect(getAvailableRoutes(completed)).toContain("old_arcology_door");
  });

  it("applies offline progress when deserializing a save", () => {
    const start = createInitialGameState(1000);
    const raw = serializeGame(start, 1000);
    const loaded = deserializeGame(raw, 61_000);

    expect(loaded.resources.biomass).toBeCloseTo(60, 3);
    expect(loaded.notifications[0]).toContain("While you were away for 1m");
    expect(loaded.notifications[0]).toContain("60.0 biomass");
  });

  it("serializes save metadata with version and lastSavedAt", () => {
    const raw = serializeGame(createInitialGameState(1000), 12_345);
    const payload = JSON.parse(raw);

    expect(payload.version).toBe(SAVE_VERSION);
    expect(payload.lastSavedAt).toBe(12_345);
    expect(payload.savedAt).toBeUndefined();
    expect(payload.state.version).toBe(SAVE_VERSION);
  });

  it("keeps legacy savedAt saves loadable for offline progress", () => {
    const raw = JSON.stringify({
      version: 6,
      savedAt: 1000,
      state: createInitialGameState(1000)
    });
    const loaded = deserializeGame(raw, 31_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources.biomass).toBeCloseTo(30, 3);
  });

  it("caps offline production at the MVP limit", () => {
    const start = createInitialGameState(1000);
    const loaded = applyOfflineProgress(start, OFFLINE_CAP_MS + 60 * 60 * 1000);

    expect(loaded.resources.biomass).toBeCloseTo(OFFLINE_CAP_MS / 1000, 3);
    expect(loaded.notifications[0]).toContain("(capped)");
  });

  it("completes active expeditions during offline progress", () => {
    const running = startExpedition(
      {
        ...createInitialGameState(1000),
        resources: {
          biomass: 0,
          parts: 8,
          supplies: 10,
          scrap: 1,
          routeData: 0,
          blueprints: 0,
          routeMemory: 0
        }
      },
      "flooded_server_farm"
    );
    const raw = serializeGame(running, 1000);
    const loaded = deserializeGame(raw, 181_000);

    expect(loaded.expedition.active).toBe(false);
    expect(loaded.resources.scrap).toBeGreaterThan(running.resources.scrap);
    expect(loaded.resources.routeData).toBeGreaterThan(running.resources.routeData);
    expect(loaded.notifications).toContain(
      "Flooded Server Farm returned with scrap and route data."
    );
  });

  it("migrates legacy upgrade ids when loading old saves", () => {
    const legacyState = {
      ...createInitialGameState(1000),
      version: 3,
      upgrades: {
        greenhouse_growth: 2,
        workshop_recycler: 1,
        drone_frames: 3
      }
    };
    const raw = JSON.stringify({
      version: 3,
      savedAt: 1000,
      state: legacyState
    });

    const loaded = deserializeGame(raw, 1000);

    expect(loaded.upgrades).toEqual({
      better_grow_lights: 2,
      recycled_tooling: 1,
      drone_packing: 3,
      village_routing_terminal: 0
    });
  });

  it("unlocks prestige through repeated Old Arcology Door completions", () => {
    let state = {
      ...createInitialGameState(),
      resources: {
        biomass: 0,
        parts: 8,
        supplies: 100,
        scrap: 0,
        routeData: 1,
        blueprints: 0,
        routeMemory: 0
      }
    };

    for (let index = 0; index < PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions; index += 1) {
      const running = startExpedition(state, "old_arcology_door");
      state = advanceGame(running, running.expedition.durationMs);
    }

    expect(state.prestige.currentRunRouteCompletions.old_arcology_door).toBe(
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
    );
    expect(state.prestige.lifetimeRouteCompletions.old_arcology_door).toBe(
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
    );
    expect(getPrestigePreview(state).canPrestige).toBe(true);
    expect(getPrestigePreview(state).routeMemoryGained).toBeGreaterThan(0);
  });

  it("performs a pure prestige reset while keeping permanent progress", () => {
    const visited = markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    );
    const start = {
      ...visited,
      totalElapsedMs: 123_000,
      expeditionCount: 4,
      resources: {
        biomass: 500,
        parts: 140,
        supplies: 45,
        scrap: 90,
        routeData: 100,
        blueprints: 5,
        routeMemory: 2
      },
      upgrades: {
        better_grow_lights: 2,
        recycled_tooling: 1,
        drone_packing: 1,
        village_routing_terminal: 1
      },
      prestige: {
        runs: 1,
        currentRunBlueprints: 5,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: 2
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: 7
        }
      }
    };
    const running = startExpedition(start, "market_alley_ruins");
    const preview = getPrestigePreview(running);

    const prestiged = completeMajorExpedition(running);

    expect(preview.canPrestige).toBe(true);
    expect(prestiged.prestige.runs).toBe(2);
    expect(prestiged.resources.routeMemory).toBe(2 + preview.routeMemoryGained);
    expect(prestiged.resources.blueprints).toBe(5);
    expect(prestiged.resources.biomass).toBe(0);
    expect(prestiged.resources.parts).toBe(8);
    expect(prestiged.resources.supplies).toBe(10);
    expect(prestiged.resources.scrap).toBe(0);
    expect(prestiged.resources.routeData).toBe(0);
    expect(prestiged.upgrades).toEqual(createInitialGameState().upgrades);
    expect(prestiged.expedition.active).toBe(false);
    expect(prestiged.totalElapsedMs).toBe(running.totalElapsedMs);
    expect(prestiged.expeditionCount).toBe(running.expeditionCount);
    expect(prestiged.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(prestiged.prestige.currentRunBlueprints).toBe(0);
    expect(prestiged.prestige.lifetimeRouteCompletions.old_arcology_door).toBe(7);
    expect(getPrestigePreview(prestiged).canPrestige).toBe(false);
    expect(getAvailableRoutes(prestiged)).not.toContain("old_arcology_door");
    expect(prestiged.buildings.workshop.visited).toBe(true);
  });

  it("does not prestige before a major expedition threshold is met", () => {
    const start = createInitialGameState();

    expect(getPrestigePreview(start)).toMatchObject({
      canPrestige: false,
      routeMemoryGained: 0
    });
    expect(completeMajorExpedition(start)).toBe(start);
  });
});
