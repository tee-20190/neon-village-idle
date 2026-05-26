import { ASCEND_CHARGE_THRESHOLD, RECIPES } from "./content";
import { routeCostReducerBreakdown } from "./infrastructure";
import { routeDurationChamberSummary } from "./activeTexture";
import { worksRailProgress } from "./worksLedger";
import type { GameState } from "./types";

export interface TrustRow {
  label: string;
  detail: string;
  source: string;
}

export function deriveAllocationGrammarRows(state: GameState): TrustRow[] {
  const compression = routeCostReducerBreakdown(state);
  const activeRecipes = Object.entries(state.refinery).filter(
    ([id, cfg]) => cfg.enabled && cfg.allocation > 0 && RECIPES[id]
  );
  return [
    {
      label: "Reserve",
      detail:
        compression.current > 0
          ? `Route Memory protects launch costs before Refinery drains inputs; current route-cost compression is ${Math.round(compression.current * 100)}%.`
          : "Route launch costs are protected before Max Rate drains inputs; no compression proof has been filed yet.",
      source: "Route Memory reserve and Refinery input guard"
    },
    {
      label: "Flow",
      detail:
        activeRecipes.length > 0
          ? `${activeRecipes.length} Refinery line${activeRecipes.length === 1 ? "" : "s"} are converting input at visible allocation.`
          : "No Refinery line is currently converting input.",
      source: "Refinery allocation sliders and Max Rate"
    },
    {
      label: "Strain",
      detail:
        state.r.charge >= ASCEND_CHARGE_THRESHOLD
          ? "Charge is at expedition pressure; spending decisions should check Height and Insight too."
          : `Charge pressure is ${Math.round((state.r.charge / ASCEND_CHARGE_THRESHOLD) * 100)}% of the first Major Expedition threshold.`,
      source: "Charge meter and Major Expedition thresholds"
    },
    {
      label: "Proof",
      detail:
        state.lifetime.routes > 0
          ? `${state.lifetime.routes} route return${state.lifetime.routes === 1 ? "" : "s"} filed; Ledger rows can now explain remembered effects.`
          : "No route return has been filed; forecasts are still baseline.",
      source: "The Works Ledger"
    }
  ];
}

export function deriveFormulaSourceRows(state: GameState): TrustRow[] {
  const chamber = routeDurationChamberSummary(state);
  const rail = worksRailProgress(state);
  return [
    {
      label: "Route duration",
      detail: `base route time * loadout * route breakpoints * feed chains * Calibration Rail level ${rail.level}/${rail.cap} * ${chamber.level > 0 ? chamber.detail : "Route Duration Chamber dormant"} * Works Posture, divided by route speed.`,
      source: "src/reimagined/sim/engine.ts routeDurationMs"
    },
    {
      label: "Route reward",
      detail:
        "base route reward + route breakpoints, then directive and Works Posture modifiers; active route snapshots prevent retroactive edits.",
      source: "src/reimagined/sim/engine.ts routeRewardPreview / completeRoute"
    },
    {
      label: "Light and Charge",
      detail:
        "Refinery output uses input/sec * allocation * Foundry posture where active; Light soft caps disclose retained output, then Light drains into Charge at a fixed channel rate.",
      source: "src/reimagined/sim/engine.ts runRefinery / runCharge"
    },
    {
      label: "Permanence",
      detail:
        "Calibration Rail, residue, Sump mastery, and Atlas clues derive from route or expedition proof; they do not use random odds or timed claims.",
      source: "src/reimagined/sim/worksLedger.ts"
    }
  ];
}

export function deriveSaveTrustRows(state: GameState, _storageKey: string): TrustRow[] {
  return [
    {
      label: "Local save",
      detail: `Stored in the WTA localStorage save slot; no account, backend, or cloud save is implied.`,
      source: "src/reimagined/sim/save.ts"
    },
    {
      label: "Migration",
      detail: `Current schema is v${state.v}; missing settings and proof ledgers migrate to deterministic defaults.`,
      source: "src/reimagined/sim/save.ts migrate"
    },
    {
      label: "Export",
      detail:
        "Settings can copy or download a JSON export with schema, save slot, timestamp, checksum, and the exact local state.",
      source: "Settings menu"
    }
  ];
}
