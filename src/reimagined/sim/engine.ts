// What Turns Above - sim engine.
// Pure functions on GameState. Mutation done locally; callers replace state.

import {
  ASCENSION_PERKS,
  ASCENSION_PERK_ORDER,
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  JOBS,
  JOB_ORDER,
  LIGHT_SOFTCAPS,
  MODS,
  MOD_IDS,
  PRESSURE,
  PROJECTS,
  PROJECT_ORDER,
  PROMPT_THRESHOLDS,
  RARITY_WEIGHTS,
  RECIPES,
  RIGS,
  ROUTE_DIRECTIVES,
  ROUTE_FAMILIES,
  ROUTE_READINESS_CAP,
  ROUTES,
  ROUTE_ORDER,
  STARTER_RIG_IDS,
  TOKENS,
  TOKEN_IDS,
  TOOLS,
  TOOL_IDS,
  UPGRADES
} from "./content";
import {
  createInitialInfrastructureState,
  effectiveRouteCost,
  getInfrastructureForecast,
  getRefineryBatchPreview,
  recordBestRouteReturn,
  routeLaunchReserve
} from "./infrastructure";
import {
  applyWorkbenchMemoryChoice,
  applyWorkbenchPrestige,
  atlasFragmentForSession,
  createInitialWorkbenchState,
  createRouteCalibration,
  gradeLabel,
  makeCalibrationReward,
  makeWorkbenchLedgerEntry,
  makeWorkbenchSession,
  mergeWorkbenchState,
  puzzleLabel,
  rewardFieldFor,
  scoreCalibrationPuzzle,
  signalForPuzzle,
  updateAtlasTiers,
  WORKBENCH_ROUTE_CALIBRATION_CAPACITY,
  WORKBENCH_REWARD_CAPS
} from "./workbench";
import {
  nextRouteBreakpointForRoute,
  routeBreakpointsCrossedByReturn,
  routeDurationBreakpointMultiplier,
  routeRewardBreakpointPatch
} from "./routeBreakpoints";
import {
  routeFeedChainsAdvancedByReturn,
  routeFeedChainSummariesForTarget,
  routeFeedDurationMultiplier
} from "./routeFeeds";
import {
  canUseWorksPosture,
  createInitialWorksPostureState,
  isWorksPostureId,
  selectedWorksPostureId,
  WORKS_POSTURES,
  WORKS_POSTURE_ORDER,
  worksPostureEffectText,
  worksPostureHistoryMetric,
  worksPostureLamplightRelief,
  worksPostureRefineryRateBonus,
  worksPostureReturnSummary,
  worksPostureRouteCostMultiplier,
  worksPostureRouteDurationMultiplier,
  worksPostureRouteProofBonus,
  worksPostureSelectionWarning,
  worksPostureWorkbenchSlotBonus,
  worksPostureWithUnlock,
  type WorksPostureDefinition,
  type WorksPostureHistoryMetric
} from "./worksPosture";
import {
  advanceWorksLedgerRouteReturn,
  applyWorksLedgerExpedition,
  createInitialWorksLedgerState,
  worksLedgerExpeditionPreview,
  worksRailDurationMultiplier,
  worksResidueStarterResources
} from "./worksLedger";
import {
  createInitialWorksTextureState,
  routeDurationChamberMultiplier
} from "./activeTexture";
import {
  applyRouteConditionLoadoutEffects,
  applyRouteConditionReward,
  completeActiveConditionForRoute,
  createInitialRouteConditionState,
  isManualCrankDisabledByCondition,
  routeConditionDurationMultiplier,
  routeConditionLightSoftCapBonus,
  routeSealDurationMultiplier
} from "./routeConditions";
import {
  canCompleteWatershed,
  createInitialWatershedState,
  pendingWatershedEchoes,
  pendingWatershedProofMarks,
  watershedRouteCompressionMultiplier
} from "./watershed";
import type { CalibrationInput } from "./workbench";
import type {
  AscensionTrait,
  CalibrationGradeId,
  CalibrationPuzzleType,
  CalibrationRewardType,
  Equipment,
  EquipmentSeed,
  Fixer,
  FixerLoadout,
  GameState,
  JobDef,
  LoadoutFrameId,
  LoadoutFrameSnapshot,
  LogEntry,
  ProjectDef,
  ModId,
  RatesPerSec,
  Resources,
  ResourceId,
  RigFrame,
  RigFrameId,
  RigId,
  RouteDef,
  RouteDirectiveId,
  RouteDirectiveSummary,
  RouteFamilyId,
  RouteLoopMode,
  RouteLoopStopCondition,
  RouteCalibrationState,
  RouteCalibrationSummary,
  RouteLoadoutEffects,
  RouteLoadoutMemory,
  RouteReadinessReturnSummary,
  RouteLoadoutSnapshot,
  RouteLoadoutSummary,
  ToolId,
  TokenId,
  UpgradeDef,
  WorkbenchMemoryChoiceId,
  WorksPostureId
} from "./types";

export const CURRENT_SCHEMA = 18;

export interface NextActionTarget {
  text: string;
  cta: string;
  panel: GameState["activePanel"];
  targetId: string;
  priority:
    | "enter"
    | "route-return"
    | "ascend"
    | "cogs"
    | "unlock"
    | "loadout"
    | "route-kit"
    | "route"
    | "workshop"
    | "hire"
    | "upgrade"
    | "refinery"
    | "crank"
    | "wait"
    | "optimize";
  tone: "normal" | "ready" | "urgent" | "reward";
}

export interface PanelReadinessCue {
  status: "none" | "soft" | "ready" | "reward" | "complete";
  badge: "" | "!" | "✓";
  label: string;
  targetId: string | null;
  payoff: string | null;
}

export interface RouteLoopDecision {
  unlocked: boolean;
  enabled: boolean;
  canFire: boolean;
  routeId: string | null;
  routeLabel: string | null;
  mode: RouteLoopMode;
  modeLabel: string;
  stopCondition: RouteLoopStopCondition;
  stopConditionLabel: string;
  stopReason: string | null;
  fallbackLine: string;
}

export interface WorksPostureDeltaRow {
  label: string;
  before: string;
  after: string;
  detail: string;
}

export interface WorksPosturePreview {
  id: WorksPostureId;
  label: string;
  shortLabel: string;
  priority: WorksPostureDefinition["priority"];
  selected: boolean;
  unlocked: boolean;
  summary: string;
  history: WorksPostureHistoryMetric;
  effectText: string;
  warning: string;
  changesNow: string[];
  doesNotChange: string[];
  deltas: WorksPostureDeltaRow[];
}

