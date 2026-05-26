import { describe, expect, it } from "vitest";

import { applyQaState, initialState } from "./engine";
import {
  advanceWorksLedgerRouteReturn,
  deriveWorksAtlasClueRows,
  deriveWorksLedgerEntries,
  worksLedgerExpeditionPreview,
  worksRailDurationMultiplier,
  worksMasteryRouteCostMultiplier,
  worksLedgerDefinitionRows
} from "./worksLedger";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD
} from "./content";

describe("Works Ledger derivation", () => {
  it("defines the proof vocabulary before the player has earned proof", () => {
    const rows = worksLedgerDefinitionRows();
    const labels = rows.map((row) => row.label);

    expect(labels).toContain("The Works Ledger");
    expect(labels).toContain("Atlas");
    expect(labels).toContain("Route Memory");
    expect(rows.every((row) => row.permanence === "definition")).toBe(true);
    expect(deriveWorksLedgerEntries(initialState())).toEqual([]);
  });

  it("derives permanent proof rows from existing route, workbench, expedition, and posture state", () => {
    const postureState = applyQaState("session7-posture");
    const rows = deriveWorksLedgerEntries({
      ...postureState,
      workbench: {
        ...postureState.workbench,
        ledgerEntries: [
          ...postureState.workbench.ledgerEntries,
          {
            id: "test:calibration-mark",
            t: postureState.t,
            text: "Pressure Stabilizer filed a clean route calibration mark.",
            sourceId: "test",
            grade: "clean"
          }
        ]
      }
    });
    const labels = rows.map((row) => row.label);

    expect(labels).toContain("Certified route return");
    expect(labels).toContain("Route Memory");
    expect(labels).toContain("Calibration mark");
    expect(labels).toContain("Expedition decision");
    expect(labels).toContain("Works Posture");
    expect(rows.every((row) => row.detail.length > 0 && row.source.length > 0)).toBe(true);
    expect(rows.some((row) => row.permanence === "survives-expedition")).toBe(true);
  });

  it("previews one slow rail and capped residue without hidden timing pressure", () => {
    const state = {
      ...applyQaState("session7-posture"),
      r: {
        ...applyQaState("session7-posture").r,
        charge: ASCEND_CHARGE_THRESHOLD * 2,
        height: ASCEND_HEIGHT_THRESHOLD * 2,
        insight: ASCEND_INSIGHT_THRESHOLD * 2
      },
      worksLedger: {
        railXp: 100,
        residue: 22,
        routeFamilyMastery: {},
        atlasClues: {},
        lastRailSource: "fixture",
        lastResidueSource: "fixture"
      }
    };
    const preview = worksLedgerExpeditionPreview(state);
    const rows = deriveWorksLedgerEntries(state);

    expect(preview.railXpGain).toBeGreaterThan(0);
    expect(preview.residueAfter).toBeLessThanOrEqual(24);
    expect(worksRailDurationMultiplier(state)).toBeLessThan(1);
    expect(rows.map((row) => row.label)).toContain("Calibration Rail");
    expect(rows.map((row) => row.label)).toContain("Capped residue");
    expect(rows.find((row) => row.label === "Capped residue")?.detail).toContain(
      "no timer, window, or claim button"
    );
  });

  it("keeps mastery bounded to the Sump bottleneck and exposes deterministic Atlas clues", () => {
    const state = {
      ...applyQaState("session7-posture"),
      completedRoutes: {
        ...applyQaState("session7-posture").completedRoutes,
        sump_dive: 2
      }
    };
    const ledger = advanceWorksLedgerRouteReturn(state, {
      id: "sump_dive",
      label: "Sump Salvage Dive",
      description: "",
      family: "sump",
      district: "Sump Works",
      durationMs: 14_000,
      cost: { scrap: 35, power: 4 },
      reward: {},
      unlockResource: null,
      unlockAmount: 0
    });
    const withLedger = { ...state, worksLedger: ledger };
    const clues = deriveWorksAtlasClueRows(withLedger);

    expect(ledger.routeFamilyMastery.sump).toBe(1);
    expect(worksMasteryRouteCostMultiplier(withLedger, null)).toBe(1);
    expect(worksMasteryRouteCostMultiplier(withLedger, {
      id: "sump_dive",
      label: "Sump Salvage Dive",
      description: "",
      family: "sump",
      district: "Sump Works",
      durationMs: 14_000,
      cost: { scrap: 35, power: 4 },
      reward: {},
      unlockResource: null,
      unlockAmount: 0
    })).toBeLessThan(1);
    expect(clues.find((row) => row.id === "sump_pressure")?.status).toBe("proven");
    expect(clues.find((row) => row.id === "route_memory")?.status).toBe("proven");
  });
});
