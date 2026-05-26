// What Turns Above - sim core types
// Pure TS, no React, no DOM. Engine is deterministic given an injected RNG.

export type ResourceId =
  | "scrap"
  | "power"
  | "light"
  | "charge"
  | "height"
  | "insight"
  | "cogs";

export type ToolId =
  | "wrench"
  | "coil"
  | "torch"
  | "lens"
  | "battery"
  | "harness"
  | "drill"
  | "ledger";

export type ModId =
  | "steady"
  | "salvage"
  | "thrift"
  | "spark"
  | "stride"
  | "primer"
  | "kindle"
  | "rebound";

export type TokenId = "tinCog" | "brassCog" | "ironCog" | "amberCog" | "veilCog";

export type EquipmentKind = "tool" | "mod" | "token";

export interface Equipment {
  id: string;
  kind: EquipmentKind;
  defId: ToolId | ModId | TokenId;
  rarity: "common" | "uncommon" | "rare" | "exotic";
  // Strength multiplier applied to the def's base bias.
  strength: number;
}

export interface FixerLoadout {
  tool: Equipment | null;
  mod: Equipment | null;
  token: Equipment | null;
}

export type LoadoutFrameId = "A" | "B";

export interface LoadoutFrameSnapshot {
  tool: string | null;
  mod: string | null;
  token: string | null;
}

export interface Fixer {
  id: string;
  name: string;
  loadout: FixerLoadout;
  // 0..1 progress through current dispatch; -1 if idle.
  jobProgress: number;
  // ms remaining; 0 if idle.
  jobMsRemaining: number;
  // Currently assigned job def id; null if idle.
  jobId: string | null;
}

export interface JobDef {
  id: string;
  label: string;
  description: string;
  durationMs: number;
  baseScrap: number;
  basePower: number;
  // 0..1 chance of a drop on completion (before mods).
  dropChance: number;
  // 0..1 chance of a bonus payout (before mods).
  bonusChance: number;
  // Unlock threshold (resource counter); null if always available.
  unlockResource: ResourceId | null;
  unlockAmount: number;
}

export interface UpgradeDef {
  id: string;
  label: string;
  description: string;
  // What resource pays the cost.
  costResource: ResourceId;
  // Base cost; scales by costGrowth ^ purchases.
  baseCost: number;
  costGrowth: number;
  // Max purchases; -1 = unlimited.
  maxPurchases: number;
  // Effect descriptor: a string the engine knows how to apply.
  // e.g. "scrapMult+0.10", "fixerSlot+1", "refineryRate+0.5"
  effect: string;
  unlockResource: ResourceId | null;
  unlockAmount: number;
}

export interface RefineryRecipe {
  id: string;
  label: string;
  inputResource: ResourceId;
  outputResource: ResourceId;
  inputPerSec: number;
  outputPerSec: number;
  unlockResource: ResourceId | null;
  unlockAmount: number;
}

export interface RouteDef {
  id: string;
  label: string;
  description: string;
  family: RouteFamilyId;
  tier: number;
  district: string;
  durationMs: number;
  cost: Partial<Resources>;
  reward: Partial<Resources>;
  unlockResource: ResourceId | null;
  unlockAmount: number;
  unlockRouteId?: string;
  unlockRouteReturns?: number;
  bottleneckText: string;
  nextUnlockHint: string;
  visualStateHook: string;
  firstClearProjectHook?: string;
  firstDrop?: EquipmentSeed;
  firstRig?: RigId;
}

export type RouteFamilyId = "sump" | "gear" | "riser" | "crown";

export type RouteDirectiveId =
  | "survey"
  | "materials"
  | "proof"
  | "expeditionPrep";

export interface RouteDirectiveDef {
  id: RouteDirectiveId;
  label: string;
  shortLabel: string;
  purpose: string;
  effectText: string;
  returnText: string;
  rewardMultipliers: Partial<Record<ResourceId, number>>;
  readinessStacks: number;
}

export interface RouteReadinessStack {
  family: RouteFamilyId;
  routeId: string;
  routeLabel: string;
}

export interface RouteReadinessState {
  stacks: RouteReadinessStack[];
  cap: number;
}

export interface RouteDirectiveSummary {
  id: RouteDirectiveId;
  label: string;
  effectText: string;
  returnText: string;
}

export interface RouteReadinessReturnSummary {
  gained: number;
  total: number;
  cap: number;
  familyLabel: string;
  effectText: string;
  useRule: string;
}

