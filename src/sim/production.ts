import {
  BASE_BIOMASS_PER_PART,
  BASE_BIOMASS_PER_SECOND,
  BASE_PARTS_PER_SUPPLY,
  BIOMASS_PER_PART_DISCOUNT_PER_LEVEL,
  BLUEPRINT_BONUS_PER_BLUEPRINT,
  GREENHOUSE_GROWTH_BONUS_PER_LEVEL,
  LANTERN_GATE_BEACON_SPEED_BONUS,
  MIN_BIOMASS_PER_PART,
  PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER,
  ROUTE_MEMORY_BONUS_PER_MEMORY,
  UPGRADE_DEFS
} from "./balance";
import {
  getDockhandReturnDrillSpeedBonus,
  getRainTickIndexSpeedBonus,
  getWatershedGenerationMultiplier,
  getLanternRecallSpeedBonus,
  getRememberedRowsBiomassMultiplier,
  getSkylightSeedCacheBiomassMultiplier
} from "./majorExpedition";
import { getGearwellEquipmentBiomassMultiplier } from "./gearwellEquipment";
import { isVillageProjectCompleted } from "./projects";
import {
  getSignalArchiveExpeditionSpeedBonus,
  hasActiveRainlineCondition
} from "./signalArchive";
import {
  canAffordCosts,
  cloneState,
  markFirstOnboardingAction,
  roundState,
  spendCosts
} from "./state";
import { formatResourceAmount } from "../ui/format";
import type { GameState, UpgradeId } from "./types";

export function getRates(state: GameState) {
  const memoryPrimerSpeedBonus = getLanternRecallSpeedBonus(state);
  const rememberedRowsBiomassMultiplier =
    getRememberedRowsBiomassMultiplier(state);
  const skylightSeedCacheBiomassMultiplier =
    getSkylightSeedCacheBiomassMultiplier(state);
  const memoryMultiplier =
    (1 +
      state.resources.routeMemory * ROUTE_MEMORY_BONUS_PER_MEMORY +
      state.resources.blueprints * BLUEPRINT_BONUS_PER_BLUEPRINT) *
    getWatershedGenerationMultiplier(state);
  const glowhouseProjectMultiplier = isVillageProjectCompleted(
    state,
    "patch-glowhouse-skylights"
  )
    ? PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER
    : 1;
  const beaconSpeedBonus = isVillageProjectCompleted(
    state,
    "rig-lantern-gate-beacon"
  ) && !hasActiveRainlineCondition(state, "no_beacon_run")
    ? LANTERN_GATE_BEACON_SPEED_BONUS
    : 0;
  const greenhouseBiomassPerSecond =
    BASE_BIOMASS_PER_SECOND +
    state.upgrades.better_grow_lights * GREENHOUSE_GROWTH_BONUS_PER_LEVEL;
  const biomassPerPart = Math.max(
    MIN_BIOMASS_PER_PART,
    BASE_BIOMASS_PER_PART -
      state.upgrades.recycled_tooling * BIOMASS_PER_PART_DISCOUNT_PER_LEVEL
  );
  const droneMultiplier = 1 + state.upgrades.drone_packing * 0.18;
  return {
    biomassPerSecond:
      greenhouseBiomassPerSecond *
      memoryMultiplier *
      glowhouseProjectMultiplier *
      rememberedRowsBiomassMultiplier *
      skylightSeedCacheBiomassMultiplier *
      getGearwellEquipmentBiomassMultiplier(state),
    biomassPerPart,
    partsPerSupply: BASE_PARTS_PER_SUPPLY,
    expeditionMultiplier: droneMultiplier * memoryMultiplier,
    expeditionSpeedMultiplier:
      1 +
      state.upgrades.village_routing_terminal * 0.12 +
      beaconSpeedBonus +
      memoryPrimerSpeedBonus +
      getDockhandReturnDrillSpeedBonus(state) +
      getRainTickIndexSpeedBonus(state) +
      getSignalArchiveExpeditionSpeedBonus(state)
  };
}

