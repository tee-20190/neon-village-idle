import {
  applyQaState,
  getNextActionTarget,
  initialState,
  routeDurationMs
} from "./engine";
import { ROUTES, ROUTE_ORDER } from "./content";
import { buildSaveExportBundle } from "./save";
import type { GameState, ResourceId } from "./types";

export interface WtaBalanceProofCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface WtaBalanceProofReport {
  checks: WtaBalanceProofCheck[];
  passed: boolean;
  summary: string;
}

const RESOURCE_IDS: readonly ResourceId[] = [
  "scrap",
  "power",
  "light",
  "charge",
  "height",
  "insight",
  "cogs"
];

export function runWtaBalanceProof(): WtaBalanceProofReport {
  const snapshots: Array<[string, GameState]> = [
    ["fresh", initialState()],
    ["works", applyQaState("works")],
    ["route returned", applyQaState("route-returned")],
    ["ascension ready", applyQaState("ascension-ready")],
    ["post ascension", applyQaState("post-ascension")],
    ["closed beta ready", applyQaState("closed-beta-ready")]
  ];

  const checks: WtaBalanceProofCheck[] = [];
  for (const [label, state] of snapshots) {
    const negativeResources = RESOURCE_IDS.filter((id) => state.r[id] < 0);
    const objective = getNextActionTarget(state);
    const bundle = buildSaveExportBundle(state);
    checks.push({
      id: `${slug(label)}-resources`,
      label: `${label}: no negative resources`,
      passed: negativeResources.length === 0,
      detail:
        negativeResources.length === 0
          ? "All tracked resources are non-negative."
          : `Negative resources: ${negativeResources.join(", ")}.`
    });
    checks.push({
      id: `${slug(label)}-objective`,
      label: `${label}: next action names a repair`,
      passed: objective.text.length > 0 && objective.cta.length > 0,
      detail: `${objective.cta}: ${objective.text}`
    });
    checks.push({
      id: `${slug(label)}-save-export`,
      label: `${label}: save export checksum`,
      passed: /^[0-9a-f]{8}$/.test(bundle.checksum),
      detail: `${bundle.filename} ${bundle.checksum}`
    });
  }

  for (const id of ROUTE_ORDER) {
    const state = applyQaState("closed-beta-ready");
    const route = ROUTES[id];
    const duration = routeDurationMs(state, route);
    checks.push({
      id: `route-${id}-duration`,
      label: `${route.label}: finite route duration`,
      passed: Number.isFinite(duration) && duration >= 4_000,
      detail: `${duration}ms from real routeDurationMs.`
    });
  }

  const passed = checks.every((check) => check.passed);
  return {
    checks,
    passed,
    summary: `${checks.filter((check) => check.passed).length}/${checks.length} deterministic balance/proof checks passed.`
  };
}

export function formatWtaBalanceProofReport(report: WtaBalanceProofReport): string {
  return [
    `What Turns Above balance proof: ${report.summary}`,
    ...report.checks.map((check) =>
      `${check.passed ? "PASS" : "FAIL"} ${check.label} - ${check.detail}`
    )
  ].join("\n");
}

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
