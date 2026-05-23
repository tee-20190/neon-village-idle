import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
  applyLoadoutFrame,
  ascend,
  buildProject,
  buyPerk,
  buyUpgrade,
  canAscend,
  canBuildProject,
  canBuyUpgrade,
  canStartRoute,
  defaultRng,
  dismissTitle,
  dispatchFixer,
  effectiveModsForFixer,
  equipmentLabel,
  equipItem,
  equipRig,
  initialState,
  manualWork,
  rigBoostFor,
  routeDurationMs,
  saveLoadoutFrame,
  setRecipeAllocation,
  startRoute,
  tick,
  toggleAutoRefinery,
  toggleAutoRoutes,
  toggleRecipe,
  upgradeCost
} from "../src/reimagined/sim/engine";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  JOB_ORDER,
  JOBS,
  PROJECT_ORDER,
  RECIPES,
  RIGS,
  ROUTE_ORDER,
  ROUTES,
  UPGRADES
} from "../src/reimagined/sim/content";
import type { GameState, JobDef, Resources, RouteDef } from "../src/reimagined/sim/types";

interface Profile {
  readonly id: string;
  readonly label: string;
  readonly clickEveryMs: number | null;
  readonly targetFixers: number;
  readonly refineryAllocation: number;
  readonly maxMs: number;
}

interface Milestone {
  readonly id: string;
  readonly label: string;
  readonly atMs: number;
  readonly clicks: number;
  readonly cycle: number;
  readonly resources: Resources;
  readonly detail?: string;
}

interface ProfileReport {
  readonly profile: Profile;
  readonly milestones: Milestone[];
  readonly final: {
    readonly atMs: number;
    readonly clicks: number;
    readonly cycle: number;
    readonly ascensions: number;
    readonly resources: Resources;
    readonly routes: Record<string, number>;
    readonly projects: Record<string, boolean>;
  };
  readonly missing: string[];
}

const STEP_MS = 500;
const OUTPUT_DIR = resolve(process.cwd(), "test-results/first-cycle-proof/latest");

const PROFILES: Profile[] = [
  {
    id: "idle-leaning",
    label: "Idle leaning",
    clickEveryMs: 12_000,
    targetFixers: 2,
    refineryAllocation: 0.2,
    maxMs: 75 * 60_000
  },
  {
    id: "moderate-active",
    label: "Moderate active",
    clickEveryMs: 4_000,
    targetFixers: 3,
    refineryAllocation: 0.2,
    maxMs: 75 * 60_000
  },
  {
    id: "spam-active",
    label: "Spam active",
    clickEveryMs: 500,
    targetFixers: 3,
    refineryAllocation: 0.2,
    maxMs: 75 * 60_000
  }
];

const REQUIRED_MILESTONES = [
  "first-hire",
  "refinery-unlocked",
  "refinery-enabled",
  "first-route-affordable",
  "first-route-dispatched",
  "first-route-returned",
  "first-project",
  "first-light",
  "first-charge",
  "major-expedition-ready",
  "first-ascend",
  "cycle-2-first-hire",
  "cycle-2-first-route-returned"
] as const;