// ---------- RNG ----------
export type RNG = () => number;
export function defaultRng(seed = Date.now()): RNG {
  // Mulberry32
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Init ----------
export function initialState(): GameState {
  const firstFixer: Fixer = {
    id: "fx_1",
    name: "Tib",
    loadout: { tool: null, mod: null, token: null },
    jobProgress: -1,
    jobMsRemaining: 0,
    jobId: null
  };
  const now = Date.now();
  return {
    v: CURRENT_SCHEMA,
    t: 0,
    lastTickWall: now,
    r: {
      scrap: 0,
      power: 0,
      light: 0,
      charge: 0,
      height: 0,
      insight: 0,
      cogs: 0
    },
    lifetime: {
      scrap: 0,
      power: 0,
      height: 0,
      insight: 0,
      routes: 0,
      ascends: 0,
      timePlayedMs: 0
    },
    rates: { scrap: 0, power: 0, light: 0, charge: 0 },
    fixers: [firstFixer],
    fixerSlotsBase: 1,
    inventory: [],
    loadoutFrames: {
      A: { tool: null, mod: null, token: null },
      B: { tool: null, mod: null, token: null }
    },
    activeLoadoutFrame: "A",
    routeLoadoutMemory: {},
    routeDirectives: {},
    routeReadiness: { stacks: [], cap: ROUTE_READINESS_CAP },
    upgrades: {},
    projects: {},
    rigs: {
      inventoryIds: [...STARTER_RIG_IDS],
      equipped: {
        lamp: "lanternGovernor",
        press: "salvageYoke",
        compass: "routeNeedle"
      },
      frames: {
        A: {
          lamp: "lanternGovernor",
          press: "salvageYoke",
          compass: "routeNeedle"
        },
        B: { lamp: null, press: null, compass: null }
      },
      activeFrame: "A"
    },
    completedRoutes: {},
    activeRoute: null,
    lastRouteReturn: null,
    infrastructure: createInitialInfrastructureState(),
    workbench: createInitialWorkbenchState(),
    worksPosture: createInitialWorksPostureState(),
    worksLedger: createInitialWorksLedgerState(),
    worksTexture: createInitialWorksTextureState(),
    refinery: {
      scrap_to_power: { enabled: false, allocation: 0.2 },
      power_to_light: { enabled: false, allocation: 0.25 }
    },
    lightCapStage: 0,
    charging: true,
    chargeRate: 0,
    ascension: { count: 0, perks: {}, turns: 0 },
    watershed: createInitialWatershedState(),
    automation: {
      autoPatrol: false,
      autoLoadout: false,
      autoRefinery: false,
      autoRoutes: false,
      preferredRouteId: "sump_dive",
      routeLoopMode: "bestAffordable",
      routeLoopStopCondition: "majorExpeditionReady"
    },
    conditions: createInitialRouteConditionState(),
    pressure: {
      active: false,
      yieldMult: PRESSURE.yieldMult,
      durationMult: PRESSURE.durationMult,
      costMult: PRESSURE.costMult
    },
    manual: {
      clicks: 0,
      streak: 0,
      lastClickAt: -100_000,
      lastScrap: 0,
      lastPower: 0
    },
    selectedFixerId: "fx_1",
    log: [
      makeLog("system", "Welcome to The Works. The mechanism turns above you.", 0)
    ],
    hasSeenTitle: false,
    activePanel: "works",
    firstPrompts: {
      hireFixer: false,
      routes: false,
      refinery: false,
      workshop: false,
      ascend: false
    },
    settings: {
      reducedMotion: false,
      sound: true,
      densityMode: "standard",
      quietMode: false,
      captureMode: false
    },
    cycle: 1
  };
}

function makeLog(kind: LogEntry["kind"], text: string, t: number): LogEntry {
  return {
    id: Math.random().toString(36).slice(2, 9),
    kind,
    text,
    t
  };
}

// ---------- Modifiers ----------
export interface EffectiveMods {
  scrapMult: number;
  powerMult: number;
  durationMult: number;
  dropMult: number;
  bonusMult: number;
  lightMult: number;
  chargeRateMult: number;
  manualMult: number;
  idlePower: number;
  chargeOnDrop: number;
  rebound: number;
  cogMult: number;
}

export interface RigBoost {
  lightRate: number;
  salvageYield: number;
  routeSpeed: number;
  chargeYield: number;
}

function baseMods(): EffectiveMods {
  return {
    scrapMult: 1,
    powerMult: 1,
    durationMult: 1,
    dropMult: 1,
    bonusMult: 1,
    lightMult: 1,
    chargeRateMult: 1,
    manualMult: 1,
    idlePower: 0,
    chargeOnDrop: 0,
    rebound: 0,
    cogMult: 1
  };
}

function applyEffect(mod: EffectiveMods, effect: string): void {
  for (const part of effect.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    // Two grammars: "key+0.10" (additive) and "key*0.85" (multiplicative)
    const addMatch = /^([a-zA-Z]+)\+(-?\d+(?:\.\d+)?)$/.exec(trimmed);
    if (addMatch) {
      const key = addMatch[1] as keyof EffectiveMods;
      const val = parseFloat(addMatch[2]);
      if (addMatch[1] === "bothMult") {
        mod.scrapMult += val;
        mod.powerMult += val;
        mod.manualMult += val;
        mod.lightMult += val;
        continue;
      }
      if (key in mod) {
        (mod[key] as number) += val;
      }
      continue;
    }
    const mulMatch = /^([a-zA-Z]+)\*(-?\d+(?:\.\d+)?)$/.exec(trimmed);
    if (mulMatch) {
      const key = mulMatch[1] as keyof EffectiveMods;
      const val = parseFloat(mulMatch[2]);
      if (key in mod) {
        (mod[key] as number) *= val;
      }
      continue;
    }
  }
}

export function effectiveModsForFixer(state: GameState, fixer: Fixer): EffectiveMods {
  const mod = baseMods();
  // Global upgrades
  for (const [id, count] of Object.entries(state.upgrades)) {
    const def: UpgradeDef | undefined = UPGRADES[id];
    if (!def || count <= 0) continue;
    for (let i = 0; i < count; i++) applyEffect(mod, def.effect);
  }
  // Ascension perks (global)
  for (const [perkId, stacks] of Object.entries(state.ascension.perks)) {
    const perk = ASCENSION_PERKS[trait_to_perk_id(perkId as AscensionTrait)];
    if (!perk || !stacks) continue;
    if (perk.trait === "scrapBonus") mod.scrapMult += perk.magnitude * stacks;
    if (perk.trait === "powerBonus") mod.powerMult += perk.magnitude * stacks;
    if (perk.trait === "chargeRate") mod.chargeRateMult += perk.magnitude * stacks;
  }
  if (state.ascension.turns > 0) {
    const turnsYield = state.ascension.turns * 0.06;
    mod.scrapMult += turnsYield;
    mod.powerMult += turnsYield;
    mod.manualMult += state.ascension.turns * 0.04;
  }
  if (state.workbench.persistentModifiers.jobSpeedBonus > 0) {
    mod.durationMult *= 1 - state.workbench.persistentModifiers.jobSpeedBonus;
  }
  applyFixerLoadoutEffects(mod, fixer);
  // Pressure
  if (state.pressure.active) {
    mod.scrapMult *= state.pressure.yieldMult;
    mod.powerMult *= state.pressure.yieldMult;
    mod.durationMult *= state.pressure.durationMult;
  }
  const rigs = rigBoostFor(state);
  mod.scrapMult += rigs.salvageYield;
  mod.lightMult += rigs.lightRate;
  return mod;
}

export function loadoutModsForFixer(fixer: Fixer): EffectiveMods {
  const mod = baseMods();
  applyFixerLoadoutEffects(mod, fixer);
  return mod;
}

function applyFixerLoadoutEffects(mod: EffectiveMods, fixer: Fixer): void {
  const slots: (Equipment | null)[] = [
    fixer.loadout.tool,
    fixer.loadout.mod,
    fixer.loadout.token
  ];
  for (const slot of slots) {
    if (!slot) continue;
    const def = getEquipmentDef(slot);
    if (!def) continue;
    // Strength scales additive effects but not multiplicative.
    const scaledEffect = scaleEffect(def.effect, slot.strength);
    applyEffect(mod, scaledEffect);
  }
}

export function rigBoostFor(state: GameState): RigBoost {
  const boost: RigBoost = {
    lightRate: 0,
    salvageYield: 0,
    routeSpeed: 0,
    chargeYield: 0
  };
  for (const slot of ["lamp", "press", "compass"] as const) {
    const id = state.rigs.equipped[slot];
    if (!id) continue;
    const rig = RIGS[id];
    if (!rig) continue;
    boost[rig.stat] += rig.value;
  }
  return boost;
}

function trait_to_perk_id(t: AscensionTrait): string {
  switch (t) {
    case "scrapBonus":
      return "scrap_bonus";
    case "powerBonus":
      return "power_bonus";
    case "fixerSlots":
      return "fixer_slots";
    case "lightSoftCap":
      return "light_softcap";
    case "chargeRate":
      return "charge_rate";
    case "automationTier":
      return "automation_tier";
  }
}

function getEquipmentDef(eq: Equipment): { effect: string } | null {
  if (eq.kind === "tool") {
    return require_tools(eq.defId as ToolId);
  }
  if (eq.kind === "mod") {
    return require_mods(eq.defId as ModId);
  }
  if (eq.kind === "token") {
    return require_tokens(eq.defId as TokenId);
  }
  return null;
}

function require_tools(id: ToolId) {
  return TOOLS[id];
}
function require_mods(id: ModId) {
  return MODS[id];
}
function require_tokens(id: TokenId) {
  return TOKENS[id];
}

function scaleEffect(effect: string, strength: number): string {
  // Scale additive effects (key+x) by strength; leave multiplicative alone.
  return effect
    .split(",")
    .map((part) => {
      const m = /^([a-zA-Z]+)\+(-?\d+(?:\.\d+)?)$/.exec(part.trim());
      if (!m) return part;
      const key = m[1];
      const val = parseFloat(m[2]) * strength;
      return `${key}+${val.toFixed(4)}`;
    })
    .join(",");
}

// ---------- Fixer slots ----------
export function maxFixerSlots(state: GameState): number {
  let n = state.fixerSlotsBase;
  const hired = state.upgrades["fixer_slot"] ?? 0;
  n += hired;
  const slotsPerk = state.ascension.perks.fixerSlots ?? 0;
  n += slotsPerk;
  return n;
}

// ---------- Manual clicker ----------
export interface ManualWorkPreview {
  scrap: number;
  power: number;
  streak: number;
  cadenceMult: number;
  gracePullsRemaining: number;
  snackMilestoneRemaining: number;
}

const CRANK_RECOVERY_MS = 700;
const CRANK_FRANTIC_MULT = 0.35;
export const CRANK_GRACE_PULLS = 10;
export const CRANK_SNACK_MILESTONE_PULLS = 10;

export function crankSnackMilestoneStatus(clicks: number): {
  reached: boolean;
  remaining: number;
  label: string;
} {
  const remaining = Math.max(0, CRANK_SNACK_MILESTONE_PULLS - clicks);
  return {
    reached: remaining === 0,
    remaining,
    label:
      remaining === 0
        ? "10-pull snack milestone filed."
        : `${remaining} pull${remaining === 1 ? "" : "s"} to the 10-pull snack milestone.`
  };
}

export function isCrankSnackMilestonePull(clicks: number): boolean {
  return clicks === CRANK_SNACK_MILESTONE_PULLS;
}

export function manualWorkPreview(state: GameState): ManualWorkPreview {
  const fixer =
    state.fixers.find((f) => f.id === state.selectedFixerId) ?? state.fixers[0];
  const mods = fixer ? effectiveModsForFixer(state, fixer) : baseMods();
  const visiblePower =
    state.r.power > 0 || state.lifetime.power > 0 || state.r.scrap >= 20;
  const fixerBonus = 1 + Math.max(0, state.fixers.length - 1) * 0.22;
  const routeBonus = state.lifetime.routes > 0 ? 0.18 : 0;
  const projectBonus = state.projects.pumphouse_clock ? 0.25 : 0;
  const ascensionBonus = state.ascension.count * 0.06;
  const rigBonus = rigBoostFor(state).salvageYield;
  const turnsBonus = state.ascension.turns * 0.04;
  const streak = Math.max(1, state.manual.streak || 1);
  const streakMult = 1 + Math.min(streak - 1, 24) * 0.025;
  const gracePullsRemaining = Math.max(0, CRANK_GRACE_PULLS - state.manual.clicks);
  const cadenceMult =
    gracePullsRemaining <= 0 &&
    state.t - state.manual.lastClickAt < CRANK_RECOVERY_MS
      ? CRANK_FRANTIC_MULT
      : 1;
  const scrap =
    (1.2 + state.fixers.length * 0.3) *
    mods.manualMult *
    fixerBonus *
    (1 + routeBonus + projectBonus + ascensionBonus + rigBonus + turnsBonus) *
    streakMult *
    cadenceMult;
  const power = visiblePower
    ? 0.08 *
      (1 + (state.upgrades.power_yield ?? 0) * 0.2 + projectBonus) *
      streakMult *
      cadenceMult
    : 0;
  return {
    scrap,
    power,
    streak,
    cadenceMult,
    gracePullsRemaining,
    snackMilestoneRemaining: crankSnackMilestoneStatus(state.manual.clicks).remaining
  };
}

export function manualWork(state: GameState): GameState {
  if (isManualCrankDisabledByCondition(state)) return state;
  const msSinceClick = state.t - state.manual.lastClickAt;
  const nextClicks = state.manual.clicks + 1;
  const frantic =
    state.manual.clicks >= CRANK_GRACE_PULLS && msSinceClick < CRANK_RECOVERY_MS;
  const streak =
     !frantic && msSinceClick <= 1_500
      ? Math.min(25, state.manual.streak + 1)
      : frantic
        ? Math.max(1, state.manual.streak)
      : 1;
  const workingState: GameState = {
    ...state,
    manual: { ...state.manual, streak }
  };
  const preview = manualWorkPreview(workingState);
  const next: GameState = {
    ...state,
    r: {
      ...state.r,
      scrap: state.r.scrap + preview.scrap,
      power: state.r.power + preview.power
    },
    lifetime: {
      ...state.lifetime,
      scrap: state.lifetime.scrap + preview.scrap,
      power: state.lifetime.power + preview.power
    },
    manual: {
      clicks: nextClicks,
      streak,
      lastClickAt: state.t,
      lastScrap: preview.scrap,
      lastPower: preview.power
    }
  };
  const prompted = updatePrompts(next);
  if (isCrankSnackMilestonePull(nextClicks)) {
    return appendLog(
      prompted,
      "milestone",
      "10-pull snack milestone filed. The Works is awake enough to leave and return."
    );
  }
  if (nextClicks === 1 || nextClicks % 25 === 0) {
    return appendLog(
      prompted,
      "action",
      `Hand Crank pulled ${nextClicks} time${nextClicks === 1 ? "" : "s"}.`
    );
  }
  return prompted;
}

// ---------- Job control ----------
export function dispatchFixer(
  state: GameState,
  fixerId: string,
  jobId: string
): GameState {
  const job = JOBS[jobId];
  if (!job) return state;
  if (!isJobUnlocked(state, job)) return state;

  // Pressure cost
  const cost = state.pressure.active
    ? Math.ceil(job.baseScrap * 0.25 * state.pressure.costMult)
    : 0;
  if (cost > 0 && state.r.scrap < cost) return state;

  return {
    ...state,
    r: { ...state.r, scrap: state.r.scrap - cost },
    fixers: state.fixers.map((f) => {
      if (f.id !== fixerId) return f;
      if (f.jobMsRemaining > 0) return f;
      const mods = effectiveModsForFixer(state, f);
      const duration = Math.max(500, job.durationMs * mods.durationMult);
      return { ...f, jobId, jobMsRemaining: duration, jobProgress: 0 };
    })
  };
}

export function isJobUnlocked(state: GameState, job: JobDef): boolean {
  if (job.unlockResource === null) return true;
  return state.r[job.unlockResource] >= job.unlockAmount;
}

// ---------- Tick ----------
export function tick(state: GameState, dtMs: number, rng: RNG = Math.random): GameState {
  if (dtMs <= 0) return state;
  let next: GameState = {
    ...state,
    t: state.t + dtMs,
    lastTickWall: state.lastTickWall + dtMs,
    lifetime: {
      ...state.lifetime,
      timePlayedMs: state.lifetime.timePlayedMs + dtMs
    }
  };

  // Idle Power trickle from tool effects
  let idlePowerPerSec = 0;
  for (const f of next.fixers) {
    const m = effectiveModsForFixer(next, f);
    idlePowerPerSec += m.idlePower;
  }

  // Advance fixer jobs
  let completedScrap = 0;
  let completedPower = 0;
  let completedRebounds: { fixerId: string; jobId: string }[] = [];
  let newDrops: Equipment[] = [];
  let newLogs: LogEntry[] = [];

  next = {
    ...next,
    fixers: next.fixers.map((f) => {
      if (f.jobMsRemaining <= 0 || !f.jobId) return f;
      const remaining = f.jobMsRemaining - dtMs;
      if (remaining > 0) {
        const job = JOBS[f.jobId];
        const duration = job?.durationMs ?? 1000;
        // Update progress against active duration (durationMs * durationMult is what we
        // started with; we recompute against the current remaining/initial ratio).
        const baseDuration =
          job && duration
            ? duration * effectiveModsForFixer(state, f).durationMult
            : f.jobMsRemaining;
        const progress = 1 - remaining / Math.max(1, baseDuration);
        return { ...f, jobMsRemaining: remaining, jobProgress: clamp01(progress) };
      }
      // Complete job
      const job = JOBS[f.jobId];
      if (!job) return { ...f, jobMsRemaining: 0, jobProgress: -1, jobId: null };
      const mods = effectiveModsForFixer(next, f);
      let scrap = job.baseScrap * mods.scrapMult;
      let power = job.basePower * mods.powerMult;
      // Bonus payout
      if (rng() < clamp01(job.bonusChance * mods.bonusMult)) {
        scrap *= 1.75;
        power *= 1.75;
        newLogs.push(makeLog("action", `${f.name} hit a bonus payout on ${job.label}.`, next.t));
      }
      completedScrap += scrap;
      completedPower += power;
      // Drop chance
      if (rng() < clamp01(job.dropChance * mods.dropMult)) {
        const drop = rollEquipment(rng);
        newDrops.push(drop);
        newLogs.push(makeLog("drop", `${f.name} found ${drop.rarity} ${equipmentLabel(drop)}.`, next.t));
        if (mods.chargeOnDrop > 0) {
          next = { ...next, r: { ...next.r, charge: next.r.charge + mods.chargeOnDrop } };
        }
      }
      // Rebound
      if (rng() < clamp01(mods.rebound)) {
        completedRebounds.push({ fixerId: f.id, jobId: f.jobId });
      }
      return { ...f, jobMsRemaining: 0, jobProgress: -1, jobId: null };
    })
  };

  // Apply scrap/power deposits
  next = {
    ...next,
    r: {
      ...next.r,
      scrap: next.r.scrap + completedScrap,
      power: next.r.power + completedPower + (idlePowerPerSec * dtMs) / 1000
    },
    lifetime: {
      ...next.lifetime,
      scrap: next.lifetime.scrap + completedScrap,
      power: next.lifetime.power + completedPower
    },
    inventory: [...next.inventory, ...newDrops],
    log: trimLog([...next.log, ...newLogs])
  };

  // Auto-patrol: redispatch idle fixers
  if (next.automation.autoPatrol) {
    next = autoDispatchIdle(next);
  }
  // Rebounds (treated as immediate redispatch)
  for (const r of completedRebounds) {
    next = dispatchFixer(next, r.fixerId, r.jobId);
  }

  next = advanceRoute(next, dtMs);

  // Refinery conversion
  next = runRefinery(next, dtMs);

  // Light -> Charge channel
  next = runCharge(next, dtMs);

  if (next.automation.autoRoutes && next.projects.coil_ledger && !next.activeRoute) {
    const decision = getRouteLoopDecision(next);
    if (decision.canFire && decision.routeId) {
      next = startRoute(next, decision.routeId);
    }
  }

  // Recompute Light soft-cap stage (informational)
  next = { ...next, lightCapStage: currentLightStage(next) };

  // Update rates snapshot
  next = { ...next, rates: estimateRates(next) };

  // First-session prompts
  next = updatePrompts(next);

  return next;
}

function clamp01(x: number): number {
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

function trimLog(log: LogEntry[]): LogEntry[] {
  if (log.length <= 80) return log;
  return log.slice(log.length - 80);
}

// ---------- Refinery ----------
function runRefinery(state: GameState, dtMs: number): GameState {
  const seconds = dtMs / 1000;
  let next = state;
  const rateMult = refineryRateMultiplier(next);
  const reserve = routeLaunchReserve(next);
  for (const [id, cfg] of Object.entries(next.refinery)) {
    if (!cfg.enabled) continue;
    const recipe = RECIPES[id];
    if (!recipe) continue;
    const availableInput = Math.max(
      0,
      next.r[recipe.inputResource] - (reserve[recipe.inputResource] ?? 0)
    );
    if (availableInput <= 0) continue;
    const alloc = next.automation.autoRefinery ? 1 : cfg.allocation;
    // Max input we can use this tick
    const desiredInput = recipe.inputPerSec * rateMult * seconds * alloc;
    const actualInput = Math.min(desiredInput, availableInput);
    if (actualInput <= 0) continue;
    const output =
      (actualInput / Math.max(0.0001, recipe.inputPerSec)) * recipe.outputPerSec;
    // Apply light multiplier mod (from all fixers' kindle)
    let extraOutputMult = 1;
    if (recipe.outputResource === "light") {
      const lm = aggregateLightMult(next);
      extraOutputMult *= lm;
    }
    let outAmount = output * extraOutputMult;
    // Soft cap for light
    if (recipe.outputResource === "light") {
      outAmount = applyLightSoftCap(next, outAmount);
    }
    next = {
      ...next,
      r: {
        ...next.r,
        [recipe.inputResource]: next.r[recipe.inputResource] - actualInput,
        [recipe.outputResource]: next.r[recipe.outputResource] + outAmount
      } as Resources
    };
  }
  return next;
}

function aggregateLightMult(state: GameState): number {
  let mult = 1 + state.workbench.persistentModifiers.lightMemoryBonus;
  for (const f of state.fixers) {
    const m = effectiveModsForFixer(state, f);
    mult *= 1 + (m.lightMult - 1) / Math.max(1, state.fixers.length);
  }
  return mult;
}

function applyLightSoftCap(state: GameState, incoming: number): number {
  let remaining = incoming;
  let kept = 0;
  let current = state.r.light;
  const caps = effectiveLightCaps(state);
  for (const { threshold, retain } of caps) {
    if (current >= threshold) {
      remaining = remaining * retain;
      continue;
    }
    const room = threshold - current;
    if (remaining <= room) {
      kept += remaining;
      remaining = 0;
      break;
    }
    kept += room;
    remaining -= room;
    current = threshold;
  }
  kept += remaining * 0.02; // hard floor for very-high light
  return kept;
}

function effectiveLightCaps(state: GameState): { threshold: number; retain: number }[] {
  const lift =
    (state.upgrades["light_softcap"] ?? 0) +
    (state.ascension.perks.lightSoftCap ?? 0) +
    routeConditionLightSoftCapBonus(state);
  const factor = Math.pow(1.5, lift) * (1 + state.workbench.persistentModifiers.lightMemoryBonus);
  return LIGHT_SOFTCAPS.map((c) => ({ ...c, threshold: c.threshold * factor }));
}

export function currentLightStage(state: GameState): 0 | 1 | 2 | 3 {
  const caps = effectiveLightCaps(state);
  const l = state.r.light;
  if (l >= caps[2].threshold) return 3;
  if (l >= caps[1].threshold) return 2;
  if (l >= caps[0].threshold) return 1;
  return 0;
}

// ---------- Charge ----------
function runCharge(state: GameState, dtMs: number): GameState {
  if (!state.charging) return state;
  if (state.r.light <= 1) return { ...state, chargeRate: 0 };
  const seconds = dtMs / 1000;
  // Base: 0.5 Light/s drained -> 0.09 Charge/s before upgrades/rigs.
  const upgradeMult = 1 + (state.upgrades["charge_rate"] ?? 0) * 0.25;
  const aggMods = state.fixers.reduce(
    (acc, f) => acc * effectiveModsForFixer(state, f).chargeRateMult,
    1
  );
  const rigMult = 1 + rigBoostFor(state).chargeYield;
  const condenserMult = state.projects.charge_condenser ? 1.2 : 1;
  const baseDrain = 0.5 * upgradeMult * aggMods * rigMult * condenserMult;
  const drain = Math.min(state.r.light, baseDrain * seconds);
  const gained = drain * 0.18;
  return {
    ...state,
    r: { ...state.r, light: state.r.light - drain, charge: state.r.charge + gained },
    chargeRate: drain * 0.18 / Math.max(0.0001, seconds)
  };
}

// ---------- Rates estimate (for UI) ----------
function estimateRates(state: GameState): RatesPerSec {
  // For each active fixer, rate ~= expected yield / current job duration.
  let scrapPs = 0;
  let powerPs = 0;
  for (const f of state.fixers) {
    if (!f.jobId || f.jobMsRemaining <= 0) continue;
    const job = JOBS[f.jobId];
    if (!job) continue;
    const m = effectiveModsForFixer(state, f);
    const dur = Math.max(0.5, (job.durationMs * m.durationMult) / 1000);
    scrapPs += (job.baseScrap * m.scrapMult) / dur;
    powerPs += (job.basePower * m.powerMult) / dur;
  }
  // Add refinery effect on power supply (input source for power -> light removes power)
  for (const [id, cfg] of Object.entries(state.refinery)) {
    if (!cfg.enabled) continue;
    const r = RECIPES[id];
    if (!r) continue;
    const a = state.automation.autoRefinery ? 1 : cfg.allocation;
    const rateMult = refineryRateMultiplier(state);
    if (r.outputResource === "power") {
      powerPs += r.outputPerSec * rateMult * a;
    }
    if (r.inputResource === "power") {
      powerPs -= r.inputPerSec * rateMult * a;
    }
  }
  // Light input from refinery
  let lightPs = 0;
  for (const [id, cfg] of Object.entries(state.refinery)) {
    if (!cfg.enabled) continue;
    const r = RECIPES[id];
    if (!r || r.outputResource !== "light") continue;
    lightPs +=
      r.outputPerSec *
      refineryRateMultiplier(state) *
      (state.automation.autoRefinery ? 1 : cfg.allocation);
  }
  // Charge from light burn
  const chargePs = state.chargeRate;
  return { scrap: scrapPs, power: powerPs, light: lightPs, charge: chargePs };
}

export function refineryRateMultiplier(state: GameState): number {
  return 1 + (state.upgrades.refinery_rate ?? 0) * 0.3 + worksPostureRefineryRateBonus(state);
}

// ---------- Auto-dispatch ----------
function autoDispatchIdle(state: GameState): GameState {
  let next = state;
  for (const f of next.fixers) {
    if (f.jobMsRemaining > 0) continue;
    const job = bestAffordableJob(next);
    if (!job) continue;
    next = dispatchFixer(next, f.id, job.id);
  }
  return next;
}

function bestAffordableJob(state: GameState): JobDef | null {
  for (let i = JOB_ORDER.length - 1; i >= 0; i--) {
    const job = JOBS[JOB_ORDER[i]];
    if (!job) continue;
    if (!isJobUnlocked(state, job)) continue;
    const cost = state.pressure.active ? job.baseScrap * 0.25 * state.pressure.costMult : 0;
    if (state.r.scrap < cost) continue;
    return job;
  }
  return null;
}

// ---------- Routes / projects ----------
export function canStartRoute(state: GameState, routeId: string): boolean {
  const route = ROUTES[routeId];
  if (!route || state.activeRoute) return false;
  if (!isRouteUnlocked(state, route)) return false;
  return canAffordCost(state.r, effectiveRouteCost(state, route.cost, route));
}

export function isRouteUnlocked(state: GameState, route: RouteDef): boolean {
  const resourceUnlocked =
    route.unlockResource === null || state.r[route.unlockResource] >= route.unlockAmount;
  const routeProofUnlocked =
    !route.unlockRouteId ||
    (state.completedRoutes[route.unlockRouteId] ?? 0) >= (route.unlockRouteReturns ?? 1);
  return resourceUnlocked && routeProofUnlocked;
}

export function routeDurationMs(state: GameState, route: RouteDef): number {
  const loadoutDuration = routeLoadoutEffectsForState(state).durationMult;
  const postureId =
    state.activeRoute?.routeId === route.id
      ? state.activeRoute.worksPostureId
      : selectedWorksPostureId(state);
  return Math.max(
    4_000,
    Math.round(
      (
        route.durationMs *
        loadoutDuration *
        routeDurationBreakpointMultiplier(state, route.id) *
        routeFeedDurationMultiplier(state, route.id) *
        worksRailDurationMultiplier(state) *
        routeDurationChamberMultiplier(state, route) *
        routeConditionDurationMultiplier(state, route) *
        routeSealDurationMultiplier(state, route) *
        watershedRouteCompressionMultiplier(state, route) *
        worksPostureRouteDurationMultiplier(state, postureId)
      ) /
        routeSpeedMultiplier(state)
    )
  );
}

export function routeRewardPreview(
  state: GameState,
  routeId: string
): Partial<Resources> {
  const route = ROUTES[routeId];
  if (!route) return {};
  const directiveId =
    state.activeRoute?.routeId === routeId
      ? state.activeRoute.directiveId
      : selectedRouteDirectiveId(state, routeId);
  const calibration =
    state.activeRoute?.routeId === routeId ? state.activeRoute.calibration : null;
  const loadoutEffects =
    state.activeRoute?.routeId === routeId ? state.activeRoute.loadoutEffects : null;
  const postureId =
    state.activeRoute?.routeId === routeId
      ? state.activeRoute.worksPostureId
      : selectedWorksPostureId(state);
  return applyWorksPostureRouteReward(
    state,
    applyRouteDirectiveReward(
      addRewardPatch(
        scaleRouteReward(state, route.reward, calibration, loadoutEffects, route.id),
        routeRewardBreakpointPatch(state, routeId)
      ),
      directiveId
    ),
    postureId
  );
}

export function startRoute(state: GameState, routeId: string): GameState {
  const route = ROUTES[routeId];
  if (!route || !canStartRoute(state, routeId)) return state;
  const durationMs = routeDurationMs(state, route);
  const loadoutIntent = routeLoadoutForDispatch(state, routeId);
  const directiveId = selectedRouteDirectiveId(state, routeId);
  return appendLog(
    {
      ...payCost(state, effectiveRouteCost(state, route.cost, route)),
      activeRoute: {
        routeId,
        directiveId,
        worksPostureId: selectedWorksPostureId(state),
        durationMs,
        msRemaining: durationMs,
        calibration: createRouteCalibration(
          routeId,
          state.t,
          state.completedRoutes[routeId] ?? 0,
          WORKBENCH_ROUTE_CALIBRATION_CAPACITY + worksPostureWorkbenchSlotBonus(state)
        ),
        loadoutIntent: loadoutIntent?.summary ?? null,
        loadoutEffects: routeLoadoutEffectsForState(state)
      }
    },
    "action",
    `${route.label} departed for ${ROUTE_DIRECTIVES[directiveId].shortLabel}.`
  );
}

function advanceRoute(state: GameState, dtMs: number): GameState {
  if (!state.activeRoute) return state;
  const msRemaining = state.activeRoute.msRemaining - dtMs;
  if (msRemaining > 0) {
    return maybeApplyWorkbenchAutomation({
      ...state,
      activeRoute: { ...state.activeRoute, msRemaining }
    });
  }
  return completeRoute(state);
}

export function completeRoute(state: GameState): GameState {
  if (!state.activeRoute) return state;
  const route = ROUTES[state.activeRoute.routeId];
  if (!route) return { ...state, activeRoute: null };

  const calibrationState = state.activeRoute.calibration;
  const calibration = summarizeRouteCalibration(calibrationState);
  const directiveId = state.activeRoute.directiveId;
  const directive = ROUTE_DIRECTIVES[directiveId] ?? ROUTE_DIRECTIVES.survey;
  const reward = applyWorksPostureRouteReward(
    state,
    applyRouteDirectiveReward(
      addRewardPatch(
        scaleRouteReward(
          state,
          route.reward,
          calibrationState,
          state.activeRoute.loadoutEffects,
          route.id
        ),
        routeRewardBreakpointPatch(state, route.id)
      ),
      directive.id
    ),
    state.activeRoute.worksPostureId
  );
  const firstClear = (state.completedRoutes[route.id] ?? 0) === 0;
  const foundEquipment = firstClear && route.firstDrop
    ? makeSeededEquipment(route.firstDrop, route.id)
    : null;
  const foundRigLabel =
    firstClear && route.firstRig && !state.rigs.inventoryIds.includes(route.firstRig)
      ? RIGS[route.firstRig].label
      : null;
  let next: GameState = {
    ...addResourcePatch({ ...state, activeRoute: null }, reward),
    completedRoutes: {
      ...state.completedRoutes,
      [route.id]: (state.completedRoutes[route.id] ?? 0) + 1
    },
    lifetime: {
      ...state.lifetime,
      height: state.lifetime.height + (reward.height ?? 0),
      insight: state.lifetime.insight + (reward.insight ?? 0),
      routes: state.lifetime.routes + 1
    }
  };
  next = {
    ...next,
    worksLedger: advanceWorksLedgerRouteReturn(next, route)
  };
  const feedChains = [
    ...routeFeedChainsAdvancedByReturn(state, next, route.id),
    ...routeFeedChainSummariesForTarget(next, route.id)
  ].filter(
    (summary, index, all) => all.findIndex((item) => item.id === summary.id) === index
  );
  const readiness = applyRouteReadinessForReturn(next, route, directive.id);
  next = {
    ...readiness.state,
    lastRouteReturn: {
      routeId: route.id,
      routeLabel: route.label,
      reward,
      completedCount: (state.completedRoutes[route.id] ?? 0) + 1,
      filedAtCycle: state.cycle,
      firstClear,
      foundEquipmentLabel: foundEquipment ? equipmentLabel(foundEquipment) : null,
      foundRigLabel,
      calibration,
      loadoutIntent: state.activeRoute.loadoutIntent,
      directive: routeDirectiveSummary(directive.id),
      readiness: readiness.summary,
      worksPosture: worksPostureReturnSummary(state, state.activeRoute.worksPostureId),
      feedChains
    }
  };
  next = completeActiveConditionForRoute(next, route.id);
  next = recordBestRouteReturn(next, next.lastRouteReturn);

  if (foundEquipment) {
    next = {
      ...next,
      inventory: [...next.inventory, foundEquipment]
    };
  }

  if (
    firstClear &&
    route.firstRig &&
    !next.rigs.inventoryIds.includes(route.firstRig)
  ) {
    next = {
      ...next,
      rigs: {
        ...next.rigs,
        inventoryIds: [...next.rigs.inventoryIds, route.firstRig]
      },
      log: trimLog([
        ...next.log,
        makeLog("drop", `Recovered rig: ${RIGS[route.firstRig].label}.`, next.t)
      ])
    };
  }

  return appendLog(
    next,
    "milestone",
    `${route.label} returned with ${formatRewardLine(reward)}${calibration ? `; ${calibration.ledgerText}` : ""}.`
  );
}

export function completePressureCalibration(
  state: GameState,
  valveSetting: number
): GameState {
  return completeWorkbenchCalibration(state, "pressure_stabilizer", { valveSetting });
}

export function completeWorkbenchCalibration(
  state: GameState,
  puzzleType: CalibrationPuzzleType,
  input: CalibrationInput = {}
): GameState {
  if (!state.activeRoute) return state;
  const route = ROUTES[state.activeRoute.routeId];
  if (!route) return state;
  const calibration = state.activeRoute.calibration;
  if (calibration.slotsUsed >= calibration.slotCapacity) return state;
  const signal = signalForPuzzle(calibration, puzzleType);
  if (!signal) return state;

  const scoring = scoreCalibrationPuzzle(signal, puzzleType, input, state.workbench);
  const rewardType = scoring.rewardType;
  const rewardField = rewardFieldFor(rewardType);
  const currentAmount = rewardField ? Number(calibration[rewardField]) : 0;
  const remainingCap = Math.max(0, WORKBENCH_REWARD_CAPS[rewardType] - currentAmount);
  const appliedMagnitude = rewardField
    ? Math.min(remainingCap, scoring.rewardMagnitude)
    : scoring.rewardMagnitude;
  const grade = gradeLabel(scoring.grade);
  const ledgerText =
    `${grade}: ${puzzleLabel(puzzleType)} scored ${scoring.score}% on ${route.label}; ` +
    scoring.rewardDescription;
  const reward = makeCalibrationReward(
    {
      runId: calibration.runId,
      targetSourceId: route.id,
      score: scoring.score,
      rewardType,
      magnitude: appliedMagnitude,
      ledgerText
    }
  );
  const session = makeWorkbenchSession({
    runId: calibration.runId,
    routeId: route.id,
    t: state.t,
    puzzleType,
    score: scoring.score,
    grade: scoring.grade,
    selectedTool: selectedWorkbenchTool(state, puzzleType),
    generatedModifiers: scoring.generatedModifiers,
    reward,
    inputHistory: scoring.inputHistory
  });
  const previewText = scoring.previewText;
  const nextBoosts = calibrationBoostsWithReward(calibration, rewardType, appliedMagnitude);
  const nextCalibration: RouteCalibrationState = {
    ...calibration,
    slotsUsed: calibration.slotsUsed + 1,
    sessions: [...calibration.sessions, session],
    rewards: [...calibration.rewards, reward],
    resolvedSignalIds: [...calibration.resolvedSignalIds, signal.id],
    ...nextBoosts,
    previewText: previewText ?? calibration.previewText,
    ledgerEntries: [...calibration.ledgerEntries, ledgerText]
  };
  const msRemaining = Math.max(
    0,
    rewardType === "speed"
      ? Math.round(state.activeRoute.msRemaining * (1 - appliedMagnitude))
      : state.activeRoute.msRemaining
  );
  const ledgerEntry = makeWorkbenchLedgerEntry({
    id: `ledger:${session.sessionId}`,
    t: state.t,
    text: ledgerText,
    sourceId: route.id,
    grade: scoring.grade
  });
  const signalName = `${puzzleLabel(puzzleType)} / ${signal.signalType}`;
  const knownSignals = state.workbench.operator.knownSignals.includes(signalName)
    ? state.workbench.operator.knownSignals
    : [...state.workbench.operator.knownSignals, signalName];
  const routeHistory = state.workbench.operator.routeHistory.includes(route.id)
    ? state.workbench.operator.routeHistory
    : [...state.workbench.operator.routeHistory, route.id];
  const fragment = atlasFragmentForSession(puzzleType, route.id, scoring.score);
  const nextFragments = fragment
    ? {
        ...state.workbench.atlas.fragments,
        [fragment]: (state.workbench.atlas.fragments[fragment] ?? 0) + 1
      }
    : state.workbench.atlas.fragments;
  const nextMastery =
    state.workbench.operator.puzzleMastery[puzzleType] +
    (scoring.score >= 90 ? 2 : 1);
  const toolId = selectedWorkbenchTool(state, puzzleType);
  const nextWorkbench = updateAtlasTiers(mergeWorkbenchState({
    ...state.workbench,
    sessions: [...state.workbench.sessions, session].slice(-20),
    ledgerEntries: [...state.workbench.ledgerEntries, ledgerEntry].slice(-36),
    operator: {
      ...state.workbench.operator,
      handsState: handsStateForGrade(scoring.grade),
      knownSignals,
      routeHistory,
      ledgerEntries: [
        ...state.workbench.operator.ledgerEntries,
        ledgerText
      ].slice(-36),
      puzzleMastery: {
        ...state.workbench.operator.puzzleMastery,
        [puzzleType]: nextMastery
      },
      atlasAnnotations: previewText
        ? Array.from(new Set([
            ...state.workbench.operator.atlasAnnotations,
            previewText
          ]))
        : state.workbench.operator.atlasAnnotations,
      toolWear: {
        ...state.workbench.operator.toolWear,
        [toolId]: Number(((state.workbench.operator.toolWear[toolId] ?? 0) + 0.03).toFixed(2))
      }
    },
    atlas: {
      ...state.workbench.atlas,
      fragments: nextFragments,
      lastFlicker: previewText ?? state.workbench.atlas.lastFlicker
    }
  }));
  const next: GameState = appendLog(
    {
      ...state,
      activeRoute: {
        ...state.activeRoute,
        msRemaining,
        calibration: nextCalibration
      },
      workbench: nextWorkbench
    },
    "action",
    ledgerText
  );

  return msRemaining <= 0 ? completeRoute(next) : next;
}

export function abandonWorkbenchCalibration(
  state: GameState,
  puzzleType: CalibrationPuzzleType
): GameState {
  return appendLog(
    state,
    "action",
    `${puzzleLabel(puzzleType)} abandoned without penalty.`
  );
}

export function canBuildProject(state: GameState, projectId: string): boolean {
  const project = PROJECTS[projectId];
  if (!project || state.projects[projectId]) return false;
  if (project.unlockResource && state.r[project.unlockResource] < project.unlockAmount) {
    return false;
  }
  return canAffordCost(state.r, project.cost);
}

export function isProjectVisible(state: GameState, project: ProjectDef): boolean {
  return (
    state.projects[project.id] ||
    project.unlockResource === null ||
    state.r[project.unlockResource] >= project.unlockAmount
  );
}

export function buildProject(state: GameState, projectId: string): GameState {
  const project = PROJECTS[projectId];
  if (!project || !canBuildProject(state, projectId)) return state;
  return appendLog(
    {
      ...payCost(state, project.cost),
      projects: { ...state.projects, [projectId]: true }
    },
    "milestone",
    `${project.label} came online.`
  );
}

export function equipRig(state: GameState, rigId: RigId): GameState {
  const rig = RIGS[rigId];
  if (!rig || !state.rigs.inventoryIds.includes(rigId)) return state;
  return {
    ...state,
    rigs: {
      ...state.rigs,
      equipped: { ...state.rigs.equipped, [rig.slot]: rigId }
    }
  };
}

export function saveRigFrame(state: GameState, frame: RigFrameId): GameState {
  return {
    ...state,
    rigs: {
      ...state.rigs,
      activeFrame: frame,
      frames: {
        ...state.rigs.frames,
        [frame]: { ...state.rigs.equipped }
      }
    }
  };
}

export function applyRigFrame(state: GameState, frame: RigFrameId): GameState {
  const saved = state.rigs.frames[frame];
  if (!saved) return state;
  return {
    ...state,
    rigs: {
      ...state.rigs,
      activeFrame: frame,
      equipped: {
        lamp:
          saved.lamp && state.rigs.inventoryIds.includes(saved.lamp)
            ? saved.lamp
            : state.rigs.equipped.lamp,
        press:
          saved.press && state.rigs.inventoryIds.includes(saved.press)
            ? saved.press
            : state.rigs.equipped.press,
        compass:
          saved.compass && state.rigs.inventoryIds.includes(saved.compass)
            ? saved.compass
            : state.rigs.equipped.compass
      }
    }
  };
}

export function setPreferredRoute(state: GameState, routeId: string): GameState {
  if (!ROUTES[routeId]) return state;
  return {
    ...state,
    automation: { ...state.automation, preferredRouteId: routeId }
  };
}

export function setRouteLoopMode(state: GameState, mode: RouteLoopMode): GameState {
  return {
    ...state,
    automation: { ...state.automation, routeLoopMode: mode }
  };
}

export function setRouteLoopStopCondition(
  state: GameState,
  stopCondition: RouteLoopStopCondition
): GameState {
  return {
    ...state,
    automation: { ...state.automation, routeLoopStopCondition: stopCondition }
  };
}

export function getRouteLoopDecision(state: GameState): RouteLoopDecision {
  const mode = state.automation.routeLoopMode ?? "bestAffordable";
  const stopCondition =
    state.automation.routeLoopStopCondition ?? "majorExpeditionReady";
  const stopReason = routeLoopStopReason(state, stopCondition);
  const route = !stopReason ? selectAutomatedRoute(state, true) : null;
  const preferred = ROUTES[state.automation.preferredRouteId] ?? ROUTES.sump_dive;
  return {
    unlocked: Boolean(state.projects.coil_ledger),
    enabled: state.automation.autoRoutes,
    canFire: Boolean(state.projects.coil_ledger && state.automation.autoRoutes && route),
    routeId: route?.id ?? null,
    routeLabel: route?.label ?? null,
    mode,
    modeLabel:
      mode === "bestAffordable"
        ? "Best affordable route first"
        : "Preferred route, then best affordable",
    stopCondition,
    stopConditionLabel: routeLoopStopConditionLabel(stopCondition),
    stopReason,
    fallbackLine:
      mode === "bestAffordable"
        ? "Chooses the highest unlocked route it can afford, so it will climb past the starter route."
        : `${preferred.label} is tried first; if it cannot launch, the strongest affordable route is used.`
  };
}

function selectAutomatedRoute(
  state: GameState,
  requireAffordable: boolean
): RouteDef | null {
  const preferred = ROUTES[state.automation.preferredRouteId];
  const mode = state.automation.routeLoopMode ?? "bestAffordable";

  if (mode === "bestAffordable") {
    for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
      const route = ROUTES[ROUTE_ORDER[i]];
      if (!route) continue;
      const usable = requireAffordable
        ? canStartRoute(state, route.id)
        : isRouteUnlocked(state, route);
      if (usable) return route;
    }
  }

  if (preferred && preferred.id !== "sump_dive") {
    const usable = requireAffordable
      ? canStartRoute(state, preferred.id)
      : isRouteUnlocked(state, preferred);
    if (usable) return preferred;
  }

  for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
    const route = ROUTES[ROUTE_ORDER[i]];
    if (!route) continue;
    const usable = requireAffordable
      ? canStartRoute(state, route.id)
      : isRouteUnlocked(state, route);
    if (usable) return route;
  }

  if (!preferred) return null;
  const usable = requireAffordable
    ? canStartRoute(state, preferred.id)
    : isRouteUnlocked(state, preferred);
  return usable ? preferred : null;
}