export type WorksPostureId = "balanced" | "survey" | "lamplight" | "foundry";

export interface WorksPostureState {
  unlocked: boolean;
  active: WorksPostureId;
  unlockedIds: WorksPostureId[];
  retunesThisExpedition: number;
  lastRetunedAtExpedition: number;
}

export interface WorksPostureReturnSummary {
  id: WorksPostureId;
  label: string;
  effectText: string;
  sourceMetric: string;
}

export type WorksAtlasClueStatus = "hidden" | "hinted" | "proven";
export type WorksAtlasClueId =
  | "sump_pressure"
  | "route_memory"
  | "calibration_rail"
  | "residue";

export interface WorksLedgerState {
  railXp: number;
  residue: number;
  routeFamilyMastery: Partial<Record<RouteFamilyId, number>>;
  atlasClues: Partial<Record<WorksAtlasClueId, WorksAtlasClueStatus>>;
  lastRailSource: string | null;
  lastResidueSource: string | null;
}

export interface WorksTextureState {
  acknowledgedAnomalyAtRouteCount: number;
  overclockUsedInCycle: number;
}

export interface RouteFeedChainDef {
  id: string;
  sourceRouteId: string;
  targetRouteId: string;
  label: string;
  sourceDistrict: string;
  targetDistrict: string;
  bottleneck: string;
  returnsPerStack: number;
  maxStacks: number;
  durationReductionPerStack: number;
  effectText: string;
  topologyText: string;
}

export interface RouteFeedChainSummary {
  id: string;
  label: string;
  sourceRouteId: string;
  targetRouteId: string;
  sourceDistrict: string;
  targetDistrict: string;
  bottleneck: string;
  stacks: number;
  cap: number;
  durationReduction: number;
  effectText: string;
  topologyText: string;
}

export type RouteBreakpointKind = "routeReturns" | "routeMemory";

export type RouteBreakpointEffect =
  | {
      type: "addRouteReward";
      resource: ResourceId;
      amount: number;
    }
  | {
      type: "routeDurationMultiplier";
      multiplier: number;
    }
  | {
      type: "routeReserveMultiplier";
      multiplier: number;
    };

export interface RouteBreakpointDef {
  id: string;
  routeId: string | null;
  kind: RouteBreakpointKind;
  threshold: number;
  label: string;
  beforeText: string;
  afterText: string;
  effectText: string;
  effect: RouteBreakpointEffect;
}

export interface EquipmentSeed {
  kind: EquipmentKind;
  defId: ToolId | ModId | TokenId;
  rarity: Equipment["rarity"];
  strength: number;
}

export interface ProjectDef {
  id: string;
  label: string;
  description: string;
  cost: Partial<Resources>;
  unlockResource: ResourceId | null;
  unlockAmount: number;
}

export type RigSlot = "lamp" | "press" | "compass";
export type RigStat =
  | "lightRate"
  | "salvageYield"
  | "routeSpeed"
  | "chargeYield";

export type RigId =
  | "lanternGovernor"
  | "salvageYoke"
  | "routeNeedle"
  | "coilBasket"
  | "stairCompass"
  | "arcLamp"
  | "veilGyroscope"
  | "crownSextant";

export interface RigItem {
  id: RigId;
  label: string;
  slot: RigSlot;
  stat: RigStat;
  value: number;
  tier: 1 | 2 | 3;
  source: string;
}

export type RigFrameId = "A" | "B";

export interface RigFrame {
  lamp: RigId | null;
  press: RigId | null;
  compass: RigId | null;
}

export interface RigState {
  inventoryIds: RigId[];
  equipped: RigFrame;
  frames: Record<RigFrameId, RigFrame>;
  activeFrame: RigFrameId;
}

export interface RouteLoadoutSnapshot {
  fixerId: string | null;
  fixerName: string;
  loadoutFrame: LoadoutFrameId;
  rigFrame: RigFrameId;
  loadout: LoadoutFrameSnapshot;
  rigs: RigFrame;
}

export interface RouteLoadoutMemory extends RouteLoadoutSnapshot {
  routeId: string;
  savedAtRouteReturns: number;
}

export interface RouteLoadoutEffects {
  scrapMult: number;
  powerMult: number;
  lightMult: number;
  durationMult: number;
  salvageYield: number;
  routeSpeed: number;
  chargeYield: number;
}

