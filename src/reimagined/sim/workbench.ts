import { ROUTES } from "./content";
import {
  CALIBRATION_PUZZLE_ORDER,
  CALIBRATION_PUZZLES,
  CHARGE_PATH_OPTIONS,
  KIT_ITEM_OPTIONS,
  ROUTE_SIGNAL_DECODE_OPTIONS,
  ROUTE_SIGNAL_PROFILES,
  WORKBENCH_ATLAS_TIERS,
  WORKBENCH_AUTOMATION_RULES,
  WORKBENCH_GEAR,
  WORKBENCH_MEMORY_CHOICES,
  WORKBENCH_PRESETS,
  WORKBENCH_REWARD_CAPS,
  WORKBENCH_ROUTE_CALIBRATION_CAPACITY,
  WORKBENCH_ROUTE_SPEED_CAP
} from "./workbenchContent";
export {
  CALIBRATION_PUZZLE_ORDER,
  CALIBRATION_PUZZLES,
  CHARGE_PATH_OPTIONS,
  KIT_ITEM_OPTIONS,
  ROUTE_SIGNAL_DECODE_OPTIONS,
  WORKBENCH_GEAR,
  WORKBENCH_MEMORY_CHOICES,
  WORKBENCH_REWARD_CAPS,
  WORKBENCH_ROUTE_CALIBRATION_CAPACITY,
  WORKBENCH_ROUTE_SPEED_CAP
} from "./workbenchContent";
import type {
  CalibrationGradeId,
  CalibrationPuzzleType,
  CalibrationReward,
  CalibrationRewardType,
  MachineSignal,
  RouteCalibrationState,
  WorkbenchAtlasTier,
  WorkbenchLedgerEntry,
  WorkbenchMemoryChoiceId,
  WorkbenchPersistentModifiers,
  WorkbenchPreset,
  WorkbenchSession,
  WorkbenchState
} from "./types";

export interface CalibrationInput {
  valveSetting?: number;
  chargePath?: string;
  balanceSetting?: number;
  decodedSignal?: string;
  kitItems?: string[];
  presetId?: string;
}

export interface CalibrationScorePreview {
  score: number;
  grade: CalibrationGradeId;
  gradeLabel: string;
  target: number;
  safeMin: number;
  safeMax: number;
  rewardType: CalibrationRewardType;
  rewardMagnitude: number;
  rewardDescription: string;
  generatedModifiers: string[];
  inputHistory: WorkbenchSession["inputHistory"];
  atlasFragment: string | null;
  previewText: string | null;
}

const DEFAULT_MASTERY: Record<CalibrationPuzzleType, number> = {
  pressure_stabilizer: 0,
  charge_routing: 0,
  light_charge_balance: 0,
  route_signal_decode: 0,
  kit_packing: 0
};

const DEFAULT_GEAR = {
  lamp: "hooded_lamp",
  gloves: "canvas_gloves",
  compass: "brass_compass",
  tuningFork: "tuning_fork",
  satchel: "signal_satchel",
  routeCoat: "route_coat"
} as const;

const DEFAULT_PERSISTENT_MODIFIERS: WorkbenchPersistentModifiers = {
  qualityBonus: 0,
  stabilityBonus: 0,
  previewBonus: 0,
  jobSpeedBonus: 0,
  routeCostBonus: 0,
  routeSpeedBonus: 0,
  lightMemoryBonus: 0
};

export function createInitialWorkbenchState(): WorkbenchState {
  return {
    operator: {
      callsign: "Kettle-9",
      handsState: "steady under fresh brass dust",
      equippedGear: { ...DEFAULT_GEAR },
      gearInventory: Object.keys(WORKBENCH_GEAR),
      routeHistory: [],
      prestigeMarks: [],
      ledgerEntries: [],
      knownSignals: ["pressure drift"],
      puzzleMastery: { ...DEFAULT_MASTERY },
      atlasAnnotations: ["Tier 1: The Works"],
      toolWear: {}
    },
    sessions: [],
    ledgerEntries: [],
    atlas: {
      tiers: WORKBENCH_ATLAS_TIERS.map((tier) => ({ ...tier })),
      fragments: { works: 1 },
      lastFlicker: null
    },
    automation: {
      enabled: false,
      lastRun: null,
      presets: WORKBENCH_PRESETS.map(copyPreset),
      rules: WORKBENCH_AUTOMATION_RULES.map((rule) => ({ ...rule }))
    },
    pendingMemoryChoice: false,
    selectedMemory: null,
    persistentModifiers: { ...DEFAULT_PERSISTENT_MODIFIERS }
  };
}

