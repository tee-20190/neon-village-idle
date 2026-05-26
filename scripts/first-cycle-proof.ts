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
  getNextActionTarget,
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
import {
  summarizeFirstCycleTelemetry,
  type FirstCycleTelemetryEvent,
  type FirstCycleTelemetrySummary
} from "../src/reimagined/sim/firstCycleTelemetry";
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
  readonly telemetry: {
    readonly events: FirstCycleTelemetryEvent[];
    readonly summary: FirstCycleTelemetrySummary;
  };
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
  const generatedAt = new Date().toISOString();
  await writeFile(
    resolve(OUTPUT_DIR, "report.json"),
    `${JSON.stringify({ generatedAt, reports }, null, 2)}\n`
  );
  await writeFile(
    resolve(OUTPUT_DIR, "telemetry.json"),
    `${JSON.stringify({
      generatedAt,
      proofContract: {
        eventKinds: [
          "objective-transition",
          "route-launch",
          "route-return",
          "idle-window",
          "manual-click",
          "automation-toggle",
          "reset-readiness",
          "ascension-complete"
        ],
        fullGameTarget: "First Major Expedition readiness in 60-120 minutes.",
        prototypeTarget: "Fast local proof may remain prototype-compressed when explicitly labeled."
      },
      profiles: reports.map((report) => ({
        profile: report.profile,
        summary: report.telemetry.summary,
        milestones: report.milestones,
        events: report.telemetry.events
      }))
    }, null, 2)}\n`
  );
  const summary = makeSummary(reports);
  await writeFile(resolve(OUTPUT_DIR, "summary.md"), summary);
  console.log(summary);
}

