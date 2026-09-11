import { describe, expect, it } from "vitest";
import { PROJECT_ORDER, PROJECTS, ROUTES } from "./balance";
import { runBalanceSimulation } from "./balanceSimulation";
import {
  canCompleteVillageProject,
  completeVillageProject,
  createEmptyRouteCompletions,
  createInitialGameState,
  isVillageProjectCompleted,
  isVillageProjectUnlocked
} from "./core";
import { finishExpedition } from "./expeditions";
import { deserializeGame, serializeGame } from "./save";
import type { GameState, ResourceId, RouteId, VillageProjectId } from "./types";
import type { FiniteCapSimReport } from "./finiteCap";

const PROJECT_ID = "tune-causeway-wind-chimes";
const ROUTE_ID = "signal_lantern_causeway";
const EXISTING_RESOURCES: ReadonlySet<ResourceId> = new Set([
  "biomass",
  "parts",
  "supplies",
  "scrap",
  "routeData",
  "blueprints",
  "routeMemory"
]);

describe("Slice 0.11.2 project expansion", () => {
  it("keeps Tune Causeway Wind Chimes registered as the baseline fifth project", () => {
    const project = PROJECTS[PROJECT_ID];

    expect(PROJECT_ORDER[4]).toBe(PROJECT_ID);
    expect(PROJECT_ORDER.length).toBeGreaterThanOrEqual(5);
    expect(project.name).toBe("Tune Causeway Wind Chimes");
    expect(project.unlock).toEqual({
      routeId: ROUTE_ID,
      routeCompletions: 1,
      description: "Clear Signal Lantern Causeway once."
    });
    expect(project.cost.map((cost) => cost.resource)).toEqual([
      "scrap",
      "routeData"
    ]);
    expect(project.cost.every((cost) => EXISTING_RESOURCES.has(cost.resource)))
      .toBe(true);
    expect(project.effects.every((effect) => effect.length > 0)).toBe(true);
  });

  it("initializes as incomplete and unlocks from one Signal Lantern Causeway clear", () => {
    const fresh = createInitialGameState(0);
    const cleared = withSignalLanternCausewayClear(fresh);

    expect(fresh.villageProjects.completedProjectIds).not.toContain(PROJECT_ID);
    expect(isVillageProjectCompleted(fresh, PROJECT_ID)).toBe(false);
    expect(isVillageProjectUnlocked(fresh, PROJECT_ID)).toBe(false);
    expect(isVillageProjectUnlocked(cleared, PROJECT_ID)).toBe(true);
  });

  it("completes through the existing project API once unlocked and funded", () => {
    const ready = withProjectCost(
      withSignalLanternCausewayClear(createInitialGameState(0)),
      PROJECT_ID
    );

    expect(canCompleteVillageProject(ready, PROJECT_ID)).toBe(true);

    const completed = completeVillageProject(ready, PROJECT_ID);
    expect(isVillageProjectCompleted(completed, PROJECT_ID)).toBe(true);
    expect(completed.villageProjects.completedProjectIds.at(-1)).toBe(PROJECT_ID);
    for (const cost of PROJECTS[PROJECT_ID].cost) {
      expect(completed.resources[cost.resource]).toBe(
        ready.resources[cost.resource] - cost.amount
      );
    }
  });

  it("raises only expedition route data yield by five percent rounded down", () => {
    const route = ROUTES[ROUTE_ID];
    const base = expeditionRewardState(false);
    const boosted = expeditionRewardState(true);
    const multiplier = 1 + base.upgrades.drone_packing * 0.18;
    const baseRouteDataYield =
      (route.guaranteedRewards.routeData ?? 0) * multiplier;

    const withoutProject = finishExpedition(base, ROUTE_ID, 0);
    const withProject = finishExpedition(boosted, ROUTE_ID, 0);

    expect(withoutProject.resources.routeData).toBeCloseTo(
      baseRouteDataYield,
      3
    );
    expect(withProject.resources.routeData).toBe(
      Math.floor(baseRouteDataYield * 1.05)
    );
    expect(withProject.resources.scrap).toBe(withoutProject.resources.scrap);
    expect(withProject.resources.blueprints).toBe(
      withoutProject.resources.blueprints
    );
  });

  it("round-trips saves and normalizes old saves missing the new project", () => {
    const completed = completeVillageProject(
      withProjectCost(
        withSignalLanternCausewayClear(createInitialGameState(1_000)),
        PROJECT_ID
      ),
      PROJECT_ID
    );
    const loaded = deserializeGame(serializeGame(completed, 1_000), 1_000);

    expect(isVillageProjectCompleted(loaded, PROJECT_ID)).toBe(true);

    const oldState = {
      ...completed,
      villageProjects: {
        completedProjectIds: completed.villageProjects.completedProjectIds.filter(
          (projectId) => projectId !== PROJECT_ID
        )
      }
    };
    const oldLoaded = deserializeGame(serializeGame(oldState, 1_000), 1_000);

    expect(isVillageProjectCompleted(oldLoaded, PROJECT_ID)).toBe(false);
    expect(oldLoaded.villageProjects.completedProjectIds).not.toContain(
      PROJECT_ID
    );
    expect(oldLoaded.prestige.currentRunRouteCompletions[ROUTE_ID]).toBe(1);
  });

  it("keeps first Major Expedition and first Watershed balance windows intact", { timeout: 120_000 }, () => {
    const result = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 30 * 60 * 60 * 1000
    });

    expect(result.timeToFirstPrestigeEligibilityMs ?? 0).toBeGreaterThanOrEqual(
      75 * 60 * 1000
    );
    expect(result.timeToFirstPrestigeEligibilityMs ?? Infinity)
      .toBeLessThanOrEqual(105 * 60 * 1000);
    expect(result.watershed.firstCompletedMs ?? 0).toBeGreaterThanOrEqual(
      3 * 60 * 60 * 1000
    );
    expect(result.watershed.firstCompletedMs ?? Infinity).toBeLessThanOrEqual(
      20 * 60 * 60 * 1000
    );
    expectFiniteCapClampIntegrity(result.finiteCapReport);
  });
});

function expectFiniteCapClampIntegrity(report: FiniteCapSimReport): void {
  expect(report.anyResourceHitCap).toBe(false);
  for (const entry of Object.values(report.perResource)) {
    expect(entry.framesAtCap).toBe(0);
    expect(entry.peak).toBeLessThan(entry.cap);
    expect(entry.peakFractionOfCap).toBeLessThan(1);
  }
}

function withSignalLanternCausewayClear(state: GameState): GameState {
  return {
    ...state,
    discoveries: [...new Set<RouteId>([...state.discoveries, ROUTE_ID])],
    prestige: {
      ...state.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        [ROUTE_ID]: 1
      },
      lifetimeRouteCompletions: {
        ...createEmptyRouteCompletions(),
        [ROUTE_ID]: 1
      }
    }
  };
}

function withProjectCost(
  state: GameState,
  projectId: VillageProjectId
): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      ...Object.fromEntries(
        PROJECTS[projectId].cost.map((cost) => [cost.resource, cost.amount])
      )
    }
  };
}

function expeditionRewardState(projectCompleted: boolean): GameState {
  return {
    ...createInitialGameState(0),
    upgrades: {
      ...createInitialGameState(0).upgrades,
      drone_packing: 20
    },
    prestige: {
      ...createInitialGameState(0).prestige,
      lifetimeRouteCompletions: {
        ...createEmptyRouteCompletions(),
        [ROUTE_ID]: 1
      }
    },
    villageProjects: {
      completedProjectIds: projectCompleted ? [PROJECT_ID] : []
    }
  };
}
