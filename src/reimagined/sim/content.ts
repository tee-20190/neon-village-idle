// Static content definitions: jobs, upgrades, recipes, equipment defs, ascension perks.

import type {
  AscensionPerk,
  JobDef,
  ModId,
  ProjectDef,
  RefineryRecipe,
  RigId,
  RigItem,
  Resources,
  RouteBreakpointDef,
  RouteDirectiveDef,
  RouteDirectiveId,
  RouteDef,
  RouteFamilyId,
  ToolId,
  TokenId,
  UpgradeDef
} from "./types";

export const JOBS: Record<string, JobDef> = {
  pick_scrap: {
    id: "pick_scrap",
    label: "Pick Scrap",
    description: "Scour the conveyor for usable scrap.",
    durationMs: 4000,
    baseScrap: 6,
    basePower: 0,
    dropChance: 0.08,
    bonusChance: 0.05,
    unlockResource: null,
    unlockAmount: 0
  },
  hot_salvage: {
    id: "hot_salvage",
    label: "Hot Salvage",
    description: "Pull metal from the slag pits. Slower, richer.",
    durationMs: 9000,
    baseScrap: 22,
    basePower: 2,
    dropChance: 0.18,
    bonusChance: 0.10,
    unlockResource: "scrap",
    unlockAmount: 30
  },
  vent_run: {
    id: "vent_run",
    label: "Vent Run",
    description: "Chase the steam line. Risk gets you Power.",
    durationMs: 14000,
    baseScrap: 14,
    basePower: 10,
    dropChance: 0.22,
    bonusChance: 0.12,
    unlockResource: "power",
    unlockAmount: 15
  },
  deep_haul: {
    id: "deep_haul",
    label: "Deep Haul",
    description: "All the way down. Best for late-tier scrap.",
    durationMs: 22000,
    baseScrap: 60,
    basePower: 8,
    dropChance: 0.30,
    bonusChance: 0.15,
    unlockResource: "scrap",
    unlockAmount: 250
  },
  cathedral_route: {
    id: "cathedral_route",
    label: "Cathedral Route",
    description: "Through the great gears. High light yield via Power haul.",
    durationMs: 35000,
    baseScrap: 80,
    basePower: 36,
    dropChance: 0.40,
    bonusChance: 0.20,
    unlockResource: "light",
    unlockAmount: 50
  }
};

export const JOB_ORDER: string[] = [
  "pick_scrap",
  "hot_salvage",
  "vent_run",
  "deep_haul",
  "cathedral_route"
];

