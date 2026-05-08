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

  it("summarizes dock postcard counts without implying playable destinations", () => {
    const summary = getDockPostcardSummary(createPostcardTestState());

    expect(summary.rememberedRoutePostcards).toBe(1);
    expect(summary.discoveredRoutePostcards).toBe(2);
    expect(summary.greenlinePreviewRevealed).toBe(true);
    expect(summary.horizonOpacity).toBeGreaterThan(0.18);
    expect(summary.horizonOpacity).toBeLessThanOrEqual(0.72);
  });

  it("does not persist postcard or recognition-derived state into saves", () => {
    const save = serializeGame(createPostcardTestState());

    expect(save).not.toContain("worldEvidence");
    expect(save).not.toContain("sisterScenesSeen");
    expect(save).not.toContain("postcard");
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