function routeLoopStopReason(
  state: GameState,
  stopCondition: RouteLoopStopCondition
): string | null {
  if (!state.projects.coil_ledger) return "Locked until Coil Ledger is built.";
  if (!state.automation.autoRoutes) return "Route Loop is off.";
  if (state.activeRoute) {
    const route = ROUTES[state.activeRoute.routeId];
    return `${route?.label ?? "A route"} is already out.`;
  }
  if (stopCondition === "majorExpeditionReady" && canAscend(state)) {
    return "Major Expedition is ready; Route Loop is holding for reset review.";
  }
  if (stopCondition === "nextBreakpoint") {
    const candidate = selectAutomatedRoute(
      { ...state, automation: { ...state.automation, routeLoopStopCondition: "never" } },
      true
    );
    const breakpoint = candidate ? nextRouteBreakpointForRoute(state, candidate.id) : null;
    if (candidate && breakpoint && breakpoint.forecastProgress >= 1) {
      return `${candidate.label} would cross ${breakpoint.label}; Route Loop is holding for breakpoint review.`;
    }
  }
  return null;
}

function routeLoopStopConditionLabel(stopCondition: RouteLoopStopCondition): string {
  switch (stopCondition) {
    case "majorExpeditionReady":
      return "Stop when Major Expedition is ready";
    case "nextBreakpoint":
      return "Stop before the next route-memory breakpoint";
    case "never":
      return "Keep looping until it cannot launch";
  }
}