export const UPGRADES: Record<string, UpgradeDef> = {
  fixer_slot: {
    id: "fixer_slot",
    label: "Hire Fixer",
    description: "+1 Fixer slot. They take jobs in parallel.",
    costResource: "scrap",
    baseCost: 8,
    costGrowth: 1.65,
    maxPurchases: 8,
    effect: "fixerSlot+1",
    unlockResource: null,
    unlockAmount: 0
  },
  hand_crank: {
    id: "hand_crank",
    label: "Crank Grip",
    description: "+35% Scrap from manual Hand Crank clicks.",
    costResource: "scrap",
    baseCost: 18,
    costGrowth: 2.05,
    maxPurchases: 10,
    effect: "manualMult+0.35",
    unlockResource: null,
    unlockAmount: 0
  },
  scrap_mult: {
    id: "scrap_mult",
    label: "Tempered Picks",
    description: "+15% Scrap from all jobs.",
    costResource: "scrap",
    baseCost: 50,
    costGrowth: 2.25,
    maxPurchases: 12,
    effect: "scrapMult+0.15",
    unlockResource: "scrap",
    unlockAmount: 25
  },
  duration_cut: {
    id: "duration_cut",
    label: "Quicker Hands",
    description: "-7% job duration. Stacks multiplicatively.",
    costResource: "scrap",
    baseCost: 120,
    costGrowth: 2.6,
    maxPurchases: 8,
    effect: "durationMult*0.93",
    unlockResource: "scrap",
    unlockAmount: 80
  },
  drop_rate: {
    id: "drop_rate",
    label: "Salvager's Eye",
    description: "+25% equipment drop chance.",
    costResource: "scrap",
    baseCost: 200,
    costGrowth: 2.8,
    maxPurchases: 6,
    effect: "dropMult+0.25",
    unlockResource: "scrap",
    unlockAmount: 120
  },
  power_yield: {
    id: "power_yield",
    label: "Brass Manifold",
    description: "+20% Power from all jobs.",
    costResource: "power",
    baseCost: 25,
    costGrowth: 2.1,
    maxPurchases: 10,
    effect: "powerMult+0.20",
    unlockResource: "power",
    unlockAmount: 10
  },
  refinery_rate: {
    id: "refinery_rate",
    label: "Refinery Throughput",
    description: "+30% Refinery conversion rate.",
    costResource: "power",
    baseCost: 60,
    costGrowth: 2.2,
    maxPurchases: 10,
    effect: "refineryRate+0.30",
    unlockResource: "power",
    unlockAmount: 25
  },
  light_softcap: {
    id: "light_softcap",
    label: "Raise the Lattice",
    description: "Push the Light soft-cap ceiling higher.",
    costResource: "power",
    baseCost: 180,
    costGrowth: 3.0,
    maxPurchases: 5,
    effect: "lightCap+1",
    unlockResource: "light",
    unlockAmount: 80
  },
  charge_rate: {
    id: "charge_rate",
    label: "Charge Conduit",
    description: "+25% Light -> Charge conversion rate.",
    costResource: "light",
    baseCost: 120,
    costGrowth: 2.4,
    maxPurchases: 8,
    effect: "chargeRate+0.25",
    unlockResource: "light",
    unlockAmount: 60
  },
  route_speed: {
    id: "route_speed",
    label: "Route Clockwork",
    description: "-10% route duration and cleaner expedition handoffs.",
    costResource: "power",
    baseCost: 90,
    costGrowth: 2.35,
    maxPurchases: 8,
    effect: "routeSpeed+0.10",
    unlockResource: "power",
    unlockAmount: 35
  },
  route_payload: {
    id: "route_payload",
    label: "Lift Harness",
    description: "+15% Height and Insight from routes.",
    costResource: "light",
    baseCost: 90,
    costGrowth: 2.55,
    maxPurchases: 8,
    effect: "routePayload+0.15",
    unlockResource: "height",
    unlockAmount: 20
  }
};

export const UPGRADE_ORDER: string[] = [
  "fixer_slot",
  "hand_crank",
  "scrap_mult",
  "duration_cut",
  "drop_rate",
  "power_yield",
  "refinery_rate",
  "route_speed",
  "light_softcap",
  "charge_rate",
  "route_payload"
];

export const RECIPES: Record<string, RefineryRecipe> = {
  scrap_to_power: {
    id: "scrap_to_power",
    label: "Scrap -> Power",
    inputResource: "scrap",
    outputResource: "power",
    inputPerSec: 4,
    outputPerSec: 1,
    unlockResource: "height",
    unlockAmount: 10
  },
  power_to_light: {
    id: "power_to_light",
    label: "Power -> Light",
    inputResource: "power",
    outputResource: "light",
    inputPerSec: 2,
    outputPerSec: 0.75,
    unlockResource: "power",
    unlockAmount: 40
  }
};

export const RECIPE_ORDER: string[] = ["scrap_to_power", "power_to_light"];

