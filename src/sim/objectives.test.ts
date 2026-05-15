import { describe, expect, it } from "vitest";
import {
  advanceGame,
  convertBiomassToParts,
  createEmptyRouteCompletions,
  getRates,
  getAvailableVillageProjectIds,
  markBuildingVisited,
  pressGlowhouseBiomass,
  startExpedition
} from "./core";
import { PRESTIGE_REQUIREMENTS, WATERSHED_CONFIG } from "./balance";
import { getRunObjective } from "./objectives";
import { createInitialGameState } from "./core";

describe("run objective selector", () => {
  it("preserves the canonical early first-run objective sequence", () => {
    const start = createInitialGameState();
    const greenhouseVisited = pressGlowhouseBiomass(
      markBuildingVisited(start, "greenhouse")
    );
    const workshopVisited = convertBiomassToParts(
      {
        ...markBuildingVisited(greenhouseVisited, "workshop"),
        resources: {
          ...greenhouseVisited.resources,
          biomass: getRates(greenhouseVisited).biomassPerPart
        }
      },
      1
    );
    const gateVisited = withOnboardingActions(
      markBuildingVisited(workshopVisited, "expedition_gate"),
      ["greenhouse", "workshop", "expedition_gate"]
    );
    const biomassReady = {
      ...gateVisited,
      resources: {
        ...gateVisited.resources,
        biomass: getRates(gateVisited).biomassPerPart
      }
    };
    const partsReady = {
      ...gateVisited,
      resources: {
        ...gateVisited.resources,
        parts: getRates(gateVisited).partsPerSupply
      }
    };
    const marketReady = {
      ...gateVisited,
      resources: {
        ...gateVisited.resources,
        supplies: 1
      }
    };
    const running = startExpedition(marketReady, "market_alley_ruins");
    const afterMarket = advanceGame(running, running.expedition.durationMs);

    expect(
      [
        start,
        greenhouseVisited,
        workshopVisited,
        gateVisited,
        biomassReady,
        partsReady,
        marketReady,
        running,
        afterMarket
      ].map((state) => getRunObjective(state).id)
    ).toEqual([
      "visit_greenhouse",
      "visit_workshop",
      "grow_biomass",
      "grow_biomass",
      "craft_parts",
      "craft_supplies",
      "first_market_run",
      "active_expedition",
      "complete_project"
    ]);
  });

  it("uses rule priority for overlapping objective states", () => {
    const postReturnWithMemory = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        routeMemory: 1
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1
      }
    };

    expect(getRunObjective(postReturnWithMemory)).toMatchObject({
      id: "spend_route_memory",
      priority: 94.75,
      targetMemoryPrimerUpgradeId: "remembered_rows"
    });

    const postReturnWithMemoryAndArchive = {
      ...postReturnWithMemory,
      resources: {
        ...postReturnWithMemory.resources,
        routeMemory: 5
      },
      prestige: {
        ...postReturnWithMemory.prestige,
        lifetimeRouteCompletions: {
          ...postReturnWithMemory.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1,
          flooded_server_farm: 1
        }
      }
    };

    expect(getRunObjective(postReturnWithMemoryAndArchive)).toMatchObject({
      id: "spend_route_memory",
      priority: 94.75,
      targetMemoryPrimerUpgradeId: "remembered_rows"
    });

    const activeWithMemory = startExpedition(
      {
        ...postReturnWithMemory,
        resources: {
          ...postReturnWithMemory.resources,
          supplies: 1
        }
      },
      "market_alley_ruins"
    );

    expect(getRunObjective(activeWithMemory)).toMatchObject({
      id: "active_expedition",
      priority: 95
    });

    const activeButReady = {
      ...activeWithMemory,
      prestige: {
        ...activeWithMemory.prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };

    expect(getRunObjective(activeButReady)).toMatchObject({
      id: "launch_major_expedition",
      priority: 100
    });

    const firstRouteChoiceReady = {
      ...activeButReady,
      expedition: createInitialGameState().expedition,
      world: {
        ...activeButReady.world,
        firstRouteId: null
      },
      prestige: {
        ...activeButReady.prestige,
        watershed: {
          ...activeButReady.prestige.watershed,
          generation: 1,
          majorExpeditionsThisGeneration:
            WATERSHED_CONFIG.requiredMajorExpeditions
        },
        lifetimeRouteCompletions: {
          ...activeButReady.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        }
      }
    };

    expect(getRunObjective(firstRouteChoiceReady)).toMatchObject({
      id: "choose_first_route",
      priority: 102,
      actionLabel: "Pick first route",
      targetPanel: "atlas",
      targetRouteId: "market_alley_ruins"
    });
  });

  it("moves past the first dispatch objective after any starter route returns", () => {
    const prepared = withOnboardingActions(
      {
        ...createInitialGameState(),
        resources: {
          ...createInitialGameState().resources,
          supplies: 2
        }
      },
      ["greenhouse", "workshop", "expedition_gate"]
    );
    const running = startExpedition(prepared, "rooftop_scrapline");
    const returned = advanceGame(running, running.expedition.durationMs);

    expect(getRunObjective(returned).id).not.toBe("first_market_run");
    expect(getAvailableVillageProjectIds(returned)).toContain(
      "patch-glowhouse-skylights"
    );
  });
});

function withOnboardingActions(
  state: ReturnType<typeof createInitialGameState>,
  buildingIds: Array<keyof ReturnType<typeof createInitialGameState>["onboarding"]["firstActionAt"]>
) {
  return {
    ...state,
    onboarding: {
      ...state.onboarding,
      firstActionAt: {
        ...state.onboarding.firstActionAt,
        ...Object.fromEntries(
          buildingIds.map((buildingId) => [buildingId, state.totalElapsedMs])
        )
      }
    }
  };
}
