import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  PROJECTS
} from "./content";
import { routeMemoryCount } from "./routeBreakpoints";
import { WORKS_POSTURES, worksPostureEffectText } from "./worksPosture";
import type {
  GameState,
  Resources,
  RouteDef,
  RouteFamilyId,
  WorksAtlasClueId,
  WorksAtlasClueStatus,
  WorksLedgerState
} from "./types";

export const WORKS_RAIL_LEVEL_CAP = 12;
export const WORKS_RAIL_XP_PER_LEVEL = 100;
export const WORKS_RESIDUE_CAP = 24;
export const WORKS_MASTERY_CAP = 5;
export const WORKS_MASTERY_COST_STEP = 0.03;

export interface WorksLedgerEntry {
  id: string;
  label: string;
  detail: string;
  source: string;
  permanence: "current-cycle" | "survives-expedition" | "definition";
}

export interface WorksGlossaryEntry {
  term: string;
  definition: string;
  surface: string;
}

export interface WorksRailProgress {
  level: number;
  cap: number;
  xp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
  durationMultiplier: number;
}

export interface WorksLedgerExpeditionPreview {
  railXpGain: number;
  residueGain: number;
  residueAfter: number;
  railLevelBefore: number;
  railLevelAfter: number;
  starterResources: Partial<Resources>;
  railSummary: string;
  residueSummary: string;
}

export interface WorksAtlasClueRow {
  id: WorksAtlasClueId;
  label: string;
  status: WorksAtlasClueStatus;
  clue: string;
  proof: string;
}

const WORKS_ATLAS_CLUES: Record<WorksAtlasClueId, Omit<WorksAtlasClueRow, "id" | "status">> = {
  sump_pressure: {
    label: "Sump pressure bottleneck",
    clue: "Repeated Sump proof teaches the Ledger how to reduce Sump launch waste.",
    proof: "Proven by Sump returns and stored as bounded Sump Pressure Mastery."
  },
  route_memory: {
    label: "Route Memory permanence",
    clue: "The machine can keep route proof only after Workshop memory exists.",
    proof: "Proven by the Route Memory project preserving returns through expedition."
  },
  calibration_rail: {
    label: "Calibration Rail",
    clue: "Major Expedition proof can become slow route-duration memory.",
    proof: "Proven by filed Calibration Rail XP in The Works Ledger."
  },
  residue: {
    label: "Residue",
    clue: "Overflow above expedition thresholds condenses into a capped starter buffer.",
    proof: "Proven by residue stored in The Works Ledger without timers or claims."
  }
};

export const WORKS_GLOSSARY: WorksGlossaryEntry[] = [
  {
    term: "The Works",
    definition: "The bottom machine district the player repairs, dispatches, and reads for proof.",
    surface: "Stage, Stats"
  },
  {
    term: "The Works Ledger",
    definition: "The never-lost proof book: certified route returns, preserved route memory, calibration marks, and expedition choices.",
    surface: "Stats, Workbench"
  },
  {
    term: "Atlas",
    definition: "The index of what the machine has proven; it explains Ledger evidence rather than replacing it.",
    surface: "Workbench"
  },
  {
    term: "Route Memory",
    definition: "A Workshop project that lets completed route counts, the latest return, and the best certified return survive Major Expeditions.",
    surface: "Workshop, Stats"
  },
  {
    term: "Workbench Memory",
    definition: "Operator calibration records that preserve known signals, mastery, and chosen calibration bias.",
    surface: "Workbench"
  },
  {
    term: "Charge",
    definition: "Stored expedition pressure generated from Light and route proof.",
    surface: "Charge, Major Expedition"
  },
  {
    term: "Major Expedition",
    definition: "The controlled reset climb: temporary cycle state converts into Cogs, Turns Above, Ledger proof, and a clearer next bottleneck.",
    surface: "Major Expedition"
  },
  {
    term: "Light",
    definition: "Refined output that opens stronger routes and carries visible soft-cap pressure.",
    surface: "Light, Routes"
  },
  {
    term: "Cogs",
    definition: "Major Expedition hardware used for permanent perk decisions.",
    surface: "Major Expedition"
  },
  {
    term: "Calibration Rail",
    definition: "A slow permanent Ledger rail from expedition proof; each level gives a tiny disclosed route-duration trim.",
    surface: "Stats, Major Expedition"
  },
  {
    term: "Residue",
    definition: "Capped expedition overflow that becomes a small next-cycle starter buffer without timers or harvest windows.",
    surface: "Stats, Major Expedition"
  },
  {
    term: "Sump Pressure Mastery",
    definition: "A bounded mastery lane for the first known bottleneck: Sump launch waste, capped at five small cost trims.",
    surface: "Routes, Stats"
  },
  {
    term: "Route Duration Chamber",
    definition: "A Sump-only duration trim derived from bounded Sump mastery; it is disclosed in formulas and does not affect other route families.",
    surface: "Routes, Stats"
  },
  {
    term: "Manual overclock",
    definition: "One optional active-route touch per cycle that shaves a small amount of remaining route time and grants no unique reward.",
    surface: "Routes"
  },
  {
    term: "Works Posture",
    definition: "One reversible priority slot for the next cycle; it changes existing route, Light, Workbench, or Refinery surfaces without spending Cogs.",
    surface: "Major Expedition, Stats"
  },
  {
    term: "Progression Museum",
    definition: "An index of mechanical milestones that The Works can visibly reflect; it is not a second map or collectible checklist.",
    surface: "Stats, Stage"
  },
  {
    term: "Audio hook",
    definition: "A procedural cue key for manual crank, route-return, project-completion, or Major Expedition feedback; no final audio assets are claimed.",
    surface: "Stats, Settings"
  },
  {
    term: "Atlas clue",
    definition: "A deterministic hint/proof row derived from Ledger state; it is not a random secret or external wiki dependency.",
    surface: "Workbench"
  }
];