export const ROUTES: Record<string, RouteDef> = {
  sump_dive: {
    id: "sump_dive",
    label: "Sump Salvage Dive",
    description: "A short crew run below the conveyor. Good first route proof.",
    family: "sump",
    tier: 1,
    district: "Sump Works",
    durationMs: 14_000,
    cost: { scrap: 35, power: 4 },
    reward: { scrap: 18, power: 5, height: 12, insight: 2 },
    unlockResource: "power",
    unlockAmount: 4,
    bottleneckText: "Scrap and Power launch cost",
    nextUnlockHint: "Gear Stair at 10 Height, Pumphouse Clock at 2 Insight",
    visualStateHook: "stage.route.sump-spine",
    firstClearProjectHook: "pumphouse_clock",
    firstDrop: {
      kind: "mod",
      defId: "salvage",
      rarity: "uncommon",
      strength: 1.35
    },
    firstRig: "coilBasket"
  },
  pressure_drain: {
    id: "pressure_drain",
    label: "Pressure Drain",
    description: "Reopen the Sump pressure gutter after enough starter proof is filed.",
    family: "sump",
    tier: 1,
    district: "Sump Works",
    durationMs: 18_000,
    cost: { scrap: 70, power: 8 },
    reward: { scrap: 92, power: 26, height: 18, insight: 3 },
    unlockResource: null,
    unlockAmount: 0,
    unlockRouteId: "sump_dive",
    unlockRouteReturns: 2,
    bottleneckText: "Two filed Sump returns and a small Scrap/Power reserve",
    nextUnlockHint: "Pressure Throttle context and a safer Gear relay setup",
    visualStateHook: "stage.route.pressure-drain-gauge",
    firstClearProjectHook: "pressure_throttle",
    firstDrop: {
      kind: "tool",
      defId: "battery",
      rarity: "uncommon",
      strength: 1.45
    }
  },
  gear_stair: {
    id: "gear_stair",
    label: "Gear Stair Survey",
    description: "Map a safe stair through exposed teeth for Height and Charge.",
    family: "gear",
    tier: 2,
    district: "Gear Stair",
    durationMs: 24_000,
    cost: { scrap: 90, power: 18 },
    reward: { scrap: 40, power: 8, charge: 16, height: 34, insight: 5 },
    unlockResource: "height",
    unlockAmount: 10,
    bottleneckText: "Power launch cost and Charge bank",
    nextUnlockHint: "Riser Echo at 7 Insight, Major Expedition at 300 Charge",
    visualStateHook: "stage.route.gear-stair-relay",
    firstClearProjectHook: "coil_ledger",
    firstDrop: {
      kind: "tool",
      defId: "coil",
      rarity: "rare",
      strength: 1.85
    },
    firstRig: "stairCompass"
  },
  switchback_relay: {
    id: "switchback_relay",
    label: "Switchback Relay",
    description: "Run the mapped side relay once Gear Stair has enough filed proof.",
    family: "gear",
    tier: 2,
    district: "Gear Stair",
    durationMs: 30_000,
    cost: { scrap: 140, power: 32, charge: 20 },
    reward: { scrap: 45, power: 16, charge: 52, height: 54, insight: 8 },
    unlockResource: null,
    unlockAmount: 0,
    unlockRouteId: "gear_stair",
    unlockRouteReturns: 2,
    bottleneckText: "Two filed Gear Stair returns plus a Charge launch stake",
    nextUnlockHint: "Route Loop project hook and Riser Echo preparation",
    visualStateHook: "stage.route.switchback-relay-lanterns",
    firstClearProjectHook: "coil_ledger",
    firstDrop: {
      kind: "mod",
      defId: "stride",
      rarity: "rare",
      strength: 1.65
    }
  },
  riser_echo: {
    id: "riser_echo",
    label: "Riser Echo Run",
    description: "Longer climb into the Risers. The major expedition meter jumps.",
    family: "riser",
    tier: 3,
    district: "Riser Vents",
    durationMs: 38_000,
    cost: { power: 55, light: 24 },
    reward: { scrap: 75, charge: 42, height: 70, insight: 10 },
    unlockResource: "insight",
    unlockAmount: 7,
    bottleneckText: "Light launch cost and expedition thresholds",
    nextUnlockHint: "Route Memory, Major Expedition value, and stronger Light ceiling pressure",
    visualStateHook: "stage.route.riser-echo-lattice",
    firstClearProjectHook: "route_memory",
    firstDrop: {
      kind: "token",
      defId: "ironCog",
      rarity: "rare",
      strength: 1.85
    },
    firstRig: "arcLamp"
  },
  crown_intake: {
    id: "crown_intake",
    label: "Crown Intake Sounding",
    description: "Send a small crew up the intake rail to test what the Crown lets back down.",
    family: "crown",
    tier: 4,
    district: "Crown Intake",
    durationMs: 54_000,
    cost: { light: 70, charge: 50, height: 130, insight: 18 },
    reward: { light: 28, charge: 88, height: 130, insight: 20 },
    unlockResource: "light",
    unlockAmount: 120,
    bottleneckText: "Light, Charge, and high-route proof cost",
    nextUnlockHint: "Charge Condenser, stronger expedition readiness, and future Watershed prep",
    visualStateHook: "stage.route.crown-intake-hum",
    firstClearProjectHook: "charge_condenser",
    firstDrop: {
      kind: "token",
      defId: "amberCog",
      rarity: "exotic",
      strength: 2.2
    },
    firstRig: "veilGyroscope"
  }
};