export function createRouteCalibration(
  routeId: string,
  t: number,
  completedCount: number,
  slotCapacity = WORKBENCH_ROUTE_CALIBRATION_CAPACITY
): RouteCalibrationState {
  return {
    runId: `${routeId}:${Math.max(0, Math.floor(t))}:${completedCount + 1}`,
    slotCapacity,
    slotsUsed: 0,
    signals: createSignalsForRoute(routeId, t),
    sessions: [],
    rewards: [],
    resolvedSignalIds: [],
    speedBoost: 0,
    qualityBoost: 0,
    choiceBoost: 0,
    previewBoost: 0,
    stabilityBoost: 0,
    masteryBoost: 0,
    previewText: null,
    ledgerEntries: []
  };
}

export function mergeRouteCalibration(
  raw: Partial<RouteCalibrationState> | undefined,
  routeId: string
): RouteCalibrationState {
  const fresh = createRouteCalibration(routeId, 0, 0);
  if (!raw || typeof raw !== "object") return fresh;
  const slotCapacity =
    typeof raw.slotCapacity === "number" && raw.slotCapacity > 0
      ? raw.slotCapacity
      : fresh.slotCapacity;
  return {
    ...fresh,
    ...raw,
    signals: Array.isArray(raw.signals) && raw.signals.length > 0
      ? raw.signals
      : fresh.signals,
    sessions: Array.isArray(raw.sessions) ? raw.sessions : fresh.sessions,
    rewards: Array.isArray(raw.rewards) ? raw.rewards : fresh.rewards,
    resolvedSignalIds: Array.isArray(raw.resolvedSignalIds)
      ? raw.resolvedSignalIds
      : fresh.resolvedSignalIds,
    ledgerEntries: Array.isArray(raw.ledgerEntries)
      ? raw.ledgerEntries
      : fresh.ledgerEntries,
    slotCapacity,
    slotsUsed:
      typeof raw.slotsUsed === "number"
        ? Math.max(0, Math.min(raw.slotsUsed, slotCapacity))
        : fresh.slotsUsed,
    speedBoost: clampReward("speed", raw.speedBoost),
    qualityBoost: clampReward("quality", raw.qualityBoost),
    choiceBoost: clampReward("choice", raw.choiceBoost),
    previewBoost: clampReward("preview", raw.previewBoost),
    stabilityBoost: clampReward("stability", raw.stabilityBoost),
    masteryBoost: clampReward("mastery", raw.masteryBoost),
    previewText: typeof raw.previewText === "string" ? raw.previewText : null
  };
}

