import { describe, expect, it } from "vitest";
import {
  COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS,
  type CompanionDiscoveryPlaceholderSource
} from "./companionDiscoveryWeights";
import {
  SLICE_0_11B_MEMORY_PRIMER_IDS,
  SLICE_0_11C_MEMORY_PRIMER_IDS
} from "./prestige";
import {
  SLICE_0_11B_RAINLINE_CONDITION_IDS,
  SLICE_0_11C_RAINLINE_CONDITION_IDS
} from "./signalArchive";
import {
  COMPANION_CODEX_TIERS,
  getAllCompanionDefinitions,
  getCompanionCodexTierStatus,
  getCompanionDefinition,
  getCompanionDiscoveryTable
} from "./companionDefinitions";
import { createInitialGameState } from "../sim/state";

describe("companion definitions", () => {
  it("ships the 12-companion first-ship roster and preserves 0.18 IDs", () => {
    const definitions = getAllCompanionDefinitions();

    expect(definitions).toHaveLength(12);
    expect(definitions.map((definition) => definition.id)).toEqual(
      expect.arrayContaining([
        "companion.rowan_sprout",
        "companion.dock_mote",
        "companion.cinder_wisp",
        "companion.margin_glint"
      ])
    );
  });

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
    const channels = new Set<string>();
    for (const definition of getAllCompanionDefinitions()) {
      expect(definition.passiveValue).toBeLessThanOrEqual(3);
      expect(definition.discoveryWeight).toBeGreaterThan(0);
      expect(definition.initials.length).toBeGreaterThanOrEqual(2);
      expect(definition.flavor.length).toBeGreaterThan(0);
      channels.add(definition.passiveChannel);
    }
    expect(channels).toEqual(
      new Set([
        "route_yield",
        "route_duration",
        "condition_tolerance",
        "rare_evidence_chance",
        "major_expedition_prep",
        "supply_refund_chance"
      ])
    );
  });

  it("assigns non-visual habitat placeholder metadata", () => {
    const definitions = getAllCompanionDefinitions();
    const habitatCounts = definitions.reduce(
      (counts, definition) => ({
        ...counts,
        [definition.habitat]: counts[definition.habitat] + 1
      }),
      { glowhouse: 0, plaza: 0 }
    );

    expect(habitatCounts.glowhouse).toBeGreaterThanOrEqual(3);
    expect(habitatCounts.plaza).toBeGreaterThanOrEqual(3);
    for (const definition of definitions) {
      expect(definition.paletteKey).toMatch(/^[a-z_]+$/);
      expect(definition.futureSpriteId).toContain(definition.id);
      expect(definition.routeAffinities.length).toBeGreaterThan(0);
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

  it("boosts route-aligned companions in route-context discovery tables", () => {
    const state = createInitialGameState(0);
    const baseline = getCompanionDiscoveryTable(state).find(
      (entry) => entry.definition.id === "companion.rowan_sprout"
    );
    const routeWeighted = getCompanionDiscoveryTable(
      state,
      "market_alley_ruins"
    ).find((entry) => entry.definition.id === "companion.rowan_sprout");

    expect(routeWeighted?.weight ?? 0).toBeGreaterThan(baseline?.weight ?? 0);
  });

  it("covers every 0.11b/0.11c primer and condition with discovery placeholders", () => {
    const placeholderKeys = new Set(
      COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS.map((placeholder) =>
        sourceKey(placeholder.source)
      )
    );
    const requiredKeys = [
      ...SLICE_0_11B_MEMORY_PRIMER_IDS.map((id) =>
        sourceKey({ type: "primer", id })
      ),
      ...SLICE_0_11C_MEMORY_PRIMER_IDS.map((id) =>
        sourceKey({ type: "primer", id })
      ),
      ...SLICE_0_11B_RAINLINE_CONDITION_IDS.map((id) =>
        sourceKey({ type: "condition", id })
      ),
      ...SLICE_0_11C_RAINLINE_CONDITION_IDS.map((id) =>
        sourceKey({ type: "condition", id })
      )
    ];

    expect([...placeholderKeys]).toEqual(expect.arrayContaining(requiredKeys));
  });

  it("reports unlocked codex tiers from discovered starter definitions", () => {
    const state = createInitialGameState(0);
    state.companions.discoveredDefs = [
      "companion.rowan_sprout",
      "companion.dock_mote",
      "companion.cinder_wisp",
      "companion.margin_glint",
      "companion.gate_cricket",
      "companion.rain_pocket"
    ];

    expect(
      getCompanionCodexTierStatus(state).map((tier) => tier.unlocked)
    ).toEqual([true, true, false, false]);
  });
});

function sourceKey(source: CompanionDiscoveryPlaceholderSource): string {
  return `${source.type}:${source.id}`;
}
