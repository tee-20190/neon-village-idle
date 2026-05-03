import { describe, expect, it } from "vitest";
import { PROJECT_ORDER, PROJECTS } from "./balance";
import {
  canCompleteVillageProject,
  completeVillageProject,
  createEmptyRouteCompletions,
  createInitialGameState,
  getAvailableRoutes,
  getRates,
  isVillageProjectCompleted
} from "./core";
import type { GameState, ResourceId } from "./types";

describe("village project contracts", () => {
  it("initial state has no completed village projects", () => {
    const state = createInitialGameState();

    expect(state.villageProjects.completedProjectIds).toEqual([]);
    for (const projectId of PROJECT_ORDER) {
      expect(isVillageProjectCompleted(state, projectId)).toBe(false);
    }
  });

  it("completing a project spends the correct resources", () => {
    const ready = makePatchGlowhouseReady();
    const project = PROJECTS["patch-glowhouse-skylights"];

    const completed = completeVillageProject(ready, project.id);

    for (const cost of project.cost) {
      expect(completed.resources[cost.resource]).toBe(
        ready.resources[cost.resource] - cost.amount
      );
    }
    expect(completed.villageProjects.completedProjectIds).toEqual([project.id]);
  });

  it("cannot complete a project without enough resources", () => {
    const ready = makePatchGlowhouseReady();
    const patch = PROJECTS["patch-glowhouse-skylights"];
    const underfunded = withResources(ready, {
      biomass: patch.cost.find((cost) => cost.resource === "biomass")!.amount - 1,
      scrap: patch.cost.find((cost) => cost.resource === "scrap")!.amount - 1
    });

    expect(
      canCompleteVillageProject(underfunded, "patch-glowhouse-skylights")
    ).toBe(false);
    expect(
      completeVillageProject(underfunded, "patch-glowhouse-skylights")
    ).toBe(underfunded);
  });

  it("cannot complete the same project twice", () => {
    const completed = completeVillageProject(
      makePatchGlowhouseReady(),
      "patch-glowhouse-skylights"
    );

    const repeated = completeVillageProject(
      completed,
      "patch-glowhouse-skylights"
    );

    expect(repeated).toBe(completed);
    expect(repeated.resources).toEqual(completed.resources);
    expect(repeated.villageProjects.completedProjectIds).toEqual([
      "patch-glowhouse-skylights"
    ]);
  });

  it("completing Patch Glowhouse Skylights affects biomass production", () => {
    const ready = makePatchGlowhouseReady();
    const completed = completeVillageProject(
      ready,
      "patch-glowhouse-skylights"
    );

    expect(getRates(completed).biomassPerSecond).toBeGreaterThan(
      getRates(ready).biomassPerSecond
    );
    expect(getRates(completed).biomassPerSecond).toBeCloseTo(5.5, 3);
  });

  it("completing Map the Switchyard unlocks Neon Drain Switchyard", () => {
    const beforeMap = completeLanternGateBeacon();

    expect(getAvailableRoutes(beforeMap)).not.toContain(
      "neon_drain_switchyard"
    );

    const mapped = completeVillageProject(
      withProjectCost(beforeMap, "map-the-switchyard"),
      "map-the-switchyard"
    );

    expect(isVillageProjectCompleted(mapped, "map-the-switchyard")).toBe(true);
    expect(getAvailableRoutes(mapped)).toContain("neon_drain_switchyard");
  });
});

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

function completeLanternGateBeacon(): GameState {
  const withSkylights = completeVillageProject(
    makePatchGlowhouseReady(),
    "patch-glowhouse-skylights"
  );
  return completeVillageProject(
    withProjectCost(withSkylights, "rig-lantern-gate-beacon"),
    "rig-lantern-gate-beacon"
  );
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
