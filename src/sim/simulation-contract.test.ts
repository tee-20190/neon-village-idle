import { describe, expect, it } from "vitest";
import {
  BASE_BIOMASS_PER_PART,
  BASE_PARTS_PER_SUPPLY,
  BUILDING_ORDER,
  PRESTIGE_REQUIREMENTS,
  ROUTES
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
  getPrestigePreview,
  getRates,
  startExpedition
} from "./core";
import { deserializeGame, serializeGame } from "./save";
import type { ResourceId, RewardDefinition, RouteId } from "./types";

describe("simulation deterministic contract", () => {
  it("initial state has expected resources and unlocked buildings", () => {
    const state = createInitialGameState(1_000);

    expect(state.resources).toEqual({
      biomass: 0,
      parts: 0,
      supplies: 0,
      scrap: 0,
      routeData: 0,
      blueprints: 0,
      routeMemory: 0,
      steam: 0,
      charge: 0
    });
    expect(state.automation).toEqual({
      autoPressParts: false,
      autoPackSupplies: false,
      supplyTarget: 3,
      autoRepeatRouteId: null,
      routinesOnboardingDismissed: false
    });
    expect(
      BUILDING_ORDER.map((buildingId) => state.buildings[buildingId].unlocked)
    ).toEqual([true, true, true, true]);
  });

  it("greenhouse produces biomass over time", () => {
    const state = createInitialGameState();
    const elapsedMs = 7_500;

    const advanced = advanceGame(state, elapsedMs);

    expect(advanced.resources.biomass).toBeCloseTo(
      getRates(state).biomassPerSecond * (elapsedMs / 1_000),
      3
    );
  });

  it("greenhouse upgrade changes production", () => {
    const funded = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, biomass: 25 }
    };
    const upgraded = buyUpgrade(funded, "better_grow_lights");

    const baseAfterTenSeconds = advanceGame(createInitialGameState(), 10_000);
    const upgradedAfterTenSeconds = advanceGame(upgraded, 10_000);

    expect(upgraded.upgrades.better_grow_lights).toBe(1);
    expect(getRates(upgraded).biomassPerSecond).toBeGreaterThan(
      getRates(funded).biomassPerSecond
    );
    expect(upgradedAfterTenSeconds.resources.biomass).toBeGreaterThan(
      baseAfterTenSeconds.resources.biomass
    );
  });

  it("workshop conversion spends and grants correct resources", () => {
    const biomassState = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        biomass: BASE_BIOMASS_PER_PART * 2,
        parts: 1
      }
    };
    const partsState = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        parts: BASE_PARTS_PER_SUPPLY * 2,
        supplies: 2
      }
    };

    const convertedParts = convertBiomassToParts(biomassState, 2);
    const convertedSupplies = convertPartsToSupplies(partsState, 1);

    expect(convertedParts.resources.biomass).toBe(0);
    expect(convertedParts.resources.parts).toBe(3);
    expect(convertedSupplies.resources.parts).toBe(BASE_PARTS_PER_SUPPLY);
    expect(convertedSupplies.resources.supplies).toBe(3);
  });

  it("expedition can be started when the player has enough supplies", () => {
    const state = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, scrap: 1, supplies: 3 }
    };
    const running = startExpedition(state, "flooded_server_farm");

    expect(running.expedition.active).toBe(true);
    expect(running.expedition.routeId).toBe("flooded_server_farm");
    expect(running.resources.supplies).toBe(
      state.resources.supplies - (ROUTES.flooded_server_farm.cost.supplies ?? 0)
    );
  });

  it("expedition cannot be started without enough supplies", () => {
    const state = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, supplies: 2 }
    };

    expect(startExpedition(state, "flooded_server_farm")).toBe(state);
  });

  it("expedition completion grants rewards", () => {
    const running = startExpedition(
      {
        ...createInitialGameState(),
        resources: { ...createInitialGameState().resources, scrap: 1, supplies: 3 }
      },
      "flooded_server_farm"
    );

    const completed = advanceGame(running, running.expedition.durationMs);

    expect(completed.expedition.active).toBe(false);
    expect(completed.resources.scrap).toBe(
      running.resources.scrap +
        (ROUTES.flooded_server_farm.guaranteedRewards.scrap ?? 0) +
        rewardAmount(ROUTES.flooded_server_farm.firstClearRewards, "scrap")
    );
    expect(completed.resources.routeData).toBe(
      running.resources.routeData +
        (ROUTES.flooded_server_farm.guaranteedRewards.routeData ?? 0) +
        rewardAmount(ROUTES.flooded_server_farm.firstClearRewards, "routeData")
    );
  });

  it("offline progress grants production", () => {
    const state = createInitialGameState();

    const loaded = applyOfflineProgress(state, 15_000);

    expect(loaded.resources.biomass).toBeCloseTo(75, 3);
  });

  it("suppresses blocking reports for short passive offline production", () => {
    const state = createInitialGameState();

    const loaded = applyOfflineProgress(state, 25_000);

    expect(loaded.resources.biomass).toBeGreaterThan(state.resources.biomass);
    expect(loaded.offlineReport).toBeNull();
    expect(
      loaded.notifications.some((note) => note.startsWith("While you were away"))
    ).toBe(false);
  });

  it("offline progress completes expeditions", () => {
    const running = startExpedition(
      {
        ...createInitialGameState(),
        resources: { ...createInitialGameState().resources, scrap: 1, supplies: 3 }
      },
      "flooded_server_farm"
    );

    const loaded = applyOfflineProgress(running, running.expedition.durationMs);

    expect(loaded.expedition.active).toBe(false);
    expect(loaded.resources.scrap).toBeGreaterThan(running.resources.scrap);
    expect(loaded.resources.routeData).toBeGreaterThan(running.resources.routeData);
  });

  it("save/load round trip preserves state", () => {
    const running = startExpedition(
      {
        ...createInitialGameState(2_000),
        totalElapsedMs: 12_345,
        resources: {
          biomass: 50,
          parts: 20,
          supplies: 10,
          scrap: 4,
          routeData: 1,
          blueprints: 0.5,
          routeMemory: 1,
          steam: 0,
          charge: 0
        },
        discoveries: [
          "market_alley_ruins",
          "neon_drain_switchyard"
        ] as RouteId[]
      },
      "old_arcology_door"
    );

    const loaded = deserializeGame(serializeGame(running, 10_000), 10_000);

    expect(loaded).toEqual(running);
  });

  it("prestige resets local progress and grants permanent routeMemory", () => {
    const state = {
      ...createInitialGameState(),
      resources: {
        biomass: 50,
        parts: 30,
        supplies: 20,
        scrap: 10,
        routeData: 0,
        blueprints: 0,
        routeMemory: 2,
        steam: 3,
        charge: 0
      },
      upgrades: {
        better_grow_lights: 1,
        recycled_tooling: 1,
        drone_packing: 1,
        village_routing_terminal: 1
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1,
        currentRunBlueprints: 0,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          flooded_server_farm: 2,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          flooded_server_farm: 5,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };
    const preview = getPrestigePreview(state);

    const prestiged = completeMajorExpedition(state);

    expect(preview.canPrestige).toBe(true);
    expect(prestiged.prestige.runs).toBe(2);
    expect(prestiged.resources.routeMemory).toBe(
      state.resources.routeMemory + preview.routeMemoryGained
    );
    expect(prestiged.resources).toMatchObject({
      biomass: 0,
      parts: 0,
      supplies: 0,
      scrap: 0,
      routeData: 0,
      steam: 0,
      charge: 0
    });
    expect(prestiged.upgrades).toEqual(createInitialGameState().upgrades);
    expect(prestiged.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(prestiged.prestige.lifetimeRouteCompletions.flooded_server_farm).toBe(5);
  });

  it("prestige cannot run before unlock condition", () => {
    const state = createInitialGameState();

    expect(getPrestigePreview(state).canPrestige).toBe(false);
    expect(completeMajorExpedition(state)).toBe(state);
  });
});

function rewardAmount(
  rewards: RewardDefinition[] | undefined,
  resource: ResourceId
): number {
  return rewards
    ?.filter((reward) => reward.resource === resource)
    .reduce((sum, reward) => sum + reward.amount, 0) ?? 0;
}