export function createInitialWorksLedgerState(): WorksLedgerState {
  return {
    railXp: 0,
    residue: 0,
    routeFamilyMastery: {},
    atlasClues: {},
    lastRailSource: null,
    lastResidueSource: null
  };
}

export function normalizeWorksLedgerState(raw: unknown): WorksLedgerState {
  const fresh = createInitialWorksLedgerState();
  if (!raw || typeof raw !== "object") return fresh;
  const data = raw as Partial<WorksLedgerState>;
  return {
    railXp: clampNumber(data.railXp, 0, WORKS_RAIL_LEVEL_CAP * WORKS_RAIL_XP_PER_LEVEL),
    residue: clampNumber(data.residue, 0, WORKS_RESIDUE_CAP),
    routeFamilyMastery: normalizeRouteFamilyMastery(data.routeFamilyMastery),
    atlasClues: normalizeAtlasClues(data.atlasClues),
    lastRailSource:
      typeof data.lastRailSource === "string" ? data.lastRailSource : fresh.lastRailSource,
    lastResidueSource:
      typeof data.lastResidueSource === "string"
        ? data.lastResidueSource
        : fresh.lastResidueSource
  };
}

export function worksRailProgress(state: GameState | { worksLedger: WorksLedgerState }): WorksRailProgress {
  const xp = clampNumber(state.worksLedger.railXp, 0, WORKS_RAIL_LEVEL_CAP * WORKS_RAIL_XP_PER_LEVEL);
  const level = Math.min(WORKS_RAIL_LEVEL_CAP, Math.floor(xp / WORKS_RAIL_XP_PER_LEVEL));
  const currentLevelXp = Math.min(WORKS_RAIL_XP_PER_LEVEL, xp - level * WORKS_RAIL_XP_PER_LEVEL);
  const durationMultiplier = worksRailDurationMultiplierFromLevel(level);
  return {
    level,
    cap: WORKS_RAIL_LEVEL_CAP,
    xp,
    currentLevelXp,
    nextLevelXp: WORKS_RAIL_XP_PER_LEVEL,
    progress: level >= WORKS_RAIL_LEVEL_CAP ? 1 : currentLevelXp / WORKS_RAIL_XP_PER_LEVEL,
    durationMultiplier
  };
}

export function worksRailDurationMultiplier(state: GameState): number {
  return worksRailDurationMultiplierFromLevel(worksRailProgress(state).level);
}

export function worksMasteryLevel(
  state: GameState | { worksLedger: WorksLedgerState },
  family: RouteFamilyId
): number {
  return clampNumber(state.worksLedger.routeFamilyMastery[family] ?? 0, 0, WORKS_MASTERY_CAP);
}

