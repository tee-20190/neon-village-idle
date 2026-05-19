import {
  advanceGame,
  completeMajorExpedition,
  createEmptyRouteCompletions,
  createInitialGameState,
  equipGearwellItem,
  getRates,
  pressureAssistBiomassToParts,
  upgradePumphouseValve
} from "./core";
import { PRESTIGE_REQUIREMENTS } from "./balance";
import {
  getLightSoftCapPrestigePreview,
  type LightSoftCapPrestigePreview
} from "./lightSoftCap";
import type { GameState } from "./types";

export const B4A_ESCAPE_PROBE_LIGHT_AMOUNTS = [
  200_000_000,
  480_000_000,
  500_000_000
] as const;

export const B4A_ESCAPE_COUNTERFACTUAL_NAME =
  "soft-cap routeMemory reward disabled";
export const B4A_ESCAPE_PASS_METRIC =
  "effective Light/sec after five simulated post-reset minutes";
export const B4A_ESCAPE_RUN2_METRIC_AT_MS = 5 * 60 * 1000;

export type B4aPumphouseBranch = "valve-upgraded" | "pressure-assisted-press";

export interface B4aEscapeProofRun {
  readonly probeRawLight: number;
  readonly branch: B4aPumphouseBranch;
  readonly counterfactualName: typeof B4A_ESCAPE_COUNTERFACTUAL_NAME;
  readonly passMetric: typeof B4A_ESCAPE_PASS_METRIC;
  readonly preview: LightSoftCapPrestigePreview;
  readonly routeMemoryAfterReset: number;
  readonly counterfactualRouteMemoryAfterReset: number;
  readonly run2Metric: number;
  readonly counterfactualRun2Metric: number;
  readonly improved: boolean;
}

export interface B4aEscapeProofReport {
  readonly passMetric: typeof B4A_ESCAPE_PASS_METRIC;
  readonly counterfactualName: typeof B4A_ESCAPE_COUNTERFACTUAL_NAME;
  readonly runs: B4aEscapeProofRun[];
  readonly passes: boolean;
}

export function runB4aSoftCapEscapeProofLadder({
  branch = "valve-upgraded",
  equipmentInstanceId = 6
}: {
  readonly branch?: B4aPumphouseBranch;
  readonly equipmentInstanceId?: number | null;
} = {}): B4aEscapeProofReport {
  const runs = B4A_ESCAPE_PROBE_LIGHT_AMOUNTS.map((probeRawLight) =>
    runB4aEscapeProofProbe({
      probeRawLight,
      branch,
      equipmentInstanceId
    })
  );

  return {
    passMetric: B4A_ESCAPE_PASS_METRIC,
    counterfactualName: B4A_ESCAPE_COUNTERFACTUAL_NAME,
    runs,
    passes: runs.every((run) => run.improved)
  };
}

export function runB4aEscapeProofProbe({
  probeRawLight,
  branch,
  equipmentInstanceId
}: {
  readonly probeRawLight: number;
  readonly branch: B4aPumphouseBranch;
  readonly equipmentInstanceId: number | null;
}): B4aEscapeProofRun {
  const staged = makeB4aProbeState({
    probeRawLight,
    branch,
    equipmentInstanceId
  });
  const preview = getLightSoftCapPrestigePreview(staged);
  const postReset = completeMajorExpedition(staged);
  const counterfactualPostReset = completeMajorExpeditionWithSoftCapRewardDisabled(
    staged,
    preview.projectedReward
  );
  const run2Metric = measureFixedTimestampEffectiveLight(postReset);
  const counterfactualRun2Metric = measureFixedTimestampEffectiveLight(
    counterfactualPostReset
  );

  return {
    probeRawLight,
    branch,
    counterfactualName: B4A_ESCAPE_COUNTERFACTUAL_NAME,
    passMetric: B4A_ESCAPE_PASS_METRIC,
    preview,
    routeMemoryAfterReset: postReset.resources.routeMemory,
    counterfactualRouteMemoryAfterReset:
      counterfactualPostReset.resources.routeMemory,
    run2Metric,
    counterfactualRun2Metric,
    improved: run2Metric > counterfactualRun2Metric
  };
}

export function makeB4aProbeState({
  probeRawLight,
  branch,
  equipmentInstanceId
}: {
  readonly probeRawLight: number;
  readonly branch: B4aPumphouseBranch;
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
    works: {
      ...base.works,
      surfaces: {
        ...base.works.surfaces,
        pumphouse: { unlocked: true }
      },
      pumphouse: {
        ...base.works.pumphouse,
        unlocked: true,
        lastPressureSource: "B4a staged Steam branch"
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

  if (branch === "valve-upgraded") {
    state = upgradePumphouseValve(state);
  } else {
    const pressed = pressureAssistBiomassToParts(state, 2);
    state = {
      ...pressed,
      resources: {
        ...pressed.resources,
        biomass: probeRawLight
      }
    };
  }

  return state;
}

function completeMajorExpeditionWithSoftCapRewardDisabled(
  state: GameState,
  projectedSoftCapReward: number
): GameState {
  const completed = completeMajorExpedition(state);
  return {
    ...completed,
    resources: {
      ...completed.resources,
      routeMemory: Math.max(
        0,
        completed.resources.routeMemory - projectedSoftCapReward
      )
    }
  };
}

function measureFixedTimestampEffectiveLight(state: GameState): number {
  const advanced = advanceGame(state, B4A_ESCAPE_RUN2_METRIC_AT_MS);
  return getRates(advanced).biomassPerSecond;
}
