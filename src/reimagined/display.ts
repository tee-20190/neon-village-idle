import {
  PROJECTS,
  ROUTE_FAMILIES,
  ROUTE_ORDER,
  ROUTES
} from "./sim/content";
import { formatRewardLine } from "./sim/engine";
import {
  gearwellStateChecklist,
  type GearwellStageMark,
  type GearwellStageMarkKind
} from "./sim/gearwellStateChecklist";
import { effectiveRouteCost } from "./sim/infrastructure";
import { getRouteForecast, getRouteReturnAutopsy } from "./sim/diagnostics";
import { deriveWorksLedgerEntries } from "./sim/worksLedger";
import type {
  Equipment,
  GameState,
  LogEntry,
  ResourceId,
  RouteFamilyId
} from "./sim/types";

export const RESOURCE_LABELS: Record<ResourceId, string> = {
  scrap: "Scrap",
  power: "Power",
  light: "Light",
  charge: "Charge",
  height: "Height",
  insight: "Insight",
  cogs: "Cogs"
};

export const ROUTE_FAMILY_ORDER: RouteFamilyId[] = [
  "sump",
  "gear",
  "riser",
  "crown"
];

export const ROUTE_FAMILY_TOKENS: Record<
  RouteFamilyId,
  {
    label: string;
    shortLabel: string;
    color: string;
    softColor: string;
    feedLine: string;
    proofLine: string;
  }
> = {
  sump: {
    label: "Sump Works",
    shortLabel: "Sump",
    color: "#84f7d5",
    softColor: "rgba(132, 247, 213, 0.18)",
    feedLine: "Feeds the first Scrap and Power proof chain.",
    proofLine: "Files starter route memory and Sump launch compression."
  },
  gear: {
    label: "Gear Stair",
    shortLabel: "Gear",
    color: "#ffca7a",
    softColor: "rgba(255, 202, 122, 0.18)",
    feedLine: "Feeds Charge setup and route-loop machinery.",
    proofLine: "Files Gear proof for Coil Ledger and relay compression."
  },
  riser: {
    label: "Riser Vents",
    shortLabel: "Riser",
    color: "#b9a8ff",
    softColor: "rgba(185, 168, 255, 0.18)",
    feedLine: "Feeds Major Expedition readiness and higher proof.",
    proofLine: "Files Route Memory pressure and Riser climb evidence."
  },
  crown: {
    label: "Crown Intake",
    shortLabel: "Crown",
    color: "#79d9ff",
    softColor: "rgba(121, 217, 255, 0.16)",
    feedLine: "Feeds Charge Condenser and late first-cycle readiness.",
    proofLine: "Files Crown Intake proof for stronger expedition setup."
  }
};

export interface RouteReturnAutopsyRow {
  title: "BROUGHT BACK" | "CHANGED FOR NEXT RUN" | "NEWLY EASIER";
  lines: string[];
}

export interface StatsLiveDiffRow {
  id: string;
  resource: string;
  before: string;
  after: string;
  delta: string;
  source: string;
}

export interface StageProgressSurface {
  completeCount: number;
  totalCount: number;
  readyCount: number;
  activeCount: number;
  currentBlocker: string;
  sections: {
    kind: GearwellStageMarkKind;
    label: string;
    completeCount: number;
    totalCount: number;
  }[];
  marks: GearwellStageMark[];
}

export function routeFamilyToken(family: RouteFamilyId) {
  return ROUTE_FAMILY_TOKENS[family];
}

export function routeFamilyLabel(family: RouteFamilyId): string {
  return ROUTE_FAMILIES[family]?.label ?? ROUTE_FAMILY_TOKENS[family].label;
}

export function resourceLabel(id: ResourceId): string {
  return RESOURCE_LABELS[id];
}

export function projectLabel(id: string): string {
  return PROJECTS[id]?.label ?? humanizeId(id);
}

