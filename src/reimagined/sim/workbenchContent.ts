import type {
  CalibrationPuzzleDefinition,
  CalibrationPuzzleType,
  CalibrationRewardType,
  GearItem,
  MachineSignalType,
  WorkbenchAtlasTier,
  WorkbenchAutomationRule,
  WorkbenchMemoryChoiceId,
  WorkbenchPreset
} from "./types";

export const WORKBENCH_ROUTE_CALIBRATION_CAPACITY = 5;
export const WORKBENCH_ROUTE_SPEED_CAP = 0.15;

export const WORKBENCH_REWARD_CAPS: Record<CalibrationRewardType, number> = {
  speed: WORKBENCH_ROUTE_SPEED_CAP,
  quality: 0.12,
  choice: 0.08,
  preview: 1,
  stability: 0.1,
  mastery: 0.05,
  cosmetic: 1
};

export const CALIBRATION_PUZZLE_ORDER: CalibrationPuzzleType[] = [
  "pressure_stabilizer",
  "charge_routing",
  "light_charge_balance",
  "route_signal_decode",
  "kit_packing"
];

export const CALIBRATION_PUZZLES: Record<
  CalibrationPuzzleType,
  CalibrationPuzzleDefinition
> = {
  pressure_stabilizer: {
    id: "pressure_stabilizer",
    name: "Pressure Stabilizer",
    type: "pressure",
    difficulty: 1,
    durationRange: [6_000, 12_000],
    targetRules: "Hold the valve inside the route pressure band.",
    scoringRules: [
      "Accuracy measures closeness to the pressure center.",
      "Stability rewards staying inside the safe band.",
      "Gloves and mastery widen the readable band."
    ],
    validRouteTags: ["pressure", "steam", "route"],
    rewardCategories: ["speed", "preview"],
    unlockRequirements: ["active route with pressure drift"],
    accessibilitySettings: [
      "wide target band",
      "numeric target readout",
      "no audio-only cue",
      "abandon without penalty"
    ]
  },
  charge_routing: {
    id: "charge_routing",
    name: "Charge Routing",
    type: "charge",
    difficulty: 1,
    durationRange: [6_000, 14_000],
    targetRules: "Pick the safest charge path for the route signal.",
    scoringRules: [
      "Correct routing maximizes stability.",
      "Adjacent safe routes still produce a functional tune.",
      "Compass gear makes charge drift easier to read."
    ],
    validRouteTags: ["charge", "grounding", "route"],
    rewardCategories: ["stability", "quality"],
    unlockRequirements: ["active route with a charge trace"],
    accessibilitySettings: [
      "plain-language route options",
      "no timed reaction window",
      "result preview before commit"
    ]
  },
  light_charge_balance: {
    id: "light_charge_balance",
    name: "Light vs Charge Balance",
    type: "light",
    difficulty: 2,
    durationRange: [8_000, 16_000],
    targetRules: "Set the route balance between Light clarity and Charge retention.",
    scoringRules: [
      "Close balance improves route quality.",
      "Tuning fork gear reduces the penalty for near misses.",
      "Poor balance never blocks the route."
    ],
    validRouteTags: ["light", "charge", "balance"],
    rewardCategories: ["quality", "stability"],
    unlockRequirements: ["active route with Light or Charge context"],
    accessibilitySettings: [
      "large slider",
      "numeric target readout",
      "no color-only signal"
    ]
  },
  route_signal_decode: {
    id: "route_signal_decode",
    name: "Route Signal Decode",
    type: "route",
    difficulty: 2,
    durationRange: [8_000, 18_000],
    targetRules: "Decode the route's strongest repeated phrase.",
    scoringRules: [
      "Correct phrases reveal Atlas fragments early.",
      "Nearby phrases still add a ledger preview.",
      "Remembered Light improves future preview strength."
    ],
    validRouteTags: ["route", "atlas", "signal"],
    rewardCategories: ["preview", "cosmetic"],
    unlockRequirements: ["active route with a signal phrase"],
    accessibilitySettings: [
      "text choices",
      "clear selected state",
      "no hidden answer after failure"
    ]
  },
  kit_packing: {
    id: "kit_packing",
    name: "Kit Packing",
    type: "kit",
    difficulty: 1,
    durationRange: [6_000, 14_000],
    targetRules: "Pack the tools that match the route hazard list.",
    scoringRules: [
      "Matching more route needs improves choice quality.",
      "Satchel gear protects one near-miss.",
      "Packed kits become ledger/cosmetic history."
    ],
    validRouteTags: ["kit", "hazard", "route"],
    rewardCategories: ["choice", "mastery", "cosmetic"],
    unlockRequirements: ["active route with kit notes"],
    accessibilitySettings: [
      "checkbox controls",
      "no tiny drag targets",
      "abandon without penalty"
    ]
  }
};

