import {
  advanceGame,
  calculateRouteMemoryReward,
  completeMajorExpedition,
  createEmptyRouteCompletions,
  createInitialGameState,
  equipGearwellItem,
  upgradePumphouseValve
} from "./core";
import { PRESTIGE_REQUIREMENTS } from "./balance";
import {
  getChargeProjection,
  type ChargeProjection
} from "./lightSoftCap";
import { deserializeGame, serializeGame } from "./save";
import type { ChargeSpendMode, GameState } from "./types";

export const B4B_CHARGE_PROBE_LIGHT_AMOUNTS = [
  200_000_000,
  480_000_000,
  500_000_000
] as const;

export const B4B_CHARGE_COUNTERFACTUAL_NAME =
  "bank-vs-spend branch inverted";
export const B4B_CHARGE_PASS_METRIC =
  "routeMemory per minute over the first ten simulated post-reset minutes";
export const B4B_CHARGE_RUN2_METRIC_WINDOW_MS = 10 * 60 * 1000;

export interface B4bChargeInterlockRun {
  readonly probeRawLight: number;
  readonly branch: ChargeSpendMode;
  readonly counterfactualBranch: ChargeSpendMode;
  readonly counterfactualName: typeof B4B_CHARGE_COUNTERFACTUAL_NAME;
  readonly passMetric: typeof B4B_CHARGE_PASS_METRIC;
  readonly chargeProjection: ChargeProjection;
  readonly counterfactualChargeProjection: ChargeProjection;
  readonly routeMemoryReward: number;
  readonly counterfactualRouteMemoryReward: number;
  readonly chargeAfterRun1: number;
  readonly chargeAfterRun1RoundTrip: number;
  readonly chargePlanAfterRun1RoundTrip: ChargeSpendMode;
  readonly run2Metric: number;
  readonly counterfactualRun2Metric: number;
  readonly improved: boolean;
}

export interface B4bChargeInterlockReport {
  readonly passMetric: typeof B4B_CHARGE_PASS_METRIC;
  readonly counterfactualName: typeof B4B_CHARGE_COUNTERFACTUAL_NAME;
  readonly runs: B4bChargeInterlockRun[];
  readonly passes: boolean;
}

export function runB4bChargeInterlockLadder({
  branch = "route_memory_catalyst",
  equipmentInstanceId = 6
}: {
  readonly branch?: ChargeSpendMode;
  readonly equipmentInstanceId?: number | null;
} = {}): B4bChargeInterlockReport {
  const runs = B4B_CHARGE_PROBE_LIGHT_AMOUNTS.map((probeRawLight) =>
    runB4bChargeInterlockProbe({
      probeRawLight,
      branch,
      equipmentInstanceId
    })
  );

  return {
    passMetric: B4B_CHARGE_PASS_METRIC,
    counterfactualName: B4B_CHARGE_COUNTERFACTUAL_NAME,
    runs,
    passes: runs.every((run) => run.improved)
  };
}

export function runB4bChargeInterlockProbe({
  probeRawLight,
  branch,
  equipmentInstanceId
}: {
  readonly probeRawLight: number;
  readonly branch: ChargeSpendMode;
  readonly equipmentInstanceId: number | null;
}): B4bChargeInterlockRun {
  const staged = makeB4bChargeProbeState({
    probeRawLight,
    branch,
    equipmentInstanceId
  });
  const counterfactualBranch = invertChargeBranch(branch);
  const counterfactualStaged = {
    ...staged,
    chargePlan: {
      spendMode: counterfactualBranch
    }
  };

  const chargeProjection = getChargeProjection(staged);
  const counterfactualChargeProjection = getChargeProjection(counterfactualStaged);
  const routeMemoryReward = calculateRouteMemoryReward(staged);
  const counterfactualRouteMemoryReward =
    calculateRouteMemoryReward(counterfactualStaged);
  const postReset = completeMajorExpedition(staged);
  const counterfactualPostReset = completeMajorExpedition(counterfactualStaged);
  const postResetRoundTrip = roundTripGame(postReset);
  const counterfactualPostResetRoundTrip = roundTripGame(counterfactualPostReset);
  const run2Metric = measurePostResetRouteMemoryPerMinute(postResetRoundTrip);
  const counterfactualRun2Metric = measurePostResetRouteMemoryPerMinute(
    counterfactualPostResetRoundTrip
  );

  return {
    probeRawLight,
    branch,
    counterfactualBranch,
    counterfactualName: B4B_CHARGE_COUNTERFACTUAL_NAME,
    passMetric: B4B_CHARGE_PASS_METRIC,
    chargeProjection,
    counterfactualChargeProjection,
    routeMemoryReward,
    counterfactualRouteMemoryReward,
    chargeAfterRun1: postReset.resources.charge,
    chargeAfterRun1RoundTrip: postResetRoundTrip.resources.charge,
    chargePlanAfterRun1RoundTrip: postResetRoundTrip.chargePlan.spendMode,
    run2Metric,
    counterfactualRun2Metric,
    improved: run2Metric > counterfactualRun2Metric
  };
}

export function makeB4bChargeProbeState({
  probeRawLight,
  branch,
  equipmentInstanceId
}: {
  readonly probeRawLight: number;
  readonly branch: ChargeSpendMode;
  readonly equipmentInstanceId: number | null;
}): GameState {
  const base = createInitialGameState(0);
  let state: GameState = {
    ...base,
    resources: {
      ...base.resources,
      biomass: probeRawLight,
      steam: 10
    },
    chargePlan: {
      spendMode: branch
    },
    works: {
      ...base.works,
      surfaces: {
        ...base.works.surfaces,
        pumphouse: { unlocked: true }
      },
      pumphouse: {
        ...base.works.pumphouse,
        unlocked: true,
        lastPressureSource: "B4b staged Steam branch"
      }
    },
    prestige: {
      ...base.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };

  if (equipmentInstanceId !== null) {
    state = equipGearwellItem(state, equipmentInstanceId);
  }

  return upgradePumphouseValve(state);
}

function invertChargeBranch(branch: ChargeSpendMode): ChargeSpendMode {
  return branch === "bank" ? "route_memory_catalyst" : "bank";
}

function roundTripGame(state: GameState): GameState {
  return deserializeGame(serializeGame(state, state.totalElapsedMs), state.totalElapsedMs);
}

function measurePostResetRouteMemoryPerMinute(state: GameState): number {
  const advanced = advanceGame(state, B4B_CHARGE_RUN2_METRIC_WINDOW_MS);
  return advanced.resources.routeMemory / (B4B_CHARGE_RUN2_METRIC_WINDOW_MS / 60_000);
}