function runProfile(profile: Profile): ProfileReport {
  let state = dismissTitle(initialState());
  const rng = defaultRng(seedFor(profile.id));
  const milestones: Milestone[] = [];
  const telemetryEvents: FirstCycleTelemetryEvent[] = [];
  const seen = new Set<string>();
  let lastObjectiveKey: string | null = null;
  let clicks = 0;
  let nextClickAt = profile.clickEveryMs ?? Number.POSITIVE_INFINITY;
  let cycle2Started = false;
  let cycle2StartRoutes = 0;
  let finalMs = profile.maxMs;
  let idleWithoutRouteMs = 0;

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

  const record = (event: FirstCycleTelemetryEvent) => {
    telemetryEvents.push(event);
  };

  const observeObjective = (atMs: number) => {
    const objective = getNextActionTarget(state);
    const key = [
      objective.priority,
      objective.panel,
      objective.targetId,
      objective.cta,
      objective.text
    ].join("|");
    if (key === lastObjectiveKey) return;
    lastObjectiveKey = key;
    record({
      kind: "objective-transition",
      atMs,
      cycle: state.cycle,
      detail: `${objective.cta}: ${objective.text}`,
      panel: objective.panel,
      targetId: objective.targetId
    });
  };

  mark("entered-works", "Entered The Works", 0);
  observeObjective(0);

  for (let elapsed = 0; elapsed <= profile.maxMs; elapsed += STEP_MS) {
    while (elapsed >= nextClickAt) {
      state = manualWork(state);
      clicks += 1;
      record({
        kind: "manual-click",
        atMs: elapsed,
        cycle: state.cycle,
        detail: `Hand Crank click ${clicks}`,
        count: clicks,
        resources: {
          scrap: state.manual.lastScrap,
          power: state.manual.lastPower
        }
      });
      nextClickAt += profile.clickEveryMs ?? Number.POSITIVE_INFINITY;
    }

    state = applyPlayerActionsWithTelemetry(state, profile, elapsed, mark, record);
    observeObjective(elapsed);
    if (!state.activeRoute && !canAscend(state)) idleWithoutRouteMs += STEP_MS;
    const beforeTick = state;
    state = tick(state, STEP_MS, rng);
    recordRouteReturn(beforeTick, state, elapsed + STEP_MS, record);
    recordRouteLaunch(beforeTick, state, elapsed + STEP_MS, record);
    observeObjective(elapsed + STEP_MS);
    state = applyPlayerActionsWithTelemetry(state, profile, elapsed + STEP_MS, mark, record);
    observeObjective(elapsed + STEP_MS);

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
  const telemetrySummary = summarizeFirstCycleTelemetry(telemetryEvents, idleWithoutRouteMs);
  return {
    profile,
    milestones,
    telemetry: {
      events: telemetryEvents,
      summary: telemetrySummary
    },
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

function applyPlayerActionsWithTelemetry(
  state: GameState,
  profile: Profile,
  elapsed: number,
  mark: (id: string, label: string, atMs: number, detail?: string) => void,
  record: (event: FirstCycleTelemetryEvent) => void
): GameState {
  const before = state;
  const wasReady = canAscend(before);
  const next = performPlayerActions(before, profile, elapsed, mark);

  recordRouteLaunch(before, next, elapsed, record);

  recordAutomationToggles(before, next, elapsed, record);

  if (wasReady) {
    record({
      kind: "reset-readiness",
      atMs: elapsed,
      cycle: before.cycle,
      detail: `Major Expedition ready with ${ASCEND_CHARGE_THRESHOLD} Charge, ${ASCEND_HEIGHT_THRESHOLD} Height, and ${ASCEND_INSIGHT_THRESHOLD} Insight.`,
      resources: {
        charge: before.r.charge,
        height: before.r.height,
        insight: before.r.insight
      }
    });
  }

  if (next.ascension.count > before.ascension.count) {
    record({
      kind: "ascension-complete",
      atMs: elapsed,
      cycle: next.cycle,
      detail: `Major Expedition completed; cycle ${next.cycle} began with ${Math.floor(next.r.cogs)} Cogs.`,
      count: next.ascension.count,
      resources: {
        cogs: next.r.cogs,
        scrap: next.r.scrap,
        power: next.r.power
      }
    });
  }

  return next;
}

function recordRouteReturn(
  before: GameState,
  after: GameState,
  elapsed: number,
  record: (event: FirstCycleTelemetryEvent) => void
) {
  if (!before.activeRoute) return;
  const summary = after.lastRouteReturn;
  if (!summary) return;
  const beforeCount = before.completedRoutes[summary.routeId] ?? 0;
  const afterCount = after.completedRoutes[summary.routeId] ?? 0;
  if (afterCount <= beforeCount) return;
  record({
    kind: "route-return",
    atMs: elapsed,
    cycle: after.cycle,
    detail: `${summary.routeLabel} returned with ${formatRewardLineForTelemetry(summary.reward)}.`,
    routeId: summary.routeId,
    routeLabel: summary.routeLabel,
    count: summary.completedCount,
    resources: summary.reward
  });
}

function recordRouteLaunch(
  before: GameState,
  after: GameState,
  elapsed: number,
  record: (event: FirstCycleTelemetryEvent) => void
) {
  const active = after.activeRoute;
  if (!active) return;
  const previous = before.activeRoute;
  const launched =
    !previous ||
    previous.routeId !== active.routeId ||
    active.msRemaining > previous.msRemaining;
  if (!launched) return;
  const route = ROUTES[active.routeId];
  record({
    kind: "route-launch",
    atMs: elapsed,
    cycle: after.cycle,
    detail: route
      ? `${route.label} launched for ${formatDuration(active.durationMs)}.`
      : `${active.routeId} launched.`,
    routeId: active.routeId,
    routeLabel: route?.label,
    resources: route?.cost
  });
}

function recordAutomationToggles(
  before: GameState,
  after: GameState,
  elapsed: number,
  record: (event: FirstCycleTelemetryEvent) => void
) {
  const flags: ("autoPatrol" | "autoLoadout" | "autoRefinery" | "autoRoutes")[] = [
    "autoPatrol",
    "autoLoadout",
    "autoRefinery",
    "autoRoutes"
  ];
  for (const flag of flags) {
    if (before.automation[flag] === after.automation[flag]) continue;
    record({
      kind: "automation-toggle",
      atMs: elapsed,
      cycle: after.cycle,
      detail: `${flag} ${after.automation[flag] ? "enabled" : "disabled"}.`,
      targetId: flag
    });
  }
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

function formatRewardLineForTelemetry(reward: Partial<Resources>): string {
  const parts = Object.entries(reward)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${round(amount ?? 0)} ${resource}`);
  return parts.length ? parts.join(", ") : "no resource reward";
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

  lines.push("", "## Telemetry Export", "");
  lines.push(`- JSON: ${resolve(OUTPUT_DIR, "telemetry.json")}`);
  lines.push("- Captures objective transitions, route launches/returns, idle-without-route time, manual clicks, automation toggles, reset readiness, and ascension completion.");

  lines.push("", "## First Major Expedition Pacing", "");
  lines.push("| Profile | Readiness | Mode | Verdict | Next action |");
  lines.push("|---|---:|---|---|---|");
  for (const report of reports) {
    const pacing = report.telemetry.summary.pacing;
    lines.push(
      `| ${report.profile.label} | ${pacing.readyAtMs === null ? "not reached" : formatDuration(pacing.readyAtMs)} | ${pacing.mode} | ${pacing.verdict} | ${pacing.nextAction} |`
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