export function mergeWorkbenchState(raw: Partial<WorkbenchState> | undefined): WorkbenchState {
  const fresh = createInitialWorkbenchState();
  if (!raw || typeof raw !== "object") return fresh;
  const operator = (raw.operator ?? {}) as Partial<WorkbenchState["operator"]>;
  return {
    operator: {
      ...fresh.operator,
      ...operator,
      equippedGear: {
        ...fresh.operator.equippedGear,
        ...(operator.equippedGear ?? {})
      },
      gearInventory: Array.isArray(operator.gearInventory)
        ? operator.gearInventory
        : fresh.operator.gearInventory,
      routeHistory: Array.isArray(operator.routeHistory)
        ? operator.routeHistory
        : fresh.operator.routeHistory,
      prestigeMarks: Array.isArray(operator.prestigeMarks)
        ? operator.prestigeMarks
        : fresh.operator.prestigeMarks,
      ledgerEntries: Array.isArray(operator.ledgerEntries)
        ? operator.ledgerEntries
        : fresh.operator.ledgerEntries,
      knownSignals: Array.isArray(operator.knownSignals)
        ? operator.knownSignals
        : fresh.operator.knownSignals,
      puzzleMastery: {
        ...fresh.operator.puzzleMastery,
        ...(operator.puzzleMastery ?? {})
      },
      atlasAnnotations: Array.isArray(operator.atlasAnnotations)
        ? operator.atlasAnnotations
        : fresh.operator.atlasAnnotations,
      toolWear: {
        ...fresh.operator.toolWear,
        ...(operator.toolWear ?? {})
      }
    },
    sessions: Array.isArray(raw.sessions) ? raw.sessions.slice(-20) : fresh.sessions,
    ledgerEntries: Array.isArray(raw.ledgerEntries)
      ? raw.ledgerEntries.slice(-36)
      : fresh.ledgerEntries,
    atlas: {
      tiers: updateAtlasTiers({
        ...fresh,
        atlas: {
          tiers: Array.isArray(raw.atlas?.tiers) && raw.atlas.tiers.length > 0
            ? raw.atlas.tiers
            : fresh.atlas.tiers,
          fragments: {
            ...fresh.atlas.fragments,
            ...(raw.atlas?.fragments ?? {})
          },
          lastFlicker:
            typeof raw.atlas?.lastFlicker === "string" ? raw.atlas.lastFlicker : null
        }
      }).atlas.tiers,
      fragments: {
        ...fresh.atlas.fragments,
        ...(raw.atlas?.fragments ?? {})
      },
      lastFlicker:
        typeof raw.atlas?.lastFlicker === "string" ? raw.atlas.lastFlicker : null
    },
    automation: {
      enabled: Boolean(raw.automation?.enabled),
      lastRun:
        typeof raw.automation?.lastRun === "string"
          ? raw.automation.lastRun
          : null,
      presets: Array.isArray(raw.automation?.presets)
        ? raw.automation.presets.map(copyPreset)
        : fresh.automation.presets,
      rules: Array.isArray(raw.automation?.rules)
        ? raw.automation.rules.map((rule) => ({ ...rule }))
        : fresh.automation.rules
    },
    pendingMemoryChoice: Boolean(raw.pendingMemoryChoice),
    selectedMemory: isMemoryChoice(raw.selectedMemory) ? raw.selectedMemory : null,
    persistentModifiers: {
      qualityBonus: clamp(raw.persistentModifiers?.qualityBonus ?? 0, 0, 0.06),
      stabilityBonus: clamp(raw.persistentModifiers?.stabilityBonus ?? 0, 0, 0.06),
      previewBonus: clamp(raw.persistentModifiers?.previewBonus ?? 0, 0, 1),
      jobSpeedBonus: clamp(raw.persistentModifiers?.jobSpeedBonus ?? 0, 0, 0.18),
      routeCostBonus: clamp(raw.persistentModifiers?.routeCostBonus ?? 0, 0, 0.08),
      routeSpeedBonus: clamp(raw.persistentModifiers?.routeSpeedBonus ?? 0, 0, 0.12),
      lightMemoryBonus: clamp(raw.persistentModifiers?.lightMemoryBonus ?? 0, 0, 0.18)
    }
  };
}

export function signalForPuzzle(
  calibration: RouteCalibrationState,
  puzzleType: CalibrationPuzzleType
): MachineSignal | null {
  const signalType = CALIBRATION_PUZZLES[puzzleType].type;
  return (
    calibration.signals.find(
      (signal) =>
        signal.signalType === signalType &&
        !calibration.resolvedSignalIds.includes(signal.id)
    ) ?? null
  );
}

export function pressureSignalForRoute(
  calibration: RouteCalibrationState
): MachineSignal | null {
  return signalForPuzzle(calibration, "pressure_stabilizer");
}

export function scorePressureCalibration(
  signal: MachineSignal,
  valveSetting: number,
  selectedTool: string
): {
  score: number;
  grade: CalibrationGradeId;
  gradeLabel: string;
  target: number;
  safeMin: number;
  safeMax: number;
  generatedModifiers: string[];
} {
  const preview = scoreCalibrationPuzzle(
    signal,
    "pressure_stabilizer",
    { valveSetting },
    createScoringWorkbench(selectedTool)
  );
  return {
    score: preview.score,
    grade: preview.grade,
    gradeLabel: preview.gradeLabel,
    target: preview.target,
    safeMin: preview.safeMin,
    safeMax: preview.safeMax,
    generatedModifiers: preview.generatedModifiers
  };
}

