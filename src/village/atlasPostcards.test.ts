import { describe, expect, it } from "vitest";

import { ROUTE_ORDER } from "../content/expeditionRoutes";
import { serializeGame } from "../sim/save";
import { createEmptyRouteCompletions, createInitialGameState } from "../sim/state";
import type { GameState } from "../sim/types";
import {
  getAtlasPostcardStates,
  getDockPostcardSummary
} from "./atlasPostcards";

describe("atlas postcard derivation", () => {
  it("derives undiscovered, discovered, remembered, and locked-preview statuses", () => {
    const state = createPostcardTestState();
    const postcards = getAtlasPostcardStates(state);

    expect(postcards.find((postcard) => postcard.routeId === "market_alley_ruins"))
      .toMatchObject({ status: "remembered", completions: 2, playable: false });
    expect(postcards.find((postcard) => postcard.routeId === "flooded_server_farm"))
      .toMatchObject({ status: "discovered", completions: 0, playable: false });
    expect(postcards.find((postcard) => postcard.routeId === "canal_relay_rooftops"))
      .toMatchObject({ status: "undiscovered", completions: 0, playable: false });
    expect(postcards.find((postcard) => postcard.id === "atlas_tier_1_greenline_postcard"))
      .toMatchObject({ status: "locked-preview", playable: false });
  });

  it("uses saved acknowledged and featured postcard state", () => {
    const state: GameState = {
      ...createPostcardTestState(),
      worldEvidence: {
        ...createPostcardTestState().worldEvidence,
        discoveredPostcardIds: [
          "destination_postcard_market_alley_terraces",
          "destination_postcard_server_farm_dome"
        ],
        acknowledgedPostcardIds: ["destination_postcard_server_farm_dome"],
        featuredPostcardId: "destination_postcard_market_alley_terraces"
      }
    };
    const postcards = getAtlasPostcardStates(state);

    expect(postcards.find((postcard) => postcard.routeId === "market_alley_ruins"))
      .toMatchObject({ status: "featured" });
    expect(postcards.find((postcard) => postcard.routeId === "flooded_server_farm"))
      .toMatchObject({ status: "acknowledged" });
  });

  it("summarizes dock postcard counts without implying playable destinations", () => {
    const summary = getDockPostcardSummary(createPostcardTestState());

    expect(summary.rememberedRoutePostcards).toBe(1);
    expect(summary.discoveredRoutePostcards).toBe(2);
    expect(summary.greenlinePreviewRevealed).toBe(true);
    expect(summary.horizonOpacity).toBeGreaterThan(0.18);
    expect(summary.horizonOpacity).toBeLessThanOrEqual(0.72);
  });

  it("persists v22 evidence state but not recognition queues", () => {
    const save = serializeGame(createPostcardTestState());

    expect(save).toContain("worldEvidence");
    expect(save).toContain("sisterScenesSeen");
    expect(save).not.toContain("recognition");
  });
});

function createPostcardTestState(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    discoveries: ROUTE_ORDER.slice(0, 2),
    prestige: {
      ...state.prestige,
      lifetimeRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 2
      },
      watershed: {
        ...state.prestige.watershed,
        generation: 1,
        lifetimeMarks: 1
      }
    }
  };
}