export interface RouteLoadoutSummary {
  routeId: string;
  label: string;
  detail: string;
  loadoutFrame: LoadoutFrameId;
  rigFrame: RigFrameId;
  fixerName: string;
}

export type CalibrationPuzzleType =
  | "pressure_stabilizer"
  | "charge_routing"
  | "light_charge_balance"
  | "route_signal_decode"
  | "kit_packing";
export type CalibrationGradeId =
  | "unstable"
  | "functional"
  | "clean"
  | "fine"
  | "perfect";
export type MachineSignalSourceType = "route" | "timer" | "challenge" | "prestige" | "atlas";
export type MachineSignalType =
  | "pressure"
  | "charge"
  | "light"
  | "cogs"
  | "route"
  | "kit"
  | "atlas";
export type CalibrationRewardType =
  | "speed"
  | "quality"
  | "choice"
  | "preview"
  | "stability"
  | "mastery"
  | "cosmetic";

export interface MachineSignal {
  id: string;
  sourceType: MachineSignalSourceType;
  sourceId: string;
  signalType: MachineSignalType;
  intensity: number;
  instability: number;
  tags: string[];
  expiresAt: number | null;
}

export interface CalibrationReward {
  id: string;
  targetSourceId: string;
  rewardType: CalibrationRewardType;
  magnitude: number;
  duration: "route" | "timer" | "instant" | "persistent";
  capGroup: string;
  description: string;
  ledgerText: string;
}

export interface WorkbenchSession {
  sessionId: string;
  puzzleType: CalibrationPuzzleType;
  sourceType: MachineSignalSourceType;
  sourceId: string;
  startTime: number;
  endTime: number;
  score: number;
  grade: CalibrationGradeId;
  inputHistory: {
    valveSetting?: number;
    target?: number;
    safeMin?: number;
    safeMax?: number;
    chargePath?: string;
    balanceSetting?: number;
    decodedSignal?: string;
    kitItems?: string[];
    presetId?: string;
  };
  selectedTool: string;
  generatedModifiers: string[];
  rewardPreview: string;
  finalReward: CalibrationReward | null;
}

export interface RouteCalibrationState {
  runId: string;
  slotCapacity: number;
  slotsUsed: number;
  signals: MachineSignal[];
  sessions: WorkbenchSession[];
  rewards: CalibrationReward[];
  resolvedSignalIds: string[];
  speedBoost: number;
  qualityBoost: number;
  choiceBoost: number;
  previewBoost: number;
  stabilityBoost: number;
  masteryBoost: number;
  previewText: string | null;
  ledgerEntries: string[];
}

export interface ActiveRoute {
  routeId: string;
  directiveId: RouteDirectiveId;
  worksPostureId: WorksPostureId | null;
  durationMs: number;
  msRemaining: number;
  calibration: RouteCalibrationState;
  loadoutIntent: RouteLoadoutSummary | null;
  loadoutEffects: RouteLoadoutEffects | null;
}

export interface RouteCalibrationSummary {
  speedBoost: number;
  slotsUsed: number;
  slotCapacity: number;
  gradeLabel: string;
  ledgerText: string;
  previewText: string | null;
  qualityBoost: number;
  choiceBoost: number;
  stabilityBoost: number;
  masteryBoost: number;
}

export interface RouteReturnSummary {
  routeId: string;
  routeLabel: string;
  reward: Partial<Resources>;
  completedCount: number;
  filedAtCycle: number;
  firstClear: boolean;
  foundEquipmentLabel: string | null;
  foundRigLabel: string | null;
  calibration: RouteCalibrationSummary | null;
  loadoutIntent: RouteLoadoutSummary | null;
  directive: RouteDirectiveSummary;
  readiness: RouteReadinessReturnSummary | null;
  worksPosture: WorksPostureReturnSummary | null;
  feedChains: RouteFeedChainSummary[];
}

export interface CertifiedRouteReturnSnapshot {
  routeId: string;
  routeLabel: string;
  reward: Partial<Resources>;
  score: number;
  completedCount: number;
  filedAtCycle: number;
}

export interface InfrastructureState {
  bestRouteReturn: CertifiedRouteReturnSnapshot | null;
}

export type AscensionTrait =
  | "scrapBonus"
  | "powerBonus"
  | "lightSoftCap"
  | "chargeRate"
  | "fixerSlots"
  | "automationTier";