export function scoreCalibrationPuzzle(
  signal: MachineSignal,
  puzzleType: CalibrationPuzzleType,
  input: CalibrationInput,
  workbench: WorkbenchState
): CalibrationScorePreview {
  switch (puzzleType) {
    case "pressure_stabilizer":
      return scorePressure(signal, input, workbench);
    case "charge_routing":
      return scoreChargeRouting(signal, input, workbench);
    case "light_charge_balance":
      return scoreLightChargeBalance(signal, input, workbench);
    case "route_signal_decode":
      return scoreRouteDecode(signal, input, workbench);
    case "kit_packing":
      return scoreKitPacking(signal, input, workbench);
  }
}

export function speedBoostForScore(score: number): number {
  return rewardMagnitudeForScore("speed", score);
}

export function makeCalibrationReward(input: {
  runId: string;
  targetSourceId: string;
  score: number;
  rewardType: CalibrationRewardType;
  magnitude: number;
  ledgerText: string;
}): CalibrationReward {
  return {
    id: `reward:${input.runId}:${input.rewardType}:${input.score}`,
    targetSourceId: input.targetSourceId,
    rewardType: input.rewardType,
    magnitude: input.magnitude,
    duration: input.rewardType === "cosmetic" ? "persistent" : "route",
    capGroup: `route_${input.rewardType}`,
    description: rewardDescription(input.rewardType, input.magnitude),
    ledgerText: input.ledgerText
  };
}

export function makeWorkbenchSession(input: {
  runId: string;
  routeId: string;
  t: number;
  puzzleType: CalibrationPuzzleType;
  score: number;
  grade: CalibrationGradeId;
  selectedTool: string;
  generatedModifiers: string[];
  reward: CalibrationReward;
  inputHistory: WorkbenchSession["inputHistory"];
}): WorkbenchSession {
  return {
    sessionId: `session:${input.runId}:${input.puzzleType}:${input.t}:${input.score}`,
    puzzleType: input.puzzleType,
    sourceType: "route",
    sourceId: input.routeId,
    startTime: input.t,
    endTime: input.t,
    score: input.score,
    grade: input.grade,
    inputHistory: input.inputHistory,
    selectedTool: input.selectedTool,
    generatedModifiers: input.generatedModifiers,
    rewardPreview: input.reward.description,
    finalReward: input.reward
  };
}

export function makeWorkbenchLedgerEntry(input: {
  id: string;
  t: number;
  text: string;
  sourceId: string;
  grade: CalibrationGradeId;
}): WorkbenchLedgerEntry {
  return {
    id: input.id,
    t: input.t,
    text: input.text,
    sourceId: input.sourceId,
    grade: input.grade
  };
}

export function pressurePreviewText(routeId: string, score: number): string | null {
  if (score < 70) return null;
  const route = ROUTES[routeId];
  const name = route?.label ?? "the route";
  return `${name} pushed an Atlas flicker: heat above pressure.`;
}

export function gradeForScore(score: number): CalibrationGradeId {
  if (score >= 100) return "perfect";
  if (score >= 90) return "fine";
  if (score >= 70) return "clean";
  if (score >= 40) return "functional";
  return "unstable";
}

export function gradeLabel(grade: CalibrationGradeId): string {
  switch (grade) {
    case "perfect":
      return "Perfect Tune";
    case "fine":
      return "Fine Tune";
    case "clean":
      return "Clean Tune";
    case "functional":
      return "Functional Tune";
    case "unstable":
      return "Unstable Tune";
  }
}

export function rewardDescription(
  rewardType: CalibrationRewardType,
  magnitude: number
): string {
  switch (rewardType) {
    case "speed":
      return `+${Math.round(magnitude * 100)}% current route speed`;
    case "quality":
      return `+${Math.round(magnitude * 100)}% route quality`;
    case "choice":
      return `+${Math.round(magnitude * 100)}% route choice quality`;
    case "preview":
      return magnitude >= 1 ? "Atlas preview revealed" : "partial Atlas preview";
    case "stability":
      return `+${Math.round(magnitude * 100)}% route stability`;
    case "mastery":
      return `+${Math.round(magnitude * 100)}% mastery carryover`;
    case "cosmetic":
      return "ledger and coat mark";
  }
}