export function routeSpeedMultiplier(state: GameState): number {
  return (
    1 +
    (state.upgrades.route_speed ?? 0) * 0.1 +
    (state.projects.coil_ledger ? 0.15 : 0) +
    (state.ascension.perks.automationTier ?? 0) * 0.04 +
    rigBoostFor(state).routeSpeed +
    state.ascension.turns * 0.06 +
    state.workbench.persistentModifiers.routeSpeedBonus
  );
}

function calibrationBoostsWithReward(
  calibration: RouteCalibrationState,
  rewardType: CalibrationRewardType,
  amount: number
): Pick<
  RouteCalibrationState,
  "speedBoost" | "qualityBoost" | "choiceBoost" | "previewBoost" | "stabilityBoost" | "masteryBoost"
> {
  return {
    speedBoost: addCapped(calibration.speedBoost, rewardType === "speed" ? amount : 0, "speed"),
    qualityBoost: addCapped(calibration.qualityBoost, rewardType === "quality" ? amount : 0, "quality"),
    choiceBoost: addCapped(calibration.choiceBoost, rewardType === "choice" ? amount : 0, "choice"),
    previewBoost: addCapped(calibration.previewBoost, rewardType === "preview" ? amount : 0, "preview"),
    stabilityBoost: addCapped(calibration.stabilityBoost, rewardType === "stability" ? amount : 0, "stability"),
    masteryBoost: addCapped(calibration.masteryBoost, rewardType === "mastery" ? amount : 0, "mastery")
  };
}

function addCapped(
  current: number,
  delta: number,
  rewardType: CalibrationRewardType
): number {
  return Math.min(WORKBENCH_REWARD_CAPS[rewardType], current + delta);
}

function selectedWorkbenchTool(
  state: GameState,
  puzzleType: CalibrationPuzzleType
): string {
  switch (puzzleType) {
    case "pressure_stabilizer":
      return state.workbench.operator.equippedGear.gloves;
    case "charge_routing":
      return state.workbench.operator.equippedGear.compass;
    case "light_charge_balance":
      return state.workbench.operator.equippedGear.tuningFork;
    case "route_signal_decode":
      return state.workbench.operator.equippedGear.lamp;
    case "kit_packing":
      return state.workbench.operator.equippedGear.satchel;
  }
}

function handsStateForGrade(grade: CalibrationGradeId): string {
  switch (grade) {
    case "perfect":
      return "still enough to hear the bench breathe";
    case "fine":
      return "steady, with one fresh brass nick";
    case "clean":
      return "warm but controlled";
    case "functional":
      return "shaken, no damage done";
    case "unstable":
      return "sooty, route still safe";
  }
}

function maybeApplyWorkbenchAutomation(state: GameState): GameState {
  if (!state.activeRoute || !state.workbench.automation.enabled) return state;
  const calibration = state.activeRoute.calibration;
  if (calibration.slotsUsed >= calibration.slotCapacity) return state;
  const rule = state.workbench.automation.rules.find((candidate) => {
    if (!candidate.enabled) return false;
    if (state.workbench.operator.puzzleMastery[candidate.puzzleType] < candidate.minMastery) {
      return false;
    }
    return Boolean(signalForPuzzle(calibration, candidate.puzzleType));
  });
  if (!rule) return state;
  const preset = state.workbench.automation.presets.find((item) => item.id === rule.presetId);
  if (!preset) return state;
  const tuned = completeWorkbenchCalibration(state, rule.puzzleType, preset.input);
  if (tuned === state) return state;
  return {
    ...tuned,
    workbench: mergeWorkbenchState({
      ...tuned.workbench,
      automation: {
        ...tuned.workbench.automation,
        lastRun: `${rule.label} fired with Preset: ${preset.label}. ${rule.condition}`
      }
    })
  };
}

function summarizeRouteCalibration(
  calibration: RouteCalibrationState
): RouteCalibrationSummary | null {
  if (calibration.slotsUsed <= 0 || calibration.rewards.length === 0) {
    return null;
  }
  const lastSession = calibration.sessions[calibration.sessions.length - 1];
  return {
    speedBoost: calibration.speedBoost,
    slotsUsed: calibration.slotsUsed,
    slotCapacity: calibration.slotCapacity,
    qualityBoost: calibration.qualityBoost,
    choiceBoost: calibration.choiceBoost,
    stabilityBoost: calibration.stabilityBoost,
    masteryBoost: calibration.masteryBoost,
    gradeLabel: lastSession ? gradeLabel(lastSession.grade) : "Calibration",
    ledgerText:
      calibration.ledgerEntries[calibration.ledgerEntries.length - 1] ??
      `Calibration reduced route time by ${Math.round(calibration.speedBoost * 100)}%.`,
    previewText: calibration.previewText
  };
}

function routeRewardMultiplier(state: GameState): number {
  return (
    1 +
    (state.upgrades.route_payload ?? 0) * 0.15 +
    state.ascension.count * 0.03
  );
}

function scaleRouteReward(
  state: GameState,
  reward: Partial<Resources>,
  calibration?: RouteCalibrationState | null,
  loadoutEffects: RouteLoadoutEffects | null = null,
  routeId?: string
): Partial<Resources> {
  const route = routeId ? ROUTES[routeId] ?? null : null;
  const routeLoadout = applyRouteConditionLoadoutEffects(
    state,
    route,
    loadoutEffects ?? routeLoadoutEffectsForState(state)
  );
  const routeMult = routeRewardMultiplier(state);
  const quality = calibration
    ? calibration.qualityBoost + calibration.choiceBoost + calibration.masteryBoost
    : 0;
  const persistentQuality = state.workbench.persistentModifiers.qualityBonus;
  const stability = calibration
    ? calibration.stabilityBoost + state.workbench.persistentModifiers.stabilityBonus
    : state.workbench.persistentModifiers.stabilityBonus;
  const haulMult = 1 + quality + persistentQuality;
  return applyRouteConditionReward(state, route, {
    scrap: reward.scrap
      ? reward.scrap *
        routeLoadout.scrapMult *
        (1 + routeLoadout.salvageYield) *
        (1 + quality * 0.5)
      : undefined,
    power: reward.power
      ? reward.power * routeLoadout.powerMult * (1 + quality * 0.5)
      : undefined,
    light: reward.light ? reward.light * routeLoadout.lightMult : undefined,
    charge: reward.charge
      ? reward.charge * (1 + routeLoadout.chargeYield + stability)
      : undefined,
    height: reward.height ? reward.height * routeMult * haulMult : undefined,
    insight: reward.insight ? reward.insight * routeMult * haulMult : undefined,
    cogs: reward.cogs
  });
}

function addRewardPatch(
  reward: Partial<Resources>,
  patch: Partial<Resources>
): Partial<Resources> {
  const next: Partial<Resources> = { ...reward };
  for (const [resource, amount] of Object.entries(patch)) {
    if (!amount) continue;
    const id = resource as ResourceId;
    next[id] = (next[id] ?? 0) + amount;
  }
  return next;
}

export function selectedRouteDirectiveId(
  state: GameState,
  routeId: string
): RouteDirectiveId {
  const saved = state.routeDirectives[routeId];
  return saved && ROUTE_DIRECTIVES[saved] ? saved : "survey";
}

export function setRouteDirective(
  state: GameState,
  routeId: string,
  directiveId: RouteDirectiveId
): GameState {
  if (!ROUTES[routeId] || !ROUTE_DIRECTIVES[directiveId]) return state;
  return {
    ...state,
    routeDirectives: {
      ...state.routeDirectives,
      [routeId]: directiveId
    }
  };
}

export function routeDirectiveSummary(
  directiveId: RouteDirectiveId
): RouteDirectiveSummary {
  const directive = ROUTE_DIRECTIVES[directiveId] ?? ROUTE_DIRECTIVES.survey;
  return {
    id: directive.id,
    label: directive.label,
    effectText: directive.effectText,
    returnText: directive.returnText
  };
}

function applyRouteDirectiveReward(
  reward: Partial<Resources>,
  directiveId: RouteDirectiveId
): Partial<Resources> {
  const directive = ROUTE_DIRECTIVES[directiveId] ?? ROUTE_DIRECTIVES.survey;
  const next: Partial<Resources> = { ...reward };
  for (const [resource, multiplier] of Object.entries(directive.rewardMultipliers)) {
    const id = resource as ResourceId;
    const amount = next[id];
    if (typeof amount !== "number") continue;
    next[id] = amount * (multiplier ?? 1);
  }
  return next;
}

function applyWorksPostureRouteReward(
  state: GameState,
  reward: Partial<Resources>,
  postureId: WorksPostureId | null
): Partial<Resources> {
  const bonus = worksPostureRouteProofBonus(state, postureId);
  if (bonus <= 0) return reward;
  const next: Partial<Resources> = { ...reward };
  for (const resource of ["charge", "height", "insight"] as const) {
    if (typeof next[resource] !== "number") continue;
    next[resource] = next[resource] * (1 + bonus);
  }
  return next;
}

function applyRouteReadinessForReturn(
  state: GameState,
  route: RouteDef,
  directiveId: RouteDirectiveId
): { state: GameState; summary: RouteReadinessReturnSummary | null } {
  const directive = ROUTE_DIRECTIVES[directiveId] ?? ROUTE_DIRECTIVES.survey;
  if (directive.readinessStacks <= 0) {
    return { state, summary: null };
  }
  const existing = state.routeReadiness?.stacks ?? [];
  const added = Array.from({ length: directive.readinessStacks }, () => ({
    family: route.family,
    routeId: route.id,
    routeLabel: route.label
  }));
  const stacks = [...existing, ...added].slice(-ROUTE_READINESS_CAP);
  const next = {
    ...state,
    routeReadiness: {
      cap: ROUTE_READINESS_CAP,
      stacks
    }
  };
  return {
    state: next,
    summary: {
      gained: added.length,
      total: stacks.length,
      cap: ROUTE_READINESS_CAP,
      familyLabel: ROUTE_FAMILIES[route.family].label,
      effectText: ROUTE_FAMILIES[route.family].readinessText,
      useRule: "Consumed on the next Major Expedition reward; no reminder fires just because it exists."
    }
  };
}

export function routeReadinessBonus(state: GameState): Partial<Resources> {
  const bonus: Partial<Resources> = {};
  for (const stack of state.routeReadiness.stacks) {
    const familyBonus = ROUTE_FAMILIES[stack.family]?.readinessBonus ?? {};
    for (const [resource, amount] of Object.entries(familyBonus)) {
      if (!amount) continue;
      const id = resource as ResourceId;
      bonus[id] = (bonus[id] ?? 0) + amount;
    }
  }
  return bonus;
}

export function routeReadinessEffectLine(state: GameState): string | null {
  const stacks = state.routeReadiness.stacks;
  if (stacks.length === 0) return null;
  const bonus = routeReadinessBonus(state);
  return `${stacks.length}/${state.routeReadiness.cap} readiness: ${formatRewardLine(bonus)} effective Expedition reward progress.`;
}

function effectiveExpeditionResources(state: GameState): Resources {
  const bonus = routeReadinessBonus(state);
  return {
    ...state.r,
    charge: state.r.charge + (bonus.charge ?? 0),
    height: state.r.height + (bonus.height ?? 0),
    insight: state.r.insight + (bonus.insight ?? 0)
  };
}

function makeSeededEquipment(seed: EquipmentSeed, routeId: string): Equipment {
  return {
    id: `route_${routeId}_${seed.defId}`,
    kind: seed.kind,
    defId: seed.defId,
    rarity: seed.rarity,
    strength: seed.strength
  };
}

function canAffordCost(resources: Resources, cost: Partial<Resources>): boolean {
  return Object.entries(cost).every(
    ([resource, amount]) => resources[resource as ResourceId] >= (amount ?? 0)
  );
}

function payCost(state: GameState, cost: Partial<Resources>): GameState {
  const next = { ...state.r };
  for (const [resource, amount] of Object.entries(cost)) {
    const id = resource as ResourceId;
    next[id] = Math.max(0, next[id] - (amount ?? 0));
  }
  return { ...state, r: next };
}

function addResourcePatch(state: GameState, reward: Partial<Resources>): GameState {
  const next = { ...state.r };
  for (const [resource, amount] of Object.entries(reward)) {
    const id = resource as ResourceId;
    next[id] = Math.max(0, next[id] + (amount ?? 0));
  }
  return { ...state, r: next };
}