export const ROUTE_ORDER: string[] = [
  "sump_dive",
  "pressure_drain",
  "gear_stair",
  "switchback_relay",
  "riser_echo",
  "crown_intake"
];

export const ROUTE_DIRECTIVE_ORDER: RouteDirectiveId[] = [
  "survey",
  "materials",
  "proof",
  "expeditionPrep"
];

export const ROUTE_DIRECTIVES: Record<RouteDirectiveId, RouteDirectiveDef> = {
  survey: {
    id: "survey",
    label: "Balanced survey",
    shortLabel: "Survey",
    purpose: "Run the route for its normal district payload.",
    effectText: "No modifier. Preserves the current first-session route feel.",
    returnText: "Balanced survey kept the route on its standard payout table.",
    rewardMultipliers: {},
    readinessStacks: 0
  },
  materials: {
    id: "materials",
    label: "Material haul",
    shortLabel: "Haul",
    purpose: "Bias this route toward immediate Scrap, Power, and Light recovery.",
    effectText: "+20% Scrap/Power/Light; -8% Height/Insight/Charge.",
    returnText: "Material haul shifted value into immediate Works resources.",
    rewardMultipliers: {
      scrap: 1.2,
      power: 1.2,
      light: 1.2,
      charge: 0.92,
      height: 0.92,
      insight: 0.92
    },
    readinessStacks: 0
  },
  proof: {
    id: "proof",
    label: "Route proof",
    shortLabel: "Proof",
    purpose: "Bias this route toward thresholds, route proof, and climb resources.",
    effectText: "+12% Height/Insight/Charge; -8% Scrap/Power/Light.",
    returnText: "Route proof shifted value toward threshold and climb progress.",
    rewardMultipliers: {
      scrap: 0.92,
      power: 0.92,
      light: 0.92,
      charge: 1.12,
      height: 1.12,
      insight: 1.12
    },
    readinessStacks: 0
  },
  expeditionPrep: {
    id: "expeditionPrep",
    label: "Expedition prep",
    shortLabel: "Prep",
    purpose: "File a capped district readiness stack for the next Major Expedition reward.",
    effectText: "Normal route reward; +1 readiness stack, capped at 2, consumed by Major Expedition.",
    returnText: "Expedition prep filed a capped readiness stack for the next Major Expedition.",
    rewardMultipliers: {},
    readinessStacks: 1
  }
};

export const ROUTE_READINESS_CAP = 2;

export const ROUTE_FAMILIES: Record<
  RouteFamilyId,
  { label: string; readinessBonus: Partial<Resources>; readinessText: string }
> = {
  sump: {
    label: "Sump Works",
    readinessBonus: { height: 18, insight: 1 },
    readinessText: "+18 effective Height and +1 effective Insight on the next Major Expedition reward."
  },
  gear: {
    label: "Gear Stair",
    readinessBonus: { charge: 45 },
    readinessText: "+45 effective Charge on the next Major Expedition reward."
  },
  riser: {
    label: "Riser Vents",
    readinessBonus: { charge: 72, insight: 2 },
    readinessText: "+72 effective Charge and +2 effective Insight on the next Major Expedition reward."
  },
  crown: {
    label: "Crown Intake",
    readinessBonus: { charge: 120, height: 35, insight: 3 },
    readinessText: "+120 effective Charge, +35 effective Height, and +3 effective Insight on the next Major Expedition reward."
  }
};

