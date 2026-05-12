import {
  getCompanionDefinition,
  type CompanionDefinition
} from "../content/companionDefinitions";
import { ROUTES } from "./balance";
import type {
  CompanionInstance,
  ModifierChannel
} from "./types";

export interface CompanionPresentationCopy {
  readonly revealTitle: string;
  readonly revealBody: string;
  readonly revealDetail: string;
  readonly selectedBody: string;
  readonly selectedDetail: string;
  readonly rosterDetail: string;
  readonly displayedDetail: string;
}

export interface CompanionCodexCopy {
  readonly title: string;
  readonly detail: string;
}

export const COMPANION_SURFACE_COPY = {
  statusLabel: "TEXT-ONLY SURFACE",
  lockedTitle: "Habitat quiet",
  lockedBody:
    "Remembered Rows opens this habitat after the village learns to keep its old routes warm.",
  emptySlotTitle: "Open perch",
  emptySlotDetail: "Select a companion from the roster to warm this spot.",
  emptyRoster: "No remembered visitor has settled here yet.",
  noSelection: "Select a companion to inspect its route memory."
} as const;

const HABITAT_LABELS = {
  glowhouse: "Glowhouse habitat",
  plaza: "Commons Plaza habitat"
} as const satisfies Record<CompanionDefinition["habitat"], string>;

const RESERVED_CHANNEL_LABELS: Partial<Record<ModifierChannel, string>> = {
  rare_evidence_chance: "reserved evidence note",
  major_expedition_prep: "reserved departure note"
};

export function getCompanionPresentationCopy(
  instance: CompanionInstance,
  displayedSlotIndex: number | null
): CompanionPresentationCopy | null {
  const definition = getCompanionDefinition(instance.defId);
  if (!definition) return null;

  const originName = getOriginName(instance);
  const habitatLabel = HABITAT_LABELS[definition.habitat];
  const modifierLabel = formatModifierLabel(
    definition.passiveChannel,
    definition.passiveValue
  );
  const bondLabel = `bond level ${instance.bondLevel}`;
  const slotLabel =
    displayedSlotIndex === null
      ? "not displayed"
      : `displayed in slot ${displayedSlotIndex + 1}`;

  return {
    revealTitle: `${definition.name} found the warm path back`,
    revealBody: `${originName} left a remembered visitor for the ${habitatLabel}.`,
    revealDetail: `${modifierLabel} / ${bondLabel}`,
    selectedBody: definition.flavor,
    selectedDetail: `${habitatLabel} / ${originName} / ${modifierLabel} / ${bondLabel} / ${slotLabel}`,
    rosterDetail: `${habitatLabel} / ${bondLabel}`,
    displayedDetail: `${modifierLabel} / ${bondLabel}`
  };
}

export function getCompanionCodexCopy(
  definition: CompanionDefinition,
  instance: CompanionInstance | null
): CompanionCodexCopy {
  if (!instance) {
    return {
      title: "Undiscovered",
      detail: `${HABITAT_LABELS[definition.habitat]} trace waiting.`
    };
  }

  return {
    title: definition.name,
    detail: `${HABITAT_LABELS[definition.habitat]} / bond level ${instance.bondLevel}`
  };
}

export function getCompanionHabitatLabel(
  habitat: CompanionDefinition["habitat"]
): string {
  return HABITAT_LABELS[habitat];
}

export function formatCompanionModifierLabel(
  channel: ModifierChannel,
  value: number
): string {
  return formatModifierLabel(channel, value);
}

function getOriginName(instance: CompanionInstance): string {
  return instance.discoveredFromRoute
    ? ROUTES[instance.discoveredFromRoute].name
    : "Rainline Commons";
}

function formatModifierLabel(channel: ModifierChannel, value: number): string {
  const reservedLabel = RESERVED_CHANNEL_LABELS[channel];
  if (reservedLabel) {
    return `${reservedLabel} (reserved, no active effect)`;
  }

  return `+${formatModifier(value)} ${channel.replaceAll("_", " ")}`;
}

function formatModifier(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
}
