import type { ReactNode } from "react";
import {
  PROJECT_ORDER,
  PROJECTS,
  ROUTE_ORDER,
  ROUTES,
  STARTER_ROUTE_IDS,
  UPGRADE_DEFS
} from "../sim/balance";
import {
  canBuyUpgrade,
  canCompleteVillageProject,
  canStartExpedition,
  getAvailableVillageProjectIds,
  getRates,
  getRouteChanceRewardPreview,
  getRouteCost,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRouteLockReason,
  getUpgradeCost,
  getUpgradeEffectPreview,
  getVillageProjectLockReason,
  isVillageProjectCompleted
} from "../sim/core";
import { getDispatchLockerView, type DispatchLockerItem } from "../sim/dropLocker";
import { DROP_SLOT_LABELS } from "../sim/dropPresentation";
import type {
  GameState,
  ModifierChannel,
  PanelId,
  ResourceId,
  RunObjective,
  RouteId,
  UpgradeId,
  VillageProjectId
} from "../sim/types";
import type { ActivePanel } from "./gameController";
import type { FirstTenPlaytestSummary } from "./playtestTelemetry";
import {
  formatChanceRewards,
  formatCostList,
  formatCostObject,
  formatExpeditionProgress,
  formatMissingCosts,
  formatResourceAmount,
  formatResourceObject,
  formatRewardDefinitions,
  formatTimer,
  getMissingCosts
} from "./format";
import "./CommandConsole.css";

export type CommandConsoleAction = "grow" | "convert" | "pack" | "dispatch";

export interface CommandConsoleRouteReturnSummary {
  readonly key: string;
  readonly routeName: string;
  readonly rewardLine: string;
  readonly notes: readonly string[];
  readonly firstClear: boolean;
  readonly nextActionLabel: string;
  readonly nextTitle: string;
  readonly nextPanel: RunObjective["targetPanel"];
}

export interface CommandConsolePlaytestProbe {
  readonly summary: FirstTenPlaytestSummary;
  readonly onMarkWaiting: () => void;
  readonly onMarkFloodedReward: () => void;
  readonly onMarkFloodedPunishment: () => void;
  readonly onExportTelemetry: () => void;
  readonly onCopyTelemetry?: () => void;
  readonly onShowTelemetry?: () => void;
  readonly telemetryDump?: string | null;
  readonly onResetRun: () => void;
}