export function deriveRouteFamilyMemoryLine(
  state: GameState,
  family: RouteFamilyId
): string {
  const routeIds = ROUTE_ORDER.filter((id) => ROUTES[id]?.family === family);
  const returns = routeIds.reduce(
    (total, id) => total + (state.completedRoutes[id] ?? 0),
    0
  );
  const routesProven = routeIds.filter((id) => (state.completedRoutes[id] ?? 0) > 0)
    .length;
  const builtHooks = routeIds
    .map((id) => ROUTES[id]?.firstClearProjectHook)
    .filter((id): id is string => Boolean(id && state.projects[id]));
  const memory =
    returns > 0
      ? `proven ${returns}x across ${routesProven} station${routesProven === 1 ? "" : "s"}`
      : "unproven rail";
  const hooks =
    builtHooks.length > 0
      ? ` remembers ${builtHooks.map(projectLabel).join(", ")}`
      : "";
  return `${memory}${hooks}`;
}

export function deriveRouteReturnAutopsyRows(
  state: GameState
): RouteReturnAutopsyRow[] | null {
  const summary = state.lastRouteReturn;
  if (!summary) return null;
  const route = ROUTES[summary.routeId];
  const autopsy = getRouteReturnAutopsy(state);
  const forecast = route ? getRouteForecast(state, summary.routeId) : null;

  const broughtBack = [
    formatRewardLine(summary.reward),
    summary.foundEquipmentLabel ? `New gear recovered: ${summary.foundEquipmentLabel}.` : "",
    summary.foundRigLabel ? `New rig recovered: ${summary.foundRigLabel}.` : "",
    autopsy ? `Main source: ${autopsy.mainSource}.` : "",
    `${summary.routeLabel} proof filed: ${summary.completedCount} return${
      summary.completedCount === 1 ? "" : "s"
    }.`
  ].filter(Boolean);

  const changed = [
    route?.firstClearProjectHook && summary.firstClear
      ? `${projectLabel(route.firstClearProjectHook)} is now backed by ${route.district} proof.`
      : "",
    summary.calibration
      ? `Workbench calibration filed ${summary.calibration.gradeLabel}: ${summary.calibration.ledgerText}.`
      : "",
    summary.directive ? `Directive: ${summary.directive.label}` : "",
    summary.directive ? summary.directive.returnText : "",
    summary.readiness ? "Readiness stack" : "",
    summary.readiness
      ? `${summary.readiness.familyLabel}: ${summary.readiness.total}/${summary.readiness.cap}. ${summary.readiness.effectText}`
      : "",
    summary.readiness ? summary.readiness.useRule : "",
    summary.worksPosture
      ? `${summary.worksPosture.label}: ${summary.worksPosture.effectText}`
      : "",
    summary.feedChains.length > 0 ? "Feed chain" : "",
    ...summary.feedChains.map((feed) => feed.effectText),
    summary.feedChains.length > 0
      ? "No tab or Next Action fires just because this capped feed exists."
      : "",
    ...(autopsy?.contributions
      .filter((item) =>
        [
          "Workshop forecast",
          "Breakpoint unlocked",
          "Route feed chain",
          "Route kit memory",
          "Route baseline"
        ].includes(item.label)
      )
      .map((item) => `${item.label}: ${item.detail}`) ?? [])
  ].filter(Boolean);

  const easier = [
    route?.firstClearProjectHook && summary.firstClear
      ? `${projectLabel(route.firstClearProjectHook)} has a real proof source.`
      : "",
    forecast?.nextThreshold.note ?? "",
    autopsy?.nextThreshold ?? ""
  ].filter(Boolean);

  const uniqueChanged = uniqueLines(changed).slice(0, 8);
  const uniqueEasier = uniqueLines(easier).slice(0, 3);

  return [
    {
      title: "BROUGHT BACK",
      lines: broughtBack.length > 0 ? broughtBack : ["No measurable payload was filed."]
    },
    {
      title: "CHANGED FOR NEXT RUN",
      lines:
        uniqueChanged.length > 0
          ? uniqueChanged
          : ["The return count changed future route-memory checks."]
    },
    {
      title: "NEWLY EASIER",
      lines:
        uniqueEasier.length > 0
          ? uniqueEasier
          : ["Nothing newly easier yet - this is your first clear."]
    }
  ];
}

