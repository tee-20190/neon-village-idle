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

  it("labels every project with a visible board role and purpose", () => {
    expect(
      PROJECT_ORDER.map((projectId) => {
        const project = PROJECTS[projectId];
        return {
          id: projectId,
          role: project.role,
          purpose: project.boardPurpose
        };
      })
    ).toEqual([
      {
        id: "patch-glowhouse-skylights",
        role: "Home upgrade",
        purpose:
          "Home upgrade: raises Glowhouse biomass output so the commons can fund route supplies and later board work faster."
      },
      {
        id: "rig-lantern-gate-beacon",
        role: "Expedition upgrade",
        purpose:
          "Expedition upgrade: shortens every route timer, making repeated Switchyard and Old Door clears less punishing."
      },
      {
        id: "map-the-switchyard",
        role: "Route unlock",
        purpose:
          "Route unlock: turns canal relay intel into the Neon Drain Switchyard route, which points directly at the Old Arcology Door."
      },
      {
        id: "archive-departure-plans",
        role: "Major Expedition prep",
        purpose:
          "Major Expedition prep: converts stored maps and blueprint notes into bonus route memory on the next Major Expedition return."
      },
      {
        id: "tune-causeway-wind-chimes",
        role: "Route upgrade",
        purpose:
          "Route upgrade: tunes signal lanterns into a chime line so courier returns carry a little more route memory home."
      },
      {
        id: "brace-mirror-lane-underpass",
        role: "Route upgrade",
        purpose:
          "Route upgrade: turns Mirror Lane's double-reflection route notes into stable underpass braces the gate crew can label."
      },
      {
        id: "tune-transit-yard-beacons",
        role: "Route upgrade",
        purpose:
          "Route upgrade: tunes stormglass shelter beacons so late-route crews can read departure slots in the rain."
      },
      {
        id: "fit-aqueduct-signal-gutters",
        role: "Route upgrade",
        purpose:
          "Route upgrade: converts aqueduct signal rubrics into gutter labels crews can read before water climbs."
      },
      {
        id: "pin-blackout-market-awnings",
        role: "Route upgrade",
        purpose:
          "Route upgrade: pins blackout-market awning paths so sheltered supply scouting has a remembered lane."
      },
      {
        id: "restore-pumpworks-gallery-valves",
        role: "Route upgrade",
        purpose:
          "Route upgrade: turns pumpworks pressure tags into valve labels the village can trust before later conditions."
      },
      {
        id: "stake-sump-orchard-walkway",
        role: "Route upgrade",
        purpose:
          "Route upgrade: turns sump orchard waterlists into stable overflow stakes crews can read in the rain."
      },
      {
        id: "brace-kettle-bridge-service",
        role: "Route upgrade",
        purpose:
          "Route upgrade: anchors crosswind bridge notes so crews can stage supplies without guessing."
      },
      {
        id: "sort-ticket-hall-stubs",
        role: "Route upgrade",
        purpose:
          "Route upgrade: sorts ticket-hall stub dates into a departure index for later condition work."
      },
      {
        id: "calibrate-observatory-rainmarks",
        role: "Route upgrade",
        purpose:
          "Route upgrade: turns observatory gauges into calibrated rainmark labels for high-water runs."
      },
      {
        id: "seal-north-pump-causeway",
        role: "Route upgrade",
        purpose:
          "Route upgrade: seals the final lower-bound causeway notes so they remain Rainline Commons work, not a new region."
      }
    ]);

    for (const projectId of PROJECT_ORDER) {
      const project = PROJECTS[projectId];
      expect(project.boardPurpose).toContain(project.role);
      expect(project.boardPurpose).toMatch(
        /\b(home|Route|route|Expedition|expedition|Major Expedition|Old Door|route memory)\b/
      );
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
    expect(completed.notifications[0]).toBe(project.completionFeedLine);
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
