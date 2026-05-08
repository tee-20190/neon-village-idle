import { describe, expect, it } from "vitest";
import {
  advanceGame,
  canStartExpedition,
  completeVillageProject,
  createEmptyRouteCompletions,
  createInitialGameState,
  getAvailableRoutes,
  getRouteIntelStatus,
  startExpedition
} from "./core";
import { finishExpedition } from "./expeditions";
import { PROJECTS } from "./balance";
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
        "Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, run it for scrap and Board-ready route data."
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
    expect(afterRepeat.resources.routeData).toBe(afterFirstClear.resources.routeData);
    expect(afterFirstClear.notifications).toContain(
      "First clear of Market Alley Ruins: +1 route data."
    );
    expect(afterFirstClear.notifications).toContain(
      "Recovered intel: Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, run it for scrap and Board-ready route data."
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