export function formatRewardLine(reward: Partial<Resources>): string {
  const parts = Object.entries(reward)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${Math.floor(amount ?? 0)} ${resource}`);
  return parts.length ? parts.join(", ") : "no measurable haul";
}

// ---------- Equipment rolling ----------
function rollEquipment(rng: RNG): Equipment {
  const r = rng();
  // Kind weights: 50% tool, 35% mod, 15% token
  let kind: Equipment["kind"];
  if (r < 0.50) kind = "tool";
  else if (r < 0.85) kind = "mod";
  else kind = "token";

  let defId: ToolId | ModId | TokenId;
  if (kind === "tool") defId = TOOL_IDS[Math.floor(rng() * TOOL_IDS.length)];
  else if (kind === "mod") defId = MOD_IDS[Math.floor(rng() * MOD_IDS.length)];
  else defId = TOKEN_IDS[Math.floor(rng() * TOKEN_IDS.length)];

  // Rarity weighted
  const totalWeight = RARITY_WEIGHTS.reduce((a, c) => a + c.weight, 0);
  let pick = rng() * totalWeight;
  let rarityIdx = 0;
  for (let i = 0; i < RARITY_WEIGHTS.length; i++) {
    pick -= RARITY_WEIGHTS[i].weight;
    if (pick <= 0) {
      rarityIdx = i;
      break;
    }
  }
  const r2 = RARITY_WEIGHTS[rarityIdx];

  return {
    id: "eq_" + Math.random().toString(36).slice(2, 10),
    kind,
    defId,
    rarity: r2.rarity,
    strength: r2.strength
  };
}

export function equipmentLabel(eq: Equipment): string {
  if (eq.kind === "tool") return TOOLS[eq.defId as ToolId].label;
  if (eq.kind === "mod") return MODS[eq.defId as ModId].label;
  return TOKENS[eq.defId as TokenId].label;
}

export function equipmentDescription(eq: Equipment): string {
  if (eq.kind === "tool") return TOOLS[eq.defId as ToolId].description;
  if (eq.kind === "mod") return MODS[eq.defId as ModId].description;
  return TOKENS[eq.defId as TokenId].description;
}

// ---------- Upgrades ----------
export function upgradeCost(state: GameState, id: string): number {
  const def = UPGRADES[id];
  if (!def) return Infinity;
  const owned = state.upgrades[id] ?? 0;
  return Math.ceil(def.baseCost * Math.pow(def.costGrowth, owned));
}

export function canBuyUpgrade(state: GameState, id: string): boolean {
  const def = UPGRADES[id];
  if (!def) return false;
  const owned = state.upgrades[id] ?? 0;
  if (def.maxPurchases > 0 && owned >= def.maxPurchases) return false;
  if (def.unlockResource && state.r[def.unlockResource] < def.unlockAmount) return false;
  return state.r[def.costResource] >= upgradeCost(state, id);
}

export function buyUpgrade(state: GameState, id: string): GameState {
  if (!canBuyUpgrade(state, id)) return state;
  const def = UPGRADES[id];
  const cost = upgradeCost(state, id);
  let next: GameState = {
    ...state,
    r: { ...state.r, [def.costResource]: state.r[def.costResource] - cost } as Resources,
    upgrades: { ...state.upgrades, [id]: (state.upgrades[id] ?? 0) + 1 }
  };
  if (id === "fixer_slot") {
    next = hireNewFixer(next);
  }
  next = appendLog(next, "action", `Bought ${def.label}.`);
  return next;
}

function hireNewFixer(state: GameState): GameState {
  const id = "fx_" + (state.fixers.length + 1);
  const names = [
    "Tib",
    "Renn",
    "Mira",
    "Osk",
    "Jule",
    "Pell",
    "Sora",
    "Klin",
    "Voss",
    "Yara"
  ];
  const name = names[state.fixers.length % names.length];
  return {
    ...state,
    fixers: [
      ...state.fixers,
      {
        id,
        name,
        loadout: { tool: null, mod: null, token: null },
        jobProgress: -1,
        jobMsRemaining: 0,
        jobId: null
      }
    ]
  };
}

// ---------- Equipment management ----------
export function equipItem(
  state: GameState,
  fixerId: string,
  equipmentId: string
): GameState {
  const eq = state.inventory.find((e) => e.id === equipmentId);
  if (!eq) return state;
  const fixer = state.fixers.find((f) => f.id === fixerId);
  if (!fixer) return state;
  const slot: keyof FixerLoadout = eq.kind === "token" ? "token" : eq.kind === "mod" ? "mod" : "tool";
  const currentlyEquipped = fixer.loadout[slot];
  const newInventory = state.inventory.filter((e) => e.id !== equipmentId);
  if (currentlyEquipped) newInventory.push(currentlyEquipped);
  return {
    ...state,
    inventory: newInventory,
    fixers: state.fixers.map((f) =>
      f.id === fixerId ? { ...f, loadout: { ...f.loadout, [slot]: eq } } : f
    )
  };
}

export function unequipItem(
  state: GameState,
  fixerId: string,
  slot: keyof FixerLoadout
): GameState {
  const fixer = state.fixers.find((f) => f.id === fixerId);
  if (!fixer) return state;
  const eq = fixer.loadout[slot];
  if (!eq) return state;
  return {
    ...state,
    inventory: [...state.inventory, eq],
    fixers: state.fixers.map((f) =>
      f.id === fixerId ? { ...f, loadout: { ...f.loadout, [slot]: null } } : f
    )
  };
}

export function discardItem(state: GameState, equipmentId: string): GameState {
  return {
    ...state,
    inventory: state.inventory.filter((e) => e.id !== equipmentId)
  };
}

export function saveLoadoutFrame(
  state: GameState,
  frame: LoadoutFrameId,
  fixerId: string
): GameState {
  const fixer = state.fixers.find((f) => f.id === fixerId);
  if (!fixer) return state;
  return {
    ...state,
    activeLoadoutFrame: frame,
    loadoutFrames: {
      ...state.loadoutFrames,
      [frame]: {
        tool: fixer.loadout.tool?.id ?? null,
        mod: fixer.loadout.mod?.id ?? null,
        token: fixer.loadout.token?.id ?? null
      }
    }
  };
}

export function applyLoadoutFrame(
  state: GameState,
  frame: LoadoutFrameId,
  fixerId: string
): GameState {
  const fixer = state.fixers.find((f) => f.id === fixerId);
  const saved = state.loadoutFrames[frame];
  if (!fixer || !saved) return state;

  let inventory = [...state.inventory];
  let loadout: FixerLoadout = { ...fixer.loadout };

  (["tool", "mod", "token"] as const).forEach((slot) => {
    const targetId = saved[slot];
    if (loadout[slot]?.id === targetId) return;
    if (!targetId) {
      if (loadout[slot]) inventory.push(loadout[slot]!);
      loadout = { ...loadout, [slot]: null };
      return;
    }

    const target = inventory.find((item) => item.id === targetId);
    if (!target) return;
    inventory = inventory.filter((item) => item.id !== targetId);
    if (loadout[slot]) inventory.push(loadout[slot]!);
    loadout = { ...loadout, [slot]: target };
  });

  return {
    ...state,
    inventory,
    activeLoadoutFrame: frame,
    fixers: state.fixers.map((f) =>
      f.id === fixerId ? { ...f, loadout } : f
    )
  };
}

export function saveRouteLoadoutMemory(
  state: GameState,
  routeId: string,
  fixerId = state.selectedFixerId ?? state.fixers[0]?.id ?? ""
): GameState {
  const route = ROUTES[routeId];
  const fixer = state.fixers.find((f) => f.id === fixerId) ?? state.fixers[0];
  if (!route || !fixer) return state;

  const memory: RouteLoadoutMemory = {
    routeId,
    fixerId: fixer.id,
    fixerName: fixer.name,
    loadoutFrame: state.activeLoadoutFrame,
    rigFrame: state.rigs.activeFrame,
    loadout: snapshotLoadout(fixer.loadout),
    rigs: { ...state.rigs.equipped },
    savedAtRouteReturns: state.completedRoutes[routeId] ?? 0
  };

  return {
    ...state,
    selectedFixerId: fixer.id,
    routeLoadoutMemory: {
      ...state.routeLoadoutMemory,
      [routeId]: memory
    }
  };
}

export function applyRouteLoadoutMemory(
  state: GameState,
  routeId: string
): GameState {
  const memory = state.routeLoadoutMemory[routeId];
  if (!memory) return state;
  const fixer = routeMemoryFixer(state, memory);
  if (!fixer) return state;

  const withRigs = applyRigSnapshot(state, memory.rigs, memory.rigFrame);
  const withLoadout = applyLoadoutSnapshot(withRigs, memory.loadout, fixer.id);
  return {
    ...withLoadout,
    selectedFixerId: fixer.id,
    activeLoadoutFrame: memory.loadoutFrame
  };
}

export function isRouteLoadoutMemoryApplied(
  state: GameState,
  routeId: string
): boolean {
  const memory = state.routeLoadoutMemory[routeId];
  if (!memory) return false;
  const fixer = routeMemoryFixer(state, memory);
  if (!fixer) return false;
  return (
    loadoutMatchesSnapshot(fixer.loadout, memory.loadout) &&
    rigFrameMatchesSnapshot(state.rigs.equipped, memory.rigs)
  );
}

export function describeRouteLoadoutMemory(
  state: GameState,
  routeId: string
): RouteLoadoutSummary | null {
  const memory = state.routeLoadoutMemory[routeId];
  if (!memory) return null;
  return routeLoadoutSummary(state, memory);
}

export function describeCurrentRouteLoadout(
  state: GameState,
  routeId: string
): RouteLoadoutSummary | null {
  const route = ROUTES[routeId];
  const fixer =
    state.fixers.find((f) => f.id === state.selectedFixerId) ?? state.fixers[0];
  if (!route || !fixer) return null;
  return routeLoadoutSummary(state, {
    routeId,
    fixerId: fixer.id,
    fixerName: fixer.name,
    loadoutFrame: state.activeLoadoutFrame,
    rigFrame: state.rigs.activeFrame,
    loadout: snapshotLoadout(fixer.loadout),
    rigs: { ...state.rigs.equipped },
    savedAtRouteReturns: state.completedRoutes[routeId] ?? 0
  });
}

export function routeLoadoutEffectsForState(state: GameState): RouteLoadoutEffects {
  const fixer =
    state.fixers.find((f) => f.id === state.selectedFixerId) ?? state.fixers[0];
  const loadout = fixer ? loadoutModsForFixer(fixer) : baseMods();
  const rigs = rigBoostFor(state);
  return {
    scrapMult: loadout.scrapMult,
    powerMult: loadout.powerMult,
    lightMult: loadout.lightMult,
    durationMult: loadout.durationMult,
    salvageYield: rigs.salvageYield,
    routeSpeed: rigs.routeSpeed,
    chargeYield: rigs.chargeYield
  };
}

function routeLoadoutForDispatch(
  state: GameState,
  routeId: string
): { summary: RouteLoadoutSummary; snapshot: RouteLoadoutSnapshot } | null {
  const memory = state.routeLoadoutMemory[routeId];
  if (!memory || !isRouteLoadoutMemoryApplied(state, routeId)) return null;
  return {
    summary: routeLoadoutSummary(state, memory),
    snapshot: {
      fixerId: memory.fixerId,
      fixerName: memory.fixerName,
      loadoutFrame: memory.loadoutFrame,
      rigFrame: memory.rigFrame,
      loadout: { ...memory.loadout },
      rigs: { ...memory.rigs }
    }
  };
}

function routeMemoryFixer(
  state: GameState,
  memory: RouteLoadoutMemory
): Fixer | null {
  return (
    state.fixers.find((f) => f.id === memory.fixerId) ??
    state.fixers.find((f) => f.id === state.selectedFixerId) ??
    state.fixers[0] ??
    null
  );
}

function snapshotLoadout(loadout: FixerLoadout): LoadoutFrameSnapshot {
  return {
    tool: loadout.tool?.id ?? null,
    mod: loadout.mod?.id ?? null,
    token: loadout.token?.id ?? null
  };
}

function applyLoadoutSnapshot(
  state: GameState,
  saved: LoadoutFrameSnapshot,
  fixerId: string
): GameState {
  const fixer = state.fixers.find((f) => f.id === fixerId);
  if (!fixer) return state;

  let inventory = [...state.inventory];
  let loadout: FixerLoadout = { ...fixer.loadout };

  (["tool", "mod", "token"] as const).forEach((slot) => {
    const targetId = saved[slot];
    if (loadout[slot]?.id === targetId) return;
    if (!targetId) {
      if (loadout[slot]) inventory.push(loadout[slot]!);
      loadout = { ...loadout, [slot]: null };
      return;
    }

    const target = inventory.find((item) => item.id === targetId);
    if (!target) return;
    inventory = inventory.filter((item) => item.id !== targetId);
    if (loadout[slot]) inventory.push(loadout[slot]!);
    loadout = { ...loadout, [slot]: target };
  });

  return {
    ...state,
    inventory,
    fixers: state.fixers.map((f) =>
      f.id === fixerId ? { ...f, loadout } : f
    )
  };
}

function applyRigSnapshot(
  state: GameState,
  saved: RigFrame,
  frame: RigFrameId
): GameState {
  return {
    ...state,
    rigs: {
      ...state.rigs,
      activeFrame: frame,
      equipped: {
        lamp:
          saved.lamp && state.rigs.inventoryIds.includes(saved.lamp)
            ? saved.lamp
            : state.rigs.equipped.lamp,
        press:
          saved.press && state.rigs.inventoryIds.includes(saved.press)
            ? saved.press
            : state.rigs.equipped.press,
        compass:
          saved.compass && state.rigs.inventoryIds.includes(saved.compass)
            ? saved.compass
            : state.rigs.equipped.compass
      }
    }
  };
}

function loadoutMatchesSnapshot(
  loadout: FixerLoadout,
  saved: LoadoutFrameSnapshot
): boolean {
  return (
    (loadout.tool?.id ?? null) === saved.tool &&
    (loadout.mod?.id ?? null) === saved.mod &&
    (loadout.token?.id ?? null) === saved.token
  );
}

function rigFrameMatchesSnapshot(current: RigFrame, saved: RigFrame): boolean {
  return (
    current.lamp === saved.lamp &&
    current.press === saved.press &&
    current.compass === saved.compass
  );
}

function routeLoadoutSummary(
  state: GameState,
  memory: RouteLoadoutMemory
): RouteLoadoutSummary {
  const route = ROUTES[memory.routeId];
  const routeLabel = route?.label ?? "Route";
  const fixer = routeMemoryFixer(state, memory);
  const fixerName = fixer?.name ?? memory.fixerName ?? "Operator";
  const gearLine = describeLoadoutSnapshot(state, memory.loadout);
  const rigLine = describeRigSnapshot(memory.rigs);
  return {
    routeId: memory.routeId,
    label: `${routeLabel} saved kit`,
    detail: `${fixerName} Frame ${memory.loadoutFrame}: ${gearLine}; Rig Frame ${memory.rigFrame}: ${rigLine}.`,
    loadoutFrame: memory.loadoutFrame,
    rigFrame: memory.rigFrame,
    fixerName
  };
}

function describeLoadoutSnapshot(
  state: GameState,
  snapshot: LoadoutFrameSnapshot
): string {
  const parts = (["tool", "mod", "token"] as const)
    .map((slot) => {
      const id = snapshot[slot];
      if (!id) return null;
      const item = findEquipmentById(state, id);
      return item ? equipmentLabel(item) : `${slot} unavailable`;
    })
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "no gear saved";
}

function describeRigSnapshot(snapshot: RigFrame): string {
  const parts = (["lamp", "press", "compass"] as const)
    .map((slot) => {
      const id = snapshot[slot];
      return id ? RIGS[id]?.label : null;
    })
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "current rig defaults";
}

function findEquipmentById(state: GameState, id: string): Equipment | null {
  for (const item of state.inventory) {
    if (item.id === id) return item;
  }
  for (const fixer of state.fixers) {
    for (const slot of ["tool", "mod", "token"] as const) {
      const item = fixer.loadout[slot];
      if (item?.id === id) return item;
    }
  }
  return null;
}

// ---------- Refinery toggles ----------
export function toggleRecipe(state: GameState, id: string): GameState {
  const cfg = state.refinery[id];
  if (!cfg) return state;
  return {
    ...state,
    refinery: { ...state.refinery, [id]: { ...cfg, enabled: !cfg.enabled } }
  };
}

export function setRecipeAllocation(
  state: GameState,
  id: string,
  alloc: number
): GameState {
  const cfg = state.refinery[id];
  if (!cfg) return state;
  return {
    ...state,
    refinery: {
      ...state.refinery,
      [id]: { ...cfg, allocation: Math.max(0, Math.min(1, alloc)) }
    }
  };
}

export function runRefineryBatch(state: GameState, id: string): GameState {
  const preview = getRefineryBatchPreview(state, id);
  if (!preview?.canRun) return state;
  return appendLog(
    {
      ...state,
      r: {
        ...state.r,
        [preview.inputResource]: Math.max(
          0,
          state.r[preview.inputResource] - preview.inputAmount
        ),
        [preview.outputResource]:
          state.r[preview.outputResource] + preview.outputAmount
      } as Resources
    },
    "action",
    `Refinery batch: ${preview.previewLine}`
  );
}

// ---------- Pressure ----------
export function togglePressure(state: GameState): GameState {
  if (state.ascension.count === 0 && !state.projects.pressure_throttle) return state;
  return { ...state, pressure: { ...state.pressure, active: !state.pressure.active } };
}

// ---------- Automation ----------
export function toggleAutoPatrol(state: GameState): GameState {
  if (state.ascension.count < 1) return state;
  return { ...state, automation: { ...state.automation, autoPatrol: !state.automation.autoPatrol } };
}
export function toggleAutoRefinery(state: GameState): GameState {
  if (state.ascension.count < 1 && !state.projects.pumphouse_clock) return state;
  return { ...state, automation: { ...state.automation, autoRefinery: !state.automation.autoRefinery } };
}
export function toggleAutoLoadout(state: GameState): GameState {
  if ((state.ascension.perks.automationTier ?? 0) < 1) return state;
  return { ...state, automation: { ...state.automation, autoLoadout: !state.automation.autoLoadout } };
}
export function toggleAutoRoutes(state: GameState): GameState {
  if (!state.projects.coil_ledger) return state;
  return { ...state, automation: { ...state.automation, autoRoutes: !state.automation.autoRoutes } };
}

export function toggleWorkbenchAutomation(state: GameState): GameState {
  const hasMasteredRule = state.workbench.automation.rules.some(
    (rule) => state.workbench.operator.puzzleMastery[rule.puzzleType] >= rule.minMastery
  );
  if (!hasMasteredRule) return state;
  return {
    ...state,
    workbench: mergeWorkbenchState({
      ...state.workbench,
      automation: {
        ...state.workbench.automation,
        enabled: !state.workbench.automation.enabled
      }
    })
  };
}

export function toggleWorkbenchAutomationRule(
  state: GameState,
  ruleId: string
): GameState {
  const target = state.workbench.automation.rules.find((rule) => rule.id === ruleId);
  if (!target) return state;
  if (state.workbench.operator.puzzleMastery[target.puzzleType] < target.minMastery) {
    return state;
  }
  return {
    ...state,
    workbench: mergeWorkbenchState({
      ...state.workbench,
      automation: {
        ...state.workbench.automation,
        rules: state.workbench.automation.rules.map((rule) =>
          rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
        )
      }
    })
  };
}

export function chooseWorkbenchMemory(
  state: GameState,
  choice: WorkbenchMemoryChoiceId
): GameState {
  if (!state.workbench.pendingMemoryChoice) return state;
  return appendLog(
    {
      ...state,
      workbench: applyWorkbenchMemoryChoice(state.workbench, choice)
    },
    "milestone",
    `Workbench memory chosen: ${choice}.`
  );
}

// ---------- Works posture ----------
export function selectWorksPosture(
  state: GameState,
  postureId: WorksPostureId
): GameState {
  if (!isWorksPostureId(postureId) || !canUseWorksPosture(state)) return state;
  if (postureId === "balanced") return clearWorksPosture(state);
  if (state.worksPosture.active === postureId) return state;
  const def = WORKS_POSTURES[postureId];
  return appendLog(
    {
      ...state,
      worksPosture: {
        ...worksPostureWithUnlock(state),
        active: postureId,
        retunesThisExpedition: state.worksPosture.retunesThisExpedition + 1,
        lastRetunedAtExpedition: state.ascension.count
      }
    },
    "milestone",
    `Works posture set: ${def.label}.`
  );
}

export function clearWorksPosture(state: GameState): GameState {
  if (state.worksPosture.active === "balanced") return state;
  return appendLog(
    {
      ...state,
      worksPosture: {
        ...worksPostureWithUnlock(state),
        active: "balanced",
        retunesThisExpedition: state.worksPosture.retunesThisExpedition + 1,
        lastRetunedAtExpedition: state.ascension.count
      }
    },
    "milestone",
    "Works posture cleared."
  );
}

export function getWorksPosturePreviews(state: GameState): WorksPosturePreview[] {
  return WORKS_POSTURE_ORDER.map((id) => getWorksPosturePreview(state, id));
}

export function getWorksPosturePreview(
  state: GameState,
  postureId: WorksPostureId
): WorksPosturePreview {
  const def = WORKS_POSTURES[postureId];
  const before = state;
  const after = withWorksPostureForPreview(state, postureId);
  const routeId = pickWorksPosturePreviewRouteId(state);
  const route = ROUTES[routeId];
  const beforeReward = formatRewardLine(routeRewardPreview(before, routeId));
  const afterReward = formatRewardLine(routeRewardPreview(after, routeId));
  const beforeDuration = route ? routeDurationMs(before, route) : 0;
  const afterDuration = route ? routeDurationMs(after, route) : 0;
  const beforeSlots =
    WORKBENCH_ROUTE_CALIBRATION_CAPACITY + worksPostureWorkbenchSlotBonus(before);
  const afterSlots =
    WORKBENCH_ROUTE_CALIBRATION_CAPACITY + worksPostureWorkbenchSlotBonus(after);
  const beforeRefineryRate = refineryRateMultiplier(before);
  const afterRefineryRate = refineryRateMultiplier(after);
  return {
    id: postureId,
    label: def.label,
    shortLabel: def.shortLabel,
    priority: def.priority,
    selected: state.worksPosture.active === postureId && canUseWorksPosture(state),
    unlocked: canUseWorksPosture(state),
    summary: def.summary,
    history: worksPostureHistoryMetric(state, postureId),
    effectText: worksPostureEffectText(after, postureId),
    warning: worksPostureSelectionWarning(state, postureId),
    changesNow: def.changesNow,
    doesNotChange: def.doesNotChange,
    deltas: [
      {
        label: `${route?.label ?? "Best route"} forecast`,
        before: `${beforeReward} / ${formatShortDuration(beforeDuration)}`,
        after: `${afterReward} / ${formatShortDuration(afterDuration)}`,
        detail: "Counterfactual uses the same route preview and duration functions as dispatch."
      },
      {
        label: "Light launch pressure",
        before: `x${formatRate(worksPostureRouteCostMultiplier(before, "light"))}`,
        after: `x${formatRate(worksPostureRouteCostMultiplier(after, "light"))}`,
        detail:
          worksPostureLamplightRelief(after, postureId) > 0
            ? "Applies only to Light route costs while the visible Light/Charge stability condition holds."
            : "Balanced unless Lamplight sees enough Light and Charge stability."
      },
      {
        label: "Workbench route slots",
        before: `${beforeSlots} optional`,
        after: `${afterSlots} optional`,
        detail: "No Session 7 posture adds Workbench slots."
      },
      {
        label: "Refinery throughput",
        before: `x${formatRate(beforeRefineryRate)}`,
        after: `x${formatRate(afterRefineryRate)}`,
        detail: "Applies before allocation, reserves, batch efficiency, and Light caps."
      }
    ]
  };
}

function withWorksPostureForPreview(
  state: GameState,
  postureId: WorksPostureId
): GameState {
  return {
    ...state,
    worksPosture: {
      ...state.worksPosture,
      active: postureId
    }
  };
}

function pickWorksPosturePreviewRouteId(state: GameState): string {
  const startable = [...ROUTE_ORDER].reverse().find((id) => {
    const route = ROUTES[id];
    return Boolean(route && isRouteUnlocked(state, route));
  });
  return startable ?? "sump_dive";
}

function formatShortDuration(ms: number): string {
  if (ms <= 0) return "0s";
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`;
  return `${Math.round(ms / 60_000)}m`;
}

