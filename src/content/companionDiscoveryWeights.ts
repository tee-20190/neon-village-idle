import type { RainlineConditionId, RouteMemoryUpgradeId } from "../sim/types";

export type CompanionDiscoveryPlaceholderSource =
  | {
      readonly type: "primer";
      readonly id: RouteMemoryUpgradeId;
    }
  | {
      readonly type: "condition";
      readonly id: RainlineConditionId;
    };

export type CompanionDiscoveryAffinity =
  | "glowhouse"
  | "dock"
  | "solder_nook"
  | "archive"
  | "gate";

export interface CompanionDiscoveryWeightPlaceholder {
  readonly source: CompanionDiscoveryPlaceholderSource;
  readonly affinity: CompanionDiscoveryAffinity;
  readonly weight: number;
  readonly note: string;
}

export const SLICE_0_11B_COMPANION_DISCOVERY_WEIGHTS = [
  {
    source: { type: "primer", id: "skylight_seed_cache" },
    affinity: "glowhouse",
    weight: 1.08,
    note: "Future Glowhouse companion tables can favor seed-cache memory."
  },
  {
    source: { type: "primer", id: "dockhand_return_drill" },
    affinity: "dock",
    weight: 1.08,
    note: "Future dock/plaza companion tables can favor practiced return cadence."
  },
  {
    source: { type: "primer", id: "solder_label_habit" },
    affinity: "solder_nook",
    weight: 1.06,
    note: "Future Solder Nook companion tables can favor labeled work habits."
  },
  {
    source: { type: "primer", id: "archive_margin_codes" },
    affinity: "archive",
    weight: 1.08,
    note: "Future archive companion tables can favor margin-code literacy."
  },
  {
    source: { type: "primer", id: "rainline_postcard_routine" },
    affinity: "dock",
    weight: 1.06,
    note: "Future dock companion tables can favor postcard routine evidence."
  },
  {
    source: { type: "condition", id: "primer_fog" },
    affinity: "glowhouse",
    weight: 1.04,
    note: "Future companion discovery can react to mastered primer-fog routes."
  },
  {
    source: { type: "condition", id: "seal_weight" },
    affinity: "gate",
    weight: 1.04,
    note: "Future companion discovery can react to mastered seal-weight routes."
  }
] as const satisfies readonly CompanionDiscoveryWeightPlaceholder[];