export const WORKBENCH_GEAR: Record<string, GearItem> = {
  hooded_lamp: {
    id: "hooded_lamp",
    slot: "lamp",
    name: "Hooded Bench Lamp",
    tier: 1,
    description: "A narrow lamp that makes route scratches readable without waking the whole bench.",
    puzzleModifiers: ["Route Signal Decode: preview phrases are clearer."],
    routeModifiers: ["No exclusive route progress."],
    prestigePersistence: true,
    visualState: "hooded amber lamp, green shade edge",
    unlockSource: "Workbench foundation"
  },
  canvas_gloves: {
    id: "canvas_gloves",
    slot: "gloves",
    name: "Canvas Gloves",
    tier: 1,
    description: "Thin palms, brass dust in the seams, still better than bare skin.",
    puzzleModifiers: ["Pressure Stabilizer: wider safe band."],
    routeModifiers: ["No exclusive route progress."],
    prestigePersistence: true,
    visualState: "patched canvas, blackened fingertips",
    unlockSource: "Workbench foundation"
  },
  brass_compass: {
    id: "brass_compass",
    slot: "compass",
    name: "Brass Route Compass",
    tier: 1,
    description: "A pocket compass that points to safer charge returns, not north.",
    puzzleModifiers: ["Charge Routing: adjacent safe routes score higher."],
    routeModifiers: ["Slightly improves route stability rewards."],
    prestigePersistence: true,
    visualState: "dented brass ring, blue needle",
    unlockSource: "Workbench foundation"
  },
  tuning_fork: {
    id: "tuning_fork",
    slot: "tuningFork",
    name: "Tuning Fork",
    tier: 1,
    description: "Hums when Light and Charge argue through the bench plate.",
    puzzleModifiers: ["Light vs Charge Balance: near misses are softened."],
    routeModifiers: ["No idle stall."],
    prestigePersistence: true,
    visualState: "fork wrapped in thread and solder",
    unlockSource: "Workbench foundation"
  },
  signal_satchel: {
    id: "signal_satchel",
    slot: "satchel",
    name: "Signal Satchel",
    tier: 1,
    description: "A route bag with labels for rope, sealant, lamp oil, and chalk.",
    puzzleModifiers: ["Kit Packing: one partial mismatch is forgiven."],
    routeModifiers: ["Route choice rewards stay capped."],
    prestigePersistence: true,
    visualState: "brown satchel, numbered route tags",
    unlockSource: "Workbench foundation"
  },
  route_coat: {
    id: "route_coat",
    slot: "routeCoat",
    name: "Route Coat",
    tier: 1,
    description: "A long coat with room for stamps, soot, and return patches.",
    puzzleModifiers: ["Prestige marks remain visible after Major Expeditions."],
    routeModifiers: ["Cosmetic/ledger memory only."],
    prestigePersistence: true,
    visualState: "dark coat with blank patch rail",
    unlockSource: "Workbench foundation"
  }
};

export const WORKBENCH_ATLAS_TIERS: WorkbenchAtlasTier[] = [
  { tier: 1, label: "The Works", signal: "pressure below motion", status: "active" },
  { tier: 2, label: "The Gears", signal: "heat above pressure", status: "silhouette" },
  { tier: 3, label: "Risers / Vents", signal: "pattern above charge", status: "silhouette" },
  { tier: 4, label: "Rainline / Mist", signal: "light above route", status: "silhouette" },
  { tier: 5, label: "Crown / Veil", signal: "memory above light", status: "unknown" },
  { tier: 6, label: "Beyond", signal: "not yet heard", status: "unknown" }
];

type RouteSignalSeed = {
  signalType: MachineSignalType;
  intensity: number;
  instability: number;
  tags: string[];
};