export function rewardMagnitudeForScore(
  rewardType: CalibrationRewardType,
  score: number
): number {
  const cap = WORKBENCH_REWARD_CAPS[rewardType];
  if (rewardType === "preview" || rewardType === "cosmetic") {
    return score >= 70 ? cap : cap * 0.45;
  }
  if (score >= 100) return cap;
  if (score >= 90) return cap * (0.82 + (score - 90) * 0.018);
  if (score >= 70) return cap * (0.58 + (score - 70) * 0.012);
  if (score >= 40) return cap * (0.28 + (score - 40) * 0.006);
  return cap * 0.12;
}

export function rewardFieldFor(type: CalibrationRewardType): keyof RouteCalibrationState | null {
  switch (type) {
    case "speed":
      return "speedBoost";
    case "quality":
      return "qualityBoost";
    case "choice":
      return "choiceBoost";
    case "preview":
      return "previewBoost";
    case "stability":
      return "stabilityBoost";
    case "mastery":
      return "masteryBoost";
    case "cosmetic":
      return null;
  }
}

export function updateAtlasTiers(workbench: WorkbenchState): WorkbenchState {
  const fragments = workbench.atlas.fragments;
  const tiers = workbench.atlas.tiers.map((tier) => {
    if (tier.tier === 1) return { ...tier, status: "active" as const };
    const key = atlasKeyForTier(tier.tier);
    const count = fragments[key] ?? 0;
    if (count >= 3) return { ...tier, status: "active" as const };
    if (count > 0 || tier.tier <= 4) return { ...tier, status: "silhouette" as const };
    return { ...tier, status: "unknown" as const };
  });
  return { ...workbench, atlas: { ...workbench.atlas, tiers } };
}

export function atlasFragmentForSession(
  puzzleType: CalibrationPuzzleType,
  routeId: string,
  score: number
): string | null {
  if (score < 70) return null;
  if (puzzleType === "route_signal_decode") {
    if (routeId === "sump_dive") return "gears";
    if (routeId === "gear_stair") return "risers";
    return "rainline";
  }
  if (puzzleType === "light_charge_balance" && score >= 90) return "rainline";
  if (puzzleType === "kit_packing" && score >= 90) return "risers";
  if (puzzleType === "pressure_stabilizer" && score >= 90) return "gears";
  return null;
}

export function applyWorkbenchPrestige(
  workbench: WorkbenchState,
  ascensionNumber: number,
  gainedTurns: number
): WorkbenchState {
  const mark = `Coat patch ${ascensionNumber}: came back changed by ${gainedTurns} Turn${gainedTurns === 1 ? "" : "s"}.`;
  const ledgerEntry = makeWorkbenchLedgerEntry({
    id: `ledger:prestige:${ascensionNumber}:${gainedTurns}`,
    t: 0,
    text: mark,
    sourceId: "major_expedition",
    grade: "clean"
  });
  const next = mergeWorkbenchState({
    ...workbench,
    pendingMemoryChoice: true,
    selectedMemory: null,
    operator: {
      ...workbench.operator,
      handsState: "came back changed; steadier around the needle",
      prestigeMarks: [...workbench.operator.prestigeMarks, mark].slice(-12),
      ledgerEntries: [...workbench.operator.ledgerEntries, mark].slice(-36),
      atlasAnnotations: Array.from(new Set([
        ...workbench.operator.atlasAnnotations,
        "Major Expedition left a coat patch and an Atlas scar."
      ]))
    },
    atlas: {
      ...workbench.atlas,
      fragments: {
        ...workbench.atlas.fragments,
        beyond: (workbench.atlas.fragments.beyond ?? 0) + 1
      },
      lastFlicker: "The coat kept the shape of the climb."
    },
    ledgerEntries: [...workbench.ledgerEntries, ledgerEntry].slice(-36)
  });
  return updateAtlasTiers(next);
}

