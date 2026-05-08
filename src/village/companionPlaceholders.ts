import { getCompanionDefinition } from "../content/companionDefinitions";
import type { GameState } from "../sim/types";
import type { HubZoneId } from "./hubZones";

export interface CompanionVillagePlaceholder {
  readonly instanceId: number;
  readonly defId: string;
  readonly name: string;
  readonly initials: string;
  readonly paletteKey: string;
  readonly habitat: "glowhouse" | "plaza";
  readonly zoneId: HubZoneId;
  readonly slotIndex: 0 | 1 | 2;
  readonly anchor: { readonly x: number; readonly y: number };
}

export const COMPANION_PLACEHOLDER_ANCHORS = {
  glowhouse: [
    { x: 330, y: 330 },
    { x: 460, y: 316 },
    { x: 590, y: 334 }
  ],
  plaza: [
    { x: 330, y: 402 },
    { x: 458, y: 392 },
    { x: 586, y: 406 }
  ]
} as const;

const HABITAT_ZONE_IDS = {
  glowhouse: "glowhouse-interior",
  plaza: "commons-plaza"
} as const satisfies Record<"glowhouse" | "plaza", HubZoneId>;

export function getCompanionVillagePlaceholders(
  state: GameState
): CompanionVillagePlaceholder[] {
  const usedHabitatAnchors = {
    glowhouse: 0,
    plaza: 0
  };
  const seen = new Set<number>();
  const placeholders: CompanionVillagePlaceholder[] = [];

  state.companions.displayed.forEach((instanceId, slotIndex) => {
    if (instanceId === null || seen.has(instanceId)) return;
    const instance = state.companions.inventory.find(
      (companion) => companion.instanceId === instanceId
    );
    if (!instance) return;
    const definition = getCompanionDefinition(instance.defId);
    if (!definition) return;
    seen.add(instanceId);

    const habitat = definition.habitat;
    const anchorIndex = Math.min(
      usedHabitatAnchors[habitat],
      COMPANION_PLACEHOLDER_ANCHORS[habitat].length - 1
    );
    usedHabitatAnchors[habitat] += 1;

    placeholders.push({
      instanceId,
      defId: definition.id,
      name: definition.name,
      initials: definition.initials,
      paletteKey: definition.paletteKey,
      habitat,
      zoneId: HABITAT_ZONE_IDS[habitat],
      slotIndex: slotIndex as 0 | 1 | 2,
      anchor: COMPANION_PLACEHOLDER_ANCHORS[habitat][anchorIndex]
    });
  });

  return placeholders;
}