export const ROUTE_BREAKPOINTS: RouteBreakpointDef[] = [
  {
    id: "sump_light_filter",
    routeId: "sump_dive",
    kind: "routeReturns",
    threshold: 2,
    label: "Sump Light Filter",
    beforeText: "Sump returns carry scrap, power, Height, and Insight only.",
    afterText: "Future Sump returns also bring a small Light sample.",
    effectText: "+2 Light on future Sump Salvage Dive returns.",
    effect: { type: "addRouteReward", resource: "light", amount: 2 }
  },
  {
    id: "gear_stair_switchbacks",
    routeId: "gear_stair",
    kind: "routeReturns",
    threshold: 2,
    label: "Mapped Gear Switchbacks",
    beforeText: "Gear Stair Survey uses the full exposed-stair timer.",
    afterText: "Future Gear Stair Surveys follow mapped switchbacks.",
    effectText: "Gear Stair Survey route time is 12% shorter.",
    effect: { type: "routeDurationMultiplier", multiplier: 0.88 }
  },
  {
    id: "pressure_drain_gauge",
    routeId: "pressure_drain",
    kind: "routeReturns",
    threshold: 2,
    label: "Pressure Drain Gauge",
    beforeText: "Pressure Drain is just a recovery route through the lower gutter.",
    afterText: "Future Pressure Drain returns carry a measured Power recovery sample.",
    effectText: "+4 Power on future Pressure Drain returns.",
    effect: { type: "addRouteReward", resource: "power", amount: 4 }
  },
  {
    id: "switchback_relay_lanterns",
    routeId: "switchback_relay",
    kind: "routeReturns",
    threshold: 2,
    label: "Switchback Relay Lanterns",
    beforeText: "Switchback Relay uses the whole side-stair timer.",
    afterText: "Future Switchback Relay runs follow lit relay marks.",
    effectText: "Switchback Relay route time is 10% shorter.",
    effect: { type: "routeDurationMultiplier", multiplier: 0.9 }
  },
  {
    id: "riser_echo_baffle",
    routeId: "riser_echo",
    kind: "routeReturns",
    threshold: 2,
    label: "Riser Echo Baffle",
    beforeText: "Riser Echo returns carry raw Charge, Height, and Insight.",
    afterText: "Future Riser Echo returns bleed stabilized Light back to the Works.",
    effectText: "+4 Light on future Riser Echo Run returns.",
    effect: { type: "addRouteReward", resource: "light", amount: 4 }
  },
  {
    id: "crown_intake_lens",
    routeId: "crown_intake",
    kind: "routeReturns",
    threshold: 2,
    label: "Crown Intake Lens",
    beforeText: "Crown Intake returns are raw high-route proof.",
    afterText: "Future Crown Intake Soundings send cleaner Charge back down the rail.",
    effectText: "+10 Charge on future Crown Intake Sounding returns.",
    effect: { type: "addRouteReward", resource: "charge", amount: 10 }
  },
  {
    id: "route_memory_refinery_reserve",
    routeId: null,
    kind: "routeMemory",
    threshold: 4,
    label: "Route Memory: Two-Launch Reserve",
    beforeText: "Route Loop protects one launch cost from Max Rate refinery.",
    afterText: "Route Loop protects two launch costs before refining Power or Light.",
    effectText: "Auto-refinery keeps twice the selected route launch reserve.",
    effect: { type: "routeReserveMultiplier", multiplier: 2 }
  }
];

export const PROJECTS: Record<string, ProjectDef> = {
  pumphouse_clock: {
    id: "pumphouse_clock",
    label: "Pumphouse Clock",
    description: "Uses first route proof to unlock Refinery Max Rate and strengthen crank yields.",
    cost: { power: 24, insight: 2 },
    unlockResource: "insight",
    unlockAmount: 2
  },
  coil_ledger: {
    id: "coil_ledger",
    label: "Coil Ledger",
    description: "Unlocks Route Loop and preferred route scripting.",
    cost: { charge: 24, insight: 6 },
    unlockResource: "insight",
    unlockAmount: 4
  },
  gearwell_window: {
    id: "gearwell_window",
    label: "Gearwell Window",
    description: "Major Expeditions award one extra Cog from route proofs.",
    cost: { height: 95, insight: 12, charge: 35 },
    unlockResource: "height",
    unlockAmount: 60
  },
  pressure_throttle: {
    id: "pressure_throttle",
    label: "Pressure Throttle",
    description: "Unlocks Pressure Mode before the first Major Expedition.",
    cost: { power: 80, charge: 20 },
    unlockResource: "charge",
    unlockAmount: 80
  },
  route_memory: {
    id: "route_memory",
    label: "Route Memory",
    description: "Completed route return counts, the last return summary, and the best certified route return survive Major Expeditions.",
    cost: { insight: 20, charge: 80 },
    unlockResource: "charge",
    unlockAmount: 360
  },
  charge_condenser: {
    id: "charge_condenser",
    label: "Charge Condenser",
    description: "Refinery v2 hardware: the Light-to-Charge channel runs cleaner once the Light channel is proven.",
    cost: { light: 110, charge: 70, insight: 18 },
    unlockResource: "light",
    unlockAmount: 110
  }
};