export const ROUTE_SIGNAL_PROFILES: Record<string, RouteSignalSeed[]> = {
  sump_dive: [
    { signalType: "pressure", intensity: 62, instability: 0.18, tags: ["pressure", "steam", "low pressure"] },
    { signalType: "charge", intensity: 48, instability: 0.16, tags: ["charge", "grounded", "target:safe_venting"] },
    { signalType: "light", intensity: 42, instability: 0.2, tags: ["light", "charge", "target:42"] },
    { signalType: "route", intensity: 56, instability: 0.12, tags: ["route", "atlas", "target:heat_above_pressure"] },
    { signalType: "kit", intensity: 52, instability: 0.14, tags: ["kit", "rope", "sealant", "lamp"] }
  ],
  gear_stair: [
    { signalType: "pressure", intensity: 68, instability: 0.28, tags: ["pressure", "steam", "high pressure"] },
    { signalType: "charge", intensity: 66, instability: 0.24, tags: ["charge", "buffered", "target:buffered_loop"] },
    { signalType: "light", intensity: 58, instability: 0.24, tags: ["light", "charge", "target:58"] },
    { signalType: "route", intensity: 70, instability: 0.18, tags: ["route", "atlas", "target:pattern_above_charge"] },
    { signalType: "kit", intensity: 64, instability: 0.18, tags: ["kit", "chalk", "lamp", "gloves"] }
  ],
  riser_echo: [
    { signalType: "pressure", intensity: 74, instability: 0.38, tags: ["pressure", "steam", "high pressure"] },
    { signalType: "charge", intensity: 76, instability: 0.34, tags: ["charge", "direct", "target:grounded_return"] },
    { signalType: "light", intensity: 66, instability: 0.32, tags: ["light", "charge", "target:66"] },
    { signalType: "route", intensity: 82, instability: 0.26, tags: ["route", "atlas", "target:light_above_route"] },
    { signalType: "kit", intensity: 72, instability: 0.26, tags: ["kit", "rope", "chalk", "compass"] }
  ]
};

export const CHARGE_PATH_OPTIONS = [
  { id: "safe_venting", label: "Safe Venting" },
  { id: "buffered_loop", label: "Buffered Loop" },
  { id: "grounded_return", label: "Grounded Return" },
  { id: "direct_arc", label: "Direct Arc" }
] as const;

export const ROUTE_SIGNAL_DECODE_OPTIONS = [
  { id: "heat_above_pressure", label: "Heat above pressure" },
  { id: "pattern_above_charge", label: "Pattern above charge" },
  { id: "light_above_route", label: "Light above route" },
  { id: "memory_above_light", label: "Memory above light" }
] as const;

export const KIT_ITEM_OPTIONS = [
  { id: "rope", label: "Rope line" },
  { id: "sealant", label: "Sealant tin" },
  { id: "lamp", label: "Lamp oil" },
  { id: "chalk", label: "Chalk marks" },
  { id: "gloves", label: "Spare gloves" },
  { id: "compass", label: "Compass check" }
] as const;

export const WORKBENCH_PRESETS: WorkbenchPreset[] = [
  {
    id: "safe_venting",
    label: "Safe Venting",
    puzzleType: "charge_routing",
    input: { chargePath: "safe_venting", presetId: "safe_venting" }
  },
  {
    id: "steady_pressure",
    label: "Steady Pressure",
    puzzleType: "pressure_stabilizer",
    input: { valveSetting: 62, presetId: "steady_pressure" }
  },
  {
    id: "sump_kit",
    label: "Sump Kit",
    puzzleType: "kit_packing",
    input: { kitItems: ["rope", "sealant", "lamp"], presetId: "sump_kit" }
  }
];

export const WORKBENCH_AUTOMATION_RULES: WorkbenchAutomationRule[] = [
  {
    id: "high_pressure_safe_venting",
    label: "If High Pressure, apply Safe Venting",
    condition: "Route signal includes high pressure or unstable pressure drift.",
    puzzleType: "pressure_stabilizer",
    minMastery: 2,
    presetId: "steady_pressure",
    enabled: true
  },
  {
    id: "charge_grounding",
    label: "If Charge is noisy, apply Safe Venting",
    condition: "Route signal includes charge and mastery is trained.",
    puzzleType: "charge_routing",
    minMastery: 2,
    presetId: "safe_venting",
    enabled: true
  }
];

export const WORKBENCH_MEMORY_CHOICES: Record<
  WorkbenchMemoryChoiceId,
  { label: string; description: string }
> = {
  steady_hands: {
    label: "Remembered Hands",
    description: "First Fixer routine work runs faster, and future stability rewards start slightly stronger."
  },
  atlas_listener: {
    label: "Remembered Light",
    description: "Light reroutes cleaner in the next cycle, and decode previews reveal Atlas silhouettes earlier."
  },
  route_tailor: {
    label: "Remembered Route",
    description: "Known route setup trims launch cost and route duration, with stronger future route-quality rewards."
  }
};
