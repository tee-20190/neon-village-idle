import { describe, expect, it } from "vitest";
import {
  advanceGame,
  canStartExpedition,
  completeVillageProject,
  createEmptyRouteCompletions,
  createInitialGameState,
  getAvailableRoutes,
  getExpeditionSignalStatus,
  getAvailableVillageProjectIds,
  getRouteIntelStatus,
  getRouteLockReason,
  signalCrew,
  startExpedition
} from "./core";
import { finishExpedition } from "./expeditions";
import { PROJECTS, ROUTES, STARTER_ROUTE_IDS } from "./balance";
import type { GameState, ResourceId } from "./types";

describe("expedition completion contracts", () => {
  it("completing a route increments route completion count", () => {
    const running = startExpedition(
      withResources(createInitialGameState(), { supplies: 10 }),
      "market_alley_ruins"
    );

    const completed = advanceGame(running, running.expedition.durationMs);

    expect(
      completed.prestige.currentRunRouteCompletions.market_alley_ruins
    ).toBe(1);
    expect(
      completed.prestige.lifetimeRouteCompletions.market_alley_ruins
    ).toBe(1);
  });

  it("first-clear rewards and route intel unlock only once", () => {
    const start = withResources(createInitialGameState(), { supplies: 10 });
    expect(getRouteIntelStatus(start, "market_alley_ruins")).toMatchObject({
      unlocked: false,
      intel:
        "Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, chase Skylights while Flooded Server Farm offers richer salvage."
    });

    const firstRun = startExpedition(
      start,
      "market_alley_ruins"
    );
    const afterFirstClear = advanceGame(firstRun, firstRun.expedition.durationMs);

    const repeatRun = startExpedition(afterFirstClear, "market_alley_ruins");
    const afterRepeat = advanceGame(repeatRun, repeatRun.expedition.durationMs);

    expect(getRouteIntelStatus(afterFirstClear, "market_alley_ruins").unlocked).toBe(
      true
    );
    expect(afterFirstClear.resources.routeData).toBe(1);
    expect(afterFirstClear.resources.scrap).toBeGreaterThanOrEqual(28);
    expect(afterRepeat.resources.routeData).toBe(afterFirstClear.resources.routeData);
    expect(afterFirstClear.notifications).toContain(
      "First clear of Market Alley Ruins: +20 scrap, +1 route data."
    );
    expect(afterFirstClear.notifications).toContain(
      "Recovered intel: Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, chase Skylights while Flooded Server Farm offers richer salvage."
    );
    expect(
      afterFirstClear.notifications.some((note) =>
        note.includes("Recovered intel: First-clear intel:")
      )
    ).toBe(false);
    expect(afterFirstClear.notifications).toContain(
      "A damp courier drone skids under the awning, tape flags fluttering from its side panels."
    );
    expect(
      afterRepeat.notifications.filter((note) =>
        note.startsWith("First clear of Market Alley Ruins")
      )
    ).toHaveLength(1);
    expect(
      afterRepeat.notifications.filter((note) =>
        note.startsWith("Recovered intel:")
      )
    ).toHaveLength(1);
    expect(
      afterRepeat.notifications.filter((note) =>
        note.startsWith("A damp courier drone skids")
      )
    ).toHaveLength(1);
  });

  it("offers starter route choice without letting Flooded become the first wait wall", () => {
    const fresh = createInitialGameState();

    expect(STARTER_ROUTE_IDS).toEqual([
      "market_alley_ruins",
      "rooftop_scrapline",
      "flooded_server_farm"
    ]);
    expect(getAvailableRoutes(fresh)).toContain("market_alley_ruins");
    expect(getAvailableRoutes(fresh)).toContain("rooftop_scrapline");
    expect(getAvailableRoutes(fresh)).not.toContain("flooded_server_farm");
    expect(getRouteLockReason(fresh, "flooded_server_farm")).toBe(
      "Available after a starter route brings back scrap."
    );

    const running = startExpedition(
      withResources(fresh, { supplies: 2 }),
      "rooftop_scrapline"
    );
    const returned = advanceGame(running, running.expedition.durationMs);

    expect(returned.resources.scrap).toBeGreaterThanOrEqual(37);
    expect(returned.resources.parts).toBe(1);
    expect(returned.resources.routeData).toBe(1);
    expect(getRouteLockReason(returned, "flooded_server_farm")).toBeNull();
    expect(getAvailableVillageProjectIds(returned)).toContain(
      "patch-glowhouse-skylights"
    );
  });

  it("makes first Canal Relay a stronger post-Flooded choice without making repeat Canal the scrap farm", () => {
    const flooded = ROUTES.flooded_server_farm;
    const canal = ROUTES.canal_relay_rooftops;

    expect(canal.unlock).toMatchObject({ discovery: "flooded_server_farm" });
    expect(canal.cost.supplies).toBe(flooded.cost.supplies);
    expect(totalRouteReward("canal_relay_rooftops", "scrap")).toBeGreaterThan(
      flooded.guaranteedRewards.scrap ?? 0
    );
    expect(totalRouteReward("canal_relay_rooftops", "routeData")).toBeGreaterThan(
      flooded.guaranteedRewards.routeData ?? 0
    );
    expect(totalRouteReward("canal_relay_rooftops", "blueprints")).toBe(1);
    expect(scrapPerSecond(canal)).toBeLessThan(scrapPerSecond(flooded));
  });

  it("Neon Drain Switchyard is locked before Map the Switchyard", () => {
    const state = withResources(createInitialGameState(), { supplies: 100 });

    expect(getAvailableRoutes(state)).not.toContain("neon_drain_switchyard");
    expect(canStartExpedition(state, "neon_drain_switchyard")).toBe(false);
    expect(startExpedition(state, "neon_drain_switchyard")).toBe(state);
  });

  it("Neon Drain Switchyard can be started after Map the Switchyard and enough supplies", () => {
    const mapped = completeSwitchyardMap();
    const ready = withResources(mapped, { supplies: 5 });

    expect(canStartExpedition(ready, "neon_drain_switchyard")).toBe(true);

    const running = startExpedition(ready, "neon_drain_switchyard");

    expect(running.expedition.active).toBe(true);
    expect(running.expedition.routeId).toBe("neon_drain_switchyard");
    expect(running.resources.supplies).toBe(0);
  });

  it("uses Lantern Gate Beacon dispatch and return feed copy when routing is upgraded", () => {
    const mapped = completeSwitchyardMap();
    const ready = withResources(mapped, { supplies: 1 });

    const running = startExpedition(ready, "market_alley_ruins");
    expect(running.notifications[0]).toContain("followed the Lantern Gate beacon");

    const completed = advanceGame(running, running.expedition.durationMs);
    expect(completed.notifications[0]).toContain("Beacon routing brought them back");
  });

  it("keeps drops locked through repeated non-Flooded Server Farm returns", () => {
    let state = createInitialGameState();

    for (let index = 0; index < 100; index += 1) {
      state = finishExpedition(state, "market_alley_ruins", index + 1);
    }

    expect(state.drops.unlocked).toBe(false);
    expect(state.drops.inventory).toHaveLength(0);
  });

  it("unlocks drops on first Flooded Server Farm clear and fires the guarantee", () => {
    const completed = finishExpedition(
      createInitialGameState(),
      "flooded_server_farm",
      44
    );

    expect(completed.drops.unlocked).toBe(true);
    expect(completed.drops.inventory).toHaveLength(1);
    expect(["common", "uncommon"]).toContain(
      completed.drops.inventory[0].rolledRarity
    );
    expect(completed.drops.pity.unlockGuaranteeFired).toBe(true);
    expect(completed.notifications[1]).toMatch(
      /^Route find: .+ - (Common|Uncommon) (Lens|Kit|Charm), \+/
    );
  });

  it("runs post-unlock pity through expedition returns", () => {
    let state = {
      ...createInitialGameState(),
      drops: {
        ...createInitialGameState().drops,
        unlocked: true,
        pity: {
          routeReturnsSinceRare: 0,
          nextGuaranteedRareAt: 20,
          unlockGuaranteeFired: true
        }
      }
    };

    for (let index = 0; index < 20; index += 1) {
      state = finishExpedition(state, "market_alley_ruins", 1);
    }
    state = finishExpedition(state, "market_alley_ruins", 2);

    expect(state.drops.inventory).toHaveLength(1);
    expect(["rare", "epic", "legendary"]).toContain(
      state.drops.inventory[0].rolledRarity
    );
    expect(state.drops.pity.routeReturnsSinceRare).toBe(0);
  });

  it("keeps Signal Crew hidden from the first shakedown and unlocks it on the next eligible route", () => {
    const firstRun = startExpedition(
      withResources(createInitialGameState(0), { supplies: 2 }),
      "market_alley_ruins"
    );

    expect(getExpeditionSignalStatus(firstRun)).toMatchObject({
      eligible: false,
      ready: false
    });
    expect(signalCrew(firstRun)).toBe(firstRun);

    const returned = advanceGame(firstRun, firstRun.expedition.durationMs);
    const repeatRun = startExpedition(
      withResources(returned, { supplies: 1 }),
      "market_alley_ruins"
    );
    const repeatStatus = getExpeditionSignalStatus(repeatRun);

    expect(repeatRun.expedition.durationMs).toBe(60_000);
    expect(repeatStatus).toMatchObject({
      eligible: true,
      ready: false,
      checksThisRoute: 0,
      checksRemaining: 4,
      bonusPerCheckMs: 4_800,
      maxBonusMs: 19_200,
      nextReadyInMs: 8_000
    });
    expect(signalCrew(repeatRun)).toBe(repeatRun);
  });

  it("Signal Crew shaves active route time without changing route rewards", () => {
    const firstRun = startExpedition(
      withResources(createInitialGameState(0), { supplies: 2 }),
      "market_alley_ruins"
    );
    const returned = advanceGame(firstRun, firstRun.expedition.durationMs);
    const repeatRun = startExpedition(
      withResources(returned, { supplies: 1 }),
      "market_alley_ruins"
    );
    const ready = advanceGame(
      repeatRun,
      getExpeditionSignalStatus(repeatRun).cooldownMs
    );
    const signaled = signalCrew(ready);

    expect(getExpeditionSignalStatus(ready).ready).toBe(true);
    expect(signaled.expedition.remainingMs).toBe(
      ready.expedition.remainingMs - 4_800
    );
    expect(signaled.expedition.expectedCompletionAtMs).toBe(
      ready.expedition.expectedCompletionAtMs - 4_800
    );
    expect(signaled.expedition.signal).toMatchObject({
      checksThisRoute: 1,
      bonusMsApplied: 4_800,
      lastCheckedAtMs: ready.totalElapsedMs
    });
    expect(signaled.resources).toEqual(ready.resources);

    const completed = advanceGame(signaled, signaled.expedition.remainingMs);
    expect(completed.expedition.active).toBe(false);
    expect(completed.resources.scrap).toBeGreaterThan(returned.resources.scrap);
  });

  it("caps Signal Crew at four checks and thirty-two percent of route duration", () => {
    const firstRun = startExpedition(
      withResources(createInitialGameState(0), { supplies: 2 }),
      "market_alley_ruins"
    );
    const returned = advanceGame(firstRun, firstRun.expedition.durationMs);
    let active = startExpedition(
      withResources(returned, { supplies: 1 }),
      "market_alley_ruins"
    );

    for (let index = 0; index < 4; index += 1) {
      active = advanceGame(active, getExpeditionSignalStatus(active).cooldownMs);
      active = signalCrew(active);
    }

    const cappedStatus = getExpeditionSignalStatus(active);
    expect(cappedStatus).toMatchObject({
      capped: true,
      ready: false,
      checksThisRoute: 4,
      checksRemaining: 0,
      bonusMsApplied: 19_200
    });
    expect(signalCrew(active)).toBe(active);
  });
});

