import {
  aboveAdd,
  aboveFormat,
  aboveFromString,
  addAboveResourcePatch,
  canAffordAboveCost,
  payAboveCost,
  serializeAboveResources,
  wrapResourcesAsAbove,
  type AboveResources
} from "./aboveNumbers";
import type { GameState, ResourceId } from "./types";

export interface AboveEngineSpikeRow {
  id: string;
  label: string;
  status: "locked" | "pass" | "fail";
  detail: string;
}

export interface AboveEngineSpikeReport {
  prerequisitesMet: boolean;
  passed: boolean;
  title: string;
  summary: string;
  rows: AboveEngineSpikeRow[];
  nextAction: string;
}

const PROOF_SCALE = aboveFromString("1e420");
const PROOF_COST: Partial<Record<ResourceId, ReturnType<typeof aboveFromString>>> = {
  scrap: aboveFromString("2.5e419"),
  power: aboveFromString("5e418"),
  light: aboveFromString("7.5e417"),
  charge: aboveFromString("4e417")
};
const PROOF_REWARD: Partial<Record<ResourceId, ReturnType<typeof aboveFromString>>> = {
  height: aboveFromString("3.2e420"),
  insight: aboveFromString("9e418"),
  cogs: aboveFromString("1.5e409")
};

export function isAboveEnginePrerequisiteMet(state: GameState): boolean {
  return state.watershed.count > 0;
}

export function aboveEngineSpikeReport(state: GameState): AboveEngineSpikeReport {
  const prerequisitesMet = isAboveEnginePrerequisiteMet(state);
  if (!prerequisitesMet) {
    return {
      prerequisitesMet,
      passed: false,
      title: "Above Engine proof locked",
      summary: "Above-scale resources stay behind the first Watershed so the current number economy remains stable.",
      rows: [
        {
          id: "watershed",
          label: "Prerequisite",
          status: "locked",
          detail: "Hold one Watershed before Echo-scale resource math can be trusted."
        }
      ],
      nextAction: "File Watershed proof first."
    };
  }

  const startingResources = seedProofResources(wrapResourcesAsAbove(state.r));
  const canPay = canAffordAboveCost(startingResources, PROOF_COST);
  const afterCost = canPay ? payAboveCost(startingResources, PROOF_COST) : startingResources;
  const afterReward = addAboveResourcePatch(afterCost, PROOF_REWARD);
  const payload = JSON.stringify({
    kind: "above-engine-spike",
    resources: serializeAboveResources(afterReward)
  });
  const rows: AboveEngineSpikeRow[] = [
    {
      id: "resource-wrapper",
      label: "Resource wrapper",
      status: allResourcesFinite(afterReward) ? "pass" : "fail",
      detail: `Proof resources format beyond JS number range: ${aboveFormat(afterReward.height)} Height.`
    },
    {
      id: "cost-reward",
      label: "Cost and reward",
      status: canPay ? "pass" : "fail",
      detail: canPay
        ? "Synthetic Above route paid a huge launch cost and applied a huge reward without Infinity."
        : "Synthetic Above route could not pay its proof cost."
    },
    {
      id: "save-payload",
      label: "Save payload",
      status: payload.includes("Infinity") || payload.includes("NaN") ? "fail" : "pass",
      detail: "Serialized proof payload stores mantissa/exponent pairs instead of overflowing JSON numbers."
    }
  ];
  const passed = rows.every((row) => row.status === "pass");
  return {
    prerequisitesMet,
    passed,
    title: passed ? "Above Engine proof passed" : "Above Engine proof failed",
    summary: passed
      ? "The post-Watershed spike can model Echo-scale costs, rewards, formatting, and save export without numeric overflow."
      : "The post-Watershed spike found an overflow or affordability failure.",
    rows,
    nextAction: passed
      ? "Echoes can move from locked concept to a narrow implemented reward in the next slice."
      : "Keep Echoes locked until the failed proof row is fixed."
  };
}

function seedProofResources(resources: AboveResources): AboveResources {
  return {
    ...resources,
    scrap: aboveAdd(resources.scrap, PROOF_SCALE),
    power: aboveAdd(resources.power, aboveFromString("1e419")),
    light: aboveAdd(resources.light, aboveFromString("1e418")),
    charge: aboveAdd(resources.charge, aboveFromString("1e418"))
  };
}

function allResourcesFinite(resources: AboveResources): boolean {
  return Object.values(resources).every((value) => {
    try {
      return Number.isFinite(value.mantissa) && Number.isFinite(value.exponent);
    } catch {
      return false;
    }
  });
}
