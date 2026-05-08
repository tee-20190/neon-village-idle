import { describe, expect, it } from "vitest";

import { WATERSHED_CONFIG } from "./balance";
import { finishExpedition } from "./expeditions";
import { completeWatershed } from "./majorExpedition";
import { createInitialGameState } from "./state";
import {
  acknowledgeWorldEvidence,
  acknowledgeWorldPostcard,
  featureWorldPostcard,
  getWorldEvidenceLedgerView
} from "./worldEvidence";

describe("world evidence", () => {
  it("files route evidence and a postcard on first route clear without mutating input", () => {
    const state = createInitialGameState(1_000);
    const next = finishExpedition(state, "market_alley_ruins", 123);

    expect(state.worldEvidence.discoveredEvidenceIds).toEqual([]);
    expect(next.worldEvidence.discoveredEvidenceIds).toContain(
      "evidence.market_alley_terraces"
    );
    expect(next.worldEvidence.discoveredPostcardIds).toContain(
      "destination_postcard_market_alley_terraces"
    );
    expect(next.worldEvidence.lastRevealPostcardId).toBe(
      "destination_postcard_market_alley_terraces"
    );
  });

  it("does not duplicate evidence on repeated route clears", () => {
    const first = finishExpedition(createInitialGameState(1_000), "market_alley_ruins", 123);
    const second = finishExpedition(first, "market_alley_ruins", 456);

    expect(second.worldEvidence.discoveredEvidenceIds.filter(
      (id) => id === "evidence.market_alley_terraces"
    )).toHaveLength(1);
    expect(second.worldEvidence.discoveredPostcardIds.filter(
      (id) => id === "destination_postcard_market_alley_terraces"
    )).toHaveLength(1);
  });

  it("files the Greenline locked preview on first Watershed completion", () => {
    const state = createInitialGameState(1_000);
    const ready = {
      ...state,
      prestige: {
        ...state.prestige,
        watershed: {
          ...state.prestige.watershed,
          majorExpeditionsThisGeneration:
            WATERSHED_CONFIG.requiredMajorExpeditions
        }
      }
    };

    const next = completeWatershed(ready);

    expect(next.worldEvidence.discoveredEvidenceIds).toContain(
      "evidence.greenline_locked_preview"
    );
    expect(next.worldEvidence.discoveredPostcardIds).toContain(
      "atlas_tier_1_greenline_postcard"
    );
    expect(next.worldEvidence.lastRevealPostcardId).toBe(
      "atlas_tier_1_greenline_postcard"
    );
  });

  it("derives ledger rows for locked, new, acknowledged, and featured states", () => {
    const state = finishExpedition(createInitialGameState(1_000), "market_alley_ruins", 123);
    const acknowledged = acknowledgeWorldEvidence(
      acknowledgeWorldPostcard(state, "destination_postcard_market_alley_terraces"),
      "evidence.market_alley_terraces"
    );
    const featured = featureWorldPostcard(
      acknowledged,
      "destination_postcard_market_alley_terraces"
    );
    const view = getWorldEvidenceLedgerView(featured);

    expect(view.evidenceRows.find((row) => row.id === "evidence.market_alley_terraces"))
      .toMatchObject({ status: "acknowledged" });
    expect(view.evidenceRows.find((row) => row.id === "evidence.server_farm_dome"))
      .toMatchObject({ status: "locked" });
    expect(view.postcardRows.find((row) => row.id === "destination_postcard_market_alley_terraces"))
      .toMatchObject({ status: "featured" });
    expect(view.featuredPostcardTitle).toBe("Market Alley Terraces");
  });
});