export const PROJECT_ORDER: string[] = [
  "pumphouse_clock",
  "coil_ledger",
  "gearwell_window",
  "pressure_throttle",
  "route_memory",
  "charge_condenser"
];

export const RIGS: Record<RigId, RigItem> = {
  lanternGovernor: {
    id: "lanternGovernor",
    label: "Lantern Governor",
    slot: "lamp",
    stat: "lightRate",
    value: 0.28,
    tier: 1,
    source: "Starting crate"
  },
  salvageYoke: {
    id: "salvageYoke",
    label: "Salvage Yoke",
    slot: "press",
    stat: "salvageYield",
    value: 0.22,
    tier: 1,
    source: "Starting crate"
  },
  routeNeedle: {
    id: "routeNeedle",
    label: "Route Needle",
    slot: "compass",
    stat: "routeSpeed",
    value: 0.18,
    tier: 1,
    source: "Starting crate"
  },
  coilBasket: {
    id: "coilBasket",
    label: "Coil Basket",
    slot: "press",
    stat: "chargeYield",
    value: 0.30,
    tier: 1,
    source: "Sump Salvage Dive"
  },
  stairCompass: {
    id: "stairCompass",
    label: "Stair Compass",
    slot: "compass",
    stat: "routeSpeed",
    value: 0.32,
    tier: 2,
    source: "Gear Stair Survey"
  },
  arcLamp: {
    id: "arcLamp",
    label: "Arc Lamp Cage",
    slot: "lamp",
    stat: "lightRate",
    value: 0.55,
    tier: 2,
    source: "Riser Echo Run"
  },
  veilGyroscope: {
    id: "veilGyroscope",
    label: "Veil Gyroscope",
    slot: "compass",
    stat: "routeSpeed",
    value: 0.62,
    tier: 3,
    source: "Rainline Traverse"
  },
  crownSextant: {
    id: "crownSextant",
    label: "Crown Sextant",
    slot: "lamp",
    stat: "lightRate",
    value: 0.85,
    tier: 3,
    source: "Major Expedition reward"
  }
};

export const STARTER_RIG_IDS: RigId[] = [
  "lanternGovernor",
  "salvageYoke",
  "routeNeedle"
];

// Tool defs: name, lore, multiplier descriptor
export const TOOLS: Record<
  ToolId,
  { label: string; description: string; effect: string }
> = {
  wrench: {
    label: "Hex Wrench",
    description: "+20% Scrap from this Fixer.",
    effect: "scrapMult+0.20"
  },
  coil: {
    label: "Brass Coil",
    description: "+25% Power conversion from this Fixer.",
    effect: "powerMult+0.25"
  },
  torch: {
    label: "Cutting Torch",
    description: "-15% job duration for this Fixer.",
    effect: "durationMult*0.85"
  },
  lens: {
    label: "Reading Lens",
    description: "+30% drop rate from this Fixer.",
    effect: "dropMult+0.30"
  },
  battery: {
    label: "Spent Battery",
    description: "Trickles +0.5 Power/s while idle.",
    effect: "idlePower+0.5"
  },
  harness: {
    label: "Worker Harness",
    description: "+10% to both Scrap and Power.",
    effect: "bothMult+0.10"
  },
  drill: {
    label: "Pneumatic Drill",
    description: "+50% Scrap, +20% job duration.",
    effect: "scrapMult+0.50,durationMult*1.20"
  },
  ledger: {
    label: "Fixer's Ledger",
    description: "+1% Cog yield per ascension.",
    effect: "cogMult+0.01"
  }
};

export const MODS: Record<
  ModId,
  { label: string; description: string; effect: string }
> = {
  steady: {
    label: "Steady Hands",
    description: "-10% job duration.",
    effect: "durationMult*0.90"
  },
  salvage: {
    label: "Salvage Sense",
    description: "+15% drop rate.",
    effect: "dropMult+0.15"
  },
  thrift: {
    label: "Thrift Pin",
    description: "+5% to all yields.",
    effect: "bothMult+0.05"
  },
  spark: {
    label: "Sparkstone",
    description: "+12% bonus payout chance.",
    effect: "bonusMult+0.12"
  },
  stride: {
    label: "Far Stride",
    description: "-6% duration, +6% scrap.",
    effect: "durationMult*0.94,scrapMult+0.06"
  },
  primer: {
    label: "Charge Primer",
    description: "Adds 0.3 base charge gain when this fixer triggers a drop.",
    effect: "chargeOnDrop+0.30"
  },
  kindle: {
    label: "Lattice Kindle",
    description: "+10% Light yield (when feeding refinery).",
    effect: "lightMult+0.10"
  },
  rebound: {
    label: "Rebound Spring",
    description: "Job completion grants 1% chance of instant redispatch.",
    effect: "rebound+0.01"
  }
};