async function main() {
  const reports = PROFILES.map(runProfile);
  await mkdir(OUTPUT_DIR, { recursive: true });
  await writeFile(
    resolve(OUTPUT_DIR, "report.json"),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), reports }, null, 2)}\n`
  );
  const summary = makeSummary(reports);
  await writeFile(resolve(OUTPUT_DIR, "summary.md"), summary);
  console.log(summary);
}

function runProfile(profile: Profile): ProfileReport {
  let state = dismissTitle(initialState());
  const rng = defaultRng(seedFor(profile.id));
  const milestones: Milestone[] = [];
  const seen = new Set<string>();
  let clicks = 0;
  let nextClickAt = profile.clickEveryMs ?? Number.POSITIVE_INFINITY;
  let cycle2Started = false;
  let cycle2StartRoutes = 0;
  let finalMs = profile.maxMs;

  const mark = (id: string, label: string, atMs: number, detail?: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    milestones.push({
      id,
      label,
      atMs,
      clicks,
      cycle: state.cycle,
      resources: { ...state.r },
      detail
    });
  };

  mark("entered-works", "Entered The Works", 0);

  for (let elapsed = 0; elapsed <= profile.maxMs; elapsed += STEP_MS) {
    while (elapsed >= nextClickAt) {
      state = manualWork(state);
      clicks += 1;
      nextClickAt += profile.clickEveryMs ?? Number.POSITIVE_INFINITY;
    }

    state = performPlayerActions(state, profile, elapsed, mark);
    state = tick(state, STEP_MS, rng);
    state = performPlayerActions(state, profile, elapsed + STEP_MS, mark);

    observeMilestones(state, elapsed + STEP_MS, clicks, mark);

    if (!cycle2Started && state.ascension.count >= 1) {
      cycle2Started = true;
      cycle2StartRoutes = state.lifetime.routes;
    }

    if (
      cycle2Started &&
      !seen.has("cycle-2-first-route-returned") &&
      state.lifetime.routes > cycle2StartRoutes
    ) {
      mark(
        "cycle-2-first-route-returned",
        "Cycle 2 first route returned",
        elapsed + STEP_MS,
        `${state.lifetime.routes - cycle2StartRoutes} route since expedition`
      );
    }

    if (seen.has("cycle-2-first-route-returned")) {
      finalMs = elapsed + STEP_MS;
      break;
    }
  }

  const missing = REQUIRED_MILESTONES.filter((id) => !seen.has(id));
  return {
    profile,
    milestones,
    final: {
      atMs: finalMs,
      clicks,
      cycle: state.cycle,
      ascensions: state.ascension.count,
      resources: { ...state.r },
      routes: { ...state.completedRoutes },
      projects: { ...state.projects }
    },
    missing
  };
}

function performPlayerActions(
  state: GameState,
  profile: Profile,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
): GameState {
  let next = state;

  next = buyEarlyUpgrades(next, profile, elapsed, mark);
  next = manageRefinery(next, profile, elapsed, mark);
  next = manageRoutes(next, elapsed, mark);
  next = manageAscension(next, elapsed, mark);
  next = manageProjects(next, elapsed, mark);
  next = manageEquipment(next, elapsed, mark);
  next = manageAutomation(next);
  next = dispatchIdleFixers(next);

  return next;
}

function buyEarlyUpgrades(
  state: GameState,
  profile: Profile,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
): GameState {
  let next = state;
  while (next.fixers.length < profile.targetFixers && canBuyUpgrade(next, "fixer_slot")) {
    const before = next.fixers.length;
    next = buyUpgrade(next, "fixer_slot");
    if (next.fixers.length > before) {
      mark("first-hire", "First extra Fixer hired", elapsed, `${next.fixers.length} fixers`);
    } else {
      break;
    }
  }

  const optionalIds = [
    "hand_crank",
    "scrap_mult",
    "power_yield",
    "duration_cut",
    "route_speed",
    "route_payload",
    "charge_rate"
  ];
  for (const id of optionalIds) {
    if (!canBuyUpgrade(next, id)) continue;
    if (next.ascension.count === 0 && isPreAscensionLightSpend(next, id)) {
      continue;
    }
    if (wouldBlockImmediateRoute(next, id)) continue;
    next = buyUpgrade(next, id);
  }
  return next;
}

function isPreAscensionLightSpend(state: GameState, upgradeId: string): boolean {
  const upgrade = UPGRADES[upgradeId];
  return Boolean(upgrade && upgrade.costResource === "light" && state.ascension.count === 0);
}

function wouldBlockImmediateRoute(state: GameState, upgradeId: string): boolean {
  if (state.lifetime.routes > 0) return false;
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade) return false;
  const cost = routeCost("sump_dive");
  const costResource = upgrade.costResource;
  const upgradeCostValue = upgradeCost(state, upgradeId);
  const after = {
    ...state.r,
    [costResource]: state.r[costResource] - upgradeCostValue
  };
  return (
    after.scrap >= (cost.scrap ?? 0) &&
    after.power >= (cost.power ?? 0)
  ) === false;
}

function manageRefinery(
  state: GameState,
  profile: Profile,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
): GameState {
  let next = state;
  const scrapLine = RECIPES.scrap_to_power;
  if (
    scrapLine &&
    next.lifetime.routes > 0 &&
    next.r[scrapLine.unlockResource ?? "scrap"] >= scrapLine.unlockAmount
  ) {
    mark("refinery-unlocked", "Refinery unlocked", elapsed);
    if (!next.refinery.scrap_to_power.enabled) {
      next = setRecipeAllocation(next, "scrap_to_power", profile.refineryAllocation);
      next = toggleRecipe(next, "scrap_to_power");
      mark(
        "refinery-enabled",
        "Scrap to Power enabled",
        elapsed,
        `${Math.round(profile.refineryAllocation * 100)}% allocation`
      );
    }
  }

  const lightLine = RECIPES.power_to_light;
  if (
    lightLine &&
    next.r.power >= lightLine.unlockAmount &&
    next.lifetime.routes > 0 &&
    !next.refinery.power_to_light.enabled
  ) {
    next = setRecipeAllocation(next, "power_to_light", 0.45);
    next = toggleRecipe(next, "power_to_light");
  }

  return next;
}

function manageRoutes(
  state: GameState,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
): GameState {
  let next = state;
  if (canStartRoute(next, "sump_dive")) {
    mark("first-route-affordable", "First route affordable", elapsed);
  }
  if (next.activeRoute) return next;

  const route = pickBestRoute(next);
  if (!route) return next;
  const beforeRoutes = next.lifetime.routes;
  next = startRoute(next, route.id);
  if (next.activeRoute?.routeId === "sump_dive" && beforeRoutes === 0) {
    mark(
      "first-route-dispatched",
      "First route dispatched",
      elapsed,
      `${route.label}, ${formatDuration(routeDurationMs(next, route))}`
    );
  }
  return next;
}

function manageProjects(
  state: GameState,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
): GameState {
  let next = state;
  for (const projectId of PROJECT_ORDER) {
    if (next.ascension.count === 0 && !isFirstCycleProofProject(projectId)) {
      continue;
    }
    if (!canBuildProject(next, projectId)) continue;
    next = buildProject(next, projectId);
    mark("first-project", "First Workshop project built", elapsed, projectId);
  }
  return next;
}

function isFirstCycleProofProject(projectId: string): boolean {
  return projectId === "pumphouse_clock" || projectId === "coil_ledger";
}

function manageEquipment(
  state: GameState,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
): GameState {
  let next = state;
  const fixer = next.fixers[0];
  if (fixer && next.inventory.length > 0) {
    const eq = next.inventory[0];
    const before = effectiveModsForFixer(next, fixer);
    next = equipItem(next, fixer.id, eq.id);
    const afterFixer = next.fixers.find((f) => f.id === fixer.id) ?? fixer;
    const after = effectiveModsForFixer(next, afterFixer);
    mark(
      "first-gear-equipped",
      "First gear equipped",
      elapsed,
      `${equipmentLabel(eq)}: ${compareModLine(before, after)}`
    );
    next = saveLoadoutFrame(next, "A", fixer.id);
    next = applyLoadoutFrame(next, "A", fixer.id);
  }

  const coilBasket = "coilBasket";
  if (
    next.rigs.inventoryIds.includes(coilBasket) &&
    next.rigs.equipped.press !== coilBasket
  ) {
    const before = rigBoostFor(next);
    const beforeGearStair = routeDurationMs(next, ROUTES.gear_stair);
    next = equipRig(next, coilBasket);
    const after = rigBoostFor(next);
    const afterGearStair = routeDurationMs(next, ROUTES.gear_stair);
    mark(
      "first-rig-equipped",
      "First route rig equipped",
      elapsed,
      `${RIGS.coilBasket.label}: ${compareRigLine(before, after, beforeGearStair, afterGearStair)}`
    );
  }
  return next;
}

function compareModLine(
  before: ReturnType<typeof effectiveModsForFixer>,
  after: ReturnType<typeof effectiveModsForFixer>
): string {
  const parts = [
    compareNumber("scrap", before.scrapMult, after.scrapMult, "x"),
    compareNumber("power", before.powerMult, after.powerMult, "x"),
    compareNumber("drop", before.dropMult, after.dropMult, "x"),
    compareNumber("duration", before.durationMult, after.durationMult, "x"),
    compareNumber("idle power", before.idlePower, after.idlePower, "+")
  ].filter(Boolean);
  return parts.length ? parts.join("; ") : "no immediate stat change";
}

function compareRigLine(
  before: ReturnType<typeof rigBoostFor>,
  after: ReturnType<typeof rigBoostFor>,
  beforeGearStair: number,
  afterGearStair: number
): string {
  const parts = [
    compareNumber("light", before.lightRate, after.lightRate, "+"),
    compareNumber("salvage", before.salvageYield, after.salvageYield, "+"),
    compareNumber("charge", before.chargeYield, after.chargeYield, "+"),
    beforeGearStair !== afterGearStair
      ? `Gear Stair ${formatDuration(beforeGearStair)} -> ${formatDuration(afterGearStair)}`
      : null
  ].filter(Boolean);
  return parts.length ? parts.join("; ") : "no immediate stat change";
}

function compareNumber(
  label: string,
  before: number,
  after: number,
  prefix: "x" | "+"
): string | null {
  if (Math.abs(after - before) < 0.005) return null;
  const fmtVal = (value: number) =>
    prefix === "x" ? `x${value.toFixed(2)}` : `+${value.toFixed(2)}`;
  return `${label} ${fmtVal(before)} -> ${fmtVal(after)}`;
}

function manageAutomation(state: GameState): GameState {
  let next = state;
  if (next.projects.pumphouse_clock && !next.automation.autoRefinery) {
    next = toggleAutoRefinery(next);
  }
  if (next.projects.coil_ledger && !next.automation.autoRoutes) {
    next = toggleAutoRoutes(next);
  }
  return next;
}

function dispatchIdleFixers(state: GameState): GameState {
  let next = state;
  for (const fixer of next.fixers) {
    if (fixer.jobMsRemaining > 0) continue;
    const job = pickBestJob(next);
    if (!job) continue;
    next = dispatchFixer(next, fixer.id, job.id);
  }
  return next;
}

function manageAscension(
  state: GameState,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
): GameState {
  let next = state;
  if (canAscend(next)) {
    mark(
      "major-expedition-ready",
      "Major Expedition ready",
      elapsed,
      `requires ${ASCEND_CHARGE_THRESHOLD} Charge, ${ASCEND_HEIGHT_THRESHOLD} Height, ${ASCEND_INSIGHT_THRESHOLD} Insight`
    );
    next = ascend(next);
    mark("first-ascend", "First Major Expedition completed", elapsed, `${next.r.cogs} Cogs banked`);
  }

  if (next.ascension.count >= 1) {
    for (const perkId of ["scrap_bonus", "power_bonus"] as const) {
      next = buyPerk(next, perkId);
    }
  }

  return next;
}

function observeMilestones(
  state: GameState,
  elapsed: number,
  clicks: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void
) {
  void clicks;
  if ((state.completedRoutes.sump_dive ?? 0) > 0) {
    mark("first-route-returned", "First route returned", elapsed, "Sump Salvage Dive");
  }
  if (state.r.light > 0) mark("first-light", "First Light made", elapsed);
  if (state.r.charge > 0) mark("first-charge", "First Charge made", elapsed);
  if (state.ascension.count >= 1 && state.fixers.length >= 2) {
    mark("cycle-2-first-hire", "Cycle 2 first extra Fixer hired", elapsed);
  }
}

function pickBestJob(state: GameState): JobDef | null {
  for (let i = JOB_ORDER.length - 1; i >= 0; i -= 1) {
    const job = JOBS[JOB_ORDER[i]];
    if (!job) continue;
    if (job.unlockResource && state.r[job.unlockResource] < job.unlockAmount) continue;
    return job;
  }
  return null;
}

function pickBestRoute(state: GameState): RouteDef | null {
  for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
    const route = ROUTES[ROUTE_ORDER[i]];
    if (route && canStartRoute(state, route.id)) return route;
  }
  return null;
}

function routeCost(routeId: string): Partial<Resources> {
  return ROUTES[routeId]?.cost ?? {};
}

function seedFor(id: string): number {
  let seed = 0;
  for (const char of id) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  return seed;
}

function makeSummary(reports: ProfileReport[]): string {
  const lines = [
    "# First-Cycle Proof Summary",
    "",
    `Generated: ${new Date().toISOString()}`,
    `Output: ${OUTPUT_DIR}`,
    "",
    "## Milestones",
    "",
    "| Profile | Milestone | Time | Clicks | Cycle | Detail |",
    "|---|---|---:|---:|---:|---|"
  ];

  for (const report of reports) {
    for (const milestone of report.milestones) {
      lines.push(
        `| ${report.profile.label} | ${milestone.label} | ${formatDuration(milestone.atMs)} | ${milestone.clicks} | ${milestone.cycle} | ${milestone.detail ?? ""} |`
      );
    }
  }

  lines.push("", "## Missing", "");
  for (const report of reports) {
    lines.push(
      `- ${report.profile.label}: ${
        report.missing.length ? report.missing.join(", ") : "none"
      }`
    );
  }

  lines.push("", "## Final State", "");
  lines.push("| Profile | Time | Clicks | Cycle | Ascensions | Scrap | Power | Light | Charge | Height | Insight |");
  lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const report of reports) {
    const r = report.final.resources;
    lines.push(
      `| ${report.profile.label} | ${formatDuration(report.final.atMs)} | ${report.final.clicks} | ${report.final.cycle} | ${report.final.ascensions} | ${round(r.scrap)} | ${round(r.power)} | ${round(r.light)} | ${round(r.charge)} | ${round(r.height)} | ${round(r.insight)} |`
    );
  }

  return `${lines.join("\n")}\n`;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const total = Math.floor(ms / 1000);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function round(value: number): string {
  return (Math.round(value * 10) / 10).toString();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
