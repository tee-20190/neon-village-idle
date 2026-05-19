import {
  BASE_BIOMASS_PER_SECOND,
  BLUEPRINT_BONUS_PER_BLUEPRINT,
  GREENHOUSE_GROWTH_BONUS_PER_LEVEL,
  MEMORY_PRIMER_EFFECTS,
  PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER,
  ROUTE_MEMORY_BONUS_PER_MEMORY,
  WATERSHED_CONFIG
} from "./balance";
import { getGearwellEquipmentBiomassMultiplier } from "./gearwellEquipment";
import { isVillageProjectCompleted } from "./projects";
import type { ChargeSpendMode, GameState, RouteMemoryUpgradeId } from "./types";

export const LIGHT_SOFT_CAP_THRESHOLD = 50_000_000;
export const LIGHT_SOFT_STORAGE_LIMIT = LIGHT_SOFT_CAP_THRESHOLD * 10;
export const LIGHT_SOFT_CAP_EXCESS_FACTOR = 0.375;
export const LIGHT_PRESTIGE_ESCAPE_PROJECTION_WINDOW_MS = 15 * 60 * 1000;
export const CHARGE_STORAGE_LIMIT = 1_000;
export const CHARGE_ROUTE_MEMORY_CATALYST_SPEND_FRACTION = 0.5;
export const CHARGE_ROUTE_MEMORY_CATALYST_MULTIPLIER_PER_CHARGE = 0.015;
export const CHARGE_ROUTE_MEMORY_CATALYST_MULTIPLIER_CAP = 0.5;

export interface LightSoftCapPrestigePreview {
  readonly etaMs: number | null;
  readonly projectedReward: number;
  readonly equipmentMultiplier: number;
  readonly pumphouseBranchSignal: number;
  readonly softCapPressure: number;
  readonly rawAmount: number;
  readonly effectiveAmount: number;
  readonly rawPerSecond: number;
  readonly effectivePerSecond: number;
  readonly penaltyFraction: number;
}

export interface LightSoftCapPrestigePreviewOptions {
  readonly rewardEnabled?: boolean;
}

export interface ChargeProjectionOptions {
  readonly mintEnabled?: boolean;
  readonly spendMode?: ChargeSpendMode;
}

export interface ChargeProjection {
  readonly projectedMint: number;
  readonly spendMode: ChargeSpendMode;
  readonly catalystChargeSpent: number;
  readonly retainedChargeAfterReset: number;
  readonly routeMemoryRewardMultiplier: number;
  readonly softCapPressure: number;
  readonly penaltyFraction: number;
  readonly equipmentMultiplier: number;
  readonly pumphouseBranchSignal: number;
}

export interface LightSoftCapView {
  readonly rawAmount: number;
  readonly effectiveAmount: number;
  readonly threshold: number;
  readonly penaltyFraction: number;
  readonly penaltyPercent: number;
  readonly rawPerSecond: number;
  readonly effectivePerSecond: number;
  readonly rawToEffectiveMultiplier: number;
  readonly status: "below-threshold" | "soft-capped";
  readonly timeToNextPrestige: number | null;
}

export function getEffectiveLightAmount(rawAmount: number): number {
  const safeRawAmount = sanitizeLightValue(rawAmount);
  if (safeRawAmount <= LIGHT_SOFT_CAP_THRESHOLD) return safeRawAmount;

  const excess = safeRawAmount - LIGHT_SOFT_CAP_THRESHOLD;
  return LIGHT_SOFT_CAP_THRESHOLD + excess * LIGHT_SOFT_CAP_EXCESS_FACTOR;
}

export function getLightSoftCapPenaltyFraction(rawAmount: number): number {
  const safeRawAmount = sanitizeLightValue(rawAmount);
  if (safeRawAmount <= 0) return 0;
  const effectiveAmount = getEffectiveLightAmount(safeRawAmount);
  return Math.max(0, Math.min(1, 1 - effectiveAmount / safeRawAmount));
}

export function getEffectiveLightRate(
  rawPerSecond: number,
  rawAmount: number
): number {
  const safeRawRate = sanitizeLightValue(rawPerSecond);
  const safeRawAmount = sanitizeLightValue(rawAmount);
  if (safeRawAmount <= LIGHT_SOFT_CAP_THRESHOLD) return safeRawRate;

  return safeRawRate * (getEffectiveLightAmount(safeRawAmount) / safeRawAmount);
}

