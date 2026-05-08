import { COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS } from "./companionDiscoveryWeights";
import type {
  CompanionAffinity,
  CompanionCodexTierId,
  CompanionDefId,
  CompanionHabitatId,
  GameState,
  ModifierChannel,
  RouteId
} from "../sim/types";

export interface CompanionDefinition {
  id: CompanionDefId;
  name: string;
  affinity: CompanionAffinity;
  passiveChannel: ModifierChannel;
  passiveValue: number;
  discoveryWeight: number;
  habitat: CompanionHabitatId;
  paletteKey: string;
  futureSpriteId: string;
  routeAffinities: readonly RouteId[];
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
    passiveValue: 3,
    discoveryWeight: 1,
    habitat: "glowhouse",
    paletteKey: "leafline",
    futureSpriteId: "companion.rowan_sprout.sprite",
    routeAffinities: [
      "market_alley_ruins",
      "sump_orchard_walkway",
      "mirror_lane_underpass"
    ],
    initials: "RS",
    flavor: "A leaf-bright visitor that keeps returning to warm rows."
  },
  {
    id: "companion.dock_mote",
    name: "Dock Mote",
    affinity: "dock",
    passiveChannel: "route_duration",
    passiveValue: 3,
    discoveryWeight: 1,
    habitat: "plaza",
    paletteKey: "docklight",
    futureSpriteId: "companion.dock_mote.sprite",
    routeAffinities: [
      "canal_relay_rooftops",
      "north_pump_causeway",
      "flooded_server_farm"
    ],
    initials: "DM",
    flavor: "A quiet spark that waits where crews tie off their route line."
  },
  {
    id: "companion.cinder_wisp",
    name: "Cinder Wisp",
    affinity: "solder_nook",
    passiveChannel: "supply_refund_chance",
    passiveValue: 3,
    discoveryWeight: 1,
    habitat: "plaza",
    paletteKey: "cinder",
    futureSpriteId: "companion.cinder_wisp.sprite",
    routeAffinities: [
      "neon_drain_switchyard",
      "blackout_market_roofs",
      "civic_pumpworks_gallery"
    ],
    initials: "CW",
    flavor: "A benchside glow that remembers which tins still have use."
  },
  {
    id: "companion.margin_glint",
    name: "Margin Glint",
    affinity: "archive",
    passiveChannel: "rare_evidence_chance",
    passiveValue: 2,
    discoveryWeight: 1,
    habitat: "plaza",
    paletteKey: "margin",
    futureSpriteId: "companion.margin_glint.sprite",
    routeAffinities: [
      "old_arcology_door",
      "aqueduct_signal_spine",
      "lamplit_ticket_hall"
    ],
    initials: "MG",
    flavor: "A paper-thin light that settles beside annotated maps."
  },
  {
    id: "companion.gate_cricket",
    name: "Gate Cricket",
    affinity: "gate",
    passiveChannel: "major_expedition_prep",
    passiveValue: 2,
    discoveryWeight: 0.95,
    habitat: "plaza",
    paletteKey: "gateamber",
    futureSpriteId: "companion.gate_cricket.sprite",
    routeAffinities: [
      "old_arcology_door",
      "signal_lantern_causeway",
      "stormglass_transit_yard"
    ],
    initials: "GC",
    flavor: "A small metronome chirp that keeps departure checks honest."
  },
  {
    id: "companion.rain_pocket",
    name: "Rain Pocket",
    affinity: "dock",
    passiveChannel: "condition_tolerance",
    passiveValue: 2,
    discoveryWeight: 0.95,
    habitat: "plaza",
    paletteKey: "rainblue",
    futureSpriteId: "companion.rain_pocket.sprite",
    routeAffinities: [
      "flooded_server_farm",
      "dripline_observatory_steps",
      "kettle_bridge_service"
    ],
    initials: "RP",
    flavor: "A stitched shimmer that seems to know when the rain will turn."
  },
  {
    id: "companion.skylight_pip",
    name: "Skylight Pip",
    affinity: "glowhouse",
    passiveChannel: "route_yield",
    passiveValue: 2,
    discoveryWeight: 0.9,
    habitat: "glowhouse",
    paletteKey: "skylight",
    futureSpriteId: "companion.skylight_pip.sprite",
    routeAffinities: [
      "canal_relay_rooftops",
      "sump_orchard_walkway",
      "dripline_observatory_steps"
    ],
    initials: "SP",
    flavor: "A glassy seed of light that leans toward repaired skylights."
  },
  {
    id: "companion.brass_button",
    name: "Brass Button",
    affinity: "solder_nook",
    passiveChannel: "supply_refund_chance",
    passiveValue: 2,
    discoveryWeight: 0.9,
    habitat: "plaza",
    paletteKey: "brass",
    futureSpriteId: "companion.brass_button.sprite",
    routeAffinities: [
      "market_alley_ruins",
      "blackout_market_roofs",
      "lamplit_ticket_hall"
    ],
    initials: "BB",
    flavor: "A round little helper that rolls spare fasteners back to the bench."
  },
  {
    id: "companion.archive_minnow",
    name: "Archive Minnow",
    affinity: "archive",
    passiveChannel: "rare_evidence_chance",
    passiveValue: 2,
    discoveryWeight: 0.9,
    habitat: "plaza",
    paletteKey: "archivegreen",
    futureSpriteId: "companion.archive_minnow.sprite",
    routeAffinities: [
      "aqueduct_signal_spine",
      "civic_pumpworks_gallery",
      "north_pump_causeway"
    ],
    initials: "AM",
    flavor: "A quick silver dash that slips between labels and ledgers."
  },
  {
    id: "companion.lantern_coil",
    name: "Lantern Coil",
    affinity: "gate",
    passiveChannel: "route_duration",
    passiveValue: 2,
    discoveryWeight: 0.9,
    habitat: "plaza",
    paletteKey: "lantern",
    futureSpriteId: "companion.lantern_coil.sprite",
    routeAffinities: [
      "signal_lantern_causeway",
      "stormglass_transit_yard",
      "old_arcology_door"
    ],
    initials: "LC",
    flavor: "A wound ribbon of light that hums when the gate line is clean."
  },
  {
    id: "companion.mudprint_fern",
    name: "Mudprint Fern",
    affinity: "glowhouse",
    passiveChannel: "condition_tolerance",
    passiveValue: 2,
    discoveryWeight: 0.85,
    habitat: "glowhouse",
    paletteKey: "mudfern",
    futureSpriteId: "companion.mudprint_fern.sprite",
    routeAffinities: [
      "mirror_lane_underpass",
      "sump_orchard_walkway",
      "kettle_bridge_service"
    ],
    initials: "MF",
    flavor: "A damp little frond that keeps track of where boots sank deepest."
  },
  {
    id: "companion.ticket_spark",
    name: "Ticket Spark",
    affinity: "archive",
    passiveChannel: "major_expedition_prep",
    passiveValue: 2,
    discoveryWeight: 0.85,
    habitat: "plaza",
    paletteKey: "ticket",
    futureSpriteId: "companion.ticket_spark.sprite",
    routeAffinities: [
      "lamplit_ticket_hall",
      "stormglass_transit_yard",
      "aqueduct_signal_spine"
    ],
    initials: "TS",
    flavor: "A stub-sized glimmer that files departure signs before they fade."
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
  state: GameState,
  routeId?: RouteId
): CompanionDiscoveryTableEntry[] {
  const affinityMultipliers = getAffinityMultipliers(state);
  return getAllCompanionDefinitions().map((definition) => ({
    definition,
    weight:
      definition.discoveryWeight *
      (affinityMultipliers[definition.affinity] ?? 1) *
      getRouteAffinityMultiplier(definition, routeId)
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

function getRouteAffinityMultiplier(
  definition: CompanionDefinition,
  routeId: RouteId | undefined
): number {
  if (!routeId) return 1;
  return definition.routeAffinities.includes(routeId) ? 1.35 : 1;
}