export function deriveMachineMemoryProofs(state: GameState): string[] {
  const rememberedRoutes = Object.entries(state.completedRoutes).filter(
    ([, count]) => count > 0
  );
  const builtProjects = Object.entries(state.projects)
    .filter(([, built]) => built)
    .map(([id]) => projectLabel(id));
  const ledgerEntries = deriveWorksLedgerEntries(state).filter(
    (entry) => entry.permanence === "survives-expedition"
  );
  const routeFamilies = uniqueLines(
    rememberedRoutes
      .map(([id]) => ROUTES[id]?.family)
      .filter((family): family is RouteFamilyId => Boolean(family))
      .map((family) => routeFamilyToken(family).shortLabel)
  );

  return [
    rememberedRoutes.length > 0
      ? `${rememberedRoutes.reduce((total, [, count]) => total + count, 0)} route returns remembered${
          routeFamilies.length > 0 ? ` (${routeFamilies.join(", ")})` : ""
        }.`
      : "No route memory filed yet.",
    builtProjects.length > 0
      ? `${builtProjects.slice(0, 3).join(", ")} stay bolted to The Works.`
      : "No Workshop projects survived yet.",
    ledgerEntries.length > 0
      ? `${ledgerEntries[0].label}: ${ledgerEntries[0].detail}`
      : "Works Ledger is waiting for carried proof."
  ];
}

export function deriveStatsLiveDiffRows(state: GameState): {
  title: "LATEST RETURN" | "THIS RUN";
  rows: StatsLiveDiffRow[];
} {
  const summary = state.lastRouteReturn;
  if (summary) {
    const rows = Object.entries(summary.reward)
      .filter(([, amount]) => (amount ?? 0) !== 0)
      .sort((a, b) => Math.abs(b[1] ?? 0) - Math.abs(a[1] ?? 0))
      .map(([resource, amount]) => ({
        id: `return:${resource}`,
        resource: resourceLabel(resource as ResourceId),
        before: summary.routeLabel,
        after: formatAmount(amount ?? 0),
        delta: `+${formatAmount(amount ?? 0)}`,
        source: summary.directive.label
      }));
    return { title: "LATEST RETURN", rows };
  }

  const rows = deriveWorksLedgerEntries(state).map((entry) => ({
    id: `ledger:${entry.id}`,
    resource: entry.label,
    before:
      entry.source === "Atlas clue ledger" ? "Atlas clue source" : entry.source,
    after: entry.permanence,
    delta: "filed",
    source: "Works Ledger"
  }));
  return { title: "THIS RUN", rows };
}

export function deriveStageProgressSurface(state: GameState): StageProgressSurface {
  const checklist = gearwellStateChecklist(state);
  const completeCount = checklist.marks.filter((mark) => mark.status === "lit").length;
  const readyCount = checklist.marks.filter((mark) => mark.status === "ready").length;
  const activeCount = checklist.marks.filter((mark) => mark.status === "active").length;
  const current =
    checklist.marks.find((mark) => mark.status === "active") ??
    checklist.marks.find((mark) => mark.status === "ready") ??
    checklist.marks.find((mark) => mark.status === "dark") ??
    checklist.marks[0];

  return {
    completeCount,
    totalCount: checklist.marks.length,
    readyCount,
    activeCount,
    currentBlocker: current ? currentBlockerLine(state, current) : "Stage hooks are waiting for proof.",
    sections: [
      stageProgressSection("route", "Routes", checklist.marks),
      stageProgressSection("project", "Projects", checklist.marks),
      stageProgressSection("reset", "Resets", checklist.marks)
    ],
    marks: checklist.marks
  };
}

