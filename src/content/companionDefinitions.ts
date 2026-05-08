import { COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS } from "./companionDiscoveryWeights";
import type {
  CompanionAffinity,
  CompanionCodexTierId,
  CompanionDefId,
  GameState,
  ModifierChannel
} from "../sim/types";

export interface CompanionDefinition {
  id: CompanionDefId;
  name: string;
  affinity: CompanionAffinity;
  passiveChannel: ModifierChannel;
  passiveValue: number;
  discoveryWeight: number;
  initials: string;
  flavor: string;
}

export interface CompanionDiscoveryTableEntry {
  definition: CompanionDefinition;
  weight: number;
}

export interface CompanionCodexTierDefinition {
  id: CompanionCodexTierId;
  threshold: number;
  bonusValue: number;
  label: string;
}

export const COMPANION_CODEX_TIERS = [
  { id: "tier_25", threshold: 0.25, bonusValue: 2, label: "25%" },
  { id: "tier_50", threshold: 0.5, bonusValue: 2, label: "50%" },
  { id: "tier_75", threshold: 0.75, bonusValue: 2, label: "75%" },
  { id: "tier_100", threshold: 1, bonusValue: 2, label: "100%" }
] as const satisfies readonly CompanionCodexTierDefinition[];

const STARTER_COMPANION_DEFINITIONS = [
  {
    id: "companion.rowan_sprout",
    name: "Rowan Sprout",
    affinity: "glowhouse",
    passiveChannel: "route_yield",
    passiveValue: 1.5,
    discoveryWeight: 1,
    initials: "RS",
    flavor: "A leaf-bright visitor that keeps returning to warm rows."
  },
  {
    id: "companion.dock_mote",
    name: "Dock Mote",
    affinity: "dock",
    passiveChannel: "route_duration",
    passiveValue: 1.5,
    discoveryWeight: 1,
    initials: "DM",
    flavor: "A quiet spark that waits where crews tie off their route line."
  },
  {
    id: "companion.cinder_wisp",
    name: "Cinder Wisp",
    affinity: "solder_nook",
    passiveChannel: "supply_refund_chance",
    passiveValue: 1.5,
    discoveryWeight: 1,
    initials: "CW",
    flavor: "A benchside glow that remembers which tins still have use."
  },
  {
    id: "companion.margin_glint",
    name: "Margin Glint",
    affinity: "archive",
    passiveChannel: "rare_evidence_chance",
    passiveValue: 1.5,
    discoveryWeight: 1,
    initials: "MG",
    flavor: "A paper-thin light that settles beside annotated maps."
  }
] as const satisfies readonly CompanionDefinition[];

const COMPANION_DEFINITION_MAP = new Map<CompanionDefId, CompanionDefinition>(
  STARTER_COMPANION_DEFINITIONS.map((definition) => [definition.id, definition])
);

export function getAllCompanionDefinitions(): CompanionDefinition[] {
  return [...STARTER_COMPANION_DEFINITIONS];
}

export function getCompanionDefinition(
  id: CompanionDefId
): CompanionDefinition | undefined {
  return COMPANION_DEFINITION_MAP.get(id);
}

export function getCompanionDiscoveryTable(
  state: GameState
): CompanionDiscoveryTableEntry[] {
  const affinityMultipliers = getAffinityMultipliers(state);
  return getAllCompanionDefinitions().map((definition) => ({
    definition,
    weight:
      definition.discoveryWeight *
      (affinityMultipliers[definition.affinity] ?? 1)
  }));
}

export function getCompanionCodexTierStatus(state: GameState): Array<
  CompanionCodexTierDefinition & {
    unlocked: boolean;
    claimed: boolean;
  }
> {
  const total = getAllCompanionDefinitions().length;
  const discovered = new Set(
    state.companions.discoveredDefs.filter((defId) =>
      Boolean(getCompanionDefinition(defId))
    )
  ).size;
  const ratio = total > 0 ? discovered / total : 0;

  return COMPANION_CODEX_TIERS.map((tier) => ({
    ...tier,
    unlocked: ratio >= tier.threshold,
    claimed: state.companions.codex.claimedTierIds.includes(tier.id)
  }));
}

function getAffinityMultipliers(
  state: GameState
): Record<CompanionAffinity, number> {
  const multipliers: Record<CompanionAffinity, number> = {
    glowhouse: 1,
    dock: 1,
    solder_nook: 1,
    archive: 1,
    gate: 1
  };

  for (const placeholder of COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS) {
    const active =
      placeholder.source.type === "primer"
        ? state.prestige.memoryPrimer.purchasedUpgradeIds.includes(
            placeholder.source.id
          )
        : state.prestige.signalArchive.completedConditionIds.includes(
            placeholder.source.id
          );
    if (active) {
      multipliers[placeholder.affinity] *= placeholder.weight;
    }
  }

  return multipliers;
}