export function applyWorkbenchMemoryChoice(
  workbench: WorkbenchState,
  choice: WorkbenchMemoryChoiceId
): WorkbenchState {
  const choiceDef = WORKBENCH_MEMORY_CHOICES[choice];
  const modifiers = { ...workbench.persistentModifiers };
  if (choice === "steady_hands") {
    modifiers.stabilityBonus = clamp(modifiers.stabilityBonus + 0.02, 0, 0.06);
    modifiers.jobSpeedBonus = clamp(modifiers.jobSpeedBonus + 0.08, 0, 0.18);
  }
  if (choice === "atlas_listener") {
    modifiers.previewBonus = clamp(modifiers.previewBonus + 0.25, 0, 1);
    modifiers.lightMemoryBonus = clamp(modifiers.lightMemoryBonus + 0.06, 0, 0.18);
  }
  if (choice === "route_tailor") {
    modifiers.qualityBonus = clamp(modifiers.qualityBonus + 0.02, 0, 0.06);
    modifiers.routeCostBonus = clamp(modifiers.routeCostBonus + 0.04, 0, 0.08);
    modifiers.routeSpeedBonus = clamp(modifiers.routeSpeedBonus + 0.04, 0, 0.12);
  }
  const text = `Memory choice: ${choiceDef.label}. ${choiceDef.description}`;
  const ledgerEntry = makeWorkbenchLedgerEntry({
    id: `ledger:memory:${choice}:${workbench.ledgerEntries.length}`,
    t: 0,
    text,
    sourceId: "major_expedition",
    grade: "fine"
  });
  return mergeWorkbenchState({
    ...workbench,
    pendingMemoryChoice: false,
    selectedMemory: choice,
    persistentModifiers: modifiers,
    ledgerEntries: [...workbench.ledgerEntries, ledgerEntry].slice(-36),
    operator: {
      ...workbench.operator,
      ledgerEntries: [...workbench.operator.ledgerEntries, text].slice(-36),
      atlasAnnotations: Array.from(new Set([
        ...workbench.operator.atlasAnnotations,
        choiceDef.label
      ]))
    }
  });
}

export function puzzleLabel(type: CalibrationPuzzleType): string {
  return CALIBRATION_PUZZLES[type].name;
}

function scorePressure(
  signal: MachineSignal,
  input: CalibrationInput,
  workbench: WorkbenchState
): CalibrationScorePreview {
  const selectedTool = workbench.operator.equippedGear.gloves;
  const mastery = workbench.operator.puzzleMastery.pressure_stabilizer;
  const target = clamp(signal.intensity, 0, 100);
  const safeBand = 8 + (selectedTool === "canvas_gloves" ? 2 : 0) + Math.min(4, mastery);
  const safeMin = clamp(target - safeBand, 0, 100);
  const safeMax = clamp(target + safeBand, 0, 100);
  const setting = clamp(input.valveSetting ?? target, 0, 100);
  const distance = Math.abs(setting - target);
  const accuracy = clamp(100 - distance * 3.2, 0, 100);
  const stability = distance <= safeBand ? 92 - signal.instability * 22 : 42 - distance;
  const toolAffinity = selectedTool === "canvas_gloves" ? 8 : 0;
  const routeRelevance = signal.tags.includes("pressure") ? 10 : 0;
  const overheat = signal.instability * 10;
  const score = Math.round(
    clamp(accuracy * 0.7 + stability * 0.16 + routeRelevance + toolAffinity - overheat, 0, 100)
  );
  return makePreview({
    puzzleType: "pressure_stabilizer",
    signal,
    score,
    target,
    safeMin,
    safeMax,
    rewardType: "speed",
    generatedModifiers: [
      selectedTool === "canvas_gloves" ? "Canvas gloves widened the safe band." : "No glove affinity.",
      signal.instability > 0.3 ? "Pressure drift fought the valve." : "Pressure drift stayed readable."
    ],
    inputHistory: {
      valveSetting: setting,
      target,
      safeMin,
      safeMax,
      presetId: input.presetId
    }
  });
}

function scoreChargeRouting(
  signal: MachineSignal,
  input: CalibrationInput,
  workbench: WorkbenchState
): CalibrationScorePreview {
  const targetPath = targetTag(signal) ?? "safe_venting";
  const selected = input.chargePath ?? "safe_venting";
  const compass = workbench.operator.equippedGear.compass === "brass_compass" ? 8 : 0;
  const near = selected === "safe_venting" || selected === "grounded_return";
  const score = selected === targetPath ? 96 + compass : near ? 76 + compass : 48 + compass;
  return makePreview({
    puzzleType: "charge_routing",
    signal,
    score: clamp(Math.round(score), 0, 100),
    target: signal.intensity,
    safeMin: 0,
    safeMax: 100,
    rewardType: "stability",
    generatedModifiers: [
      `Target route: ${labelForOption(CHARGE_PATH_OPTIONS, targetPath)}.`,
      selected === targetPath ? "Charge path matched." : "Charge path stayed non-punitive."
    ],
    inputHistory: {
      chargePath: selected,
      presetId: input.presetId
    }
  });
}

