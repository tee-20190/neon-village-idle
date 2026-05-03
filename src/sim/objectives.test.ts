import { describe, expect, it } from "vitest";
import {
  advanceGame,
  getRates,
  markBuildingVisited,
  startExpedition
} from "./core";
import { getRunObjective } from "./objectives";
import { createInitialGameState } from "./core";

describe("run objective selector", () => {
  it("preserves the canonical early first-run objective sequence", () => {
    const start = createInitialGameState();
    const greenhouseVisited = markBuildingVisited(start, "greenhouse");
    const workshopVisited = markBuildingVisited(greenhouseVisited, "workshop");
    const gateVisited = markBuildingVisited(workshopVisited, "expedition_gate");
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
      "visit_expedition_gate",
      "grow_biomass",
      "craft_parts",
      "craft_supplies",
      "first_market_run",
      "active_expedition",
      "visit_project_board"
    ]);
  });
});