export function formatObjectiveDisplayText(text: string): string {
  return text
    .replace(/\bAscend\b/g, "Major Expedition")
    .replace(/\bRefinery\b/g, "Charge Condenser")
    .replace(/\broute proof\b/gi, "route proof")
    .replace(/\bRoute returned\./g, "Route return filed.")
    .replace(/\bOptimize jobs, refinery, routes, and loadouts\b/g, "Tune jobs, Charge Condenser, routes, and loadouts");
}

export function formatTickerLine(entry: LogEntry | null): string {
  if (!entry) return "works ledger - waiting";
  const text = stripTickerDebugPrefix(entry.text);
  const returnedRoute = Object.values(ROUTES).find((route) =>
    text.startsWith(`${route.label} returned`)
  );
  if (returnedRoute) {
    return `${routeFamilyToken(returnedRoute.family).shortLabel.toLowerCase()} - ${returnedRoute.label.toLowerCase()} - cleared`;
  }
  if (text.includes("Major Expedition")) {
    return `major expedition - ${entry.kind}`;
  }
  if (text.includes("Route desk unlocked")) {
    return "sump works - route desk - unlocked";
  }
  if (text.includes("Refinery unlocked")) {
    return "charge condenser - first conversion - unlocked";
  }
  if (text.includes("Workshop visible")) {
    return "works ledger - workshop proof - visible";
  }
  if (text.includes("Works posture")) {
    return `works posture - ${text.toLowerCase().replace(/\.$/, "")}`;
  }
  return text.toLowerCase().replace(/\.$/, "");
}

function stripTickerDebugPrefix(text: string): string {
  return text.replace(/^\s*(?:\[[^\]]+\]\s*)+/, "").trim();
}

export function rarityBadgeLabel(rarity: Equipment["rarity"]): string {
  switch (rarity) {
    case "common":
      return "RARITY: Common";
    case "uncommon":
      return "RARITY: Uncommon";
    case "rare":
      return "RARITY: Rare";
    case "exotic":
      return "RARITY: Exotic";
    default:
      return "RARITY: Unknown";
  }
}

function uniqueLines(lines: string[]): string[] {
  const seen = new Set<string>();
  return lines.filter((line) => {
    const key = line.trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function stageProgressSection(
  kind: GearwellStageMarkKind,
  label: string,
  marks: GearwellStageMark[]
): StageProgressSurface["sections"][number] {
  const filtered = marks.filter((mark) => mark.kind === kind);
  return {
    kind,
    label,
    completeCount: filtered.filter((mark) => mark.status === "lit").length,
    totalCount: filtered.length
  };
}

function currentBlockerLine(state: GameState, mark: GearwellStageMark): string {
  if (mark.status === "active") {
    return `${mark.label} is active now. Watch ${mark.source}.`;
  }
  if (mark.status === "ready") {
    return `${mark.label} is ready now. ${mark.source}.`;
  }
  if (mark.status === "lit") {
    return `${mark.label} is already lit. ${mark.source}.`;
  }
  if (mark.kind === "route") {
    const routeId = mark.id.replace("route:", "");
    const route = ROUTES[routeId];
    if (route) {
      return `${route.label} needs ${formatCostLine(effectiveRouteCost(state, route.cost, route))}.`;
    }
  }
  return `${mark.label} waits on ${mark.source}.`;
}

function formatCostLine(cost: Partial<Record<ResourceId, number>>): string {
  const parts = (Object.entries(cost) as Array<[ResourceId, number | undefined]>)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${formatAmount(amount ?? 0)} ${RESOURCE_LABELS[resource]}`);
  return parts.length ? parts.join(", ") : "route proof";
}

function formatAmount(value: number): string {
  if (Math.abs(value) >= 100) return Math.round(value).toString();
  if (Math.abs(value) >= 10) return value.toFixed(1).replace(/\.0$/, "");
  return value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

function humanizeId(id: string): string {
  return id
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
