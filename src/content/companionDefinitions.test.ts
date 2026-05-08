import { describe, expect, it } from "vitest";
import {
  COMPANION_CODEX_TIERS,
  getAllCompanionDefinitions,
  getCompanionCodexTierStatus,
  getCompanionDefinition,
  getCompanionDiscoveryTable
} from "./companionDefinitions";
import { createInitialGameState } from "../sim/state";

describe("companion definitions", () => {
  it("keeps starter companion IDs and names unique", () => {
    const definitions = getAllCompanionDefinitions();

    expect(new Set(definitions.map((definition) => definition.id)).size).toBe(
      definitions.length
    );
    expect(new Set(definitions.map((definition) => definition.name)).size).toBe(
      definitions.length
    );
  });

  it("looks up definitions and returns undefined for unknown IDs", () => {
    expect(getCompanionDefinition("companion.rowan_sprout")?.name).toBe(
      "Rowan Sprout"
    );
    expect(getCompanionDefinition("missing.companion")).toBeUndefined();
  });

  it("keeps starter passives and discovery weights inside cap contracts", () => {
    for (const definition of getAllCompanionDefinitions()) {
      expect(definition.passiveValue).toBeLessThanOrEqual(3);
      expect(definition.discoveryWeight).toBeGreaterThan(0);
      expect(definition.initials.length).toBeGreaterThanOrEqual(2);
      expect(definition.flavor.length).toBeGreaterThan(0);
    }
  });

  it("uses the 25/50/75/100 codex tier metadata", () => {
    expect(COMPANION_CODEX_TIERS.map((tier) => tier.threshold)).toEqual([
      0.25,
      0.5,
      0.75,
      1
    ]);
    expect(
      COMPANION_CODEX_TIERS.reduce((sum, tier) => sum + tier.bonusValue, 0)
    ).toBe(8);
  });

  it("incorporates existing primer/condition placeholders into discovery weights", () => {
    const baseline = getCompanionDiscoveryTable(createInitialGameState(0));
    const boosted = getCompanionDiscoveryTable({
      ...createInitialGameState(0),
      prestige: {
        ...createInitialGameState(0).prestige,
        memoryPrimer: {
          purchasedUpgradeIds: ["skylight_seed_cache"]
        }
      }
    });

    const baselineGlowhouse = baseline.find(
      (entry) => entry.definition.affinity === "glowhouse"
    );
    const boostedGlowhouse = boosted.find(
      (entry) => entry.definition.affinity === "glowhouse"
    );

    expect(boostedGlowhouse?.weight ?? 0).toBeGreaterThan(
      baselineGlowhouse?.weight ?? 0
    );
  });

  it("reports unlocked codex tiers from discovered starter definitions", () => {
    const state = createInitialGameState(0);
    state.companions.discoveredDefs = [
      "companion.rowan_sprout",
      "companion.dock_mote"
    ];

    expect(
      getCompanionCodexTierStatus(state).map((tier) => tier.unlocked)
    ).toEqual([true, true, false, false]);
  });
});