export interface AscensionPerk {
  trait: AscensionTrait;
  cogCost: number;
  // Magnitude applied additively (e.g., +0.1 = +10%).
  magnitude: number;
}

export interface LogEntry {
  id: string;
  t: number;
  kind: "system" | "drop" | "milestone" | "ascend" | "action";
  text: string;
}

export interface Resources {
  scrap: number;
  power: number;
  light: number;
  charge: number;
  height: number;
  insight: number;
  cogs: number;
}

export interface RatesPerSec {
  scrap: number;
  power: number;
  light: number;
  charge: number;
}

export interface AscendState {
  count: number;
  // Bought permanent perks: trait id -> stacks
  perks: Partial<Record<AscensionTrait, number>>;
  // Cumulative prestige scaler across Major Expeditions.
  turns: number;
}

export type RouteLoopMode = "bestAffordable" | "preferredThenFallback";

export type RouteLoopStopCondition =
  | "majorExpeditionReady"
  | "nextBreakpoint"
  | "never";

export type RouteConditionId =
  | "blackout"
  | "no_crank"
  | "heavy_gear"
  | "quiet_refinery"
  | "thin_air";

export interface RouteConditionState {
  activeId: RouteConditionId | null;
  completed: Partial<Record<RouteConditionId, boolean>>;
  seals: Partial<Record<RouteConditionId, number>>;
}

export interface WatershedState {
  count: number;
  proofMarks: number;
  echoes: number;
  lastCompletedAtCycle: number | null;
}

export interface AutomationFlags {
  // Auto-redispatch fixers when their job completes (post-A1)
  autoPatrol: boolean;
  // Auto-equip best-in-slot from inventory (post-A2)
  autoLoadout: boolean;
  // Refinery auto-runs at max rate (post-A1)
  autoRefinery: boolean;
  // Dispatches the preferred route when the Coil Ledger project is built.
  autoRoutes: boolean;
  preferredRouteId: string;
  routeLoopMode: RouteLoopMode;
  routeLoopStopCondition: RouteLoopStopCondition;
}

export interface PressureMode {
  active: boolean;
  // Multiplier on yields, e.g., 1.5 = +50%
  yieldMult: number;
  // Multiplier on durations, e.g., 0.8 = -20%
  durationMult: number;
  // Multiplier on scrap cost per dispatch, e.g., 1.25 = +25%
  costMult: number;
}

export interface ManualWorkState {
  clicks: number;
  streak: number;
  lastClickAt: number;
  lastScrap: number;
  lastPower: number;
}

export type DensityMode = "standard" | "compact";

export interface SettingsState {
  reducedMotion: boolean;
  sound: boolean;
  densityMode: DensityMode;
  quietMode: boolean;
  captureMode: boolean;
}

export interface CalibrationPuzzleDefinition {
  id: CalibrationPuzzleType;
  name: string;
  type: MachineSignalType;
  difficulty: number;
  durationRange: [number, number];
  targetRules: string;
  scoringRules: string[];
  validRouteTags: string[];
  rewardCategories: CalibrationRewardType[];
  unlockRequirements: string[];
  accessibilitySettings: string[];
}

export interface GearItem {
  id: string;
  slot: "lamp" | "gloves" | "mask" | "satchel" | "compass" | "tuningFork" | "routeCoat";
  name: string;
  tier: number;
  description: string;
  puzzleModifiers: string[];
  routeModifiers: string[];
  prestigePersistence: boolean;
  visualState: string;
  unlockSource: string;
}

export interface OperatorProfile {
  callsign: string;
  handsState: string;
  equippedGear: {
    lamp: string;
    gloves: string;
    compass: string;
    tuningFork: string;
    satchel: string;
    routeCoat: string;
  };
  gearInventory: string[];
  routeHistory: string[];
  prestigeMarks: string[];
  ledgerEntries: string[];
  knownSignals: string[];
  puzzleMastery: Record<CalibrationPuzzleType, number>;
  atlasAnnotations: string[];
  toolWear: Record<string, number>;
}

export interface WorkbenchLedgerEntry {
  id: string;
  t: number;
  text: string;
  sourceId: string;
  grade: CalibrationGradeId;
}

export interface WorkbenchAtlasTier {
  tier: number;
  label: string;
  signal: string;
  status: "active" | "silhouette" | "unknown";
}