export const TOKENS: Record<
  TokenId,
  { label: string; description: string; effect: string }
> = {
  tinCog: {
    label: "Tin Cog",
    description: "+3% all yields.",
    effect: "bothMult+0.03"
  },
  brassCog: {
    label: "Brass Cog",
    description: "+8% all yields.",
    effect: "bothMult+0.08"
  },
  ironCog: {
    label: "Iron Cog",
    description: "+15% all yields, +5% drop rate.",
    effect: "bothMult+0.15,dropMult+0.05"
  },
  amberCog: {
    label: "Amber Cog",
    description: "+25% all yields, -5% job duration.",
    effect: "bothMult+0.25,durationMult*0.95"
  },
  veilCog: {
    label: "Veil Cog",
    description: "+50% all yields, +10% drop rate.",
    effect: "bothMult+0.50,dropMult+0.10"
  }
};

export const ASCENSION_PERKS: Record<string, AscensionPerk> = {
  scrap_bonus: {
    trait: "scrapBonus",
    cogCost: 1,
    magnitude: 0.25
  },
  power_bonus: {
    trait: "powerBonus",
    cogCost: 1,
    magnitude: 0.25
  },
  fixer_slots: {
    trait: "fixerSlots",
    cogCost: 2,
    magnitude: 1
  },
  light_softcap: {
    trait: "lightSoftCap",
    cogCost: 3,
    magnitude: 1
  },
  charge_rate: {
    trait: "chargeRate",
    cogCost: 3,
    magnitude: 0.5
  },
  automation_tier: {
    trait: "automationTier",
    cogCost: 5,
    magnitude: 1
  }
};

export const ASCENSION_PERK_ORDER: string[] = [
  "scrap_bonus",
  "power_bonus",
  "fixer_slots",
  "light_softcap",
  "charge_rate"
];

// First-ascension preview threshold (Charge).
export const ASCEND_CHARGE_THRESHOLD = 300;
export const ASCEND_HEIGHT_THRESHOLD = 120;
export const ASCEND_INSIGHT_THRESHOLD = 14;

// Light soft-cap stages: thresholds and ratio of incoming Light retained.
export const LIGHT_SOFTCAPS: { threshold: number; retain: number }[] = [
  { threshold: 250, retain: 0.5 },
  { threshold: 1000, retain: 0.2 },
  { threshold: 5000, retain: 0.05 }
];

// Pressure tuning
export const PRESSURE = {
  yieldMult: 1.6,
  durationMult: 0.85,
  costMult: 1.4
} as const;

// Equipment rarity weights and strength multipliers
export const RARITY_WEIGHTS: { rarity: "common" | "uncommon" | "rare" | "exotic"; weight: number; strength: number }[] = [
  { rarity: "common", weight: 60, strength: 1.0 },
  { rarity: "uncommon", weight: 28, strength: 1.35 },
  { rarity: "rare", weight: 10, strength: 1.85 },
  { rarity: "exotic", weight: 2, strength: 2.5 }
];

export const TOOL_IDS: ToolId[] = [
  "wrench",
  "coil",
  "torch",
  "lens",
  "battery",
  "harness",
  "drill",
  "ledger"
];

export const MOD_IDS: ModId[] = [
  "steady",
  "salvage",
  "thrift",
  "spark",
  "stride",
  "primer",
  "kindle",
  "rebound"
];

export const TOKEN_IDS: TokenId[] = ["tinCog", "brassCog", "ironCog", "amberCog", "veilCog"];

// First-session prompt thresholds (for the subtle "do this next" pulse)
export const PROMPT_THRESHOLDS = {
  hireFixer: { resource: "scrap" as const, amount: 8 },
  routes: { resource: "power" as const, amount: 4 },
  refinery: { resource: "scrap" as const, amount: 25 },
  ascend: { resource: "charge" as const, amount: ASCEND_CHARGE_THRESHOLD }
};
