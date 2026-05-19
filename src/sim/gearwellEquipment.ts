import type {
  GameState,
  GearwellEquipmentInstance,
  GearwellEquipmentState
} from "./types";

// Research-only magnitude probe rigs. These are deterministic debug-source items
// for interlock proof review, not ship-balanced economy content or route drops.
export const GEARWELL_PROTOTYPE_SLOT_LABEL = "Workshop rig";

export const GEARWELL_DEBUG_EQUIPMENT: readonly GearwellEquipmentInstance[] = [
  {
    instanceId: 1,
    name: "Sump Pressure Dial",
    slot: "workshop_rig",
    stat: "biomass_output",
    rolledValue: 4,
    acquiredAt: 0,
    source: "debug"
  },
  {
    instanceId: 2,
    name: "Lantern Load Governor",
    slot: "workshop_rig",
    stat: "biomass_output",
    rolledValue: 9,
    acquiredAt: 0,
    source: "debug"
  },
  {
    instanceId: 3,
    name: "Pressure Regulator Cog",
    slot: "workshop_rig",
    stat: "biomass_output",
    rolledValue: 50,
    acquiredAt: 0,
    source: "debug"
  },
  {
    instanceId: 4,
    name: "Counterweight Cradle",
    slot: "workshop_rig",
    stat: "biomass_output",
    rolledValue: 250,
    acquiredAt: 0,
    source: "debug"
  },
  {
    instanceId: 5,
    name: "Resonance Coil Array",
    slot: "workshop_rig",
    stat: "biomass_output",
    rolledValue: 900,
    acquiredAt: 0,
    source: "debug"
  },
  {
    instanceId: 6,
    name: "Slag-Lit Conduit Bus",
    slot: "workshop_rig",
    stat: "biomass_output",
    rolledValue: 2400,
    acquiredAt: 0,
    source: "debug"
  }
] as const;

export interface GearwellEquipmentViewItem {
  readonly instance: GearwellEquipmentInstance;
  readonly equipped: boolean;
  readonly statLabel: string;
  readonly effectLabel: string;
}

export interface GearwellEquipmentView {
  readonly slotLabel: string;
  readonly equippedItem: GearwellEquipmentViewItem | null;
  readonly inventory: GearwellEquipmentViewItem[];
  readonly biomassMultiplier: number;
}

export function getGearwellEquipmentView(
  state: GameState
): GearwellEquipmentView {
  const equippedInstanceId = state.gearwellEquipment.equipped.workshop_rig;
  const inventory = state.gearwellEquipment.inventory.map((instance) =>
    toViewItem(instance, instance.instanceId === equippedInstanceId)
  );

  return {
    slotLabel: GEARWELL_PROTOTYPE_SLOT_LABEL,
    equippedItem:
      inventory.find((item) => item.instance.instanceId === equippedInstanceId) ??
      null,
    inventory,
    biomassMultiplier: getGearwellEquipmentBiomassMultiplier(state)
  };
}

export function equipGearwellItem(
  state: GameState,
  instanceId: number
): GameState {
  const instance = state.gearwellEquipment.inventory.find(
    (item) => item.instanceId === instanceId
  );
  if (!instance || instance.slot !== "workshop_rig") return state;

  return {
    ...state,
    gearwellEquipment: {
      inventory: state.gearwellEquipment.inventory.map((item) => ({ ...item })),
      equipped: {
        ...state.gearwellEquipment.equipped,
        workshop_rig: instanceId
      }
    },
    notifications: [
      `${instance.name} set in the ${GEARWELL_PROTOTYPE_SLOT_LABEL}.`,
      ...state.notifications
    ].slice(0, 8)
  };
}

export function getGearwellEquipmentBiomassMultiplier(
  state: GameState
): number {
  const equippedInstanceId = state.gearwellEquipment.equipped.workshop_rig;
  const equipped = state.gearwellEquipment.inventory.find(
    (item) => item.instanceId === equippedInstanceId
  );
  if (!equipped || equipped.stat !== "biomass_output") return 1;
  return 1 + Math.max(0, equipped.rolledValue) / 100;
}

export function getGearwellEquipmentEffectLabel(
  instance: GearwellEquipmentInstance
): string {
  switch (instance.stat) {
    case "biomass_output":
      return `+${instance.rolledValue}% Light output`;
  }
}

export function normalizeGearwellEquipmentState(
  raw: Partial<GearwellEquipmentState> | undefined
): GearwellEquipmentState {
  const validIds = new Set<number>();
  const inventory = (Array.isArray(raw?.inventory)
    ? raw.inventory
    : GEARWELL_DEBUG_EQUIPMENT
  )
    .map(normalizeGearwellEquipmentInstance)
    .filter((item): item is GearwellEquipmentInstance => Boolean(item));

  const normalizedInventory =
    inventory.length > 0 ? inventory : [...GEARWELL_DEBUG_EQUIPMENT];
  for (const item of normalizedInventory) validIds.add(item.instanceId);

  const equippedId = raw?.equipped?.workshop_rig ?? null;

  return {
    inventory: normalizedInventory,
    equipped: {
      workshop_rig:
        typeof equippedId === "number" && validIds.has(equippedId)
          ? equippedId
          : null
    }
  };
}

function toViewItem(
  instance: GearwellEquipmentInstance,
  equipped: boolean
): GearwellEquipmentViewItem {
  return {
    instance,
    equipped,
    statLabel: "Light output",
    effectLabel: getGearwellEquipmentEffectLabel(instance)
  };
}

function normalizeGearwellEquipmentInstance(
  raw: Partial<GearwellEquipmentInstance>
): GearwellEquipmentInstance | null {
  if (
    typeof raw.instanceId !== "number" ||
    !Number.isFinite(raw.instanceId) ||
    typeof raw.name !== "string" ||
    raw.slot !== "workshop_rig" ||
    raw.stat !== "biomass_output" ||
    typeof raw.rolledValue !== "number" ||
    !Number.isFinite(raw.rolledValue)
  ) {
    return null;
  }

  return {
    instanceId: Math.max(1, Math.floor(raw.instanceId)),
    name: raw.name,
    slot: "workshop_rig",
    stat: "biomass_output",
    rolledValue: Math.max(
      0,
      Math.min(2400, Math.round(raw.rolledValue * 100) / 100)
    ),
    acquiredAt:
      typeof raw.acquiredAt === "number" && Number.isFinite(raw.acquiredAt)
        ? Math.max(0, Math.floor(raw.acquiredAt))
        : 0,
    source: "debug"
  };
}
