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
  calculateRouteMemoryReward,
  getExpeditionSignalStatus,
  getAvailableVillageProjectIds,
  getGearwellEquipmentView,
  getPressureAssistedPressPreview,
  getPumphouseValvePreview,
  getRates,
  getRouteChanceRewardPreview,
  getRouteCost,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRouteLockReason,
  getUsefulPartsBatchPlan,
  getUsefulSupplyBatchPlan,
  getUpgradeCost,
  getUpgradeEffectPreview,
  getVillageProjectLockReason,
  isVillageProjectCompleted
} from "../sim/core";
import {
  GEARWELL_FUTURE_RESOURCE_MAPPINGS,
  GEARWELL_RESOURCE_MAPPINGS
} from "../sim/gearwellEconomy";
import { RESOURCE_HARD_CAPS } from "../sim/finiteCap";
import {
  LIGHT_SOFT_STORAGE_LIMIT,
  getChargeProjection,
  getLightSoftCapPrestigePreview
} from "../sim/lightSoftCap";
import { getDispatchLockerView, type DispatchLockerItem } from "../sim/dropLocker";
import { DROP_SLOT_LABELS } from "../sim/dropPresentation";
import type {
  GameState,
  ChargeSpendMode,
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
  formatNumber,
  formatResourceAmount,
  formatResourceObject,
  formatRewardDefinitions,
  formatTimer,
  getMissingCosts
} from "./format";
import {
  CommandWorldStageOverlay,
  getCommandWorldStageState
} from "./CommandWorldStage";
import {
  CommandStationBackdrop,
  getCommandStationBackdropState
} from "./CommandStationBackdrop";
import "./CommandConsole.css";
import "./CommandStationBackdrop.css";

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
  if (typeof window === "undefined") return false;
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
  reducedMotion = false,
  onOpenPanel,
  onCoreAction,
  onActivateObjective,
  onSelectRoute,
  onStartRoute,
  onSignalCrew = () => {},
  onBuyUpgrade,
  onCompleteProject,
  onSelectDrop,
  onEquipDrop,
  onEquipGearwellItem = () => {},
  onPressureAssistPress = () => {},
  onUpgradePumphouseValve = () => {},
  onSetChargeSpendMode = () => {},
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
  readonly reducedMotion?: boolean;
  readonly onOpenPanel: (panel: ActivePanel) => void;
  readonly onCoreAction: (action: CommandConsoleAction) => void;
  readonly onActivateObjective: () => void;
  readonly onSelectRoute: (route: RouteId) => void;
  readonly onStartRoute: () => void;
  readonly onSignalCrew?: () => void;
  readonly onBuyUpgrade: (upgradeId: UpgradeId) => void;
  readonly onCompleteProject: (projectId: VillageProjectId) => void;
  readonly onSelectDrop: (instanceId: number | null) => void;
  readonly onEquipDrop: (instanceId: number) => void;
  readonly onEquipGearwellItem?: (instanceId: number) => void;
  readonly onPressureAssistPress?: () => void;
  readonly onUpgradePumphouseValve?: () => void;
  readonly onSetChargeSpendMode?: (spendMode: ChargeSpendMode) => void;
  readonly onAcknowledgeDropReveal: (instanceId: number) => void;
  readonly onAcknowledgeAllDropReveals: () => void;
}) {
  const displayObjective = getCommandConsoleDisplayObjective(
    game,
    objective,
    selectedRoute
  );
  const focus = getConsoleFocus(activePanel, displayObjective);
  const payoff = getVillagePayoffState(
    game,
    displayObjective,
    routeReturnSummary
  );
  const worldStage = getCommandWorldStageState({
    game,
    objective: displayObjective,
    selectedRoute,
    routeReturnSummary,
    reducedMotion
  });
  const stationBackdrop = getCommandStationBackdropState({
    game,
    objective: displayObjective,
    focus,
    selectedRoute,
    routeReturnSummary,
    reducedMotion
  });

  return (
    <section
      className="command-console"
      data-payoff-kind={payoff.kind}
      data-route-return={routeReturnSummary ? "true" : "false"}
      data-focus={focus}
      data-station-screen={stationBackdrop.screenId}
      data-station-activity={stationBackdrop.activity}
      data-world-screen={worldStage.screenId}
      data-world-phase={worldStage.phase}
      aria-label="Command console prototype"
    >
      <ConsoleTopRail
        game={game}
        objective={displayObjective}
        routeReturnSummary={routeReturnSummary}
      />
      <main
        className="command-console-stage"
        data-payoff-kind={payoff.kind}
        aria-label="Village command stage"
      >
        <div className="command-village-viewport">{village}</div>
        <CommandWorldStageOverlay bindings={worldStage} />
        <CommandStationBackdrop bindings={stationBackdrop} placement="stage" />
        <ConsoleStageCausalityCue
          payoff={payoff}
          routeReturnSummary={routeReturnSummary}
        />
      </main>
      <ConsoleSidePanel
        game={game}
        objective={objective}
        displayObjective={displayObjective}
        activeFocus={focus}
        stationBackdrop={stationBackdrop}
        payoff={payoff}
        selectedRoute={selectedRoute}
        availableRoutes={availableRoutes}
        routeReturnSummary={routeReturnSummary}
        playtestProbe={playtestProbe}
        onOpenPanel={onOpenPanel}
        onCoreAction={onCoreAction}
        onActivateObjective={onActivateObjective}
        onSelectRoute={onSelectRoute}
        onStartRoute={onStartRoute}
        onSignalCrew={onSignalCrew}
        onBuyUpgrade={onBuyUpgrade}
        onCompleteProject={onCompleteProject}
        onSelectDrop={onSelectDrop}
        onEquipDrop={onEquipDrop}
        onEquipGearwellItem={onEquipGearwellItem}
        onPressureAssistPress={onPressureAssistPress}
        onUpgradePumphouseValve={onUpgradePumphouseValve}
        onSetChargeSpendMode={onSetChargeSpendMode}
        onAcknowledgeDropReveal={onAcknowledgeDropReveal}
        onAcknowledgeAllDropReveals={onAcknowledgeAllDropReveals}
      />
      <ConsoleStepRail
        game={game}
        objective={displayObjective}
        selectedRoute={selectedRoute}
        routeReturnSummary={routeReturnSummary}
        onOpenPanel={onOpenPanel}
        onCoreAction={onCoreAction}
        onActivateObjective={onActivateObjective}
        onEquipDrop={onEquipDrop}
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
          <dt>Signal</dt>
          <dd>
            {summary.routeSignalsApplied}/{summary.routeSignalAttempts}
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

function ConsolePaperNoteOverlay({
  game,
  objective,
  routeReturnSummary
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
}) {
  const payoff = getVillagePayoffState(game, objective, routeReturnSummary);

  return (
    <aside
      className={[
        "command-paper-note",
        routeReturnSummary ? "has-route-return" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      data-payoff-kind={payoff.kind}
      aria-label="Commons consequence"
    >
      <div className="command-paper-note-stamp">
        {routeReturnSummary
          ? routeReturnSummary.firstClear
            ? "First clear"
            : "Returned"
          : payoff.eyebrow}
      </div>
      <div className="command-paper-note-copy">
        <span>{getVillagePayoffLabel(game)}</span>
        <strong>{payoff.title}</strong>
        <p>{payoff.reaction}</p>
      </div>
      <dl className="command-paper-note-facts">
        <div>
          <dt>Changed</dt>
          <dd>{payoff.changed}</dd>
        </div>
        <div>
          <dt>Next</dt>
          <dd>{payoff.nextPayoff}</dd>
        </div>
        <div>
          <dt>Why</dt>
          <dd>{payoff.why}</dd>
        </div>
      </dl>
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
    </aside>
  );
}

function ConsoleReturnCausalityChain({
  summary,
  payoff
}: {
  readonly summary: CommandConsoleRouteReturnSummary;
  readonly payoff: VillagePayoffState;
}) {
  const firstClearBonus = getFirstClearBonusCopy(summary);
  const intelLine =
    firstClearBonus ??
    summary.notes.find((note) => note.startsWith("Recovered intel:")) ??
    "Still mapping; no new first-clear intel.";

  return (
    <section
      className="command-return-causality"
      aria-label="Route return causality"
    >
      <ol>
        <li data-tone="mint">
          <span>01 returned</span>
          <strong>Crew is home</strong>
          <small>{summary.routeName}</small>
        </li>
        <li data-tone="amber">
          <span>02 ledger</span>
          <strong>{summary.rewardLine}</strong>
          <small>{payoff.changed}</small>
        </li>
        <li data-tone="violet">
          <span>03 intel</span>
          <strong>{summary.firstClear ? "World mapped" : "Still mapping"}</strong>
          <small>{intelLine}</small>
        </li>
        <li data-tone="mint">
          <span>04 next press</span>
          <strong>{summary.nextTitle}</strong>
          <small>{summary.nextActionLabel}</small>
        </li>
      </ol>
    </section>
  );
}

function ConsoleStageCausalityCue({
  payoff,
  routeReturnSummary
}: {
  readonly payoff: VillagePayoffState;
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
}) {
  const showRoutePath =
    Boolean(routeReturnSummary) ||
    payoff.kind === "project-ready" ||
    payoff.kind === "locker-ready";
  const boardLabel =
    payoff.kind === "project-ready"
      ? "Project ready"
      : payoff.kind === "project-built"
        ? "Commons changed"
        : routeReturnSummary
          ? "Return logged"
          : "Board waiting";

  return (
    <div className="command-stage-causality" aria-hidden="true">
      {showRoutePath && (
        <svg
          className="command-stage-route-line"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path d="M12 78 C 28 52, 54 62, 72 30 S 88 22, 94 18" />
        </svg>
      )}
      <div className="command-stage-gate-pip" />
      <div className="command-stage-board-pip" data-lit={showRoutePath ? "true" : "false"}>
        <span>{boardLabel}</span>
      </div>
    </div>
  );
}

function ConsoleSidePanel({
  game,
  objective,
  displayObjective,
  activeFocus,
  stationBackdrop,
  payoff,
  selectedRoute,
  availableRoutes,
  routeReturnSummary,
  playtestProbe,
  onOpenPanel,
  onCoreAction,
  onActivateObjective,
  onSelectRoute,
  onStartRoute,
  onSignalCrew,
  onBuyUpgrade,
  onCompleteProject,
  onSelectDrop,
  onEquipDrop,
  onEquipGearwellItem,
  onPressureAssistPress,
  onUpgradePumphouseValve,
  onSetChargeSpendMode,
  onAcknowledgeDropReveal,
  onAcknowledgeAllDropReveals
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly displayObjective: RunObjective;
  readonly activeFocus: ConsoleFocus;
  readonly stationBackdrop: ReturnType<typeof getCommandStationBackdropState>;
  readonly payoff: VillagePayoffState;
  readonly selectedRoute: RouteId;
  readonly availableRoutes: readonly RouteId[];
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
  readonly playtestProbe?: CommandConsolePlaytestProbe | null;
  readonly onOpenPanel: (panel: ActivePanel) => void;
  readonly onCoreAction: (action: CommandConsoleAction) => void;
  readonly onActivateObjective: () => void;
  readonly onSelectRoute: (route: RouteId) => void;
  readonly onStartRoute: () => void;
  readonly onSignalCrew: () => void;
  readonly onBuyUpgrade: (upgradeId: UpgradeId) => void;
  readonly onCompleteProject: (projectId: VillageProjectId) => void;
  readonly onSelectDrop: (instanceId: number | null) => void;
  readonly onEquipDrop: (instanceId: number) => void;
  readonly onEquipGearwellItem: (instanceId: number) => void;
  readonly onPressureAssistPress: () => void;
  readonly onUpgradePumphouseValve: () => void;
  readonly onSetChargeSpendMode: (spendMode: ChargeSpendMode) => void;
  readonly onAcknowledgeDropReveal: (instanceId: number) => void;
  readonly onAcknowledgeAllDropReveals: () => void;
}) {
  const showCommonsConsequence =
    activeFocus !== "projects" &&
    activeFocus !== "workshop" &&
    !(activeFocus === "routes" && game.expedition.active);

  return (
    <aside
      className={[
        "command-side-panel",
        playtestProbe ? "has-playtest-probe" : "",
        routeReturnSummary ? "has-route-return" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      data-focus={activeFocus}
      data-station-screen={stationBackdrop.screenId}
      data-station-activity={stationBackdrop.activity}
      data-payoff-kind={payoff.kind}
      aria-label="Context panel"
    >
      <CommandStationBackdrop bindings={stationBackdrop} />
      <div className="command-side-panel-header">
        <span>{getSidePanelEyebrow(activeFocus, routeReturnSummary)}</span>
        <strong>{getSidePanelTitle(activeFocus, displayObjective, selectedRoute)}</strong>
      </div>
      {showCommonsConsequence && (
        <ConsolePaperNoteOverlay
          game={game}
          objective={displayObjective}
          routeReturnSummary={routeReturnSummary}
        />
      )}
      {routeReturnSummary && showCommonsConsequence && (
        <ConsoleReturnCausalityChain
          summary={routeReturnSummary}
          payoff={payoff}
        />
      )}
      {activeFocus === "routes" ? (
        <ConsoleRouteLane
          game={game}
          objective={objective}
          selectedRoute={selectedRoute}
          availableRoutes={availableRoutes}
          onSelectRoute={onSelectRoute}
          onStartRoute={onStartRoute}
          onSignalCrew={onSignalCrew}
        />
      ) : activeFocus === "projects" ? (
        <ConsoleProjectLane
          game={game}
          objective={objective}
          onCompleteProject={onCompleteProject}
          onSelectDrop={onSelectDrop}
          onEquipDrop={onEquipDrop}
          onAcknowledgeDropReveal={onAcknowledgeDropReveal}
          onAcknowledgeAllDropReveals={onAcknowledgeAllDropReveals}
        />
      ) : activeFocus === "locker" ? (
        <ConsoleLockerLane
          game={game}
          onSelectDrop={onSelectDrop}
          onEquipDrop={onEquipDrop}
          onAcknowledgeDropReveal={onAcknowledgeDropReveal}
          onAcknowledgeAllDropReveals={onAcknowledgeAllDropReveals}
        />
      ) : (
        <ConsoleCoreLane
          game={game}
          objective={displayObjective}
          activeFocus={activeFocus}
          selectedRoute={selectedRoute}
          onAction={onCoreAction}
          onActivateObjective={onActivateObjective}
          onBuyUpgrade={onBuyUpgrade}
          onEquipGearwellItem={onEquipGearwellItem}
          onPressureAssistPress={onPressureAssistPress}
          onUpgradePumphouseValve={onUpgradePumphouseValve}
          onSetChargeSpendMode={onSetChargeSpendMode}
        />
      )}
      <ConsoleSideShortcuts activeFocus={activeFocus} onOpenPanel={onOpenPanel} />
      {playtestProbe && <ConsolePlaytestProbe probe={playtestProbe} />}
    </aside>
  );
}

function ConsoleTopRail({
  game,
  objective,
  routeReturnSummary
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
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
  const resourceDeltas = getTopRailResourceDeltas(routeReturnSummary);

  return (
    <header className="command-top-rail">
      <div className="command-brand">
        <span>Rainline Commons</span>
        <strong>Command view</strong>
        <small>
          {activeRoute && activeProgress
            ? `${activeRoute.name}: ${activeProgress.remainingLabel}`
            : objective.title}
        </small>
      </div>
      <div className="command-resources" aria-label="Resources">
        {TOP_RAIL_RESOURCES.map((resource) => {
          const delta = resourceDeltas[resource.id];
          return (
            <span
              key={resource.id}
              className="command-resource-chip"
              data-resource={resource.id}
              data-has-delta={delta ? "true" : "false"}
            >
              <i className="command-resource-icon" aria-hidden="true" />
              <b>{resource.label}</b>
              <strong className="command-resource-value">
                {formatResourceAmount(resource.id, game.resources[resource.id])}
              </strong>
              {delta && <em>{delta}</em>}
            </span>
          );
        })}
      </div>
      <div className="command-objective" aria-label="Rail objective">
        <span>Objective</span>
        <strong>{objective.title}</strong>
        <small>{getObjectiveBottleneck(objective)}</small>
      </div>
      <div className="command-route-timer" aria-label="Rail status">
        <span>{activeRoute && activeProgress ? "Route timer" : "Menu"}</span>
        <strong>
          {activeRoute && activeProgress ? activeProgress.remainingLabel : "Gate"}
        </strong>
        <small>
          {activeRoute && activeProgress
            ? activeRoute.name
            : routeReturnSummary?.nextTitle ?? "Esc closes panel"}
        </small>
      </div>
    </header>
  );
}

function ConsoleSideShortcuts({
  activeFocus,
  onOpenPanel
}: {
  readonly activeFocus: ConsoleFocus;
  readonly onOpenPanel: (panel: ActivePanel) => void;
}) {
  return (
    <nav className="command-side-shortcuts" aria-label="Context shortcuts">
      {CONSOLE_MODULES.filter((module) => module.id !== "locker").map((module) => (
        <button
          key={module.id}
          type="button"
          className={activeFocus === module.id ? "active" : ""}
          data-module={module.id}
          data-role="shortcut"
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

function getSidePanelEyebrow(
  activeFocus: ConsoleFocus,
  routeReturnSummary: CommandConsoleRouteReturnSummary | null
): string {
  if (routeReturnSummary && activeFocus === "projects") return "Return handoff";
  if (activeFocus === "routes") return "Lantern Gate";
  if (activeFocus === "projects") return "Project Board";
  if (activeFocus === "workshop") return "Solder Nook";
  if (activeFocus === "locker") return "Dispatch Locker";
  return "Glowhouse";
}

function getSidePanelTitle(
  activeFocus: ConsoleFocus,
  objective: RunObjective,
  selectedRoute: RouteId
): string {
  if (activeFocus === "routes") return ROUTES[selectedRoute].name;
  if (activeFocus === "projects") return objective.targetProjectId
    ? PROJECTS[objective.targetProjectId].shortName
    : "Next civic spend";
  if (activeFocus === "workshop") return "Convert and pack";
  if (activeFocus === "locker") return "Route finds";
  return objective.title;
}

function ConsoleCoreLane({
  game,
  objective,
  activeFocus,
  selectedRoute,
  onAction,
  onActivateObjective,
  onBuyUpgrade,
  onEquipGearwellItem,
  onPressureAssistPress,
  onUpgradePumphouseValve,
  onSetChargeSpendMode
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly activeFocus: ConsoleFocus;
  readonly selectedRoute: RouteId;
  readonly onAction: (action: CommandConsoleAction) => void;
  readonly onActivateObjective: () => void;
  readonly onBuyUpgrade: (upgradeId: UpgradeId) => void;
  readonly onEquipGearwellItem: (instanceId: number) => void;
  readonly onPressureAssistPress: () => void;
  readonly onUpgradePumphouseValve: () => void;
  readonly onSetChargeSpendMode: (spendMode: ChargeSpendMode) => void;
}) {
  const actions = getConsoleCoreActions(game, objective, selectedRoute);
  const primaryActionId = getPrimaryCoreActionId(actions);
  const showObjectiveButton = primaryActionId === null;
  return (
    <section
      className={[
        "command-card",
        "command-core-card",
        activeFocus === "grow" ? "has-grow-upgrade" : "",
        activeFocus === "workshop" ? "has-gearwell-greybox" : ""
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
            data-action={action.id}
            data-role={getCorePanelActionRole(action)}
            data-next-action={action.id === primaryActionId ? "true" : undefined}
            disabled={!action.enabled}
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
      {activeFocus === "workshop" && (
        <ConsoleGearwellGreybox
          game={game}
          selectedRoute={selectedRoute}
          onEquipGearwellItem={onEquipGearwellItem}
          onPressureAssistPress={onPressureAssistPress}
          onUpgradePumphouseValve={onUpgradePumphouseValve}
          onSetChargeSpendMode={onSetChargeSpendMode}
        />
      )}
      {showObjectiveButton && (
        <button
          type="button"
          className="command-primary-button"
          onClick={onActivateObjective}
        >
          {objective.actionLabel ?? "Use objective"}
        </button>
      )}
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
  const softCapActive = rates.lightSoftCap.status === "soft-capped";

  return (
    <section className="command-grow-upgrade" aria-label="Glowhouse upgrade">
      <div>
        <span>Glowhouse upgrade</span>
        <strong>{definition.displayName}</strong>
      </div>
      <p>
        Biomass {formatResourceAmount("biomass", game.resources.biomass)} at{" "}
        {formatLightBridgeRate(rates.biomassPerSecond)}
        {softCapActive ? " effective" : ""}.
        {softCapActive ? (
          <span> Raw {formatLightBridgeRate(rates.rawBiomassPerSecond)} before soft-cap.</span>
        ) : null}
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

function ConsoleGearwellGreybox({
  game,
  selectedRoute,
  onEquipGearwellItem,
  onPressureAssistPress,
  onUpgradePumphouseValve,
  onSetChargeSpendMode
}: {
  readonly game: GameState;
  readonly selectedRoute: RouteId;
  readonly onEquipGearwellItem: (instanceId: number) => void;
  readonly onPressureAssistPress: () => void;
  readonly onUpgradePumphouseValve: () => void;
  readonly onSetChargeSpendMode: (spendMode: ChargeSpendMode) => void;
}) {
  const rates = getRates(game);
  const equipmentView = getGearwellEquipmentView(game);
  const pressurePreview = getPressureAssistedPressPreview(game);
  const valvePreview = getPumphouseValvePreview(game);
  const selectedRouteDef = ROUTES[selectedRoute];
  const currentBiomassRate = rates.biomassPerSecond;
  const rawBiomassRate = rates.rawBiomassPerSecond;
  const lightSoftCap = rates.lightSoftCap;
  const prestigePreview = getLightSoftCapPrestigePreview(game);
  const chargeProjection = getChargeProjection(game);
  const bankedRouteMemoryReward = calculateRouteMemoryReward(game, {
    chargeSpendMode: "bank"
  });
  const catalystRouteMemoryReward = calculateRouteMemoryReward(game, {
    chargeSpendMode: "route_memory_catalyst"
  });

  return (
    <section
      className="command-gearwell-greybox"
      aria-label="Gearwell NGU Greybox"
    >
      <div className="command-card-header">
        <span>Gearwell NGU greybox</span>
        <strong>Ugly proof panel</strong>
      </div>
      <div
        className="command-gearwell-magnitude-strip"
        aria-label="Workshop rig magnitude readout"
      >
        <span>
          {equipmentView.equippedItem
            ? equipmentView.equippedItem.instance.name
            : "No Workshop rig"}
        </span>
        <strong>{formatLightBridgeRate(currentBiomassRate)}</strong>
        <small>
          x{equipmentView.biomassMultiplier.toFixed(2)} raw{" "}
          {formatLightBridgeRate(rawBiomassRate)}
        </small>
      </div>
      <div
        className="command-gearwell-gauges"
        aria-label="Gearwell glance gauges"
      >
        {GEARWELL_RESOURCE_MAPPINGS.map((mapping) => (
          <div key={mapping.resourceId} data-status={mapping.status}>
            <span>{mapping.displayLabel}</span>
            {mapping.resourceId === "biomass" ? (
              <>
                <strong>
                  {formatLightBridgeNumber(lightSoftCap.rawAmount)} raw
                </strong>
                <small>
                  {formatLightBridgeNumber(lightSoftCap.effectiveAmount)}{" "}
                  effective; {formatLightSoftCapPenalty(lightSoftCap)}
                </small>
              </>
            ) : (
              <>
                <strong>
                  {formatResourceAmount(
                    mapping.resourceId,
                    game.resources[mapping.resourceId]
                  )}
                </strong>
                <small>
                  cap {formatResourceAmount(
                    mapping.resourceId,
                    RESOURCE_HARD_CAPS[mapping.resourceId]
                  )}
                </small>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="command-gearwell-ledger" aria-label="Gearwell optimizer ledger">
        <section
          className="command-light-softcap-panel"
          aria-label="Light soft-cap bridge"
        >
          <h3>Light soft-cap bridge</h3>
          <dl className="command-gearwell-math">
            <div>
              <dt>Raw Light amount</dt>
              <dd>{formatLightBridgeNumber(lightSoftCap.rawAmount)}</dd>
            </div>
            <div>
              <dt>Effective Light amount</dt>
              <dd>{formatLightBridgeNumber(lightSoftCap.effectiveAmount)}</dd>
            </div>
            <div>
              <dt>Soft-cap threshold</dt>
              <dd>
                Soft cap at{" "}
                {formatLightBridgeNumber(lightSoftCap.threshold)} Light
              </dd>
            </div>
            <div>
              <dt>Soft-cap penalty</dt>
              <dd>{formatLightSoftCapPenalty(lightSoftCap)}</dd>
            </div>
            <div>
              <dt>Raw Light/sec</dt>
              <dd>{formatLightBridgeRate(lightSoftCap.rawPerSecond)}</dd>
            </div>
            <div>
              <dt>Effective Light/sec</dt>
              <dd>{formatLightBridgeRate(lightSoftCap.effectivePerSecond)}</dd>
            </div>
            {lightSoftCap.rawAmount >= LIGHT_SOFT_STORAGE_LIMIT ? (
              <div>
                <dt>Storage wall</dt>
                <dd>Raw Light at storage wall - only prestige unlocks further growth.</dd>
              </div>
            ) : null}
            <div>
              <dt>Time-to-next-prestige</dt>
              <dd>{formatLightPrestigeEta(prestigePreview.etaMs)}</dd>
            </div>
            <div>
              <dt>Projected route memory</dt>
              <dd>
                +{formatResourceAmount("routeMemory", prestigePreview.projectedReward)}{" "}
                route memory
              </dd>
            </div>
            <div>
              <dt>Projection inputs</dt>
              <dd>
                Rig x{prestigePreview.equipmentMultiplier.toFixed(2)}; Pumphouse{" "}
                {prestigePreview.pumphouseBranchSignal.toFixed(3)}
              </dd>
            </div>
          </dl>
        </section>
        <ConsolePumphouseInterlock
          game={game}
          pressurePreview={pressurePreview}
          valvePreview={valvePreview}
          onPressureAssistPress={onPressureAssistPress}
          onUpgradePumphouseValve={onUpgradePumphouseValve}
        />
        <section
          className="command-charge-ledger"
          aria-label="Charge interlock ledger"
        >
          <h3>Charge interlock</h3>
          <dl className="command-gearwell-math">
            <div>
              <dt>Current Charge</dt>
              <dd>{formatResourceAmount("charge", game.resources.charge)}</dd>
            </div>
            <div>
              <dt>Projected Charge mint</dt>
              <dd>
                +{formatResourceAmount("charge", chargeProjection.projectedMint)}
              </dd>
            </div>
            <div>
              <dt>Charge after departure</dt>
              <dd>
                {formatResourceAmount(
                  "charge",
                  chargeProjection.retainedChargeAfterReset
                )}
              </dd>
            </div>
            <div>
              <dt>Route-memory catalyst</dt>
              <dd>
                x{chargeProjection.routeMemoryRewardMultiplier.toFixed(2)} reward
                {chargeProjection.catalystChargeSpent > 0
                  ? `; spends ${formatResourceAmount(
                      "charge",
                      chargeProjection.catalystChargeSpent
                    )} Charge`
                  : ""}
              </dd>
            </div>
            <div>
              <dt>Bank preview</dt>
              <dd>
                +{formatResourceAmount("routeMemory", bankedRouteMemoryReward)} route
                memory
              </dd>
            </div>
            <div>
              <dt>Spend preview</dt>
              <dd>
                +{formatResourceAmount("routeMemory", catalystRouteMemoryReward)}{" "}
                route memory
              </dd>
            </div>
          </dl>
          <div className="command-pumphouse-actions">
            <button
              type="button"
              className={game.chargePlan.spendMode === "bank" ? "active" : ""}
              disabled={game.chargePlan.spendMode === "bank"}
              onClick={() => onSetChargeSpendMode("bank")}
            >
              <strong>Bank Charge</strong>
              <small>Reserve departure Charge for a later catalyst run.</small>
            </button>
            <button
              type="button"
              className={
                game.chargePlan.spendMode === "route_memory_catalyst"
                  ? "active"
                  : ""
              }
              disabled={game.chargePlan.spendMode === "route_memory_catalyst"}
              onClick={() => onSetChargeSpendMode("route_memory_catalyst")}
            >
              <strong>Spend Charge on route memory</strong>
              <small>
                Route half of the projected mint into this Major Expedition reward.
              </small>
            </button>
          </div>
          <p className="command-gearwell-proof-copy">
            B4b proof: Light pressure mints Charge, and the saved plan changes the
            route-memory reward preview without creating a new reset verb.
          </p>
        </section>
        <section>
          <h3>Resource mapping</h3>
          <div className="command-gearwell-table" role="table">
            {GEARWELL_RESOURCE_MAPPINGS.map((mapping) => (
              <div key={mapping.resourceId} role="row">
                <span>{mapping.resourceId}</span>
                <strong>{mapping.fictionLabel}</strong>
                <em>{mapping.status}</em>
              </div>
            ))}
            {GEARWELL_FUTURE_RESOURCE_MAPPINGS.map((mapping) => (
              <div key={mapping.resourceId} role="row">
                <span>{mapping.resourceId}</span>
                <strong>{mapping.fictionLabel}</strong>
                <em>{mapping.status}</em>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h3>Rates and conversion math</h3>
          <dl className="command-gearwell-math">
            <div>
              <dt>Light/sec</dt>
              <dd>{formatLightBridgeRate(rates.biomassPerSecond)}</dd>
            </div>
            <div>
              <dt>Raw Light/sec</dt>
              <dd>{formatLightBridgeRate(rates.rawBiomassPerSecond)}</dd>
            </div>
            <div>
              <dt>Light -&gt; Salvage</dt>
              <dd>{formatResourceAmount("biomass", rates.biomassPerPart)} per part</dd>
            </div>
            <div>
              <dt>Pressure-assisted</dt>
              <dd>
                {formatResourceAmount(
                  "biomass",
                  pressurePreview.effectiveBiomassCost
                )}{" "}
                per part with {formatResourceAmount("steam", pressurePreview.steamCost)} Steam
              </dd>
            </div>
            <div>
              <dt>Salvage -&gt; Provisions</dt>
              <dd>{formatResourceAmount("parts", rates.partsPerSupply)} per supply</dd>
            </div>
            <div>
              <dt>Route reward</dt>
              <dd>x{rates.expeditionMultiplier.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Route speed</dt>
              <dd>x{rates.expeditionSpeedMultiplier.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Selected route</dt>
              <dd>
                {selectedRouteDef.name}: {formatCostObject(getRouteCost(game, selectedRoute))}
              </dd>
            </div>
          </dl>
        </section>
        <section>
          <h3>One-slot equipment proof</h3>
          <div className="command-gearwell-slot" aria-label="Workshop rig slot">
            <span>{equipmentView.slotLabel}</span>
            <strong>
              {equipmentView.equippedItem
                ? equipmentView.equippedItem.instance.name
                : "Empty"}
            </strong>
            <small>
              Current multiplier x{equipmentView.biomassMultiplier.toFixed(2)}.
            </small>
            <div className="command-gearwell-rate-readout">
              <span>Current Light/sec</span>
              <strong>{formatLightBridgeRate(currentBiomassRate)}</strong>
            </div>
          </div>
          <div className="command-gearwell-items" aria-label="Prototype rig items">
            {equipmentView.inventory.map((item) => {
              const previewRate =
                rates.rawBiomassPerSecond / equipmentView.biomassMultiplier *
                (1 + item.instance.rolledValue / 100);
              const effectivePreviewRate =
                previewRate * lightSoftCap.rawToEffectiveMultiplier;
              return (
                <button
                  key={item.instance.instanceId}
                  type="button"
                  className={item.equipped ? "active" : ""}
                  disabled={item.equipped}
                  onClick={() => onEquipGearwellItem(item.instance.instanceId)}
                >
                  <strong>{item.instance.name}</strong>
                  <span>{item.effectLabel}</span>
                  <small>
                    Preview {formatLightBridgeRate(effectivePreviewRate)}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
      </div>
      <p className="command-gearwell-proof-copy">
        This panel intentionally uses boxes and labels only. It tests whether the
        explicit ledger can carry optimizer information before new Gearwell art.
      </p>
    </section>
  );
}

function ConsolePumphouseInterlock({
  game,
  pressurePreview,
  valvePreview,
  onPressureAssistPress,
  onUpgradePumphouseValve
}: {
  readonly game: GameState;
  readonly pressurePreview: ReturnType<typeof getPressureAssistedPressPreview>;
  readonly valvePreview: ReturnType<typeof getPumphouseValvePreview>;
  readonly onPressureAssistPress: () => void;
  readonly onUpgradePumphouseValve: () => void;
}) {
  return (
    <section className="command-pumphouse-panel" aria-label="The Pumphouse">
      <h3>The Pumphouse</h3>
      <dl className="command-gearwell-math">
        <div>
          <dt>Steam source</dt>
          <dd>
            {game.works.pumphouse.unlocked
              ? game.works.pumphouse.lastPressureSource ?? "Route returns"
              : "Locked until a starter route returns"}
          </dd>
        </div>
        <div>
          <dt>Current Steam</dt>
          <dd>{formatResourceAmount("steam", game.resources.steam)}</dd>
        </div>
        <div>
          <dt>Pressure spend</dt>
          <dd>
            {formatResourceAmount("steam", pressurePreview.steamCost)} Steam for{" "}
            {formatResourceAmount("biomass", pressurePreview.savedBiomass)} Light saved
          </dd>
        </div>
        <div>
          <dt>Baseline Light cost</dt>
          <dd>
            {formatResourceAmount("biomass", pressurePreview.baselineBiomassCost)}
          </dd>
        </div>
        <div>
          <dt>Effective Light cost</dt>
          <dd>
            {formatResourceAmount("biomass", pressurePreview.effectiveBiomassCost)}
          </dd>
        </div>
        <div>
          <dt>Why locked</dt>
          <dd>{pressurePreview.lockReason ?? "Steam is ready for the next press."}</dd>
        </div>
      </dl>
      <div className="command-pumphouse-actions">
        <button
          type="button"
          disabled={!pressurePreview.canPress}
          onClick={onPressureAssistPress}
        >
          <strong>Pressure-Assisted Press</strong>
          <small>
            Spend Steam now to reduce the next Light -&gt; Salvage batch cost.
          </small>
        </button>
        <button
          type="button"
          disabled={!valvePreview.canUpgrade}
          onClick={onUpgradePumphouseValve}
        >
          <strong>
            Save toward valve level {valvePreview.nextLevel}
            <span className="command-pumphouse-action-projection">
              +{valvePreview.nextRouteSteamBonus} Steam/route
            </span>
          </strong>
          <small>
            Cost {formatResourceAmount("steam", valvePreview.cost)} Steam; future
            route returns gain +{valvePreview.nextRouteSteamBonus} Steam.
          </small>
        </button>
      </div>
      <p className="command-gearwell-proof-copy">
        B2 proof: Lantern Gate route pressure feeds The Pumphouse, then Steam gates
        a Workshop conversion choice.
      </p>
    </section>
  );
}

function formatLightBridgeRate(value: number): string {
  return `${formatLightBridgeNumber(value)}/sec`;
}

function formatLightBridgeNumber(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value >= 1_000) return formatNumber(value);
  return value
    .toFixed(value >= 100 ? 0 : 2)
    .replace(/\.00$/, "")
    .replace(/(\.\d)0$/, "$1");
}

function formatLightPrestigeEta(etaMs: number | null): string {
  return etaMs === null ? "Below soft-cap threshold" : formatTimer(etaMs);
}

function formatLightSoftCapPenalty(
  lightSoftCap: ReturnType<typeof getRates>["lightSoftCap"]
): string {
  const penalty = `${lightSoftCap.penaltyPercent}% soft-cap`;
  return lightSoftCap.penaltyPercent > 0 ? `-${penalty}` : penalty;
}

function ConsoleRouteLane({
  game,
  objective,
  selectedRoute,
  availableRoutes,
  onSelectRoute,
  onStartRoute,
  onSignalCrew
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly selectedRoute: RouteId;
  readonly availableRoutes: readonly RouteId[];
  readonly onSelectRoute: (route: RouteId) => void;
  readonly onStartRoute: () => void;
  readonly onSignalCrew: () => void;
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
  const activeRouteProgress =
    game.expedition.active && game.expedition.routeId
      ? formatExpeditionProgress({
          remainingMs: game.expedition.remainingMs,
          durationMs: game.expedition.durationMs
        })
      : null;
  const signalStatus = getExpeditionSignalStatus(game);
  const routeStatus = game.expedition.active
    ? game.expedition.routeId === routeId
      ? "in-progress"
      : "crew-busy"
    : canDispatch
      ? "ready"
      : "locked";

  return (
    <section
      className="command-card command-route-card"
      data-route-status={routeStatus}
      aria-label="Routes"
    >
      <div className="command-card-header">
        <span>Route manifest</span>
        <strong>{selected.name}</strong>
      </div>
      <div className="command-route-manifest">
        <div className="command-route-art-card" aria-hidden="true">
          <span>
            {firstClearPending
              ? "First clear"
              : routeStatus === "in-progress"
                ? "Crew outside"
                : routeStatus === "ready"
                  ? "Ready"
                  : "Manifest"}
          </span>
          <i>{selected.glyph}</i>
        </div>
        <div className="command-route-manifest-copy">
          <span>Destination</span>
          <strong>{selected.name}</strong>
          <small>{getRouteManifestSignoff(game, routeId, routeStatus)}</small>
        </div>
      </div>
      {activeRouteProgress && (
        <ConsoleRouteInProgressStatus
          routeName={ROUTES[game.expedition.routeId!].name}
          remainingLabel={activeRouteProgress.remainingLabel}
          progressPercent={activeRouteProgress.progressFraction * 100}
          objective={objective}
          signalStatus={signalStatus}
          onSignalCrew={onSignalCrew}
        />
      )}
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
        <div>
          <dt>Ready</dt>
          <dd>{getRouteReadinessLabel(lockReason, canDispatch, game.expedition.active)}</dd>
        </div>
        <div>
          <dt>Sign-off</dt>
          <dd>{canDispatch ? "Crew can leave" : lockReason ?? "Gate occupied"}</dd>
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
        className="command-primary-button command-route-dispatch-button"
        data-role={canDispatch ? "ceremony" : "status"}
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

function ConsoleRouteInProgressStatus({
  routeName,
  remainingLabel,
  progressPercent,
  objective,
  signalStatus,
  onSignalCrew
}: {
  readonly routeName: string;
  readonly remainingLabel: string;
  readonly progressPercent: number;
  readonly objective: RunObjective;
  readonly signalStatus: ReturnType<typeof getExpeditionSignalStatus>;
  readonly onSignalCrew: () => void;
}) {
  const showSignal = signalStatus.eligible;
  return (
    <section className="command-route-progress" aria-label="Route in progress">
      <div>
        <span>Crew lantern</span>
        <strong>{routeName}</strong>
        <small>ETA {remainingLabel}</small>
      </div>
      <div className="command-route-progress-track" aria-hidden="true">
        <i style={{ width: `${Math.round(progressPercent)}%` }} />
      </div>
      {showSignal && (
        <div className="command-route-signal" aria-label="Lantern Check">
          <div>
            <span>Lantern Check</span>
            <strong>{getSignalProgressCopy(signalStatus)}</strong>
            <small>
              Shortens this route only. Rewards stay the same.
            </small>
          </div>
          <button
            type="button"
            disabled={!signalStatus.ready}
            onClick={onSignalCrew}
          >
            {getSignalButtonCopy(signalStatus)}
          </button>
        </div>
      )}
      <p>
        Meanwhile: use the action queue for the current bottleneck.{" "}
        {getObjectiveBottleneck(objective)}
      </p>
    </section>
  );
}

function getSignalButtonCopy(
  signalStatus: ReturnType<typeof getExpeditionSignalStatus>
): string {
  if (signalStatus.capped) return "Signal steady";
  if (!signalStatus.ready) {
    return `Signal in ${formatTimer(signalStatus.nextReadyInMs)}`;
  }
  return `Signal crew - shave ${formatTimer(signalStatus.bonusPerCheckMs)}`;
}

function getSignalProgressCopy(
  signalStatus: ReturnType<typeof getExpeditionSignalStatus>
): string {
  return `${signalStatus.checksThisRoute}/4 checks - ${formatTimer(
    signalStatus.bonusMsApplied
  )} saved`;
}

function getRouteDecisionLabel(game: GameState, routeId: RouteId): string {
  switch (routeId) {
    case "market_alley_ruins":
      return "Short repeat";
    case "rooftop_scrapline":
      return "Bigger haul";
    case "flooded_server_farm":
      return getRouteLockReason(game, routeId)
        ? "After starter return"
        : "Richer, longer";
    default:
      return "Next route";
  }
}

function getRouteReadinessLabel(
  lockReason: string | null,
  canDispatch: boolean,
  expeditionActive: boolean
): string {
  if (expeditionActive) return "Crew already out";
  if (canDispatch) return "Ready";
  return lockReason ?? "Needs supplies";
}

function getRouteManifestSignoff(
  game: GameState,
  routeId: RouteId,
  routeStatus: "ready" | "locked" | "in-progress" | "crew-busy"
): string {
  if (routeStatus === "in-progress") {
    return "Gate lamps are tracking this crew now.";
  }
  if (routeStatus === "crew-busy") {
    return "One route at a time; keep the Commons useful while they are out.";
  }
  if (routeStatus === "ready") {
    return game.prestige.lifetimeRouteCompletions[routeId] <= 0
      ? "First dispatch needs a clean sign-off."
      : "Manifest checked; crew can leave.";
  }
  return getRouteLockReason(game, routeId) ?? "Manifest is waiting on supplies.";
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
  onCompleteProject,
  onSelectDrop,
  onEquipDrop,
  onAcknowledgeDropReveal,
  onAcknowledgeAllDropReveals
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly onCompleteProject: (projectId: VillageProjectId) => void;
  readonly onSelectDrop: (instanceId: number | null) => void;
  readonly onEquipDrop: (instanceId: number) => void;
  readonly onAcknowledgeDropReveal: (instanceId: number) => void;
  readonly onAcknowledgeAllDropReveals: () => void;
}) {
  const rows = getConsoleProjectRows(game, objective).slice(0, 4);
  const lockerView = getDispatchLockerView(game);
  const selectedDrop = lockerView.selectedItem;
  const primaryProject =
    rows.find((row) => row.affordable || row.objective) ?? rows[0] ?? null;
  const secondaryRows = primaryProject
    ? rows.filter((row) => row.projectId !== primaryProject.projectId)
    : rows;

  return (
    <section className="command-card command-project-card" aria-label="Project Board">
      <div className="command-card-header">
        <span>
          Project Board - {rows.filter((row) => row.affordable).length} buildable
          {selectedDrop ? " - 1 charm" : ""}
        </span>
        <strong>{getProjectLaneTitle(rows)}</strong>
      </div>
      {selectedDrop && (
        <ConsoleProjectLockerSlip
          selected={selectedDrop}
          equipped={lockerView.equippedSlots[selectedDrop.definition.slot] ?? null}
          hasUnseen={lockerView.revealQueue.length > 0}
          revealQueue={lockerView.revealQueue}
          onSelectDrop={onSelectDrop}
          onEquipDrop={onEquipDrop}
          onAcknowledgeDropReveal={onAcknowledgeDropReveal}
          onAcknowledgeAllDropReveals={onAcknowledgeAllDropReveals}
        />
      )}
      {primaryProject && (
        <div className="command-project-primary-slot">
          <ConsoleProjectRow
            row={primaryProject}
            primary
            onCompleteProject={onCompleteProject}
          />
        </div>
      )}
      <div className="command-project-list">
        {secondaryRows.map((row) => (
          <ConsoleProjectRow
            key={row.projectId}
            row={row}
            primary={false}
            onCompleteProject={onCompleteProject}
          />
        ))}
      </div>
    </section>
  );
}

function ConsoleProjectRow({
  row,
  primary,
  onCompleteProject
}: {
  readonly row: ReturnType<typeof getConsoleProjectRows>[number];
  readonly primary: boolean;
  readonly onCompleteProject: (projectId: VillageProjectId) => void;
}) {
  const collapsed = !primary && Boolean(row.lockReason);

  return (
    <article
      aria-label={`${row.project.name} project`}
      className={[
        "command-project-row",
        primary ? "primary" : "",
        row.objective ? "objective" : "",
        row.affordable ? "ready" : "",
        row.completed ? "complete" : "",
        row.lockReason ? "locked" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      data-collapsed={collapsed ? "true" : "false"}
      data-primary={primary ? "true" : undefined}
    >
      <div>
        <span>
          {row.completed
            ? "Built"
            : row.affordable
              ? "Affordable"
              : row.project.role}
        </span>
        <strong>{row.project.name}</strong>
      </div>
      {!collapsed && (
        <dl
          className="command-project-ledger"
          aria-label={`${row.project.name} cost and effect`}
        >
          <div>
            <dt>Cost</dt>
            <dd>{formatCostList(row.project.cost)}</dd>
          </div>
          <div>
            <dt>Effect</dt>
            <dd>{row.project.effects.join(" ")}</dd>
          </div>
        </dl>
      )}
      {primary && !collapsed && (
        <div className="command-project-before-after" aria-hidden="true">
          <span>Before</span>
          <i />
          <span>After</span>
          <i />
        </div>
      )}
      <small className="command-project-state-copy">{row.stateCopy}</small>
      {collapsed ? (
        <span className="command-project-chip-state">
          Locked
        </span>
      ) : (
        <button
          type="button"
          className={row.affordable ? "command-project-build-button" : ""}
          data-role={row.affordable ? "ceremony" : "status"}
          disabled={!row.affordable}
          onClick={() => onCompleteProject(row.projectId)}
        >
          {row.completed
            ? "Built"
            : row.lockReason
              ? "Locked"
              : row.affordable
                ? `Build ${row.project.shortName}`
                : "Need resources"}
        </button>
      )}
    </article>
  );
}

function ConsoleProjectPreview({
  projectId
}: {
  readonly projectId: VillageProjectId;
}) {
  const project = PROJECTS[projectId];

  return (
    <section className="command-project-preview" aria-label="Village preview">
      <span>Preview - stage</span>
      <div className="command-project-preview-stage">
        <i />
      </div>
      <strong>{project.shortName}</strong>
      <small>{project.effects[0]}</small>
    </section>
  );
}

function ConsoleProjectLockerSlip({
  selected,
  equipped,
  hasUnseen,
  revealQueue,
  onSelectDrop,
  onEquipDrop,
  onAcknowledgeDropReveal,
  onAcknowledgeAllDropReveals
}: {
  readonly selected: DispatchLockerItem;
  readonly equipped: DispatchLockerItem | null;
  readonly hasUnseen: boolean;
  readonly revealQueue: readonly DispatchLockerItem[];
  readonly onSelectDrop: (instanceId: number | null) => void;
  readonly onEquipDrop: (instanceId: number) => void;
  readonly onAcknowledgeDropReveal: (instanceId: number) => void;
  readonly onAcknowledgeAllDropReveals: () => void;
}) {
  return (
    <section className="command-project-locker-slip" aria-label="Equip first">
      <div className="command-charm-orb" aria-hidden="true" />
      <div>
        <span>Equip before you build</span>
        <strong>{selected.definition.name}</strong>
        <p>
          {equipped
            ? `Currently equipped: ${equipped.modifierLabel}.`
            : getEquippedModifierLabel(equipped, selected)}
          {" "}
          Selected find gives {selected.modifierLabel}.
        </p>
        <small>{getModifierImpactCopy(selected.definition.modifierChannel)}</small>
      </div>
      <div className="command-project-locker-actions">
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
      {hasUnseen && (
        <div className="command-project-locker-reveals" aria-label="Unseen route finds">
          <button type="button" onClick={onAcknowledgeAllDropReveals}>
            Mark all seen
          </button>
          {revealQueue.slice(0, 2).map((item) => (
            <button
              key={item.instance.instanceId}
              type="button"
              className={
                selected.instance.instanceId === item.instance.instanceId ? "active" : ""
              }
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

function ConsoleStepRail({
  game,
  objective,
  selectedRoute,
  routeReturnSummary,
  onOpenPanel,
  onCoreAction,
  onActivateObjective,
  onEquipDrop
}: {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly selectedRoute: RouteId;
  readonly routeReturnSummary: CommandConsoleRouteReturnSummary | null;
  readonly onOpenPanel: (panel: ActivePanel) => void;
  readonly onCoreAction: (action: CommandConsoleAction) => void;
  readonly onActivateObjective: () => void;
  readonly onEquipDrop: (instanceId: number) => void;
}) {
  const coreActions = getConsoleCoreActions(game, objective, selectedRoute);
  const lockerView = getDispatchLockerView(game);
  const selectedDrop = lockerView.selectedItem;
  const hasEquipFirst = Boolean(selectedDrop && !selectedDrop.equipped);
  const buildStepProject =
    objective.targetPanel === "project_board" && objective.targetProjectId
      ? PROJECTS[objective.targetProjectId]
      : null;
  const canBuildStepProject = Boolean(
    buildStepProject && objective.availableNow !== false
  );
  const showSpend =
    Boolean(routeReturnSummary) ||
    objective.targetPanel === "project_board" ||
    hasEquipFirst;
  const primaryCoreActionId = hasEquipFirst || showSpend
    ? null
    : getPrimaryCoreActionId(coreActions);

  return (
    <nav className="command-step-rail" aria-label="First session step rail">
      <div className="command-step-rail-objective" aria-label="Current objective">
        <span>Next</span>
        <strong>{objective.title}</strong>
        <small>{getObjectiveBottleneck(objective)}</small>
      </div>
      <div className="command-step-buttons">
        {coreActions.map((action) => (
          <button
            key={action.id}
            type="button"
            data-action={action.id}
            data-state={getStepState(game, action)}
            data-role={getStepActionRole(action, primaryCoreActionId)}
            disabled={!action.enabled}
            aria-current={action.id === primaryCoreActionId ? "step" : undefined}
            onClick={() => onCoreAction(action.id)}
          >
            <span>{getStepNumber(action.id)}</span>
            <strong>{action.label}</strong>
            <small>{action.requirement ?? action.helper}</small>
          </button>
        ))}
        {showSpend && (
          <button
            type="button"
            className="command-step-spend"
            data-action={hasEquipFirst ? "equip" : "build"}
            data-state={hasEquipFirst ? "active" : "ready"}
            data-role={hasEquipFirst ? "primary" : "ceremony"}
            aria-current="step"
            onClick={() => {
              if (selectedDrop && !selectedDrop.equipped) {
                onEquipDrop(selectedDrop.instance.instanceId);
                return;
              }
              if (
                objective.targetPanel === "project_board" &&
                objective.availableNow !== false
              ) {
                onActivateObjective();
                return;
              }
              onOpenPanel("project_board");
            }}
          >
            <span>5</span>
            <strong>
              {hasEquipFirst ? "Equip" : canBuildStepProject ? "Build" : "Spend"}
            </strong>
            {routeReturnSummary && <em>New</em>}
            <small>
              {hasEquipFirst
                ? selectedDrop?.definition.name
                : buildStepProject
                  ? buildStepProject.name
                  : routeReturnSummary?.nextTitle ?? "Open Project Board"}
            </small>
          </button>
        )}
      </div>
    </nav>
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
  { id: "routeData", label: "Data" }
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
  const partsPlan = getUsefulPartsBatchPlan(game, objective, {
    selectedRouteId: routeId
  });
  const supplyPlan = getUsefulSupplyBatchPlan(game, objective, {
    selectedRouteId: routeId
  });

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
      helper: partsPlan.reason,
      enabled: partsPlan.enabled,
      active: objective.id === "craft_parts" || objective.targetPanel === "workshop",
      requirement:
        partsPlan.enabled
          ? undefined
          : partsPlan.reason
    },
    {
      id: "pack",
      label: "Pack",
      helper: supplyPlan.reason,
      enabled: supplyPlan.enabled,
      active: objective.id === "craft_supplies",
      requirement:
        supplyPlan.enabled
          ? undefined
          : supplyPlan.reason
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

type ConsoleCoreActionDescriptor = ReturnType<typeof getConsoleCoreActions>[number];

function getPrimaryCoreActionId(
  actions: readonly ConsoleCoreActionDescriptor[]
): CommandConsoleAction | null {
  return (
    actions.find((action) => action.active && action.enabled)?.id ??
    actions.find((action) => action.enabled)?.id ??
    null
  );
}

function getCoreActionRole(
  action: ConsoleCoreActionDescriptor,
  primaryActionId: CommandConsoleAction | null
): "primary" | "ceremony" | "support" | "status" {
  if (action.id === primaryActionId) return "primary";
  if (action.id === "dispatch" && action.enabled) return "ceremony";
  return action.enabled ? "support" : "status";
}

function getCorePanelActionRole(
  action: ConsoleCoreActionDescriptor
): "ceremony" | "support" | "status" {
  if (!action.enabled) return "status";
  if (action.id === "dispatch") return "ceremony";
  return "support";
}

function getStepActionRole(
  action: ConsoleCoreActionDescriptor,
  primaryActionId: CommandConsoleAction | null
): "primary" | "ceremony" | "support" | "status" {
  if (action.id === primaryActionId) return "primary";
  if (action.id === "dispatch" && action.enabled) return "ceremony";
  return action.enabled ? "support" : "status";
}

function getStepNumber(actionId: CommandConsoleAction): string {
  switch (actionId) {
    case "grow":
      return "1";
    case "convert":
      return "2";
    case "pack":
      return "3";
    case "dispatch":
      return "4";
  }
}

function getTopRailResourceDeltas(
  routeReturnSummary: CommandConsoleRouteReturnSummary | null
): Partial<Record<ResourceId, string>> {
  if (!routeReturnSummary) return {};

  const deltas: Partial<Record<ResourceId, number>> = {};
  const addDelta = (resourceId: ResourceId, amount: number) => {
    deltas[resourceId] = (deltas[resourceId] ?? 0) + amount;
  };
  const parse = (copy: string) => {
    const matches = copy.matchAll(
      /\+(\d+(?:\.\d+)?)\s*(biomass|parts|supplies|scrap|route data|data|steam)/gi
    );
    for (const match of matches) {
      const amount = Number(match[1]);
      if (!Number.isFinite(amount) || amount <= 0) continue;
      const resource = match[2].toLowerCase();
      if (resource === "route data" || resource === "data") {
        addDelta("routeData", amount);
      } else if (resource === "steam") {
        addDelta("steam", amount);
      } else {
        addDelta(resource as ResourceId, amount);
      }
    }
  };

  parse(routeReturnSummary.rewardLine);
  for (const note of routeReturnSummary.notes) parse(note);

  return Object.fromEntries(
    Object.entries(deltas).map(([resource, amount]) => [
      resource,
      `+${formatResourceAmount(resource as ResourceId, amount ?? 0)}`
    ])
  ) as Partial<Record<ResourceId, string>>;
}

function getStepState(
  game: GameState,
  action: {
    readonly id: CommandConsoleAction;
    readonly enabled: boolean;
    readonly active: boolean;
  }
): "active" | "ready" | "done" | "locked" {
  if (action.active && action.enabled) return "active";
  if (action.enabled) return "ready";
  if (action.id === "grow" && game.onboarding.firstActionAt.greenhouse !== null) {
    return "done";
  }
  if (
    action.id === "dispatch" &&
    game.expedition.active &&
    game.expedition.routeId
  ) {
    return "done";
  }
  return "locked";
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
