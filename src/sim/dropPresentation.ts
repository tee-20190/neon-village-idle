import {
  getDropDefinition,
  getSetDefinition
} from "../content/dropDefinitions";
import { ROUTES } from "./balance";
import type {
  DropInstance,
  DropSlot,
  ModifierChannel
} from "./types";
import { formatEffectiveModifierLabel } from "./progressionModifiers";

export const DROP_SLOT_LABELS: Record<DropSlot, string> = {
  lens: "Lens",
  kit: "Kit",
  charm: "Charm"
};

export interface DropPresentationCopy {
  title: string;
  revealBody: string;
  detailLine: string;
  returnNote: string;
  rarityLabel: string;
  slotLabel: string;
  originName: string;
  setName: string;
  modifierLabel: string;
}

export function getDropPresentationCopy(
  instance: DropInstance
): DropPresentationCopy | null {
  const definition = getDropDefinition(instance.defId);
  if (!definition) return null;

  const set = definition.setMembership
    ? getSetDefinition(definition.setMembership)
    : undefined;
  const rarityLabel = titleCase(instance.rolledRarity);
  const slotLabel = DROP_SLOT_LABELS[definition.slot];
  const route = instance.acquiredRoute ? ROUTES[instance.acquiredRoute] : null;
  const originName = route?.name ?? "Unknown route";
  const setName = set?.name ?? "Unsorted";
  const modifierLabel = formatDropModifierLabel(
    definition.modifierChannel,
    instance.rolledModifierValue
  );

  return {
    title: definition.name,
    rarityLabel,
    slotLabel,
    originName,
    setName,
    modifierLabel,
    revealBody: `${originName} crew brought back a ${rarityLabel.toLowerCase()} ${slotLabel.toLowerCase()} from the rainline workbench.`,
    detailLine: `${setName} set / ${modifierLabel}`,
    returnNote: `Route find: ${definition.name} - ${rarityLabel} ${slotLabel}, ${modifierLabel}, ${setName}.`
  };
}

export function formatDropModifierLabel(
  channel: ModifierChannel,
  value: number
): string {
  return formatEffectiveModifierLabel(channel, value);
}

function titleCase(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