export type WorkbenchMemoryChoiceId =
  | "steady_hands"
  | "atlas_listener"
  | "route_tailor";

export interface WorkbenchPersistentModifiers {
  qualityBonus: number;
  stabilityBonus: number;
  previewBonus: number;
  jobSpeedBonus: number;
  routeCostBonus: number;
  routeSpeedBonus: number;
  lightMemoryBonus: number;
}

export interface WorkbenchAutomationRule {
  id: string;
  label: string;
  condition: string;
  puzzleType: CalibrationPuzzleType;
  minMastery: number;
  presetId: string;
  enabled: boolean;
}

export interface WorkbenchPreset {
  id: string;
  label: string;
  puzzleType: CalibrationPuzzleType;
  input: {
    valveSetting?: number;
    chargePath?: string;
    balanceSetting?: number;
    decodedSignal?: string;
    kitItems?: string[];
    presetId?: string;
  };
}

export interface WorkbenchState {
  operator: OperatorProfile;
  sessions: WorkbenchSession[];
  ledgerEntries: WorkbenchLedgerEntry[];
  atlas: {
    tiers: WorkbenchAtlasTier[];
    fragments: Record<string, number>;
    lastFlicker: string | null;
  };
  automation: {
    enabled: boolean;
    lastRun: string | null;
    presets: WorkbenchPreset[];
    rules: WorkbenchAutomationRule[];
  };
  pendingMemoryChoice: boolean;
  selectedMemory: WorkbenchMemoryChoiceId | null;
  persistentModifiers: WorkbenchPersistentModifiers;
}

export type PanelId =
  | "works"
  | "routes"
  | "workbench"
  | "refinery"
  | "workshop"
  | "light"
  | "charge"
  | "loadout"
  | "ascend"
  | "stats";

export interface GameState {
  // Schema version
  v: number;
  // ms since session start (clock baseline for ticker)
  t: number;
  // Wall-clock ms at last save/tick; used for offline progress.
  lastTickWall: number;
  // Resources
  r: Resources;
  // Lifetime tallies (don't reset on ascension; some do)
  lifetime: {
    scrap: number;
    power: number;
    height: number;
    insight: number;
    routes: number;
    ascends: number;
    timePlayedMs: number;
  };
  // Active rates (recomputed on tick; persisted for UI continuity)
  rates: RatesPerSec;
  // Fixers
  fixers: Fixer[];
  fixerSlotsBase: number;
  // Inventory: equipment held but not equipped
  inventory: Equipment[];
  loadoutFrames: Record<LoadoutFrameId, LoadoutFrameSnapshot>;
  activeLoadoutFrame: LoadoutFrameId;
  routeLoadoutMemory: Record<string, RouteLoadoutMemory>;
  routeDirectives: Record<string, RouteDirectiveId>;
  routeReadiness: RouteReadinessState;
  // Upgrades: per-upgrade purchase count
  upgrades: Record<string, number>;
  projects: Record<string, boolean>;
  rigs: RigState;
  completedRoutes: Record<string, number>;
  activeRoute: ActiveRoute | null;
  lastRouteReturn: RouteReturnSummary | null;
  infrastructure: InfrastructureState;
  workbench: WorkbenchState;
  worksPosture: WorksPostureState;
  worksLedger: WorksLedgerState;
  worksTexture: WorksTextureState;
  // Refinery: per-recipe enabled flag and allocation 0..1 of its capacity
  refinery: Record<string, { enabled: boolean; allocation: number }>;
  // Light soft cap stage (recomputed)
  lightCapStage: 0 | 1 | 2 | 3;
  // Charge state
  charging: boolean;
  chargeRate: number;
  // Ascension
  ascension: AscendState;
  watershed: WatershedState;
  // Automation flags
  automation: AutomationFlags;
  conditions: RouteConditionState;
  // Pressure mode
  pressure: PressureMode;
  manual: ManualWorkState;
  // Selected fixer in loadout panel (UI hint, persisted)
  selectedFixerId: string | null;
  // Log (capped)
  log: LogEntry[];
  // UI hints
  hasSeenTitle: boolean;
  activePanel: PanelId;
  // First-session prompts (incremented when each is shown / cleared)
  firstPrompts: {
    hireFixer: boolean;
    routes: boolean;
    refinery: boolean;
    workshop: boolean;
    ascend: boolean;
  };
  settings: SettingsState;
  cycle: number;
}