function formatRate(value: number): string {
  return value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

// ---------- Ascension ----------
export function canAscend(state: GameState): boolean {
  return (
    state.r.charge >= ASCEND_CHARGE_THRESHOLD &&
    state.r.height >= ASCEND_HEIGHT_THRESHOLD &&
    state.r.insight >= ASCEND_INSIGHT_THRESHOLD
  );
}

export function pendingCogs(state: GameState): number {
  if (!canAscend(state)) return 0;
  const effective = effectiveExpeditionResources(state);
  const chargeCogs = Math.floor(effective.charge / ASCEND_CHARGE_THRESHOLD);
  const routeCogs =
    Math.floor(effective.height / 180) + Math.floor(effective.insight / 24);
  const windowBonus = state.projects.gearwell_window ? 1 : 0;
  const base = Math.max(1, chargeCogs + routeCogs + windowBonus);
  const cogMult = state.fixers.reduce(
    (total, fixer) => total + Math.max(0, effectiveModsForFixer(state, fixer).cogMult - 1),
    1
  );
  return Math.max(1, Math.floor(base * cogMult));
}

export function pendingTurns(state: GameState): number {
  if (!canAscend(state)) return 0;
  const effective = effectiveExpeditionResources(state);
  return Math.max(
    1,
    Math.floor(effective.height / ASCEND_HEIGHT_THRESHOLD) +
      Math.floor(effective.insight / ASCEND_INSIGHT_THRESHOLD)
  );
}

export function ascend(state: GameState): GameState {
  if (!canAscend(state)) return state;
  const gained = pendingCogs(state);
  const gainedTurns = pendingTurns(state);
  const ledgerPreview = worksLedgerExpeditionPreview(state);
  const worksLedger = applyWorksLedgerExpedition(state);
  const residueStarter = worksResidueStarterResources(worksLedger);
  const fresh = initialState();
  const keptEquipment = collectAllEquipment(state);
  const next: GameState = {
    ...fresh,
    v: state.v,
    r: {
      ...fresh.r,
      ...residueStarter,
      cogs: state.r.cogs + gained
    },
    inventory: keptEquipment,
    loadoutFrames: { ...state.loadoutFrames },
    activeLoadoutFrame: state.activeLoadoutFrame,
    routeLoadoutMemory: { ...state.routeLoadoutMemory },
    automation: {
      ...fresh.automation,
      preferredRouteId: state.automation.preferredRouteId,
      autoPatrol: state.automation.autoPatrol,
      autoRefinery: state.automation.autoRefinery,
      autoLoadout: state.automation.autoLoadout,
      autoRoutes: state.automation.autoRoutes,
      routeLoopMode: state.automation.routeLoopMode,
      routeLoopStopCondition: state.automation.routeLoopStopCondition
    },
    conditions: {
      ...state.conditions,
      activeId: null
    },
    watershed: { ...state.watershed },
    ascension: {
      count: state.ascension.count + 1,
      perks: { ...state.ascension.perks },
      turns: state.ascension.turns + gainedTurns
    },
    lifetime: {
      scrap: state.lifetime.scrap,
      power: state.lifetime.power,
      height: state.lifetime.height,
      insight: state.lifetime.insight,
      routes: state.lifetime.routes,
      ascends: state.lifetime.ascends + 1,
      timePlayedMs: state.lifetime.timePlayedMs
    },
    projects: { ...state.projects },
    completedRoutes: state.projects.route_memory
      ? { ...state.completedRoutes }
      : fresh.completedRoutes,
    lastRouteReturn: state.projects.route_memory
      ? state.lastRouteReturn
      : fresh.lastRouteReturn,
    infrastructure: state.projects.route_memory
      ? state.infrastructure
      : fresh.infrastructure,
    workbench: applyWorkbenchPrestige(
      mergeWorkbenchState(state.workbench),
      state.ascension.count + 1,
      gainedTurns
    ),
    worksPosture: {
      ...state.worksPosture,
      retunesThisExpedition: 0
    },
    worksLedger,
    worksTexture: {
      ...state.worksTexture,
      overclockUsedInCycle: 0
    },
    rigs: state.rigs,
    settings: state.settings,
    log: trimLog([
      ...state.log,
      makeLog(
        "ascend",
        `Major Expedition complete. +${gained} Cogs, +${gainedTurns} Turns Above. ${ledgerPreview.railSummary} ${ledgerPreview.residueSummary}`,
        state.t
      )
    ]),
    hasSeenTitle: true,
    activePanel: state.activePanel,
    cycle: state.cycle + 1
  };
  return {
    ...next,
    worksPosture: worksPostureWithUnlock(next)
  };
}

export function completeWatershed(state: GameState): GameState {
  if (!canCompleteWatershed(state)) return state;
  const fresh = initialState();
  const keptEquipment = collectAllEquipment(state);
  const gainedEchoes = pendingWatershedEchoes(state);
  return {
    ...fresh,
    v: state.v,
    hasSeenTitle: state.hasSeenTitle,
    activePanel: "ascend",
    settings: { ...state.settings },
    r: {
      ...fresh.r,
      cogs: state.r.cogs
    },
    inventory: keptEquipment,
    loadoutFrames: { ...state.loadoutFrames },
    activeLoadoutFrame: state.activeLoadoutFrame,
    routeLoadoutMemory: { ...state.routeLoadoutMemory },
    routeDirectives: { ...state.routeDirectives },
    projects: { ...state.projects },
    rigs: { ...state.rigs },
    completedRoutes: { ...state.completedRoutes },
    infrastructure: state.infrastructure,
    workbench: mergeWorkbenchState(state.workbench),
    worksLedger: state.worksLedger,
    worksPosture: {
      ...state.worksPosture,
      retunesThisExpedition: 0
    },
    conditions: {
      ...state.conditions,
      activeId: null
    },
    automation: { ...state.automation },
    ascension: { ...state.ascension },
    watershed: {
      count: state.watershed.count + 1,
      proofMarks: state.watershed.proofMarks + pendingWatershedProofMarks(state),
      echoes: state.watershed.echoes + gainedEchoes,
      lastCompletedAtCycle: state.cycle
    },
    lifetime: { ...state.lifetime },
    selectedFixerId: state.selectedFixerId,
    log: trimLog([
      ...state.log,
      makeLog(
        "system",
        `Watershed proof filed. The lower routes are compressed.${gainedEchoes > 0 ? " +1 Echo filed." : ""}`,
        state.t
      )
    ])
  };
}

function collectAllEquipment(state: GameState): Equipment[] {
  const seen = new Set<string>();
  const items: Equipment[] = [];
  const add = (item: Equipment | null) => {
    if (!item || seen.has(item.id)) return;
    seen.add(item.id);
    items.push(item);
  };
  state.inventory.forEach(add);
  state.fixers.forEach((fixer) => {
    add(fixer.loadout.tool);
    add(fixer.loadout.mod);
    add(fixer.loadout.token);
  });
  return items;
}

export function buyPerk(state: GameState, perkId: string): GameState {
  const perk = ASCENSION_PERKS[perkId];
  if (!perk) return state;
  if (state.r.cogs < perk.cogCost) return state;
  return {
    ...state,
    r: { ...state.r, cogs: state.r.cogs - perk.cogCost },
    ascension: {
      ...state.ascension,
      perks: {
        ...state.ascension.perks,
        [perk.trait]: (state.ascension.perks[perk.trait] ?? 0) + 1
      }
    },
    log: appendLog(state, "milestone", `Locked perk ${perkId}.`).log
  };
}

// ---------- Logs / prompts ----------
function appendLog(state: GameState, kind: LogEntry["kind"], text: string): GameState {
  return { ...state, log: trimLog([...state.log, makeLog(kind, text, state.t)]) };
}

function updatePrompts(state: GameState): GameState {
  let s = state;
  if (!s.firstPrompts.hireFixer && s.r.scrap >= PROMPT_THRESHOLDS.hireFixer.amount) {
    s = {
      ...s,
      firstPrompts: { ...s.firstPrompts, hireFixer: true },
      log: trimLog([
        ...s.log,
        makeLog("milestone", "You have enough Scrap to hire another Fixer.", s.t)
      ])
    };
  }
  if (!s.firstPrompts.routes && s.r.power >= PROMPT_THRESHOLDS.routes.amount) {
    s = {
      ...s,
      firstPrompts: { ...s.firstPrompts, routes: true },
      log: trimLog([
        ...s.log,
        makeLog("milestone", "Route desk unlocked. Send a crew below the conveyor.", s.t)
      ])
    };
  }
  if (
    !s.firstPrompts.refinery &&
    s.lifetime.routes > 0 &&
    s.r.scrap >= PROMPT_THRESHOLDS.refinery.amount
  ) {
    s = {
      ...s,
      firstPrompts: { ...s.firstPrompts, refinery: true },
      log: trimLog([
        ...s.log,
        makeLog("milestone", "Refinery unlocked from route proof. Convert spare Scrap to Power.", s.t)
      ])
    };
  }
  if (!s.firstPrompts.workshop && s.r.insight >= 4) {
    s = {
      ...s,
      firstPrompts: { ...s.firstPrompts, workshop: true },
      log: trimLog([
        ...s.log,
        makeLog("milestone", "Workshop visible. Insight can shape permanent machinery.", s.t)
      ])
    };
  }
  if (!s.firstPrompts.ascend && canAscend(s)) {
    s = {
      ...s,
      firstPrompts: { ...s.firstPrompts, ascend: true },
      log: trimLog([
        ...s.log,
        makeLog("milestone", "Major Expedition ready. Cash in the cycle.", s.t)
      ])
    };
  }
  return s;
}

// ---------- Panel ----------
export function setPanel(state: GameState, panel: GameState["activePanel"]): GameState {
  return { ...state, activePanel: panel };
}

export function clearRouteReturn(state: GameState): GameState {
  if (!state.lastRouteReturn) return state;
  return { ...state, lastRouteReturn: null };
}

export function selectFixer(state: GameState, id: string): GameState {
  return { ...state, selectedFixerId: id };
}

// ---------- Title ----------
export function dismissTitle(state: GameState): GameState {
  if (state.hasSeenTitle) return state;
  // Auto-start first job for the starter fixer
  let next: GameState = { ...state, hasSeenTitle: true };
  next = dispatchFixer(next, "fx_1", "pick_scrap");
  return next;
}

export function toggleReducedMotion(state: GameState): GameState {
  return {
    ...state,
    settings: {
      ...state.settings,
      reducedMotion: !state.settings.reducedMotion
    }
  };
}

export function toggleSound(state: GameState): GameState {
  return {
    ...state,
    settings: { ...state.settings, sound: !state.settings.sound }
  };
}

export function setDensityMode(
  state: GameState,
  densityMode: GameState["settings"]["densityMode"]
): GameState {
  return {
    ...state,
    settings: { ...state.settings, densityMode }
  };
}

export function toggleQuietMode(state: GameState): GameState {
  return {
    ...state,
    settings: { ...state.settings, quietMode: !state.settings.quietMode }
  };
}

export function toggleCaptureMode(state: GameState): GameState {
  return {
    ...state,
    settings: { ...state.settings, captureMode: !state.settings.captureMode }
  };
}

export function getNextAction(state: GameState): string {
  return getNextActionTarget(state).text;
}

export function getNextActionTarget(state: GameState): NextActionTarget {
  if (!state.hasSeenTitle) {
    return {
      text: "Enter The Works.",
      cta: "Enter",
      panel: "works",
      targetId: "title-enter",
      priority: "enter",
      tone: "normal"
    };
  }

  if (isFreshPostAscension(state)) {
    return {
      text: `Turn ${toRoman(state.cycle)} remembered. Spend Cogs, then restart The Works.`,
      cta: "Spend Cogs",
      panel: "ascend",
      targetId: bestAffordablePerkTarget(state) ?? "perk-scrap_bonus",
      priority: "cogs",
      tone: "ready"
    };
  }

  if (canAscend(state)) {
    return {
      text: `Major Expedition ready. Begin the climb for +${pendingCogs(state)} Cog${pendingCogs(state) === 1 ? "" : "s"} and +${pendingTurns(state)} Turns Above.`,
      cta: "Go to Expedition",
      panel: "ascend",
      targetId: "ascend-ready",
      priority: "ascend",
      tone: "urgent"
    };
  }

  if (state.activeRoute) {
    const route = ROUTES[state.activeRoute.routeId];
    const openWorkbenchSlot =
      state.activeRoute.calibration.slotsUsed <
      state.activeRoute.calibration.slotCapacity;
    if (openWorkbenchSlot) {
      return {
        text: route
          ? `${route.label} is out. Workbench calibration can improve the ride while idle still completes the route.`
          : "A route is active. Workbench calibration can improve the ride while idle still completes the route.",
        cta: "Open Workbench",
        panel: "workbench",
        targetId: "workbench-tune",
        priority: "wait",
        tone: "normal"
      };
    }
    return {
      text: route
        ? `${route.label} is out. Use the wait on refinery, jobs, and loadouts.`
        : "A route is active. Use the wait on refinery, jobs, and loadouts.",
      cta: "Watch route",
      panel: "routes",
      targetId: state.activeRoute ? `route-active-${state.activeRoute.routeId}` : "routes-active",
      priority: "wait",
      tone: "normal"
    };
  }

  if (
    shouldSurfaceRouteReturnNotice(state) &&
    state.activePanel !== "routes" &&
    !(state.activePanel === "loadout" && state.inventory.length > 0)
  ) {
    const payoff = routeReturnPayoffLine(state);
    return {
      text: payoff
        ? `Route returned. ${payoff}`
        : "Route returned. Review the useful change before repeating.",
      cta: "Review rewards",
      panel: "routes",
      targetId: "route-return",
      priority: "route-return",
      tone: "reward"
    };
  }

  const affordablePerkTarget = bestAffordablePerkTarget(state);
  if (affordablePerkTarget) {
    return {
      text: "Cogs are banked. Buy a permanent perk before rebuilding the cycle.",
      cta: "Spend Cogs",
      panel: "ascend",
      targetId: affordablePerkTarget,
      priority: "cogs",
      tone: "ready"
    };
  }

  const buildableProject = bestBuildableProjectId(state);
  if (buildableProject) {
    const project = PROJECTS[buildableProject];
    return {
      text: `${project.label} is buildable. Bring this machinery online now.`,
      cta: "Open Workshop",
      panel: "workshop",
      targetId: `project-${buildableProject}`,
      priority: "workshop",
      tone: "ready"
    };
  }

  if (state.inventory.length > 0) {
    const item = state.inventory[0];
    return {
      text: `New gear recovered: ${equipmentLabel(item)}. Equip it before the next route.`,
      cta: "Open Loadout",
      panel: "loadout",
      targetId: "loadout-best",
      priority: "loadout",
      tone: "reward"
    };
  }

  const routeKitObjective = bestRouteKitObjective(state);
  if (routeKitObjective) return routeKitObjective;

  const hasRouteOrProof =
    Boolean(state.activeRoute) ||
    state.lifetime.routes > 0 ||
    Object.values(state.completedRoutes).some((count) => count > 0) ||
    state.r.height > 0 ||
    state.r.insight > 0 ||
    state.r.light > 0 ||
    state.r.charge > 0;
  if (state.cycle === 1 && !hasRouteOrProof && state.manual.clicks === 0) {
    return {
      text: "Pull the Hand Crank for immediate Scrap.",
      cta: "Pull the Hand Crank",
      panel: "works",
      targetId: "manual-crank",
      priority: "crank",
      tone: "normal"
    };
  }

  const infrastructureObjective = bestInfrastructureObjective(state);
  if (infrastructureObjective) return infrastructureObjective;

  const chargeRouteObjective = bestChargeRouteObjective(state);
  if (chargeRouteObjective) return chargeRouteObjective;

  if (state.manual.clicks > 0 && state.r.scrap >= 8 && state.fixers.length < 2) {
    return {
      text: "Hire another Fixer to parallelize The Works.",
      cta: "Hire Fixer",
      panel: "works",
      targetId: "upgrade-fixer_slot",
      priority: "hire",
      tone: "ready"
    };
  }

  const worksUpgradeObjective = bestWorksUpgradeObjective(state);
  if (worksUpgradeObjective) return worksUpgradeObjective;

  const routeId = bestStartableRouteId(state);
  if (routeId) {
    const route = ROUTES[routeId];
    return {
      text: route.reward.charge
        ? `${route.label} is affordable. Dispatch it for Charge, Height, and Insight.`
        : `${route.label} is affordable. Dispatch it for Height and Insight.`,
      cta: "Dispatch route",
      panel: "routes",
      targetId: `route-${routeId}`,
      priority: "route",
      tone: "ready"
    };
  }

  if (
    state.lifetime.routes > 0 &&
    state.r.scrap >= 25 &&
    !state.refinery.scrap_to_power.enabled
  ) {
    return {
      text: "First route proof unlocked the Refinery. Start Scrap to Power at a low allocation.",
      cta: "Enable refinery",
      panel: "refinery",
      targetId: "recipe-scrap_to_power",
      priority: "refinery",
      tone: "ready"
    };
  }

  if (state.manual.clicks < 3 && state.r.scrap < 8) {
    return {
      text: "Pull the Hand Crank for immediate Scrap.",
      cta: "Pull the Hand Crank",
      panel: "works",
      targetId: "manual-crank",
      priority: "crank",
      tone: "normal"
    };
  }

  if (state.lifetime.routes === 0) {
    return {
      text: "Buy early upgrades, dispatch Fixers, then bank Scrap and Power for the first route.",
      cta: "Crank",
      panel: "works",
      targetId: "upgrade-hand_crank",
      priority: "crank",
      tone: "normal"
    };
  }

  return {
    text: "Optimize jobs, refinery, routes, and loadouts for the next climb.",
    cta: "Open Works",
    panel: "works",
    targetId: "jobs-best",
    priority: "optimize",
    tone: "normal"
  };
}

function bestInfrastructureObjective(state: GameState): NextActionTarget | null {
  const forecast = getInfrastructureForecast(state);
  if (
    forecast.recommendation.panel !== "refinery" ||
    !forecast.recommendation.targetId.startsWith("recipe-batch-")
  ) {
    return null;
  }
  return {
    text: forecast.recommendation.detail,
    cta: forecast.recommendation.label,
    panel: "refinery",
    targetId: forecast.recommendation.targetId,
    priority: "refinery",
    tone: "ready"
  };
}

export function getPanelReadinessCue(
  state: GameState,
  panel: GameState["activePanel"],
  objective: NextActionTarget = getNextActionTarget(state)
): PanelReadinessCue {
  const objectiveMatches = objective.panel === panel;
  const softObjective =
    objectiveMatches && (objective.priority === "wait" || objective.tone === "normal");
  if (objectiveMatches && !softObjective) {
    return {
      status: objective.tone === "reward" ? "reward" : "ready",
      badge: objective.tone === "reward" ? "!" : "!",
      label: objective.text,
      targetId: objective.targetId,
      payoff: objective.text
    };
  }

  if (panel === "workbench" && state.activeRoute) {
    const hasOpenSlot =
      state.activeRoute.calibration.slotsUsed < state.activeRoute.calibration.slotCapacity;
    if (hasOpenSlot) {
      return {
        status: "soft",
        badge: "",
        label: "Live route can take one optional calibration.",
        targetId: "workbench-tune",
        payoff: "Calibration can improve this route without blocking idle completion."
      };
    }
  }

  if (panel === "workshop" && workshopHasNoOpenProject(state)) {
    return {
      status: "complete",
      badge: "✓",
      label: "Visible Workshop projects are filed.",
      targetId: null,
      payoff: "No buildable project is waiting on this surface."
    };
  }

  if (panel === "routes" && shouldSurfaceRouteReturnNotice(state)) {
    return {
      status: "reward",
      badge: "!",
      label: routeReturnPayoffLine(state) ?? "Route return has a useful change.",
      targetId: "route-return",
      payoff: routeReturnPayoffLine(state)
    };
  }

  return {
    status: "none",
    badge: "",
    label: "No immediate value waiting.",
    targetId: null,
    payoff: null
  };
}

export function shouldSurfaceRouteReturnNotice(state: GameState): boolean {
  const summary = state.lastRouteReturn;
  if (!summary) return false;
  if (summary.filedAtCycle !== state.cycle) return false;
  if (summary.firstClear || summary.foundEquipmentLabel || summary.foundRigLabel) {
    return true;
  }
  if (summary.calibration) return true;
  if (routeBreakpointsCrossedByReturn(state, summary.routeId).length > 0) {
    return true;
  }
  if (canAscend(state) || Boolean(bestBuildableProjectId(state))) {
    return true;
  }
  return false;
}

export function routeReturnPayoffLine(state: GameState): string | null {
  const summary = state.lastRouteReturn;
  if (!summary) return null;
  if (summary.firstClear && (summary.foundEquipmentLabel || summary.foundRigLabel)) {
    return "First-clear gear and rig proof are ready to inspect.";
  }
  if (summary.foundEquipmentLabel) return `${summary.foundEquipmentLabel} is ready to equip.`;
  if (summary.foundRigLabel) return `${summary.foundRigLabel} is ready to inspect.`;
  const crossed = routeBreakpointsCrossedByReturn(state, summary.routeId)[0];
  if (crossed) return `${crossed.label} changed future route math.`;
  const projectId = bestBuildableProjectId(state);
  if (projectId) return `${PROJECTS[projectId].label} is now buildable.`;
  if (canAscend(state)) {
    return `Major Expedition is ready for +${pendingCogs(state)} Cog${pendingCogs(state) === 1 ? "" : "s"}.`;
  }
  if (summary.calibration) return "Workbench calibration changed this return.";
  return null;
}

export function isRouteCardPruned(
  state: GameState,
  routeId: string,
  objectiveTargetId: string | null = null
): boolean {
  const route = ROUTES[routeId];
  if (!route || !isRouteUnlocked(state, route)) return false;
  if (state.activeRoute?.routeId === routeId) return false;
  if (state.lastRouteReturn?.routeId === routeId && shouldSurfaceRouteReturnNotice(state)) {
    return false;
  }
  if (objectiveTargetId === `route-${routeId}` || objectiveTargetId === `route-kit-${routeId}`) {
    return false;
  }
  if (state.routeLoadoutMemory[routeId]) return false;
  const returns = state.completedRoutes[routeId] ?? 0;
  if (returns < 4) return false;
  if (routeHasPendingBreakpoint(state, routeId)) return false;
  return hasUnlockedLaterRoute(state, routeId);
}

function bestRouteKitObjective(state: GameState): NextActionTarget | null {
  if (state.activeRoute) return null;
  for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
    const routeId = ROUTE_ORDER[i];
    const route = ROUTES[routeId];
    if (!route || !canStartRoute(state, routeId)) continue;
    if (!state.routeLoadoutMemory[routeId]) continue;
    if (isRouteLoadoutMemoryApplied(state, routeId)) continue;
    const payoff = routeKitPayoffLine(state, routeId);
    if (!payoff) continue;
    return {
      text: `${route.label} has a saved kit with a real payoff: ${payoff}`,
      cta: "Apply kit",
      panel: "routes",
      targetId: `route-kit-${routeId}`,
      priority: "route-kit",
      tone: "ready"
    };
  }
  return null;
}