function scoreLightChargeBalance(
  signal: MachineSignal,
  input: CalibrationInput,
  workbench: WorkbenchState
): CalibrationScorePreview {
  const target = Number(targetTag(signal) ?? signal.intensity);
  const setting = clamp(input.balanceSetting ?? target, 0, 100);
  const fork = workbench.operator.equippedGear.tuningFork === "tuning_fork" ? 7 : 0;
  const distance = Math.abs(setting - target);
  const score = Math.round(clamp(100 - distance * 2.4 - signal.instability * 12 + fork, 0, 100));
  const safeBand = 10 + Math.min(4, workbench.operator.puzzleMastery.light_charge_balance);
  return makePreview({
    puzzleType: "light_charge_balance",
    signal,
    score,
    target,
    safeMin: clamp(target - safeBand, 0, 100),
    safeMax: clamp(target + safeBand, 0, 100),
    rewardType: "quality",
    generatedModifiers: [
      "Light/Charge balance improves route haul quality.",
      fork > 0 ? "Tuning fork softened near misses." : "No tuning fork affinity."
    ],
    inputHistory: {
      balanceSetting: setting,
      target,
      safeMin: clamp(target - safeBand, 0, 100),
      safeMax: clamp(target + safeBand, 0, 100),
      presetId: input.presetId
    }
  });
}

function scoreRouteDecode(
  signal: MachineSignal,
  input: CalibrationInput,
  workbench: WorkbenchState
): CalibrationScorePreview {
  const target = targetTag(signal) ?? "heat_above_pressure";
  const selected = input.decodedSignal ?? ROUTE_SIGNAL_DECODE_OPTIONS[0].id;
  const listener = workbench.persistentModifiers.previewBonus;
  const score = selected === target ? 94 + listener * 10 : sharesDecodeFamily(selected, target) ? 70 : 44;
  return makePreview({
    puzzleType: "route_signal_decode",
    signal,
    score: clamp(Math.round(score), 0, 100),
    target: signal.intensity,
    safeMin: 0,
    safeMax: 100,
    rewardType: "preview",
    generatedModifiers: [
      `Signal phrase: ${labelForOption(ROUTE_SIGNAL_DECODE_OPTIONS, target)}.`,
      selected === target ? "Atlas phrase decoded." : "Partial phrase still filed."
    ],
    inputHistory: {
      decodedSignal: selected,
      presetId: input.presetId
    }
  });
}

function scoreKitPacking(
  signal: MachineSignal,
  input: CalibrationInput,
  workbench: WorkbenchState
): CalibrationScorePreview {
  const needed = signal.tags.filter((tag) =>
    KIT_ITEM_OPTIONS.some((item) => item.id === tag)
  );
  const selected = Array.from(new Set(input.kitItems ?? ["rope", "sealant", "lamp"]));
  const matched = selected.filter((item) => needed.includes(item)).length;
  const extra = selected.filter((item) => !needed.includes(item)).length;
  const satchel = workbench.operator.equippedGear.satchel === "signal_satchel" ? 10 : 0;
  const score = Math.round(
    clamp((matched / Math.max(1, needed.length)) * 92 - extra * 8 + satchel, 0, 100)
  );
  return makePreview({
    puzzleType: "kit_packing",
    signal,
    score,
    target: needed.length,
    safeMin: 0,
    safeMax: needed.length,
    rewardType: "choice",
    generatedModifiers: [
      `Route asked for ${needed.map((id) => labelForOption(KIT_ITEM_OPTIONS, id)).join(", ")}.`,
      satchel > 0 ? "Signal satchel forgave one rough pack." : "No satchel affinity."
    ],
    inputHistory: {
      kitItems: selected,
      presetId: input.presetId
    }
  });
}