export function worksMasteryRouteCostMultiplier(
  state: GameState,
  route: RouteDef | null
): number {
  if (!route || route.family !== "sump") return 1;
  return Math.max(
    1 - WORKS_MASTERY_CAP * WORKS_MASTERY_COST_STEP,
    1 - worksMasteryLevel(state, "sump") * WORKS_MASTERY_COST_STEP
  );
}

export function worksResidueStarterResources(
  stateOrLedger: GameState | WorksLedgerState
): Partial<Resources> {
  const ledger = "worksLedger" in stateOrLedger ? stateOrLedger.worksLedger : stateOrLedger;
  const residue = clampNumber(ledger.residue, 0, WORKS_RESIDUE_CAP);
  if (residue <= 0) return {};
  return {
    scrap: residue * 4,
    power: Math.floor(residue * 1.5)
  };
}

export function worksLedgerExpeditionPreview(state: GameState): WorksLedgerExpeditionPreview {
  const railBefore = worksRailProgress(state);
  const railXpGain = railGainForExpedition(state);
  const nextLedger: WorksLedgerState = {
    ...state.worksLedger,
    railXp: clampNumber(
      state.worksLedger.railXp + railXpGain,
      0,
      WORKS_RAIL_LEVEL_CAP * WORKS_RAIL_XP_PER_LEVEL
    ),
    residue: clampNumber(
      state.worksLedger.residue + residueGainForExpedition(state),
      0,
      WORKS_RESIDUE_CAP
    )
  };
  const railAfter = worksRailProgress({ worksLedger: nextLedger });
  const residueGain = Math.max(0, nextLedger.residue - state.worksLedger.residue);
  const starterResources = worksResidueStarterResources(nextLedger);
  return {
    railXpGain,
    residueGain,
    residueAfter: nextLedger.residue,
    railLevelBefore: railBefore.level,
    railLevelAfter: railAfter.level,
    starterResources,
    railSummary: `+${railXpGain} Calibration Rail XP; level ${railBefore.level} -> ${railAfter.level}.`,
    residueSummary:
      residueGain > 0
        ? `+${residueGain} capped residue, now ${nextLedger.residue}/${WORKS_RESIDUE_CAP}.`
        : `${nextLedger.residue}/${WORKS_RESIDUE_CAP} residue carried; no overflow gained.`
  };
}

export function applyWorksLedgerExpedition(state: GameState): WorksLedgerState {
  const preview = worksLedgerExpeditionPreview(state);
  const next = normalizeWorksLedgerState({
    ...state.worksLedger,
    railXp: state.worksLedger.railXp + preview.railXpGain,
    residue: preview.residueAfter,
    lastRailSource: `Major Expedition ${state.ascension.count + 1}: ${preview.railSummary}`,
    lastResidueSource: `Major Expedition ${state.ascension.count + 1}: ${preview.residueSummary}`
  });
  return refreshWorksAtlasClues(state, next);
}

export function advanceWorksLedgerRouteReturn(
  state: GameState,
  route: RouteDef
): WorksLedgerState {
  const ledger = normalizeWorksLedgerState(state.worksLedger);
  const current = worksMasteryLevel({ worksLedger: ledger }, route.family);
  const completed = state.completedRoutes[route.id] ?? 0;
  const shouldAdvanceSump =
    route.family === "sump" &&
    completed > 0 &&
    completed % 2 === 0 &&
    current < WORKS_MASTERY_CAP;
  const nextLedger = shouldAdvanceSump
    ? {
        ...ledger,
        routeFamilyMastery: {
          ...ledger.routeFamilyMastery,
          sump: current + 1
        }
      }
    : ledger;
  return refreshWorksAtlasClues(state, nextLedger);
}

export function deriveWorksAtlasClueRows(state: GameState): WorksAtlasClueRow[] {
  const ledger = refreshWorksAtlasClues(state);
  return (Object.keys(WORKS_ATLAS_CLUES) as WorksAtlasClueId[]).map((id) => ({
    id,
    status: ledger.atlasClues[id] ?? "hidden",
    ...WORKS_ATLAS_CLUES[id]
  }));
}