export function getLightSoftCapView({
  rawAmount,
  rawPerSecond
}: {
  readonly rawAmount: number;
  readonly rawPerSecond: number;
}): LightSoftCapView {
  const safeRawAmount = sanitizeLightValue(rawAmount);
  const safeRawRate = sanitizeLightValue(rawPerSecond);
  const effectiveAmount = getEffectiveLightAmount(safeRawAmount);
  const effectivePerSecond = getEffectiveLightRate(safeRawRate, safeRawAmount);
  const penaltyFraction = getLightSoftCapPenaltyFraction(safeRawAmount);

  return {
    rawAmount: safeRawAmount,
    effectiveAmount,
    threshold: LIGHT_SOFT_CAP_THRESHOLD,
    penaltyFraction,
    penaltyPercent: Math.round(penaltyFraction * 100),
    rawPerSecond: safeRawRate,
    effectivePerSecond,
    rawToEffectiveMultiplier:
      safeRawAmount > 0 ? effectiveAmount / safeRawAmount : 1,
    status:
      safeRawAmount > LIGHT_SOFT_CAP_THRESHOLD
        ? "soft-capped"
        : "below-threshold",
    timeToNextPrestige: getLightSoftCapPrestigeEtaMs({
      rawAmount: safeRawAmount,
      rawPerSecond: safeRawRate
    })
  };
}

export function getLightSoftCapPrestigePreview(
  state: GameState,
  options: LightSoftCapPrestigePreviewOptions = {}
): LightSoftCapPrestigePreview {
  const rawPerSecond = getProjectedRawLightPerSecond(state);
  const view = getLightSoftCapView({
    rawAmount: state.resources.biomass,
    rawPerSecond
  });
  const equipmentMultiplier = getGearwellEquipmentBiomassMultiplier(state);
  const pumphouseBranchSignal = getPumphouseBranchSignal(state);
  const softCapPressure = getLightSoftCapPressure(view.rawAmount);
  const rewardEnabled = options.rewardEnabled ?? true;

  return {
    etaMs: getLightSoftCapPrestigeEtaMs({
      rawAmount: view.rawAmount,
      rawPerSecond,
      pumphouseBranchSignal
    }),
    projectedReward:
      rewardEnabled && view.status === "soft-capped"
        ? getProjectedRouteMemoryReward({
            softCapPressure,
            penaltyFraction: view.penaltyFraction,
            equipmentMultiplier,
            pumphouseBranchSignal
          })
        : 0,
    equipmentMultiplier,
    pumphouseBranchSignal,
    softCapPressure,
    rawAmount: view.rawAmount,
    effectiveAmount: view.effectiveAmount,
    rawPerSecond,
    effectivePerSecond: view.effectivePerSecond,
    penaltyFraction: view.penaltyFraction
  };
}

export function getLightSoftCapPressure(rawAmount: number): number {
  const safeRawAmount = sanitizeLightValue(rawAmount);
  if (safeRawAmount <= LIGHT_SOFT_CAP_THRESHOLD) return 0;
  return Math.max(
    0,
    Math.min(
      1,
      (safeRawAmount - LIGHT_SOFT_CAP_THRESHOLD) /
        (LIGHT_SOFT_STORAGE_LIMIT - LIGHT_SOFT_CAP_THRESHOLD)
    )
  );
}

export function getChargeProjection(
  state: GameState,
  options: ChargeProjectionOptions = {}
): ChargeProjection {
  const view = getLightSoftCapView({
    rawAmount: state.resources.biomass,
    rawPerSecond: 0
  });
  const softCapPressure = getLightSoftCapPressure(view.rawAmount);
  const equipmentMultiplier = getGearwellEquipmentBiomassMultiplier(state);
  const pumphouseBranchSignal = getPumphouseBranchSignal(state);
  const mintEnabled = options.mintEnabled ?? true;
  const spendMode = options.spendMode ?? state.chargePlan.spendMode;
  const currentCharge = sanitizeLightValue(state.resources.charge);
  const projectedMint =
    mintEnabled && view.status === "soft-capped"
      ? Math.min(
          Math.max(0, CHARGE_STORAGE_LIMIT - currentCharge),
          getProjectedChargeMint({
            softCapPressure,
            penaltyFraction: view.penaltyFraction,
            equipmentMultiplier,
            pumphouseBranchSignal
          })
        )
      : 0;
  const chargeAvailableAfterMint = currentCharge + projectedMint;
  const catalystChargeSpent =
    spendMode === "route_memory_catalyst"
      ? Math.min(
          chargeAvailableAfterMint,
          Math.max(
            0,
            Math.floor(
              chargeAvailableAfterMint *
                CHARGE_ROUTE_MEMORY_CATALYST_SPEND_FRACTION
            )
          )
        )
      : 0;
  const routeMemoryRewardMultiplier =
    1 +
    Math.min(
      CHARGE_ROUTE_MEMORY_CATALYST_MULTIPLIER_CAP,
      catalystChargeSpent * CHARGE_ROUTE_MEMORY_CATALYST_MULTIPLIER_PER_CHARGE
    );

  return {
    projectedMint,
    spendMode,
    catalystChargeSpent,
    retainedChargeAfterReset: Math.max(
      0,
      Math.min(CHARGE_STORAGE_LIMIT, chargeAvailableAfterMint - catalystChargeSpent)
    ),
    routeMemoryRewardMultiplier,
    softCapPressure,
    penaltyFraction: view.penaltyFraction,
    equipmentMultiplier,
    pumphouseBranchSignal
  };
}