function routeKitPayoffLine(state: GameState, routeId: string): string | null {
  const route = ROUTES[routeId];
  if (!route) return null;
  const applied = applyRouteLoadoutMemory(state, routeId);
  if (applied === state) return null;
  const currentReward = routeRewardPreview(state, routeId);
  const savedReward = routeRewardPreview(applied, routeId);
  const resourceDelta = (Object.keys(savedReward) as ResourceId[])
    .map((resource) => ({
      resource,
      delta: (savedReward[resource] ?? 0) - (currentReward[resource] ?? 0)
    }))
    .filter((item) => item.delta > 0.1)
    .sort((a, b) => b.delta - a.delta)[0];
  if (resourceDelta) {
    return `+${Math.round(resourceDelta.delta)} ${resourceDelta.resource} before dispatch.`;
  }
  const durationDelta = routeDurationMs(state, route) - routeDurationMs(applied, route);
  if (durationDelta >= 1000) {
    return `${Math.round(durationDelta / 1000)}s faster dispatch.`;
  }
  return null;
}

function workshopHasNoOpenProject(state: GameState): boolean {
  const visible = PROJECT_ORDER.filter((id) => {
    const project = PROJECTS[id];
    return project && isProjectVisible(state, project);
  });
  return visible.length > 0 && visible.every((id) => state.projects[id]);
}

function routeHasPendingBreakpoint(state: GameState, routeId: string): boolean {
  const before = state.completedRoutes[routeId] ?? 0;
  const probe = {
    ...state,
    completedRoutes: { ...state.completedRoutes, [routeId]: before + 1 }
  };
  return routeBreakpointsCrossedByReturn(probe, routeId).length > 0;
}

function hasUnlockedLaterRoute(state: GameState, routeId: string): boolean {
  const index = ROUTE_ORDER.indexOf(routeId);
  if (index < 0) return false;
  return ROUTE_ORDER.slice(index + 1).some((id) => {
    const route = ROUTES[id];
    return Boolean(route && isRouteUnlocked(state, route));
  });
}

function bestWorksUpgradeObjective(state: GameState): NextActionTarget | null {
  const upgradeId = bestAffordableWorksUpgradeId(state);
  if (!upgradeId) return null;
  const upgrade = UPGRADES[upgradeId];
  return {
    text: `${upgrade.label} is affordable. Buy upgrades before routing more economy through systems.`,
    cta: "Buy upgrade",
    panel: "works",
    targetId: `upgrade-${upgradeId}`,
    priority: "upgrade",
    tone: "ready"
  };
}

function bestAffordableWorksUpgradeId(state: GameState): string | null {
  const earlyUpgradeIds = [
    "fixer_slot",
    "hand_crank",
    "scrap_mult",
    "duration_cut",
    "drop_rate",
    "power_yield"
  ];
  for (const id of earlyUpgradeIds) {
    if (!canBuyUpgrade(state, id)) continue;
    if (wouldConsumeFirstRouteCost(state, id)) continue;
    return id;
  }
  return null;
}

function wouldConsumeFirstRouteCost(state: GameState, upgradeId: string): boolean {
  if (state.lifetime.routes > 0) return false;
  const route = ROUTES.sump_dive;
  const upgrade = UPGRADES[upgradeId];
  if (!route || !upgrade) return false;
  const cost = upgradeCost(state, upgradeId);
  const after = {
    ...state.r,
    [upgrade.costResource]: state.r[upgrade.costResource] - cost
  };
  return (
    state.r.scrap >= (route.cost.scrap ?? 0) &&
    state.r.power >= (route.cost.power ?? 0) &&
    (after.scrap < (route.cost.scrap ?? 0) ||
      after.power < (route.cost.power ?? 0))
  );
}

function isFreshPostAscension(state: GameState): boolean {
  return (
    state.cycle > 1 &&
    state.ascension.count > 0 &&
    state.r.height <= 0 &&
    state.r.insight <= 0 &&
    state.r.charge <= 0 &&
    state.r.cogs > 0
  );
}

function bestAffordablePerkTarget(state: GameState): string | null {
  if (state.r.cogs <= 0) return null;
  const id = ASCENSION_PERK_ORDER.find((perkId) => {
    const perk = ASCENSION_PERKS[perkId];
    return Boolean(perk && state.r.cogs >= perk.cogCost);
  });
  return id ? `perk-${id}` : null;
}

function bestBuildableProjectId(state: GameState): string | null {
  return PROJECT_ORDER.find((id) => canBuildProject(state, id)) ?? null;
}

function bestStartableRouteId(state: GameState): string | null {
  for (let i = ROUTE_ORDER.length - 1; i >= 0; i--) {
    const id = ROUTE_ORDER[i];
    if (canStartRoute(state, id)) return id;
  }
  return null;
}

function bestChargeRouteObjective(state: GameState): NextActionTarget | null {
  if (state.r.charge <= 0 || canAscend(state)) return null;
  const routeId = bestChargeRouteId(state);
  if (!routeId) return null;
  const route = ROUTES[routeId];
  if (!route) return null;

  const chargeLabel =
    routeId === "gear_stair" ? "next Charge route" : "higher Charge route";
  const targetId = `route-${routeId}`;
  const rewardCharge = Math.floor(route.reward.charge ?? 0);

  if (canStartRoute(state, routeId)) {
    return {
      text: `${route.label} is the ${chargeLabel}. Dispatch it for +${rewardCharge} Charge plus Height and Insight.`,
      cta: "Dispatch route",
      panel: "routes",
      targetId,
      priority: "route",
      tone: "ready"
    };
  }

  if (!isRouteUnlocked(state, route)) {
    const resource = route.unlockResource;
    const missing =
      resource === null
        ? ""
        : ` Build ${resource} to ${route.unlockAmount} first.`;
    return {
      text: `${route.label} is the ${chargeLabel}.${missing} Routes, not passive Light, fill the Major Expedition meter.`,
      cta: "Open Routes",
      panel: "routes",
      targetId,
      priority: "route",
      tone: "normal"
    };
  }

  return {
    text: `${route.label} is the ${chargeLabel}. Bank ${missingCostText(
      state,
      effectiveRouteCost(state, route.cost, route)
    )}, then dispatch it; passive Light is only supplemental.`,
    cta: "Open Routes",
    panel: "routes",
    targetId,
    priority: "route",
    tone: "normal"
  };
}

function bestChargeRouteId(state: GameState): string | null {
  const chargeRoutes = ROUTE_ORDER.filter(
    (id) => (ROUTES[id]?.reward.charge ?? 0) > 0
  );
  for (let i = chargeRoutes.length - 1; i >= 0; i--) {
    const id = chargeRoutes[i];
    const route = ROUTES[id];
    if (route && isRouteUnlocked(state, route)) return id;
  }
  return chargeRoutes[0] ?? null;
}

function missingCostText(state: GameState, cost: Partial<Resources>): string {
  const missing = Object.entries(cost)
    .map(([resource, amount]) => {
      const need = amount ?? 0;
      const have = state.r[resource as ResourceId] ?? 0;
      return { resource, missing: Math.max(0, need - have) };
    })
    .filter((line) => line.missing > 0);

  if (missing.length === 0) return "the route cost";
  return formatList(missing.map((line) => `${Math.ceil(line.missing)} ${line.resource}`));
}