export function refreshWorksAtlasClues(
  state: GameState,
  ledger: WorksLedgerState = state.worksLedger
): WorksLedgerState {
  const normalized = normalizeWorksLedgerState(ledger);
  const nextClues: Partial<Record<WorksAtlasClueId, WorksAtlasClueStatus>> = {
    ...normalized.atlasClues,
    sump_pressure: atlasStatus(
      worksMasteryLevel({ worksLedger: normalized }, "sump") > 0,
      (state.completedRoutes.sump_dive ?? 0) > 0
    ),
    route_memory: atlasStatus(
      Boolean(state.projects.route_memory),
      routeMemoryCount(state) > 0 || Boolean(state.infrastructure.bestRouteReturn)
    ),
    calibration_rail: atlasStatus(normalized.railXp > 0, state.ascension.count > 0),
    residue: atlasStatus(normalized.residue > 0, state.ascension.count > 0)
  };
  return {
    ...normalized,
    atlasClues: nextClues
  };
}

export function deriveWorksLedgerEntries(state: GameState): WorksLedgerEntry[] {
  const entries: WorksLedgerEntry[] = [];
  const bestReturn = state.infrastructure.bestRouteReturn;
  const rail = worksRailProgress(state);
  const sumpMastery = worksMasteryLevel(state, "sump");
  const clueRows = deriveWorksAtlasClueRows(state).filter((row) => row.status !== "hidden");

  if (sumpMastery > 0) {
    entries.push({
      id: "mastery:sump-pressure",
      label: "Sump Pressure Mastery",
      detail: `Level ${sumpMastery}/${WORKS_MASTERY_CAP}; Sump launch costs are trimmed by ${Math.round(sumpMastery * WORKS_MASTERY_COST_STEP * 100)}% from repeated Sump proof only.`,
      source: "Sump route returns",
      permanence: "survives-expedition"
    });
  }

  if (clueRows.length > 0) {
    entries.push({
      id: "atlas:clues",
      label: "Atlas clues",
      detail: `${clueRows.filter((row) => row.status === "proven").length} proven / ${clueRows.length} readable clue${clueRows.length === 1 ? "" : "s"} explain why Ledger rows exist.`,
      source: "Atlas clue ledger",
      permanence: "survives-expedition"
    });
  }

  if (state.worksLedger.railXp > 0) {
    entries.push({
      id: "permanence:calibration-rail",
      label: "Calibration Rail",
      detail: `Level ${rail.level}/${rail.cap}; ${Math.round((1 - rail.durationMultiplier) * 1000) / 10}% route-duration trim from filed expedition proof.`,
      source: state.worksLedger.lastRailSource ?? "Major Expedition proof",
      permanence: "survives-expedition"
    });
  }

  if (state.worksLedger.residue > 0) {
    const starter = worksResidueStarterResources(state);
    entries.push({
      id: "permanence:residue",
      label: "Capped residue",
      detail: `${state.worksLedger.residue}/${WORKS_RESIDUE_CAP} residue gives next-cycle starter buffer (${starter.scrap ?? 0} Scrap, ${starter.power ?? 0} Power); no timer, window, or claim button.`,
      source: state.worksLedger.lastResidueSource ?? "Expedition overflow",
      permanence: "survives-expedition"
    });
  }

  if (bestReturn) {
    entries.push({
      id: `certified-return:${bestReturn.routeId}`,
      label: "Certified route return",
      detail: `${bestReturn.routeLabel} filed score ${Math.round(bestReturn.score)} after ${bestReturn.completedCount} return${bestReturn.completedCount === 1 ? "" : "s"}.`,
      source: "Best route return",
      permanence: state.projects.route_memory ? "survives-expedition" : "current-cycle"
    });
  }

  if (state.projects.route_memory) {
    entries.push({
      id: "project:route_memory",
      label: PROJECTS.route_memory.label,
      detail: `${routeMemoryCount(state)} remembered route return${routeMemoryCount(state) === 1 ? "" : "s"} feed launch compression and posture proof.`,
      source: "Workshop project",
      permanence: "survives-expedition"
    });
  }

  if (state.lastRouteReturn) {
    entries.push({
      id: `last-return:${state.lastRouteReturn.routeId}`,
      label: "Latest route autopsy",
      detail: `${state.lastRouteReturn.routeLabel} returned with ${Object.keys(state.lastRouteReturn.reward).length} filed reward channel${Object.keys(state.lastRouteReturn.reward).length === 1 ? "" : "s"}.`,
      source: "Route return",
      permanence: state.projects.route_memory ? "survives-expedition" : "current-cycle"
    });
  }

  if (state.workbench.ledgerEntries.length > 0) {
    const latest = state.workbench.ledgerEntries[state.workbench.ledgerEntries.length - 1];
    entries.push({
      id: `workbench:${latest.id}`,
      label: "Calibration mark",
      detail: latest.text,
      source: "Workbench",
      permanence: "survives-expedition"
    });
  }

  if (state.ascension.count > 0 || state.ascension.turns > 0) {
    entries.push({
      id: "expedition:latest",
      label: "Expedition decision",
      detail: `${state.ascension.count} Major Expedition${state.ascension.count === 1 ? "" : "s"} completed; ${state.ascension.turns} Turns Above remembered.`,
      source: "Major Expedition",
      permanence: "survives-expedition"
    });
  }

  if (state.worksPosture.active !== "balanced") {
    const posture = WORKS_POSTURES[state.worksPosture.active];
    entries.push({
      id: `posture:${posture.id}`,
      label: "Works Posture",
      detail: `${posture.label}: ${worksPostureEffectText(state, posture.id)}`,
      source: "Major Expedition posture slot",
      permanence: "survives-expedition"
    });
  }

  return entries;
}

