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
  durationMs: number;
  cost: Partial<Resources>;
  reward: Partial<Resources>;
  unlockResource: ResourceId | null;
  unlockAmount: number;
  firstDrop?: EquipmentSeed;
  firstRig?: RigId;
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

export interface ActiveRoute {
  routeId: string;
  durationMs: number;
  msRemaining: number;
}

export interface RouteReturnSummary {
  routeId: string;
  routeLabel: string;
  reward: Partial<Resources>;
  completedCount: number;
  firstClear: boolean;
  foundEquipmentLabel: string | null;
  foundRigLabel: string | null;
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

export interface SettingsState {
  reducedMotion: boolean;
  sound: boolean;
}

export type PanelId =
  | "works"
  | "routes"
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
  loadoutFrames: Record<
    "A" | "B",
    {
      tool: string | null;
      mod: string | null;
      token: string | null;
    }
  >;
  activeLoadoutFrame: "A" | "B";
  // Upgrades: per-upgrade purchase count
  upgrades: Record<string, number>;
  projects: Record<string, boolean>;
  rigs: RigState;
  completedRoutes: Record<string, number>;
  activeRoute: ActiveRoute | null;
  lastRouteReturn: RouteReturnSummary | null;
  // Refinery: per-recipe enabled flag and allocation 0..1 of its capacity
  refinery: Record<string, { enabled: boolean; allocation: number }>;
  // Light soft cap stage (recomputed)
  lightCapStage: 0 | 1 | 2 | 3;
  // Charge state
  charging: boolean;
  chargeRate: number;
  // Ascension
  ascension: AscendState;
  // Automation flags
  automation: AutomationFlags;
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
