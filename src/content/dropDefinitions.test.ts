import { describe, expect, it } from "vitest";
import { ALL_ROUTE_IDS } from "./expeditionRoutes";
import {
  DROP_TABLES,
  getAllDropDefinitions,
  getAllSetDefinitions,
  getDropDefinition,
  getRarityValueRange,
  getSetDefinition
} from "./dropDefinitions";
import type { DropSlot } from "../sim/types";

const CANONICAL_DROP_IDS = [
  "drop.silt_glass",
  "drop.canal_spool",
  "drop.drain_hook",
  "drop.pebble_knot",
  "drop.amber_loupe",
  "drop.wick_trimmer",
  "drop.match_tin",
  "drop.lantern_bead",
  "drop.mossglass",
  "drop.fern_tube",
  "drop.graft_tube",
  "drop.seed_pod",
  "drop.pylon_mirror",
  "drop.antenna_glass",
  "drop.relay_coil",
  "drop.signal_pip",
  "drop.wrench_lens",
  "drop.pipe_strap",
  "drop.oil_cloth",
  "drop.bolt_lanyard",
  "drop.etched_glass",
  "drop.hatch_wrench",
  "drop.patina_coin",
  "drop.dust_vial"
] as const;

describe("drop definition taxonomy", () => {
  it("looks up drop and set definitions by id", () => {
    expect(getDropDefinition("drop.silt_glass")).toMatchObject({
      id: "drop.silt_glass",
      slot: "lens",
      baseRarity: "common",
      setMembership: "canal_silt"
    });
    expect(getSetDefinition("canal_silt")).toMatchObject({
      id: "canal_silt",
      pieceDefIds: [
        "drop.silt_glass",
        "drop.canal_spool",
        "drop.drain_hook",
        "drop.pebble_knot"
      ]
    });
  });

  it("returns undefined for unknown definition ids", () => {
    expect(getDropDefinition("missing_drop")).toBeUndefined();
    expect(getSetDefinition("missing_set")).toBeUndefined();
  });

  it("keeps rarity value ranges centralized and bounded", () => {
    expect(getRarityValueRange("common")).toEqual([1, 3]);
    expect(getRarityValueRange("uncommon")).toEqual([2, 5]);
    expect(getRarityValueRange("rare")).toEqual([4, 6]);
    expect(getRarityValueRange("epic")).toEqual([5, 7]);
    expect(getRarityValueRange("legendary")).toEqual([6, 8]);
  });

  it("ships the exact 24 canonical dotted drop ids from the section 5 roster", () => {
    expect(getAllDropDefinitions().map((drop) => drop.id)).toEqual([
      ...CANONICAL_DROP_IDS
    ]);
  });

  it("keeps slot, rarity, set, and copy coverage complete", () => {
    const drops = getAllDropDefinitions();
    const slotCounts = countBy(drops.map((drop) => drop.slot));
    const rarities = new Set(drops.map((drop) => drop.baseRarity));

    expect(drops).toHaveLength(24);
    expect(slotCounts).toEqual({
      lens: 8,
      kit: 8,
      charm: 8
    } satisfies Record<DropSlot, number>);
    expect(rarities).toEqual(
      new Set(["common", "uncommon", "rare", "epic", "legendary"])
    );
    expect(
      drops.every(
        (drop) =>
          drop.name &&
          drop.flavor &&
          drop.iconPath &&
          drop.acquisitionRouteHint &&
          drop.setMembership
      )
    ).toBe(true);
  });

  it("exports six complete four-piece sets that cover every drop exactly once", () => {
    const drops = getAllDropDefinitions();
    const sets = getAllSetDefinitions();
    const knownDropIds = new Set(drops.map((drop) => drop.id));
    const setPieceIds = sets.flatMap((set) => set.pieceDefIds);

    expect(sets.map((set) => set.id)).toEqual([
      "canal_silt",
      "lantern_watch",
      "greenline_cuttings",
      "beacon_relay",
      "switchyard_hand",
      "hatch_dust"
    ]);
    expect(sets).toHaveLength(6);
    for (const set of sets) {
      expect(set.pieceDefIds).toHaveLength(4);
      expect(set.bonusValuePerPiece * set.pieceDefIds.length).toBeLessThanOrEqual(6);
      expect(set.pieceDefIds.every((defId) => knownDropIds.has(defId))).toBe(
        true
      );
    }
    expect(new Set(setPieceIds).size).toBe(24);
    expect(setPieceIds.sort()).toEqual([...knownDropIds].sort());
  });

  it("defines route-specific drop tables for every route", () => {
    const knownDropIds = new Set(getAllDropDefinitions().map((drop) => drop.id));
    const signatures = new Set<string>();

    for (const routeId of ALL_ROUTE_IDS) {
      const table = DROP_TABLES.get(routeId);
      const representedSets = new Set(
        table?.weights.map(
          (entry) => getDropDefinition(entry.defId)?.setMembership
        )
      );

      expect(table?.baseChance).toBeGreaterThan(0);
      expect(table?.baseChance).toBeLessThanOrEqual(1);
      expect(table?.rarityWeights).toEqual({
        common: 52,
        uncommon: 28,
        rare: 14,
        epic: 5,
        legendary: 1
      });
      expect(table?.weights.length).toBeGreaterThanOrEqual(6);
      expect(
        table?.weights.every(
          (entry) => knownDropIds.has(entry.defId) && entry.weight > 0
        )
      ).toBe(true);
      expect(representedSets.size).toBeGreaterThanOrEqual(2);
      signatures.add(
        table?.weights.map((entry) => `${entry.defId}:${entry.weight}`).join("|") ??
          ""
      );
    }

    expect(signatures.size).toBeGreaterThanOrEqual(6);
  });

  it("keeps modifier ranges inside the rarity table and item cap", () => {
    for (const drop of getAllDropDefinitions()) {
      const [min, max] = drop.modifierValueRange;
      const [rarityMin, rarityMax] = getRarityValueRange(drop.baseRarity);

      expect(min).toBeGreaterThanOrEqual(rarityMin);
      expect(max).toBeLessThanOrEqual(rarityMax);
      expect(max).toBeLessThanOrEqual(8);
    }
  });

  it("keeps names and flavor diegetic instead of casino-coded", () => {
    const forbiddenWords = [
      "casino",
      "jackpot",
      "loot",
      "slot machine",
      "gamble",
      "gacha",
      "drop rate"
    ];
    const copy = [
      ...getAllDropDefinitions().flatMap((drop) => [drop.name, drop.flavor]),
      ...getAllSetDefinitions().flatMap((set) => [set.name, set.flavor])
    ]
      .join(" ")
      .toLowerCase();

    for (const word of forbiddenWords) {
      expect(copy).not.toContain(word);
    }
  });
});

function countBy<T extends string>(values: readonly T[]): Record<T, number> {
  return values.reduce(
    (counts, value) => ({
      ...counts,
      [value]: (counts[value] ?? 0) + 1
    }),
    {} as Record<T, number>
  );
}