export function worksLedgerDefinitionRows(): WorksLedgerEntry[] {
  return WORKS_GLOSSARY.map((entry) => ({
    id: `definition:${entry.term}`,
    label: entry.term,
    detail: entry.definition,
    source: entry.surface,
    permanence: "definition"
  }));
}

function worksRailDurationMultiplierFromLevel(level: number): number {
  return Math.max(0.94, 1 - clampNumber(level, 0, WORKS_RAIL_LEVEL_CAP) * 0.005);
}

function railGainForExpedition(state: GameState): number {
  const routeMemory = routeMemoryCount(state);
  const heightBands = Math.floor(state.r.height / ASCEND_HEIGHT_THRESHOLD);
  const insightBands = Math.floor(state.r.insight / ASCEND_INSIGHT_THRESHOLD);
  const routeProof = Math.min(8, routeMemory * 2);
  return clampNumber(12 + heightBands * 8 + insightBands * 6 + routeProof, 0, 48);
}

function residueGainForExpedition(state: GameState): number {
  const chargeOverflow = Math.max(0, state.r.charge - ASCEND_CHARGE_THRESHOLD) / ASCEND_CHARGE_THRESHOLD;
  const heightOverflow = Math.max(0, state.r.height - ASCEND_HEIGHT_THRESHOLD) / ASCEND_HEIGHT_THRESHOLD;
  const insightOverflow = Math.max(0, state.r.insight - ASCEND_INSIGHT_THRESHOLD) / ASCEND_INSIGHT_THRESHOLD;
  const rawGain = Math.floor((chargeOverflow + heightOverflow + insightOverflow) * 2);
  return clampNumber(rawGain, 0, WORKS_RESIDUE_CAP - state.worksLedger.residue);
}

function atlasStatus(
  proven: boolean,
  hinted: boolean
): WorksAtlasClueStatus {
  if (proven) return "proven";
  if (hinted) return "hinted";
  return "hidden";
}

function normalizeRouteFamilyMastery(
  raw: unknown
): Partial<Record<RouteFamilyId, number>> {
  if (!raw || typeof raw !== "object") return {};
  const data = raw as Partial<Record<RouteFamilyId, number>>;
  return {
    sump: clampNumber(data.sump, 0, WORKS_MASTERY_CAP),
    gear: clampNumber(data.gear, 0, WORKS_MASTERY_CAP),
    riser: clampNumber(data.riser, 0, WORKS_MASTERY_CAP),
    crown: clampNumber(data.crown, 0, WORKS_MASTERY_CAP)
  };
}

function normalizeAtlasClues(
  raw: unknown
): Partial<Record<WorksAtlasClueId, WorksAtlasClueStatus>> {
  if (!raw || typeof raw !== "object") return {};
  const data = raw as Partial<Record<WorksAtlasClueId, WorksAtlasClueStatus>>;
  const out: Partial<Record<WorksAtlasClueId, WorksAtlasClueStatus>> = {};
  for (const id of Object.keys(WORKS_ATLAS_CLUES) as WorksAtlasClueId[]) {
    const status = data[id];
    if (status === "hidden" || status === "hinted" || status === "proven") {
      out[id] = status;
    }
  }
  return out;
}

function clampNumber(value: unknown, min: number, max: number): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}