function formatList(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? "";
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

function toRoman(n: number): string {
  const romans: [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"]
  ];
  let remaining = Math.max(1, Math.floor(n));
  let out = "";
  for (const [value, glyph] of romans) {
    while (remaining >= value) {
      out += glyph;
      remaining -= value;
    }
  }
  return out;
}

export function applyQaState(id: string): GameState {
  if (id === "title") return initialState();

  const base = dismissTitle(initialState());

  if (id === "route-active") {
    const routeState = startRoute(
      {
        ...base,
        r: { ...base.r, scrap: 120, power: 16 },
        activePanel: "routes",
        firstPrompts: { ...base.firstPrompts, routes: true }
      },
      "sump_dive"
    );
    return routeState.activeRoute
      ? {
          ...routeState,
          activeRoute: {
            ...routeState.activeRoute,
            msRemaining: Math.round(routeState.activeRoute.durationMs * 0.34)
          }
        }
      : routeState;
  }

  if (id === "workbench") {
    const routeState = startRoute(
      {
        ...base,
        r: { ...base.r, scrap: 120, power: 16 },
        activePanel: "workbench",
        firstPrompts: { ...base.firstPrompts, routes: true }
      },
      "sump_dive"
    );
    return routeState.activeRoute
      ? {
          ...routeState,
          activeRoute: {
            ...routeState.activeRoute,
            msRemaining: Math.round(routeState.activeRoute.durationMs * 0.72)
          }
        }
      : routeState;
  }

  if (id === "hire-ready") {
    return {
      ...base,
      manual: { ...base.manual, clicks: 1 },
      r: { ...base.r, scrap: 8 },
      activePanel: "works"
    };
  }

  if (id === "charge-guidance") {
    return {
      ...base,
      r: {
        ...base.r,
        scrap: 35,
        power: 10,
        height: 12,
        insight: 2,
        charge: 1
      },
      lifetime: {
        ...base.lifetime,
        height: 12,
        insight: 2,
        routes: 1
      },
      completedRoutes: { sump_dive: 1 },
      projects: { ...base.projects, pumphouse_clock: true },
      activePanel: "works",
      firstPrompts: { ...base.firstPrompts, routes: true }
    };
  }

  if (id === "route-ready") {
    return {
      ...base,
      r: {
        ...base.r,
        scrap: 120,
        power: 26,
        height: 12,
        insight: 2,
        charge: 1
      },
      lifetime: {
        ...base.lifetime,
        height: 12,
        insight: 2,
        routes: 1
      },
      completedRoutes: { sump_dive: 1 },
      projects: { ...base.projects, pumphouse_clock: true },
      inventory: [],
      activePanel: "routes",
      firstPrompts: { ...base.firstPrompts, routes: true }
    };
  }

  if (id === "route-returned") {
    const routeState = startRoute(
      {
        ...base,
        r: { ...base.r, scrap: 120, power: 16, light: 40 },
        activePanel: "routes",
        firstPrompts: { ...base.firstPrompts, routes: true }
      },
      "sump_dive"
    );
    const tuned = completeWorkbenchCalibration(
      completeWorkbenchCalibration(routeState, "pressure_stabilizer", {
        valveSetting: 62
      }),
      "light_charge_balance",
      { balanceSetting: 42 }
    );
    return completeRoute(tuned);
  }

  if (id === "route-feed-chain") {
    return completeRoute(
      startRoute(
        {
          ...base,
          r: {
            ...base.r,
            scrap: 1_000,
            power: 500,
            light: 180,
            height: 100,
            insight: 20
          },
          completedRoutes: { sump_dive: 4 },
          lifetime: { ...base.lifetime, routes: 4 },
          activePanel: "routes",
          firstPrompts: { ...base.firstPrompts, routes: true }
        },
        "riser_echo"
      )
    );
  }

  if (id === "route-feed-quiet") {
    return {
      ...base,
      r: {
        ...base.r,
        height: 100,
        insight: 20
      },
      completedRoutes: { sump_dive: 4, riser_echo: 2 },
      lifetime: { ...base.lifetime, routes: 6 },
      activePanel: "works",
      firstPrompts: { ...base.firstPrompts, routes: true },
      lastRouteReturn: null
    };
  }

  if (id === "route-loadout") {
    let routeState: GameState = {
      ...base,
      r: { ...base.r, scrap: 420, power: 150, height: 20 },
      rigs: {
        ...base.rigs,
        inventoryIds: [...base.rigs.inventoryIds, "coilBasket"]
      },
      activePanel: "routes",
      firstPrompts: { ...base.firstPrompts, routes: true }
    };
    routeState = equipRig(routeState, "coilBasket");
    routeState = saveRouteLoadoutMemory(routeState, "gear_stair");
    return equipRig(routeState, "salvageYoke");
  }

  if (id === "loadout") {
    const tool: Equipment = {
      id: "qa_tool_wrench",
      kind: "tool",
      defId: "wrench",
      rarity: "rare",
      strength: 1.85
    };
    const mod: Equipment = {
      id: "qa_mod_salvage",
      kind: "mod",
      defId: "salvage",
      rarity: "uncommon",
      strength: 1.35
    };
    return {
      ...base,
      r: { ...base.r, scrap: 160, power: 22, height: 12, insight: 2 },
      activePanel: "loadout",
      inventory: [tool, mod],
      loadoutFrames: {
        A: { tool: tool.id, mod: mod.id, token: null },
        B: { tool: null, mod: null, token: null }
      },
      firstPrompts: { ...base.firstPrompts, routes: true }
    };
  }

  if (id === "ascension-ready") {
    return {
      ...base,
      r: {
        ...base.r,
        scrap: 600,
        power: 180,
        light: 80,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      },
      completedRoutes: { sump_dive: 3, gear_stair: 1 },
      projects: { pumphouse_clock: true, coil_ledger: true, route_memory: true },
      infrastructure: {
        bestRouteReturn: {
          routeId: "gear_stair",
          routeLabel: "Gear Stair Survey",
          reward: { scrap: 48, power: 8, charge: 16, height: 34, insight: 5 },
          score: 80,
          completedCount: 1,
          filedAtCycle: 1
        }
      },
      lastRouteReturn: {
        routeId: "gear_stair",
        routeLabel: "Gear Stair Survey",
        reward: { scrap: 48, power: 8, charge: 16, height: 34, insight: 5 },
        completedCount: 1,
        filedAtCycle: 1,
        firstClear: false,
        foundEquipmentLabel: null,
        foundRigLabel: null,
        calibration: null,
        loadoutIntent: null,
        directive: routeDirectiveSummary("survey"),
        readiness: null,
        worksPosture: null,
        feedChains: []
      },
      activePanel: "ascend",
      firstPrompts: {
        ...base.firstPrompts,
        routes: true,
        refinery: true,
        ascend: true
      }
    };
  }

  if (id === "watershed-ready") {
    return {
      ...base,
      hasSeenTitle: true,
      r: {
        ...base.r,
        scrap: 2_000,
        power: 900,
        light: 260,
        charge: 620,
        height: 340,
        insight: 100,
        cogs: 7
      },
      completedRoutes: {
        sump_dive: 3,
        gear_stair: 3,
        riser_echo: 1,
        crown_intake: 1
      },
      projects: {
        coil_ledger: true,
        route_memory: true
      },
      conditions: {
        activeId: null,
        completed: { no_crank: true, heavy_gear: true },
        seals: { no_crank: 1, heavy_gear: 1 }
      },
      ascension: { count: 2, perks: {}, turns: 4 },
      cycle: 3,
      activePanel: "ascend",
      firstPrompts: {
        ...base.firstPrompts,
        routes: true,
        refinery: true,
        workshop: true,
        ascend: true
      }
    };
  }

  if (id === "workshop") {
    return {
      ...base,
      r: {
        ...base.r,
        scrap: 220,
        power: 90,
        charge: 90,
        height: 80,
        insight: 18
      },
      completedRoutes: { sump_dive: 1, gear_stair: 1 },
      projects: { pumphouse_clock: true },
      rigs: {
        ...base.rigs,
        inventoryIds: [...base.rigs.inventoryIds, "coilBasket"],
        equipped: {
          ...base.rigs.equipped,
          press: "coilBasket"
        },
        frames: {
          ...base.rigs.frames,
          A: {
            ...base.rigs.frames.A,
            press: "coilBasket"
          }
        }
      },
      activePanel: "workshop",
      firstPrompts: { ...base.firstPrompts, routes: true, workshop: true }
    };
  }

  if (id === "stats") {
    return {
      ...base,
      r: {
        ...base.r,
        scrap: 420,
        power: 120,
        light: 75,
        charge: 140,
        height: 110,
        insight: 22,
        cogs: 2
      },
      lifetime: {
        ...base.lifetime,
        scrap: 2600,
        power: 680,
        height: 180,
        insight: 34,
        routes: 4,
        ascends: 1,
        timePlayedMs: 12 * 60_000
      },
      ascension: { count: 1, perks: { scrapBonus: 1 }, turns: 2 },
      projects: { pumphouse_clock: true, coil_ledger: true },
      activePanel: "stats"
    };
  }

  if (id === "cycle2" || id === "post-ascension") {
    return {
      ...base,
      r: {
        ...base.r,
        scrap: 42,
        power: 12,
        cogs: 5
      },
      lifetime: {
        ...base.lifetime,
        routes: 1,
        ascends: 1,
        timePlayedMs: 10 * 60_000
      },
      completedRoutes: { sump_dive: 1 },
      projects: { pumphouse_clock: true, coil_ledger: true, route_memory: true },
      infrastructure: {
        bestRouteReturn: {
          routeId: "gear_stair",
          routeLabel: "Gear Stair Survey",
          reward: { scrap: 48, power: 8, charge: 16, height: 34, insight: 5 },
          score: 80,
          completedCount: 1,
          filedAtCycle: 1
        }
      },
      lastRouteReturn: {
        routeId: "gear_stair",
        routeLabel: "Gear Stair Survey",
        reward: { scrap: 48, power: 8, charge: 16, height: 34, insight: 5 },
        completedCount: 1,
        filedAtCycle: 1,
        firstClear: false,
        foundEquipmentLabel: null,
        foundRigLabel: null,
        calibration: null,
        loadoutIntent: null,
        directive: routeDirectiveSummary("survey"),
        readiness: null,
        worksPosture: null,
        feedChains: []
      },
      ascension: { count: 1, perks: { scrapBonus: 1 }, turns: 2 },
      cycle: 2,
      activePanel: "works",
      firstPrompts: { ...base.firstPrompts, routes: true, workshop: true }
    };
  }

  if (id === "session7-posture") {
    return {
      ...base,
      hasSeenTitle: true,
      r: {
        ...base.r,
        scrap: 420,
        power: 160,
        light: 80,
        charge: 140,
        height: 110,
        insight: 22,
        cogs: 2
      },
      lifetime: {
        ...base.lifetime,
        routes: 7,
        ascends: 1,
        timePlayedMs: 18 * 60_000
      },
      completedRoutes: { sump_dive: 3, gear_stair: 3, riser_echo: 1 },
      projects: { pumphouse_clock: true, coil_ledger: true, route_memory: true },
      infrastructure: {
        bestRouteReturn: {
          routeId: "gear_stair",
          routeLabel: "Gear Stair Survey",
          reward: { scrap: 48, power: 8, charge: 16, height: 34, insight: 5 },
          score: 80,
          completedCount: 3,
          filedAtCycle: 1
        }
      },
      ascension: { count: 1, perks: { scrapBonus: 1 }, turns: 2 },
      worksPosture: {
        unlocked: true,
        active: "survey",
        unlockedIds: ["survey", "lamplight", "foundry"],
        retunesThisExpedition: 1,
        lastRetunedAtExpedition: 1
      },
      cycle: 2,
      activePanel: "ascend",
      firstPrompts: {
        ...base.firstPrompts,
        routes: true,
        refinery: true,
        workshop: true,
        ascend: true
      }
    };
  }

  if (id === "closed-beta-ready" || id === "quiet-hours" || id === "capture-mode") {
    const settings = {
      ...base.settings,
      quietMode: id === "quiet-hours",
      captureMode: id === "capture-mode"
    };
    return {
      ...base,
      hasSeenTitle: true,
      r: {
        ...base.r,
        scrap: 520,
        power: 180,
        light: 180,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD,
        cogs: 3
      },
      lifetime: {
        ...base.lifetime,
        scrap: 3600,
        power: 900,
        height: 620,
        insight: 98,
        routes: 12,
        ascends: 1,
        timePlayedMs: 42 * 60_000
      },
      completedRoutes: {
        sump_dive: 4,
        gear_stair: 3,
        riser_echo: 3,
        crown_intake: 2
      },
      projects: {
        pumphouse_clock: true,
        coil_ledger: true,
        route_memory: true,
        charge_condenser: true
      },
      infrastructure: {
        bestRouteReturn: {
          routeId: "crown_intake",
          routeLabel: "Crown Intake Sounding",
          reward: { light: 28, charge: 98, height: 130, insight: 20 },
          score: 276,
          completedCount: 2,
          filedAtCycle: 2
        }
      },
      ascension: { count: 1, perks: { scrapBonus: 1, chargeRate: 1 }, turns: 3 },
      worksPosture: {
        unlocked: true,
        active: "survey",
        unlockedIds: ["survey", "lamplight", "foundry"],
        retunesThisExpedition: 1,
        lastRetunedAtExpedition: 1
      },
      worksLedger: {
        railXp: 245,
        residue: 10,
        routeFamilyMastery: { sump: 2, crown: 1 },
        atlasClues: {
          sump_pressure: "proven",
          route_memory: "proven",
          calibration_rail: "proven",
          residue: "proven"
        },
        lastRailSource: "Major Expedition 1: +145 Calibration Rail XP; level 1 -> 2.",
        lastResidueSource: "Major Expedition 1: +10 capped residue, now 10/24."
      },
      worksTexture: {
        ...base.worksTexture,
        acknowledgedAnomalyAtRouteCount: 12,
        overclockUsedInCycle: 0
      },
      routeReadiness: {
        ...base.routeReadiness,
        stacks: [
          {
            routeId: "crown_intake",
            routeLabel: "Crown Intake Sounding",
            family: "crown"
          },
          {
            routeId: "riser_echo",
            routeLabel: "Riser Echo Run",
            family: "riser"
          }
        ]
      },
      lastRouteReturn: {
        routeId: "crown_intake",
        routeLabel: "Crown Intake Sounding",
        reward: { light: 28, charge: 98, height: 130, insight: 20 },
        completedCount: 2,
        filedAtCycle: 2,
        firstClear: false,
        foundEquipmentLabel: null,
        foundRigLabel: null,
        calibration: null,
        loadoutIntent: null,
        directive: routeDirectiveSummary("expeditionPrep"),
        readiness: {
          gained: 1,
          total: 2,
          cap: 2,
          familyLabel: "Crown Intake",
          effectText:
            "Crown Intake readiness is capped and consumed by the next Major Expedition.",
          useRule:
            "Expedition prep route directive files readiness and Major Expedition consumes it."
        },
        worksPosture: {
          id: "survey",
          label: "Survey Posture",
          effectText: "Route proof priority.",
          sourceMetric: "route rewards"
        },
        feedChains: []
      },
      cycle: 2,
      activePanel: "stats",
      firstPrompts: {
        ...base.firstPrompts,
        routes: true,
        refinery: true,
        workshop: true,
        ascend: true
      },
      settings
    };
  }

  if (id === "session3-routes-pruned") {
    return {
      ...base,
      r: {
        ...base.r,
        scrap: 520,
        power: 160,
        height: 24,
        insight: 4
      },
      completedRoutes: { sump_dive: 6 },
      lifetime: { ...base.lifetime, routes: 6 },
      activePanel: "routes",
      firstPrompts: { ...base.firstPrompts, routes: true }
    };
  }

  if (id === "session3-workshop-pruned") {
    return {
      ...base,
      projects: { ...base.projects, pumphouse_clock: true },
      activePanel: "workshop",
      firstPrompts: { ...base.firstPrompts, routes: true, workshop: true }
    };
  }

  if (id === "session3-workbench-automation") {
    const routeState = startRoute(
      {
        ...base,
        r: { ...base.r, scrap: 120, power: 20 },
        activePanel: "workbench",
        firstPrompts: { ...base.firstPrompts, routes: true }
      },
      "sump_dive"
    );
    return {
      ...routeState,
      workbench: mergeWorkbenchState({
        ...routeState.workbench,
        operator: {
          ...routeState.workbench.operator,
          puzzleMastery: {
            ...routeState.workbench.operator.puzzleMastery,
            pressure_stabilizer: 2
          }
        },
        automation: {
          ...routeState.workbench.automation,
          enabled: true,
          lastRun:
            "If High Pressure, apply Safe Venting fired with Preset: Steady Pressure. Route signal includes high pressure or unstable pressure drift."
        }
      })
    };
  }

  if (id === "session4-infrastructure") {
    const routeState = startRoute(
      {
        ...base,
        r: { ...base.r, scrap: 600, power: 220, height: 20, insight: 4 },
        activePanel: "refinery",
        firstPrompts: {
          ...base.firstPrompts,
          routes: true,
          refinery: true,
          workshop: true
        }
      },
      "gear_stair"
    );
    const returned = completeRoute(routeState);
    return {
      ...returned,
      r: {
        ...returned.r,
        scrap: 220,
        power: 10,
        height: 20,
        insight: 4
      },
      inventory: [],
      lastRouteReturn: null,
      projects: { ...returned.projects, pumphouse_clock: true },
      refinery: {
        ...returned.refinery,
        scrap_to_power: {
          ...returned.refinery.scrap_to_power,
          enabled: true,
          allocation: 1
        }
      },
      firstPrompts: {
        ...returned.firstPrompts,
        routes: true,
        refinery: true,
        workshop: true
      }
    };
  }

  if (id === "works") return base;

  return base;
}