function makePreview(input: {
  puzzleType: CalibrationPuzzleType;
  signal: MachineSignal;
  score: number;
  target: number;
  safeMin: number;
  safeMax: number;
  rewardType: CalibrationRewardType;
  generatedModifiers: string[];
  inputHistory: WorkbenchSession["inputHistory"];
}): CalibrationScorePreview {
  const grade = gradeForScore(input.score);
  const magnitude = rewardMagnitudeForScore(input.rewardType, input.score);
  const atlasFragment = atlasFragmentForSession(
    input.puzzleType,
    input.signal.sourceId,
    input.score
  );
  return {
    score: input.score,
    grade,
    gradeLabel: gradeLabel(grade),
    target: input.target,
    safeMin: input.safeMin,
    safeMax: input.safeMax,
    rewardType: input.rewardType,
    rewardMagnitude: magnitude,
    rewardDescription: rewardDescription(input.rewardType, magnitude),
    generatedModifiers: input.generatedModifiers,
    inputHistory: input.inputHistory,
    atlasFragment,
    previewText: previewTextFor(input.puzzleType, input.signal.sourceId, input.score, atlasFragment)
  };
}

function previewTextFor(
  puzzleType: CalibrationPuzzleType,
  routeId: string,
  score: number,
  atlasFragment: string | null
): string | null {
  if (score < 60) return null;
  const route = ROUTES[routeId];
  const routeName = route?.label ?? "the route";
  if (puzzleType === "pressure_stabilizer") return pressurePreviewText(routeId, score);
  if (puzzleType === "charge_routing") return `${routeName} charge return filed as stable enough to trust.`;
  if (puzzleType === "light_charge_balance") return `${routeName} quality note: Light and Charge stayed in conversation.`;
  if (puzzleType === "route_signal_decode" && atlasFragment) {
    return `Atlas fragment filed: ${atlasFragment}.`;
  }
  if (puzzleType === "kit_packing") return `${routeName} kit list became a coat-pocket checklist.`;
  return null;
}

function createSignalsForRoute(routeId: string, t: number): MachineSignal[] {
  const route = ROUTES[routeId];
  const profile = ROUTE_SIGNAL_PROFILES[routeId] ?? ROUTE_SIGNAL_PROFILES.sump_dive;
  return profile.map((seed) => ({
    id: `signal:${seed.signalType}:${routeId}:${Math.max(0, Math.floor(t))}`,
    sourceType: "route",
    sourceId: routeId,
    signalType: seed.signalType,
    intensity: seed.intensity,
    instability: seed.instability,
    tags: [...seed.tags, route?.label ?? "route"],
    expiresAt: null
  }));
}

function clampReward(
  type: CalibrationRewardType,
  value: number | undefined
): number {
  return clamp(value ?? 0, 0, WORKBENCH_REWARD_CAPS[type]);
}

function copyPreset(preset: WorkbenchPreset): WorkbenchPreset {
  return {
    ...preset,
    input: {
      ...preset.input,
      kitItems: preset.input.kitItems ? [...preset.input.kitItems] : undefined
    }
  };
}

function createScoringWorkbench(selectedGloves: string): WorkbenchState {
  const state = createInitialWorkbenchState();
  return {
    ...state,
    operator: {
      ...state.operator,
      equippedGear: { ...state.operator.equippedGear, gloves: selectedGloves }
    }
  };
}

function targetTag(signal: MachineSignal): string | null {
  const tag = signal.tags.find((item) => item.startsWith("target:"));
  return tag ? tag.slice("target:".length) : null;
}

function labelForOption(
  options: readonly { id: string; label: string }[],
  id: string
): string {
  return options.find((option) => option.id === id)?.label ?? id;
}

function sharesDecodeFamily(a: string, b: string): boolean {
  return a.split("_").some((part) => b.includes(part));
}

function atlasKeyForTier(tier: number): string {
  switch (tier) {
    case 2:
      return "gears";
    case 3:
      return "risers";
    case 4:
      return "rainline";
    case 5:
      return "crown";
    case 6:
      return "beyond";
    default:
      return "works";
  }
}

function isMemoryChoice(value: unknown): value is WorkbenchMemoryChoiceId {
  return (
    value === "steady_hands" ||
    value === "atlas_listener" ||
    value === "route_tailor"
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