function completeSwitchyardMap(): GameState {
  const withSkylights = completeVillageProject(
    makePatchGlowhouseReady(),
    "patch-glowhouse-skylights"
  );
  const withBeacon = completeVillageProject(
    withProjectCost(withSkylights, "rig-lantern-gate-beacon"),
    "rig-lantern-gate-beacon"
  );
  return completeVillageProject(
    withProjectCost(withBeacon, "map-the-switchyard"),
    "map-the-switchyard"
  );
}

function makePatchGlowhouseReady(): GameState {
  return {
    ...withProjectCost(createInitialGameState(), "patch-glowhouse-skylights"),
    prestige: {
      ...createInitialGameState().prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 1
      }
    }
  };
}

function totalRouteReward(
  routeId: keyof typeof ROUTES,
  resource: ResourceId
): number {
  const route = ROUTES[routeId];
  return (
    (route.guaranteedRewards[resource] ?? 0) +
    (route.firstClearRewards ?? [])
      .filter((reward) => reward.resource === resource)
      .reduce((sum, reward) => sum + reward.amount, 0)
  );
}

function scrapPerSecond(route: (typeof ROUTES)[keyof typeof ROUTES]): number {
  return (route.guaranteedRewards.scrap ?? 0) / (route.durationMs / 1000);
}

function withProjectCost(
  state: GameState,
  projectId: keyof typeof PROJECTS
): GameState {
  return withResources(
    state,
    Object.fromEntries(
      PROJECTS[projectId].cost.map((cost) => [cost.resource, cost.amount])
    )
  );
}

function withResources(
  state: GameState,
  resources: Partial<Record<ResourceId, number>>
): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      ...resources
    }
  };
}