function getLightSoftCapPrestigeEtaMs({
  rawAmount,
  rawPerSecond,
  pumphouseBranchSignal = 0
}: {
  readonly rawAmount: number;
  readonly rawPerSecond: number;
  readonly pumphouseBranchSignal?: number;
}): number | null {
  const pressure = getLightSoftCapPressure(rawAmount);
  if (pressure <= 0) return null;
  if (sanitizeLightValue(rawAmount) >= LIGHT_SOFT_STORAGE_LIMIT) return 0;

  const rateSignal = Math.max(
    0.25,
    Math.sqrt(sanitizeLightValue(rawPerSecond) / BASE_BIOMASS_PER_SECOND)
  );
  const branchSignal = 1 + Math.max(0, pumphouseBranchSignal) * 0.25;
  return Math.max(
    0,
    Math.round(
      (LIGHT_PRESTIGE_ESCAPE_PROJECTION_WINDOW_MS * (1 - pressure)) /
        (rateSignal * branchSignal)
    )
  );
}

function getProjectedChargeMint({
  softCapPressure,
  penaltyFraction,
  equipmentMultiplier,
  pumphouseBranchSignal
}: {
  readonly softCapPressure: number;
  readonly penaltyFraction: number;
  readonly equipmentMultiplier: number;
  readonly pumphouseBranchSignal: number;
}): number {
  if (softCapPressure <= 0) return 0;

  const pressureMint = 4 + softCapPressure * 36 + penaltyFraction * 16;
  const equipmentBonus = Math.min(
    0.5,
    Math.max(0, equipmentMultiplier - 1) * 0.025
  );
  const pumphouseBonus = Math.min(0.25, Math.max(0, pumphouseBranchSignal) * 0.5);
  return Math.max(
    1,
    Math.floor(pressureMint * (1 + equipmentBonus + pumphouseBonus))
  );
}

function getProjectedRouteMemoryReward({
  softCapPressure,
  penaltyFraction,
  equipmentMultiplier,
  pumphouseBranchSignal
}: {
  readonly softCapPressure: number;
  readonly penaltyFraction: number;
  readonly equipmentMultiplier: number;
  readonly pumphouseBranchSignal: number;
}): number {
  if (softCapPressure <= 0) return 0;

  const pressureReward = 2 + softCapPressure * 18 + penaltyFraction * 10;
  const equipmentBonus = Math.min(
    0.5,
    Math.max(0, equipmentMultiplier - 1) * 0.02
  );
  const pumphouseBonus = Math.min(0.5, Math.max(0, pumphouseBranchSignal) * 0.75);
  return Math.max(
    1,
    Math.floor(pressureReward * (1 + equipmentBonus + pumphouseBonus))
  );
}

function getProjectedRawLightPerSecond(state: GameState): number {
  const greenhouseRate =
    BASE_BIOMASS_PER_SECOND +
    state.upgrades.better_grow_lights * GREENHOUSE_GROWTH_BONUS_PER_LEVEL;
  const routeMemoryMultiplier =
    1 +
    state.resources.routeMemory * ROUTE_MEMORY_BONUS_PER_MEMORY +
    state.resources.blueprints * BLUEPRINT_BONUS_PER_BLUEPRINT;
  const watershedMultiplier =
    1 +
    state.prestige.watershed.lifetimeMarks *
      WATERSHED_CONFIG.generationMultiplierPerLifetimeMark;
  const projectMultiplier = isVillageProjectCompleted(
    state,
    "patch-glowhouse-skylights"
  )
    ? PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER
    : 1;
  const rememberedRowsMultiplier = hasMemoryPrimerUpgrade(
    state,
    "remembered_rows"
  )
    ? MEMORY_PRIMER_EFFECTS.rememberedRowsBiomassMultiplier
    : 1;
  const skylightSeedCacheMultiplier = hasMemoryPrimerUpgrade(
    state,
    "skylight_seed_cache"
  )
    ? MEMORY_PRIMER_EFFECTS.skylightSeedCacheBiomassMultiplier
    : 1;

  return (
    greenhouseRate *
    routeMemoryMultiplier *
    watershedMultiplier *
    projectMultiplier *
    rememberedRowsMultiplier *
    skylightSeedCacheMultiplier *
    getGearwellEquipmentBiomassMultiplier(state)
  );
}

function getPumphouseBranchSignal(state: GameState): number {
  if (!state.works.pumphouse.unlocked) return 0;

  const valveSignal =
    Math.max(0, state.works.pumphouse.pressureValveLevel) * 0.08;
  const bankedSteamSignal =
    Math.min(25, Math.max(0, state.resources.steam)) * 0.004;
  const spentSteamSignal =
    Math.min(25, Math.max(0, state.works.pumphouse.lifetimeSteamSpent)) * 0.006;

  return valveSignal + bankedSteamSignal + spentSteamSignal;
}

function hasMemoryPrimerUpgrade(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): boolean {
  return state.prestige.memoryPrimer.purchasedUpgradeIds.includes(upgradeId);
}

function sanitizeLightValue(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}