export function isCommandConsoleEnabled(): boolean {
  if (!import.meta.env.DEV || typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("commandConsole") === "1";
}

export function CommandConsole({
  game,
  objective,
  activePanel,
  selectedRoute,
  availableRoutes,
  routeReturnSummary,
  playtestProbe,
  village,
  onOpenPanel,
  onCoreAction,
  onActivateObjective,
  onSelectRoute,
  onStartRoute,
  onBuyUpgrade,
  onCompleteProject,
  onSelectDrop,
  onEquipDrop,
  onAcknowledgeDropReveal,
  onAcknowledgeAllDropReveals
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly activePanel: ActivePanel;
  readonly selectedRoute: RouteId;
  readonly availableRoutes: readonly RouteId[];
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
  readonly playtestProbe?: CommandConsolePlaytestProbe | null;
  readonly village: ReactNode;
  readonly onOpenPanel: (panel: ActivePanel) => void;
  readonly onCoreAction: (action: CommandConsoleAction) => void;
  readonly onActivateObjective: () => void;
  readonly onSelectRoute: (route: RouteId) => void;
  readonly onStartRoute: () => void;
  readonly onBuyUpgrade: (upgradeId: UpgradeId) => void;
  readonly onCompleteProject: (projectId: VillageProjectId) => void;
  readonly onSelectDrop: (instanceId: number | null) => void;
  readonly onEquipDrop: (instanceId: number) => void;
  readonly onAcknowledgeDropReveal: (instanceId: number) => void;
  readonly onAcknowledgeAllDropReveals: () => void;
}) {
  const displayObjective = getCommandConsoleDisplayObjective(
    game,
    objective,
    selectedRoute
  );
  const focus = getConsoleFocus(activePanel, displayObjective);

  return (
    <section className="command-console" aria-label="Command console prototype">
      <ConsoleTopRail game={game} objective={displayObjective} />
      <ConsoleLeftRail activeFocus={focus} onOpenPanel={onOpenPanel} />
      <main className="command-console-main" aria-label="Active command surface">
        <section className="command-console-surface">
          <ConsoleCoreLane
            game={game}
            objective={displayObjective}
            activeFocus={focus}
            selectedRoute={selectedRoute}
            onAction={onCoreAction}
            onActivateObjective={onActivateObjective}
            onBuyUpgrade={onBuyUpgrade}
          />
          <ConsoleRouteLane
            game={game}
            objective={objective}
            selectedRoute={selectedRoute}
            availableRoutes={availableRoutes}
            onSelectRoute={onSelectRoute}
            onStartRoute={onStartRoute}
          />
          <ConsoleProjectLane
            game={game}
            objective={objective}
            onCompleteProject={onCompleteProject}
          />
          <ConsoleLockerLane
            game={game}
            onSelectDrop={onSelectDrop}
            onEquipDrop={onEquipDrop}
            onAcknowledgeDropReveal={onAcknowledgeDropReveal}
            onAcknowledgeAllDropReveals={onAcknowledgeAllDropReveals}
          />
        </section>
        <ConsoleReturnStrip
          objective={displayObjective}
          routeReturnSummary={routeReturnSummary}
        />
      </main>
      <ConsoleVillagePayoffPane
        game={game}
        objective={displayObjective}
        routeReturnSummary={routeReturnSummary}
        playtestProbe={playtestProbe}
        village={village}
      />
    </section>
  );
}

function ConsolePlaytestProbe({
  probe
}: {
  readonly probe: CommandConsolePlaytestProbe;
}) {
  const { summary } = probe;
  const convertStatus =
    summary.biomassToPartsClicksPerMinute > 60
      ? "fail"
      : summary.biomassToPartsClicksPerMinute > 30
        ? "watch"
        : "pass";

  return (
    <aside
      className="command-playtest-probe"
      data-convert-status={convertStatus}
      aria-label="First ten playtest probe"
    >
      <div className="command-playtest-probe-header">
        <span>10m countdown</span>
        <strong>{summary.remainingLabel}</strong>
      </div>
      <dl>
        <div>
          <dt>Convert</dt>
          <dd>
            {summary.biomassToPartsClicks} /{" "}
            {summary.biomassToPartsClicksPerMinute.toFixed(1)}/min
          </dd>
        </div>
        <div>
          <dt>Routes</dt>
          <dd>
            {summary.routeFinishes}/{summary.routeStarts}
          </dd>
        </div>
        <div>
          <dt>Waiting</dt>
          <dd>{summary.firstWaitingAtLabel ?? "Unmarked"}</dd>
        </div>
        <div>
          <dt>Flooded</dt>
          <dd>{summary.floodedAffectLabel ?? "Unmarked"}</dd>
        </div>
      </dl>
      <div className="command-playtest-probe-actions">
        <button type="button" onClick={probe.onMarkWaiting}>
          Wait
        </button>
        <button type="button" onClick={probe.onMarkFloodedReward}>
          Reward
        </button>
        <button type="button" onClick={probe.onMarkFloodedPunishment}>
          Wall
        </button>
        <button type="button" onClick={probe.onExportTelemetry}>
          Export
        </button>
        {probe.onCopyTelemetry && (
          <button type="button" onClick={probe.onCopyTelemetry}>
            Copy
          </button>
        )}
        {probe.onShowTelemetry && (
          <button type="button" onClick={probe.onShowTelemetry}>
            Show JSON
          </button>
        )}
        <button type="button" onClick={probe.onResetRun}>
          Reset run
        </button>
      </div>
      {probe.telemetryDump && (
        <section
          className="command-playtest-json-dump"
          aria-label="Playtest JSON dump"
        >
          <pre>{probe.telemetryDump}</pre>
        </section>
      )}
    </aside>
  );
}

function ConsoleVillagePayoffPane({
  game,
  objective,
  routeReturnSummary,
  playtestProbe,
  village
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
  readonly playtestProbe?: CommandConsolePlaytestProbe | null;
  readonly village: ReactNode;
}) {
  const payoff = getVillagePayoffState(game, objective, routeReturnSummary);

  return (
    <aside
      className={[
        "command-console-village",
        playtestProbe ? "has-playtest-probe" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      data-payoff-kind={payoff.kind}
      aria-label="Village payoff"
    >
      <div className="command-console-village-header">
        <span>Village payoff</span>
        <strong>{getVillagePayoffLabel(game)}</strong>
      </div>
      <section className="command-payoff-card" aria-label="Commons consequence">
        <span>{payoff.eyebrow}</span>
        <strong>{payoff.title}</strong>
        <p>{payoff.reaction}</p>
        <dl>
          <div>
            <dt>Commons changed</dt>
            <dd>{payoff.changed}</dd>
          </div>
          <div>
            <dt>Next visible payoff</dt>
            <dd>{payoff.nextPayoff}</dd>
          </div>
          <div>
            <dt>Why this matters</dt>
            <dd>{payoff.why}</dd>
          </div>
        </dl>
      </section>
      <section className="command-village-status" aria-label="Commons status">
        <span>
          <b>Zone</b>
          {formatZoneLabel(game.currentZoneId)}
        </span>
        <span>
          <b>Bld</b>
          {game.villageProjects.completedProjectIds.length}
        </span>
        <span>
          <b>Run</b>
          {game.discoveries.length}
        </span>
        <span>
          <b>Kit</b>
          {game.drops.inventory.length}
        </span>
      </section>
      {playtestProbe && <ConsolePlaytestProbe probe={playtestProbe} />}
      <div className="command-village-viewport">
        {village}
      </div>
    </aside>
  );
}

function ConsoleTopRail({
  game,
  objective
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
}) {
  const activeRoute = game.expedition.routeId
    ? ROUTES[game.expedition.routeId]
    : null;
  const activeProgress =
    game.expedition.active && game.expedition.durationMs > 0
      ? formatExpeditionProgress({
          remainingMs: game.expedition.remainingMs,
          durationMs: game.expedition.durationMs
        })
      : null;

  return (
    <header className="command-top-rail">
      <div className="command-brand">
        <span>Command</span>
        <strong>Rainline Console</strong>
      </div>
      <div className="command-resources" aria-label="Resources">
        {TOP_RAIL_RESOURCES.map((resource) => (
          <span key={resource.id} className="command-resource-chip">
            <b>{resource.label}</b>
            {formatResourceAmount(resource.id, game.resources[resource.id])}
          </span>
        ))}
      </div>
      <div className="command-objective" aria-label="Current objective">
        <span>Objective</span>
        <strong>{objective.title}</strong>
        <small>{getObjectiveBottleneck(objective)}</small>
      </div>
      <div className="command-route-timer" aria-label="Active route timer">
        <span>{activeRoute ? activeRoute.name : "Gate idle"}</span>
        <strong>
          {activeRoute && activeProgress
            ? activeProgress.remainingLabel
            : "No active route"}
        </strong>
        <small>{activeProgress?.etaLabel ?? "Dispatch when supplies are ready."}</small>
      </div>
    </header>
  );
}

function ConsoleLeftRail({
  activeFocus,
  onOpenPanel
}: {
  readonly activeFocus: ConsoleFocus;
  readonly onOpenPanel: (panel: ActivePanel) => void;
}) {
  return (
    <nav className="command-left-rail" aria-label="Console modules">
      {CONSOLE_MODULES.map((module) => (
        <button
          key={module.id}
          type="button"
          className={activeFocus === module.id ? "active" : ""}
          aria-label={module.ariaLabel}
          aria-current={activeFocus === module.id ? "page" : undefined}
          onClick={() => onOpenPanel(module.panel)}
        >
          <span>{module.icon}</span>
          <strong>{module.label}</strong>
        </button>
      ))}
    </nav>
  );
}

function ConsoleCoreLane({
  game,
  objective,
  activeFocus,
  selectedRoute,
  onAction,
  onActivateObjective,
  onBuyUpgrade
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly activeFocus: ConsoleFocus;
  readonly selectedRoute: RouteId;
  readonly onAction: (action: CommandConsoleAction) => void;
  readonly onActivateObjective: () => void;
  readonly onBuyUpgrade: (upgradeId: UpgradeId) => void;
}) {
  const actions = getConsoleCoreActions(game, objective, selectedRoute);
  return (
    <section
      className={[
        "command-card",
        "command-core-card",
        activeFocus === "grow" ? "has-grow-upgrade" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Core loop"
    >
      <div className="command-card-header">
        <span>Core loop</span>
        <strong>{objective.actionLabel ?? "Next action"}</strong>
      </div>
      <div className="command-core-grid">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            className={action.active ? "active" : ""}
            disabled={!action.enabled}
            aria-current={action.active ? "step" : undefined}
            onClick={() => onAction(action.id)}
          >
            <strong>{action.label}</strong>
            <small>{action.requirement ?? action.helper}</small>
          </button>
        ))}
      </div>
      {activeFocus === "grow" && (
        <ConsoleGlowhouseUpgrade
          game={game}
          onBuyUpgrade={onBuyUpgrade}
        />
      )}
      <button
        type="button"
        className="command-primary-button"
        onClick={onActivateObjective}
      >
        {objective.actionLabel ?? "Use objective"}
      </button>
    </section>
  );
}

function ConsoleGlowhouseUpgrade({
  game,
  onBuyUpgrade
}: {
  readonly game: GameState;
  readonly onBuyUpgrade: (upgradeId: UpgradeId) => void;
}) {
  const upgradeId = "better_grow_lights";
  const rates = getRates(game);
  const definition = UPGRADE_DEFS[upgradeId];
  const cost = getUpgradeCost(game, upgradeId);
  const canBuy = canBuyUpgrade(game, upgradeId);
  const preview = getUpgradeEffectPreview(game, upgradeId);
  const missingCosts = getMissingCosts(game.resources, cost);

  return (
    <section className="command-grow-upgrade" aria-label="Glowhouse upgrade">
      <div>
        <span>Glowhouse upgrade</span>
        <strong>{definition.displayName}</strong>
      </div>
      <p>
        Biomass {formatResourceAmount("biomass", game.resources.biomass)} at{" "}
        {formatResourceAmount("biomass", rates.biomassPerSecond)}/sec.
      </p>
      <p>
        Level {game.upgrades[upgradeId]} | Cost {formatCostList(cost)} | Next{" "}
        {preview.next}
      </p>
      <button
        type="button"
        disabled={!canBuy}
        onClick={() => onBuyUpgrade(upgradeId)}
      >
        {canBuy
          ? "Upgrade lights"
          : missingCosts.length > 0
            ? `Need ${formatMissingCosts(missingCosts)}`
            : "Unavailable"}
      </button>
    </section>
  );
}

function ConsoleRouteLane({
  game,
  objective,
  selectedRoute,
  availableRoutes,
  onSelectRoute,
  onStartRoute
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly selectedRoute: RouteId;
  readonly availableRoutes: readonly RouteId[];
  readonly onSelectRoute: (route: RouteId) => void;
  readonly onStartRoute: () => void;
}) {
  const routeId = selectedRoute;
  const selected = ROUTES[routeId];
  const cost = getRouteCost(game, routeId);
  const durationMs = getRouteDurationMs(game, routeId);
  const lockReason = getRouteLockReason(game, routeId);
  const canDispatch = canStartExpedition(game, routeId);
  const guaranteed = getRouteGuaranteedRewardPreview(game, routeId);
  const chance = getRouteChanceRewardPreview(game, routeId);
  const firstClearPending = game.prestige.lifetimeRouteCompletions[routeId] <= 0;
  const visibleRouteIds = getVisibleRouteIds(routeId, selectedRoute, availableRoutes);
  const routeCausality = getRouteProjectCausalityCopy(objective, routeId);

  return (
    <section className="command-card command-route-card" aria-label="Routes">
      <div className="command-card-header">
        <span>Routes</span>
        <strong>{selected.name}</strong>
      </div>
      <dl className="command-fact-grid">
        <div>
          <dt>Cost</dt>
          <dd>{formatCostObject(cost)}</dd>
        </div>
        <div>
          <dt>Timer</dt>
          <dd>{formatTimer(durationMs)}</dd>
        </div>
        <div>
          <dt>Reward</dt>
          <dd>{formatResourceObject(guaranteed)}</dd>
        </div>
        <div>
          <dt>Chance</dt>
          <dd>{formatChanceRewards(chance)}</dd>
        </div>
      </dl>
      {firstClearPending && selected.firstClearRewards && (
        <p className="command-first-clear">
          First clear: {formatRewardDefinitions(selected.firstClearRewards)}
        </p>
      )}
      {routeCausality && (
        <p className="command-route-causality">
          <b>Why run this:</b> {routeCausality}
        </p>
      )}
      <button
        type="button"
        className="command-primary-button"
        disabled={!canDispatch}
        onClick={onStartRoute}
      >
        {game.expedition.active
          ? "Route in progress"
          : lockReason
            ? `Locked: ${lockReason}`
            : `Dispatch ${selected.name}`}
      </button>
      <div className="command-route-tabs" aria-label="Known routes">
        {visibleRouteIds.map((visibleRouteId) => (
          <button
            key={visibleRouteId}
            type="button"
            className={visibleRouteId === routeId ? "active" : ""}
            onClick={() => onSelectRoute(visibleRouteId)}
          >
            <strong>{ROUTES[visibleRouteId].glyph}</strong>
            <span>
              <b>{ROUTES[visibleRouteId].name}</b>
              <small>{getRouteDecisionLabel(game, visibleRouteId)}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function getRouteDecisionLabel(game: GameState, routeId: RouteId): string {
  switch (routeId) {
    case "market_alley_ruins":
      return "Short repeat";
    case "rooftop_scrapline":
      return "Steady salvage";
    case "flooded_server_farm":
      return getRouteLockReason(game, routeId)
        ? "After starter return"
        : "Richer, longer";
    default:
      return "Next route";
  }
}

function getRouteProjectCausalityCopy(
  objective: RunObjective,
  routeId: RouteId
): string | null {
  if (objective.targetRouteId !== routeId || !objective.targetProjectId) {
    return null;
  }

  const route = ROUTES[routeId];
  const project = PROJECTS[objective.targetProjectId];
  return `${route.name} feeds ${project.shortName}: ${project.effects[0]}`;
}

function ConsoleProjectLane({
  game,
  objective,
  onCompleteProject
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly onCompleteProject: (projectId: VillageProjectId) => void;
}) {
  const rows = getConsoleProjectRows(game, objective).slice(0, 3);

  return (
    <section className="command-card command-project-card" aria-label="Project Board">
      <div className="command-card-header">
        <span>Projects</span>
        <strong>{getProjectLaneTitle(rows)}</strong>
      </div>
      <div className="command-project-list">
        {rows.map((row) => (
          <article
            key={row.projectId}
            className={[
              "command-project-row",
              row.objective ? "objective" : "",
              row.affordable ? "ready" : "",
              row.completed ? "complete" : "",
              row.lockReason ? "locked" : ""
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <div>
              <span>{row.project.role}</span>
              <strong>{row.project.name}</strong>
            </div>
            <p>
              <b>Cost</b> {formatCostList(row.project.cost)}
            </p>
            <p>
              <b>Effect</b> {row.project.effects.join(" ")}
            </p>
            <small>{row.stateCopy}</small>
            <button
              type="button"
              disabled={!row.affordable}
              onClick={() => onCompleteProject(row.projectId)}
            >
              {row.completed
                ? "Built"
                : row.lockReason
                  ? "Locked"
                  : row.affordable
                    ? "Build project"
                    : "Need resources"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function ConsoleLockerLane({
  game,
  onSelectDrop,
  onEquipDrop,
  onAcknowledgeDropReveal,
  onAcknowledgeAllDropReveals
}: {
  readonly game: GameState;
  readonly onSelectDrop: (instanceId: number | null) => void;
  readonly onEquipDrop: (instanceId: number) => void;
  readonly onAcknowledgeDropReveal: (instanceId: number) => void;
  readonly onAcknowledgeAllDropReveals: () => void;
}) {
  const view = getDispatchLockerView(game);
  const selected = view.selectedItem;
  const equipped = selected ? view.equippedSlots[selected.definition.slot] : null;
  const hasUnseen = view.revealQueue.length > 0;

  return (
    <section className="command-card command-locker-card" aria-label="Dispatch Locker">
      <div className="command-card-header">
        <span>Locker</span>
        <strong>{selected ? selected.definition.name : "No route find yet"}</strong>
      </div>
      {selected ? (
        <>
          <div className="command-locker-compare">
            <div>
              <span>Equipped {DROP_SLOT_LABELS[selected.definition.slot]}</span>
              <strong>{getEquippedModifierLabel(equipped, selected)}</strong>
            </div>
            <div>
              <span>Selected find</span>
              <strong>{selected.modifierLabel}</strong>
            </div>
          </div>
          <p className="command-impact-copy">
            {getModifierImpactCopy(selected.definition.modifierChannel)}
          </p>
          <div className="command-locker-actions">
            <button
              type="button"
              className="command-primary-button"
              disabled={selected.equipped}
              onClick={() => onEquipDrop(selected.instance.instanceId)}
            >
              {selected.equipped
                ? "Equipped"
                : `Equip ${DROP_SLOT_LABELS[selected.definition.slot]}`}
            </button>
            {!selected.acknowledged && (
              <button
                type="button"
                onClick={() => onAcknowledgeDropReveal(selected.instance.instanceId)}
              >
                Seen
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="command-empty-copy">
          Routes have not returned gear yet. The first useful find should show
          here as an equip-before-click comparison.
        </p>
      )}
      {hasUnseen && (
        <div className="command-reveal-list" aria-label="Unseen route finds">
          <button type="button" onClick={onAcknowledgeAllDropReveals}>
            Mark all seen
          </button>
          {view.revealQueue.slice(0, 3).map((item) => (
            <button
              key={item.instance.instanceId}
              type="button"
              className={selected?.instance.instanceId === item.instance.instanceId ? "active" : ""}
              onClick={() => onSelectDrop(item.instance.instanceId)}
            >
              {item.definition.name}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function ConsoleReturnStrip({
  objective,
  routeReturnSummary
}: {
  readonly objective: RunObjective;
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
}) {
  return (
    <section className="command-return-strip" aria-label="Latest return and next target">
      <div>
        <span>{routeReturnSummary ? "Latest return" : "No return yet"}</span>
        <strong>
          {routeReturnSummary
            ? `${routeReturnSummary.routeName}: ${routeReturnSummary.rewardLine}`
            : "Run a route to create the first optimization handoff."}
        </strong>
      </div>
      <div>
        <span>Next payoff</span>
        <strong>{routeReturnSummary?.nextTitle ?? objective.title}</strong>
        <small>{routeReturnSummary?.notes[0] ?? getObjectiveBottleneck(objective)}</small>
      </div>
    </section>
  );
}

const TOP_RAIL_RESOURCES: ReadonlyArray<{
  readonly id: ResourceId;
  readonly label: string;
}> = [
  { id: "biomass", label: "Bio" },
  { id: "parts", label: "Parts" },
  { id: "supplies", label: "Sup" },
  { id: "scrap", label: "Scrap" },
  { id: "routeData", label: "Data" },
  { id: "blueprints", label: "Plans" }
];

type ConsoleFocus = "grow" | "workshop" | "routes" | "projects" | "locker";

const CONSOLE_MODULES: ReadonlyArray<{
  readonly id: ConsoleFocus;
  readonly label: string;
  readonly ariaLabel: string;
  readonly icon: string;
  readonly panel: ActivePanel;
}> = [
  {
    id: "grow",
    label: "Grow",
    ariaLabel: "Open Grow module",
    icon: "G",
    panel: "greenhouse"
  },
  {
    id: "workshop",
    label: "Work",
    ariaLabel: "Open Workshop module",
    icon: "W",
    panel: "workshop"
  },
  {
    id: "routes",
    label: "Routes",
    ariaLabel: "Open Routes module",
    icon: "R",
    panel: "expedition_gate"
  },
  {
    id: "projects",
    label: "Builds",
    ariaLabel: "Open Projects module",
    icon: "P",
    panel: "project_board"
  },
  {
    id: "locker",
    label: "Gear",
    ariaLabel: "Open Locker module",
    icon: "L",
    panel: "expedition_gate"
  }
];

const STARTER_ROUTE_SET = new Set<RouteId>(STARTER_ROUTE_IDS);

function getCommandConsoleDisplayObjective(
  game: GameState,
  objective: RunObjective,
  selectedRoute: RouteId
): RunObjective {
  if (!shouldUseSelectedStarterRouteCopy(game, objective, selectedRoute)) {
    return objective;
  }

  const targetRouteId = objective.targetRouteId;
  if (!targetRouteId) return objective;

  const targetLabel = getObjectiveRouteLabel(targetRouteId);
  const selectedLabel = getObjectiveRouteLabel(selectedRoute);
  const targetName = ROUTES[targetRouteId].name;
  const selectedName = ROUTES[selectedRoute].name;

  return {
    ...objective,
    title: replaceRouteCopy(
      objective.title,
      targetLabel,
      selectedLabel,
      targetName,
      selectedName
    ),
    description: replaceRouteCopy(
      objective.description,
      targetLabel,
      selectedLabel,
      targetName,
      selectedName
    ),
    targetRouteId: selectedRoute,
    progress: objective.progress
      ? {
          ...objective.progress,
          label: replaceRouteCopy(
            objective.progress.label,
            targetLabel,
            selectedLabel,
            targetName,
            selectedName
          )
        }
      : undefined
  };
}

function shouldUseSelectedStarterRouteCopy(
  game: GameState,
  objective: RunObjective,
  selectedRoute: RouteId
): boolean {
  const targetRouteId = objective.targetRouteId;
  if (!targetRouteId || targetRouteId === selectedRoute) return false;
  if (!STARTER_ROUTE_SET.has(targetRouteId)) return false;
  if (!STARTER_ROUTE_SET.has(selectedRoute)) return false;
  return STARTER_ROUTE_IDS.every(
    (routeId) => (game.prestige.currentRunRouteCompletions[routeId] ?? 0) <= 0
  );
}

function getObjectiveRouteLabel(routeId: RouteId): string {
  return routeId === "market_alley_ruins" ? "Market Alley" : ROUTES[routeId].name;
}

function replaceRouteCopy(
  value: string,
  targetLabel: string,
  selectedLabel: string,
  targetName: string,
  selectedName: string
): string {
  return [
    [targetName, selectedName],
    [targetLabel, selectedLabel]
  ].reduce(
    (copy, [target, selected]) =>
      target === selected ? copy : copy.split(target).join(selected),
    value
  );
}

function getConsoleFocus(activePanel: ActivePanel, objective: RunObjective): ConsoleFocus {
  if (activePanel === "greenhouse") return "grow";
  if (activePanel === "workshop") return "workshop";
  if (activePanel === "project_board") return "projects";
  if (activePanel === "expedition_gate") return "routes";
  if (objective.targetPanel === "project_board") return "projects";
  if (objective.targetPanel === "expedition_gate") return "routes";
  if (objective.targetPanel === "workshop") return "workshop";
  return "grow";
}

function getConsoleCoreActions(
  game: GameState,
  objective: RunObjective,
  selectedRoute: RouteId
): ReadonlyArray<{
  readonly id: CommandConsoleAction;
  readonly label: string;
  readonly helper: string;
  readonly enabled: boolean;
  readonly active: boolean;
  readonly requirement?: string;
}> {
  const routeId = selectedRoute;
  const routeCost = getRouteCost(game, routeId);
  const routeCosts = Object.entries(routeCost).map(([resource, amount]) => ({
    resource: resource as ResourceId,
    amount: amount ?? 0
  }));
  const missingRouteCosts = getMissingCosts(game.resources, routeCosts);
  const biomassMissing = Math.max(0, 120 - game.resources.biomass);
  const partsMissing = Math.max(0, 3 - game.resources.parts);

  return [
    {
      id: "grow",
      label: "Grow",
      helper: "Biomass source",
      enabled: game.onboarding.firstActionAt.greenhouse === null,
      active: objective.targetPanel === "greenhouse"
    },
    {
      id: "convert",
      label: "Convert",
      helper: "Biomass -> parts",
      enabled: game.resources.biomass >= 120,
      active: objective.id === "craft_parts" || objective.targetPanel === "workshop",
      requirement:
        game.resources.biomass >= 120
          ? undefined
          : `Need ${formatResourceAmount("biomass", biomassMissing)} biomass`
    },
    {
      id: "pack",
      label: "Pack",
      helper: "Parts -> supplies",
      enabled: game.resources.parts >= 3,
      active: objective.id === "craft_supplies",
      requirement:
        game.resources.parts >= 3
          ? undefined
          : `Need ${formatResourceAmount("parts", partsMissing)} parts`
    },
    {
      id: "dispatch",
      label: "Dispatch",
      helper: ROUTES[routeId].name,
      enabled: canStartExpedition(game, routeId),
      active: objective.targetPanel === "expedition_gate",
      requirement:
        missingRouteCosts.length === 0
          ? undefined
          : `Need ${formatMissingCosts(missingRouteCosts)}`
    }
  ];
}

function getVisibleRouteIds(
  routeId: RouteId,
  selectedRoute: RouteId,
  availableRoutes: readonly RouteId[]
): RouteId[] {
  const starterRouteSet = new Set<RouteId>(STARTER_ROUTE_IDS);
  const nonStarterAvailableRoutes = availableRoutes.filter(
    (availableRouteId) => !starterRouteSet.has(availableRouteId)
  );
  const firstSessionRouteIds = Array.from(
    new Set([routeId, selectedRoute, ...STARTER_ROUTE_IDS])
  );
  if (
    starterRouteSet.has(routeId) &&
    nonStarterAvailableRoutes.length === 0
  ) {
    return firstSessionRouteIds;
  }

  return Array.from(
    new Set([
      routeId,
      selectedRoute,
      ...STARTER_ROUTE_IDS,
      ...availableRoutes.slice(0, 4),
      ...ROUTE_ORDER.slice(0, 4)
    ])
  ).slice(0, 5);
}

function getConsoleProjectRows(game: GameState, objective: RunObjective) {
  const availableProjectIds = new Set(getAvailableVillageProjectIds(game));
  return PROJECT_ORDER.map((projectId) => {
    const project = PROJECTS[projectId];
    const completed = isVillageProjectCompleted(game, projectId);
    const unlocked = availableProjectIds.has(projectId);
    const lockReason = getVillageProjectLockReason(game, projectId);
    const affordable = canCompleteVillageProject(game, projectId);
    const objectiveTarget = objective.targetProjectId === projectId;
    const missingCosts = getMissingCosts(game.resources, project.cost);
    return {
      projectId,
      project,
      completed,
      lockReason,
      affordable,
      objective: objectiveTarget,
      stateCopy: completed
        ? "Built and affecting the village."
        : !unlocked
          ? lockReason ?? "Locked."
          : affordable
            ? "Affordable now."
            : `Missing ${formatMissingCosts(missingCosts)}.`
    };
  }).sort((a, b) => getProjectSortScore(b) - getProjectSortScore(a));
}

function getProjectSortScore(row: {
  readonly objective: boolean;
  readonly affordable: boolean;
  readonly completed: boolean;
  readonly lockReason: string | null;
}): number {
  if (row.objective) return 100;
  if (row.affordable) return 80;
  if (!row.completed && !row.lockReason) return 60;
  if (row.lockReason) return 20;
  return 0;
}

function getProjectLaneTitle(rows: ReturnType<typeof getConsoleProjectRows>): string {
  const firstReady = rows.find((row) => row.affordable);
  return firstReady ? firstReady.project.shortName : "Next spend target";
}

function getEquippedModifierLabel(
  equipped: DispatchLockerItem | null,
  selected: DispatchLockerItem
): string {
  if (equipped) return equipped.modifierLabel;
  return `No ${getModifierChannelLabel(selected.definition.modifierChannel)} item equipped`;
}

function getModifierChannelLabel(channel: ModifierChannel): string {
  switch (channel) {
    case "route_yield":
      return "route reward";
    case "route_duration":
      return "route time";
    case "supply_refund_chance":
      return "supply refund";
    case "condition_tolerance":
      return "condition tolerance";
    case "rare_evidence_chance":
      return "rare evidence";
    case "major_expedition_prep":
      return "departure prep";
  }
}

function getModifierImpactCopy(channel: ModifierChannel): string {
  switch (channel) {
    case "route_yield":
      return "Equip improves route rewards.";
    case "route_duration":
      return "Equip shortens route timers.";
    case "supply_refund_chance":
      return "Equip can refund route supplies.";
    case "condition_tolerance":
      return "Equip softens route condition penalties.";
    case "rare_evidence_chance":
      return "Equip improves rare evidence odds when that lane is active.";
    case "major_expedition_prep":
      return "Equip supports later departure prep.";
  }
}

type VillagePayoffKind =
  | "route-return"
  | "project-ready"
  | "project-built"
  | "locker-ready"
  | "locker-equipped"
  | "active-route"
  | "idle";

interface VillagePayoffState {
  readonly kind: VillagePayoffKind;
  readonly eyebrow: string;
  readonly title: string;
  readonly reaction: string;
  readonly changed: string;
  readonly nextPayoff: string;
  readonly why: string;
}

function getVillagePayoffState(
  game: GameState,
  objective: RunObjective,
  routeReturnSummary: CommandConsoleRouteReturnSummary | null
): VillagePayoffState {
  const lockerView = getDispatchLockerView(game);
  const selectedDrop = lockerView.selectedItem;
  const targetProjectId =
    objective.targetProjectId ??
    PROJECT_ORDER.find((projectId) => canCompleteVillageProject(game, projectId));
  const targetProject = targetProjectId ? PROJECTS[targetProjectId] : null;
  const firstBuiltProjectId = game.villageProjects.completedProjectIds[0] ?? null;
  const firstBuiltProject = firstBuiltProjectId ? PROJECTS[firstBuiltProjectId] : null;

  if (selectedDrop && selectedDrop.equipped) {
    return {
      kind: "locker-equipped",
      eyebrow: "Crew kit changed",
      title: `${selectedDrop.definition.name} equipped`,
      reaction: "The Lantern Gate ledger now has a real kit note instead of a blank hook.",
      changed: `${DROP_SLOT_LABELS[selectedDrop.definition.slot]} slot now carries ${selectedDrop.modifierLabel}.`,
      nextPayoff: `Run a route with ${selectedDrop.definition.name} active.`,
      why: getModifierImpactCopy(selectedDrop.definition.modifierChannel)
    };
  }

  if (selectedDrop) {
    return {
      kind: "locker-ready",
      eyebrow: "Route find waiting",
      title: `${selectedDrop.definition.name} can change the next run`,
      reaction: "Miri sets the find beside the gate ledger before the crew heads back out.",
      changed: `${selectedDrop.originName} brought home ${selectedDrop.presentation.rarityLabel.toLowerCase()} gear.`,
      nextPayoff: `Equip for ${selectedDrop.modifierLabel}.`,
      why: getModifierImpactCopy(selectedDrop.definition.modifierChannel)
    };
  }

  if (targetProject && canCompleteVillageProject(game, targetProject.id)) {
    return {
      kind: "project-ready",
      eyebrow: "Commons work ready",
      title: `${targetProject.shortName} can visibly change the Commons`,
      reaction: getProjectReactionCopy(targetProject.id, false),
      changed: getRouteReturnChangedCopy(routeReturnSummary),
      nextPayoff: targetProject.effects[1] ?? targetProject.effects[0],
      why: targetProject.effects[0]
    };
  }

  if (firstBuiltProject) {
    return {
      kind: "project-built",
      eyebrow: "Commons changed",
      title: `${firstBuiltProject.shortName} is now visible`,
      reaction: getProjectReactionCopy(firstBuiltProject.id, true),
      changed: firstBuiltProject.completionFeedLine,
      nextPayoff: firstBuiltProject.effects[0],
      why: firstBuiltProject.boardPurpose
    };
  }

  if (routeReturnSummary) {
    return {
      kind: "route-return",
      eyebrow: routeReturnSummary.firstClear ? "First clear logged" : "Crew returned",
      title: `${routeReturnSummary.routeName} changed the board`,
      reaction: "Wet route notes are drying beside the Project Board instead of vanishing into flavor text.",
      changed: routeReturnSummary.rewardLine,
      nextPayoff: routeReturnSummary.nextTitle,
      why: routeReturnSummary.notes[0] ?? "Route returns create the next civic decision."
    };
  }

  if (game.expedition.active && game.expedition.routeId) {
    const route = ROUTES[game.expedition.routeId];
    return {
      kind: "active-route",
      eyebrow: "Crew outside",
      title: `${route.name} is in motion`,
      reaction: "The gate lamps stay on while the Commons waits for the next useful return.",
      changed: "No new civic change yet.",
      nextPayoff: `Return expected in ${formatTimer(game.expedition.remainingMs)}.`,
      why: "The next route return should create spend, equip, or unlock pressure."
    };
  }

  return {
    kind: "idle",
    eyebrow: "Commons waiting",
    title: "Rainline Commons needs its first useful action",
    reaction: "The Glowhouse is quiet, the gate is idle, and the Project Board has empty hooks.",
    changed: "Nothing civic has changed yet.",
    nextPayoff: objective.title,
    why: getObjectiveBottleneck(objective)
  };
}

function getRouteReturnChangedCopy(
  routeReturnSummary: CommandConsoleRouteReturnSummary | null
): string {
  if (!routeReturnSummary) return "Route salvage is ready to become Commons work.";
  const firstClearBonus = getFirstClearBonusCopy(routeReturnSummary);
  if (firstClearBonus) {
    return `${routeReturnSummary.routeName} first clear added ${firstClearBonus}`;
  }
  return `${routeReturnSummary.routeName} returned ${routeReturnSummary.rewardLine}.`;
}

function getFirstClearBonusCopy(
  routeReturnSummary: CommandConsoleRouteReturnSummary
): string | null {
  const firstClearNote = routeReturnSummary.notes.find((note) =>
    note.startsWith(`First clear of ${routeReturnSummary.routeName}:`)
  );
  if (!firstClearNote) return null;
  return (
    /^First clear of [^:]+:\s*(.+)$/.exec(firstClearNote)?.[1] ?? null
  );
}

function getProjectReactionCopy(
  projectId: VillageProjectId,
  completed: boolean
): string {
  if (projectId === "patch-glowhouse-skylights") {
    return completed
      ? "Warm skylight panes are throwing dry amber light across the growing rows."
      : "The Glowhouse gutters are still dark. Skylights would make biomass less fragile.";
  }

  if (projectId === "rig-lantern-gate-beacon") {
    return completed
      ? "The Lantern Gate beacon is pulsing above the wet route ledger."
      : "The gate still routes crews by guesswork; a beacon would make returns feel less improvised.";
  }

  if (projectId === "map-the-switchyard") {
    return completed
      ? "Switchyard marks are pinned where every courier can see the next path."
      : "The board has enough route data to turn relay pings into a real switchyard map.";
  }

  return completed
    ? "The Commons has one more visible repair tied back to route work."
    : "The Project Board can turn this route pressure into a visible Commons change.";
}

function formatZoneLabel(zoneId: string): string {
  return zoneId
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getObjectiveBottleneck(objective: RunObjective): string {
  if (objective.missingRequirement) return `Bottleneck: ${objective.missingRequirement}`;
  if (objective.progress) {
    return `Progress: ${objective.progress.current} / ${objective.progress.required} ${objective.progress.label}`;
  }
  if (objective.availableNow === false) return "Bottleneck: requirement not met.";
  return "Bottleneck clear.";
}

function getVillagePayoffLabel(game: GameState): string {
  const built = game.villageProjects.completedProjectIds.length;
  const routes = game.discoveries.length;
  if (built > 0) return `${built} project${built === 1 ? "" : "s"} built`;
  if (routes > 1) return `${routes} routes discovered`;
  if (game.expedition.active) return "crew outside";
  return "commons waiting";
}