export function getUpgradeCost(state: GameState, upgradeId: UpgradeId) {
  const definition = UPGRADE_DEFS[upgradeId];
  const level = state.upgrades[upgradeId];
  return definition.baseCosts.map((cost) => ({
    resource: cost.resource,
    amount: Math.ceil(cost.amount * definition.costGrowth ** level)
  }));
}

export function getUpgradeEffectPreview(
  state: GameState,
  upgradeId: UpgradeId
): {
  current: string;
  next: string;
} {
  const level = state.upgrades[upgradeId];

  switch (upgradeId) {
    case "better_grow_lights":
      return {
        current: `+${level} biomass/sec`,
        next: `+${level + 1} biomass/sec`
      };
    case "recycled_tooling": {
      const nextBiomassPerPart = Math.max(
        MIN_BIOMASS_PER_PART,
        BASE_BIOMASS_PER_PART -
          (level + 1) * BIOMASS_PER_PART_DISCOUNT_PER_LEVEL
      );
      return {
        current: `${getRates(state).biomassPerPart} biomass per part`,
        next: `${nextBiomassPerPart} biomass per part`
      };
    }
    case "drone_packing":
      return {
        current: `×${(1 + level * 0.18).toFixed(2)} expedition rewards`,
        next: `×${(1 + (level + 1) * 0.18).toFixed(2)} expedition rewards`
      };
    case "village_routing_terminal":
      return {
        current: `+${Math.round(level * 12)}% expedition speed`,
        next: `+${Math.round((level + 1) * 12)}% expedition speed`
      };
  }
}

export function canBuyUpgrade(state: GameState, upgradeId: UpgradeId): boolean {
  return canAffordCosts(state.resources, getUpgradeCost(state, upgradeId));
}

export function buyUpgrade(state: GameState, upgradeId: UpgradeId): GameState {
  if (!canBuyUpgrade(state, upgradeId)) return state;

  const next = cloneState(state);
  const cost = getUpgradeCost(next, upgradeId);
  spendCosts(next.resources, cost);
  next.upgrades[upgradeId] += 1;
  next.notifications = [
    `${UPGRADE_DEFS[upgradeId].displayName} upgraded to level ${next.upgrades[upgradeId]}.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function getMaxBiomassToPartsBatches(state: GameState): number {
  return Math.max(
    0,
    Math.floor(state.resources.biomass / getRates(state).biomassPerPart)
  );
}

export function getMaxPartsToSuppliesBatches(state: GameState): number {
  return Math.max(
    0,
    Math.floor(state.resources.parts / getRates(state).partsPerSupply)
  );
}

export function convertBiomassToParts(
  state: GameState,
  batches = 1
): GameState {
  const biomassPerPart = getRates(state).biomassPerPart;
  const batchCount = Math.max(
    0,
    Math.min(Math.floor(batches), getMaxBiomassToPartsBatches(state))
  );
  if (batchCount <= 0) return state;

  const next = cloneState(state);
  markFirstOnboardingAction(next, "workshop");
  const spend = biomassPerPart * batchCount;
  next.resources.biomass -= spend;
  next.resources.parts += batchCount;
  next.notifications = [
    `Workshop pressed ${formatResourceAmount(
      "biomass",
      spend
    )} biomass into ${formatResourceAmount("parts", batchCount)} part${
      batchCount === 1 ? "" : "s"
    }.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function convertPartsToSupplies(
  state: GameState,
  batches = 1
): GameState {
  const partsPerSupply = getRates(state).partsPerSupply;
  const batchCount = Math.max(
    0,
    Math.min(Math.floor(batches), getMaxPartsToSuppliesBatches(state))
  );
  if (batchCount <= 0) return state;

  const next = cloneState(state);
  const spend = partsPerSupply * batchCount;
  next.resources.parts -= spend;
  next.resources.supplies += batchCount;
  next.notifications = [
    `Workshop packed ${formatResourceAmount(
      "parts",
      spend
    )} parts into ${formatResourceAmount("supplies", batchCount)} suppl${
      batchCount === 1 ? "y" : "ies"
    }.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}
