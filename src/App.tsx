import "./App.css";
import {
  BUILDING_ORDER,
  BUILDINGS,
  MAJOR_EXPEDITION_COPY,
  MEMORY_PRIMER_COPY,
  PROJECT_ORDER,
  ROUTE_ORDER,
  ROUTES,
  UPGRADE_DEFS
} from "./sim/balance";
import {
  canBuyUpgrade,
  canCompleteVillageProject,
  canStartExpedition,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getMajorExpeditionReadiness,
  getQuickbarBuildingIds,
  getRates,
  getRouteChanceRewardPreview,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRouteIntelStatus,
  getRouteLockReason,
  getMemoryPrimerUpgradeStatus,
  getMiriPanelLines,
  getUpgradeCost
} from "./sim/core";
import type {
  GameState,
  PanelId,
  ResourceId,
  RouteMemoryUpgradeId,
  RunObjective,
  RouteId,
  UpgradeId
} from "./sim/types";
import type { ActivePanel } from "./ui/gameController";
import { useGameController } from "./ui/gameController";
import { ProjectBoardPanel } from "./ui/ProjectBoardPanel";
import PhaserVillage from "./village/PhaserVillage";

const RESOURCE_LABELS: Record<ResourceId, string> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory"
};

const PANEL_LABELS: Record<
  Exclude<ActivePanel, null>,
  { eyebrow: string; title: string }
> = {
  greenhouse: {
    eyebrow: "Building",
    title: BUILDINGS.greenhouse.displayName
  },
  workshop: {
    eyebrow: "Building",
    title: BUILDINGS.workshop.displayName
  },
  expedition_gate: {
    eyebrow: "Building",
    title: BUILDINGS.expedition_gate.displayName
  },
  project_board: {
    eyebrow: "Village Project",
    title: BUILDINGS.project_board.displayName
  },
  map: {
    eyebrow: "Fast Access",
    title: "Village Map"
  },
  prestige: {
    eyebrow: "Major Expedition",
    title: "Major Expedition"
  },
  miri: {
    eyebrow: "NPC",
    title: "Miri"
  }
};

function format(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000) return `${trimCompact(value / 1_000_000)}m`;
  if (absolute >= 1_000) return `${trimCompact(value / 1_000)}k`;

  const maximumFractionDigits =
    Number.isInteger(value) || absolute >= 100 ? 0 : 1;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits
  }).format(value);
}

function trimCompact(value: number): string {
  return value.toFixed(value >= 100 ? 0 : 1).replace(/\.0$/, "");
}

function formatCostList(costs: Array<{ resource: ResourceId; amount: number }>) {
  return costs
    .map((cost) => `${format(cost.amount)} ${RESOURCE_LABELS[cost.resource]}`)
    .join(", ");
}

function formatCostObject(costs: Partial<Record<ResourceId, number>>) {
  return formatCostList(
    Object.entries(costs).map(([resource, amount]) => ({
      resource: resource as ResourceId,
      amount: amount ?? 0
    }))
  );
}

function formatResourceObject(
  resources: Partial<Record<ResourceId, number>>,
  multiplier = 1
) {
  const entries = Object.entries(resources);
  if (entries.length === 0) return "none";
  return formatCostList(
    entries.map(([resource, amount]) => ({
      resource: resource as ResourceId,
      amount: (amount ?? 0) * multiplier
    }))
  );
}

function formatRewardDefinitions(
  rewards: Array<{ resource: ResourceId; amount: number }>,
  multiplier = 1
) {
  if (rewards.length === 0) return "none";
  return formatCostList(
    rewards.map((reward) => ({
      resource: reward.resource,
      amount: reward.amount * multiplier
    }))
  );
}

function formatChanceRewards(
  rewards: (typeof ROUTES)[RouteId]["chanceRewards"],
  multiplier = 1
) {
  if (rewards.length === 0) return "none";
  return rewards
    .map(
      (reward) =>
        `${Math.round(reward.chance * 100)}% ${format(
          reward.amount * multiplier
        )} ${RESOURCE_LABELS[reward.resource]}`
    )
    .join(", ");
}

function formatTimer(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${minutes.toString().padStart(2, "0")}m`;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function formatRequirementProgress(
  current: number | boolean,
  required: number | boolean
) {
  if (typeof current === "boolean" || typeof required === "boolean") {
    return current === required ? "Complete" : "Pending";
  }
  return `${format(current)} / ${format(required)}`;
}

function getMajorExpeditionPlanCopy(game: GameState): string {
  return game.prestige.runs === 0
    ? "First launch path: finish Old Arcology Door returns."
    : "Later-run paths: route data, blueprints, or Old Arcology clears.";
}

function getMajorExpeditionChecklistItems(
  game: GameState,
  readiness: ReturnType<typeof getMajorExpeditionReadiness>
) {
  if (game.prestige.runs > 0) return readiness.checklist;

  return readiness.checklist.filter(
    (item) => item.id === "oldArcologyDoorCompletions"
  );
}

function buildMajorExpeditionConfirmationText(
  routeMemoryReward: number,
  isFirstMajorExpedition: boolean
): string {
  const resetCopy = isFirstMajorExpedition
    ? "Resets: biomass, parts, supplies, scrap, route data, route discoveries, Project Board builds, normal upgrades, and any active expedition."
    : "Resets: biomass, parts, supplies, scrap, route data, route discoveries, Project Board builds, normal upgrades, and any active expedition. Remembered route habits reapply if learned.";

  return [
    MAJOR_EXPEDITION_COPY.confirmationTitle,
    isFirstMajorExpedition
      ? MAJOR_EXPEDITION_COPY.firstConfirmation
      : MAJOR_EXPEDITION_COPY.repeatConfirmation,
    `Return: ${format(routeMemoryReward)} route memory.`,
    resetCopy,
    "Persists: route memory, blueprints, lifetime route stats, visited-building quick access, and the village return marker."
  ].join("\n\n");
}

function getAffordableProjectCount(game: GameState): number {
  return PROJECT_ORDER.filter((projectId) =>
    canCompleteVillageProject(game, projectId)
  ).length;
}

function App() {
  const controller = useGameController();
  const {
    game,
    activePanel,
    selectedRoute,
    rates,
    availableRoutes,
    villageVisualState,
    activeExpedition,
    expeditionRoute,
    runObjective
  } = controller;

  return (
    <main className="shell">
      <section className="game-frame" aria-label="Neon village">
        <PhaserVillage
          visualState={villageVisualState}
          onVisitBuilding={controller.visitBuilding}
          onTalkToNpc={controller.talkToMiri}
        />

        <div className="top-bar">
          <div>
            <div className="eyebrow">Neon Village Idle</div>
            <h1>Rainline Commons</h1>
          </div>
          <div className="save-cluster">
            <button onClick={controller.save}>Save</button>
            <button onClick={controller.load}>Load</button>
            <button onClick={controller.newGame}>New</button>
          </div>
        </div>

        <ResourceStrip game={game} rates={rates} />

        <ObjectiveStrip
          objective={runObjective}
          onActivate={() => controller.activateObjective(runObjective)}
        />

        <Quickbar
          game={game}
          activePanel={activePanel}
          onOpen={controller.openPanel}
        />

        <StatusDock
          expeditionRoute={expeditionRoute}
          expeditionRemaining={activeExpedition?.remainingMs ?? 0}
          notifications={game.notifications}
        />

        {activePanel && (
          <section
            key={activePanel}
            className="panel"
            aria-label="Active panel"
          >
            <div className="panel-header">
              <div>
                <div className="eyebrow">{PANEL_LABELS[activePanel].eyebrow}</div>
                <h2>{PANEL_LABELS[activePanel].title}</h2>
              </div>
              <button
                className="icon-button"
                onClick={() => controller.openPanel(null)}
              >
                Close
              </button>
            </div>

            {activePanel === "greenhouse" && (
              <GreenhousePanel
                game={game}
                objective={runObjective}
                onBuy={controller.buyUpgrade}
              />
            )}

            {activePanel === "workshop" && (
              <WorkshopPanel
                game={game}
                objective={runObjective}
                onConvertBiomassToParts={controller.convertBiomassToParts}
                onConvertPartsToSupplies={controller.convertPartsToSupplies}
                onBuy={controller.buyUpgrade}
              />
            )}

            {activePanel === "expedition_gate" && (
              <ExpeditionPanel
                game={game}
                objective={runObjective}
                selectedRoute={selectedRoute}
                availableRoutes={availableRoutes}
                onSelectRoute={controller.selectRoute}
                onStart={controller.startSelectedExpedition}
                onOpenPrestige={() => controller.openPanel("prestige")}
              />
            )}

            {activePanel === "project_board" && (
              <ProjectBoardPanel
                game={game}
                highlightedProjectId={runObjective.targetProjectId}
                objectiveActionLabel={runObjective.actionLabel}
                onComplete={controller.completeProject}
              />
            )}

            {activePanel === "map" && (
              <MapPanel
                game={game}
                onOpen={controller.openPanel}
              />
            )}

            {activePanel === "prestige" && (
              <PrestigePanel
                game={game}
                onPrestige={controller.launchMajorExpedition}
                onPurchaseMemoryUpgrade={controller.purchaseMemoryPrimerUpgrade}
              />
            )}

            {activePanel === "miri" && <MiriDialogPanel game={game} />}
          </section>
        )}
      </section>
    </main>
  );
}

function ResourceStrip({
  game,
  rates
}: {
  game: GameState;
  rates: ReturnType<typeof getRates>;
}) {
  return (
    <div className="resource-strip">
      <Metric label="Biomass" value={format(game.resources.biomass)} />
      <Metric label="Parts" value={format(game.resources.parts)} />
      <Metric label="Supplies" value={format(game.resources.supplies)} />
      <Metric label="Scrap" value={format(game.resources.scrap)} />
      <Metric label="Route Data" value={format(game.resources.routeData)} />
      <Metric label="Blueprints" value={format(game.resources.blueprints)} />
      <Metric label="Route Memory" value={format(game.resources.routeMemory)} />
      <Metric label="Growth" value={`${format(rates.biomassPerSecond)}/s`} />
    </div>
  );
}

function ObjectiveStrip({
  objective,
  onActivate
}: {
  objective: RunObjective;
  onActivate: () => void;
}) {
  const progressPercent = objective.progress
    ? Math.min(
        100,
        Math.max(
          0,
          (objective.progress.current /
            Math.max(1, objective.progress.required)) *
            100
        )
      )
    : null;

  return (
    <aside className="objective-strip" aria-label="Next commons step">
      <div>
        <div className="eyebrow">Next Commons Step</div>
        <strong>{objective.title}</strong>
        <span>{objective.description}</span>
        {objective.missingRequirement && (
          <small className="objective-missing">
            Needs {objective.missingRequirement}
          </small>
        )}
        {objective.progress && progressPercent !== null && (
          <div className="objective-progress">
            <div>
              <span>{objective.progress.label}</span>
              <strong>
                {format(objective.progress.current)} /{" "}
                {format(objective.progress.required)}
              </strong>
            </div>
            <div className="objective-progress-track" aria-hidden="true">
              <i style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        )}
      </div>
      <button disabled={!objective.targetPanel} onClick={onActivate}>
        {getObjectiveActionLabel(objective)}
      </button>
    </aside>
  );
}

function getObjectiveActionLabel(objective: RunObjective): string {
  if (objective.actionLabel) return objective.actionLabel;

  switch (objective.id) {
    case "visit_greenhouse":
      return "Open Glowhouse";
    case "visit_workshop":
      return "Open Solder Nook";
    case "visit_expedition_gate":
      return "Open Lantern Gate";
    case "grow_biomass":
      return "View Glowhouse";
    case "craft_parts":
      return "Press parts";
    case "craft_supplies":
      return "Pack supplies";
    case "first_market_run":
    case "dispatch_route":
      return "Dispatch crew";
    case "active_expedition":
      return "Watch route";
    case "complete_project":
      return "Build project";
    case "launch_major_expedition":
      return "Review departure";
    default:
      break;
  }

  if (objective.targetPanel === "greenhouse") return "View Glowhouse";
  if (objective.targetPanel === "workshop") return "Open Solder Nook";
  if (objective.targetPanel === "expedition_gate") return "Open Lantern Gate";
  if (objective.targetPanel === "project_board") return "Open Project Board";
  if (objective.targetPanel === "prestige") return "Review departure";
  return objective.availableNow === false ? "Review" : "Open";
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Quickbar({
  game,
  activePanel,
  onOpen
}: {
  game: GameState;
  activePanel: ActivePanel;
  onOpen: (panel: PanelId | "map") => void;
}) {
  const quickbarIds = getQuickbarBuildingIds(game);
  const affordableProjectCount = getAffordableProjectCount(game);
  if (quickbarIds.length === 0) return null;

  return (
    <nav className="quickbar" aria-label="Quick access">
      <span className="quickbar-label">Quick Access</span>
      <button
        className={activePanel === "map" ? "active" : ""}
        onClick={() => onOpen("map")}
        title="Map of visited buildings"
      >
        Map
      </button>
      {quickbarIds.map((id) => (
        <button
          key={id}
          className={[
            activePanel === id ? "active" : "",
            id === "project_board" && affordableProjectCount > 0
              ? "has-badge"
              : ""
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={() => onOpen(id)}
          title={BUILDINGS[id].displayName}
        >
          {BUILDINGS[id].shortName}
          {id === "project_board" && affordableProjectCount > 0 && (
            <span className="quickbar-badge">{affordableProjectCount}</span>
          )}
        </button>
      ))}
    </nav>
  );
}

function StatusDock({
  expeditionRoute,
  expeditionRemaining,
  notifications
}: {
  expeditionRoute: (typeof ROUTES)[RouteId] | null;
  expeditionRemaining: number;
  notifications: string[];
}) {
  return (
    <aside className="status-dock">
      <div className="dock-card">
        <div className="eyebrow">Expedition</div>
        {expeditionRoute ? (
          <>
            <strong>{expeditionRoute.name}</strong>
            <span>{formatTimer(expeditionRemaining)} until return</span>
          </>
        ) : (
          <>
            <strong>Gate idle</strong>
            <span>Pick a route at the Lantern Gate when supplies are ready.</span>
          </>
        )}
      </div>
      <div className="dock-card feed" aria-live="polite">
        <div className="eyebrow">Village Feed</div>
        {notifications.slice(0, 4).map((note, index) => (
          <p key={`${note}-${index}`}>{note}</p>
        ))}
      </div>
    </aside>
  );
}

export function GreenhousePanel({
  game,
  objective,
  onBuy
}: {
  game: GameState;
  objective: RunObjective;
  onBuy: (id: UpgradeId) => void;
}) {
  const rates = getRates(game);
  const isObjectiveTarget = objective.targetPanel === "greenhouse";
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        Home starts here. Biomass grows every second, then becomes parts at the
        Solder Nook, supplies at the bench, and eventually crews beyond the
        rainline.
      </p>
      {isObjectiveTarget && (
        <ObjectivePanelMarker objective={objective} />
      )}
      <div className="panel-stats">
        <Metric label="Biomass" value={format(game.resources.biomass)} />
        <Metric
          label="Production"
          value={`${format(rates.biomassPerSecond)}/s`}
        />
      </div>
      <UpgradeCard
        upgradeId="better_grow_lights"
        game={game}
        onClick={() => onBuy("better_grow_lights")}
      />
    </div>
  );
}

export function WorkshopPanel({
  game,
  objective,
  onConvertBiomassToParts,
  onConvertPartsToSupplies,
  onBuy
}: {
  game: GameState;
  objective: RunObjective;
  onConvertBiomassToParts: (batches: number) => void;
  onConvertPartsToSupplies: (batches: number) => void;
  onBuy: (id: UpgradeId) => void;
}) {
  const rates = getRates(game);
  const biomassToPartsBatches = getMaxBiomassToPartsBatches(game);
  const partsToSuppliesBatches = getMaxPartsToSuppliesBatches(game);
  const partsAreObjective = objective.id === "craft_parts";
  const suppliesAreObjective = objective.id === "craft_supplies";
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        The Solder Nook is the conversion link between home and the unknown:
        biomass becomes parts, parts become supplies, and supplies pay for
        expeditions.
      </p>
      {objective.targetPanel === "workshop" && (
        <ObjectivePanelMarker objective={objective} />
      )}
      <div className="panel-stats">
        <Metric label="Biomass" value={format(game.resources.biomass)} />
        <Metric label="Parts" value={format(game.resources.parts)} />
        <Metric label="Supplies" value={format(game.resources.supplies)} />
      </div>
      <button
        className={[
          "primary-action",
          partsAreObjective ? "objective-target-action" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        aria-current={partsAreObjective ? "step" : undefined}
        disabled={biomassToPartsBatches <= 0}
        onClick={() => onConvertBiomassToParts(1)}
      >
        Press {format(rates.biomassPerPart)} biomass to 1 part
      </button>
      <button
        className={[
          "primary-action",
          suppliesAreObjective ? "objective-target-action" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        aria-current={suppliesAreObjective ? "step" : undefined}
        disabled={partsToSuppliesBatches <= 0}
        onClick={() => onConvertPartsToSupplies(1)}
      >
        Pack {format(rates.partsPerSupply)} parts to 1 supply
      </button>
      <UpgradeCard
        upgradeId="recycled_tooling"
        game={game}
        onClick={() => onBuy("recycled_tooling")}
      />
      <UpgradeCard
        upgradeId="drone_packing"
        game={game}
        onClick={() => onBuy("drone_packing")}
      />
      <UpgradeCard
        upgradeId="village_routing_terminal"
        game={game}
        onClick={() => onBuy("village_routing_terminal")}
      />
    </div>
  );
}

export function ExpeditionPanel({
  game,
  objective,
  selectedRoute,
  availableRoutes,
  onSelectRoute,
  onStart,
  onOpenPrestige
}: {
  game: GameState;
  objective: RunObjective;
  selectedRoute: RouteId;
  availableRoutes: RouteId[];
  onSelectRoute: (route: RouteId) => void;
  onStart: () => void;
  onOpenPrestige: () => void;
}) {
  const route = ROUTES[selectedRoute];
  const availableRouteSet = new Set(availableRoutes);
  const visibleRouteIds = ROUTE_ORDER;
  const majorExpeditionReadiness = getMajorExpeditionReadiness(game);
  const routeMemoryPreview =
    majorExpeditionReadiness.rewardPreview.find(
      (reward) => reward.resource === "routeMemory"
    )?.amount ?? 0;
  const selectedRouteDurationMs = getRouteDurationMs(game, selectedRoute);
  const canDispatchSelectedRoute = canStartExpedition(game, selectedRoute);
  const selectedRouteLockReason = getRouteLockReason(game, selectedRoute);
  const launchStatusCopy = getMajorExpeditionPlanCopy(game);
  const objectiveRouteId = objective.targetRouteId;
  const dispatchButtonIsObjective =
    Boolean(objectiveRouteId) &&
    selectedRoute === objectiveRouteId &&
    (objective.id === "first_market_run" ||
      objective.id === "dispatch_route" ||
      objective.id === "active_expedition");
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        Send crews beyond the lantern line. Market Alley proves the loop:
        supplies go out, scrap and route data come back, and those finds fund
        Project Board upgrades for the commons.
      </p>
      {objective.targetPanel === "expedition_gate" && (
        <ObjectivePanelMarker objective={objective} />
      )}
      <ExpeditionStateCard game={game} />
      <div className="route-list">
        {visibleRouteIds.map((routeId) => {
          const routeDefinition = ROUTES[routeId];
          const lockReason = getRouteLockReason(game, routeId);
          const durationMs = getRouteDurationMs(game, routeId);
          const currentRunCompletions =
            game.prestige.currentRunRouteCompletions[routeId];
          const lifetimeCompletions =
            game.prestige.lifetimeRouteCompletions[routeId];
          const routeIntel = getRouteIntelStatus(game, routeId);
          const isObjectiveTarget = routeId === objectiveRouteId;

          return (
            <button
              key={routeId}
              className={[
                "route",
                selectedRoute === routeId ? "active" : "",
                lockReason ? "locked" : "",
                availableRouteSet.has(routeId) ? "available" : "",
                isObjectiveTarget ? "objective-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={isObjectiveTarget ? "step" : undefined}
              onClick={() => onSelectRoute(routeId)}
            >
              <strong>{routeDefinition.name}</strong>
              {isObjectiveTarget && (
                <span className="objective-target-label">Next commons step</span>
              )}
              <span>
                <b>Time</b> {formatTimer(durationMs)} <b>Cost</b>{" "}
                {formatCostObject(routeDefinition.cost)}
              </span>
              <span>
                <b>Guaranteed</b>{" "}
                {formatResourceObject(
                  getRouteGuaranteedRewardPreview(game, routeId)
                )}
              </span>
              <span>
                <b>Chance find</b>{" "}
                {formatChanceRewards(
                  getRouteChanceRewardPreview(game, routeId)
                )}
              </span>
              <span>
                <b>Completions</b> run {format(currentRunCompletions)} /
                lifetime {format(lifetimeCompletions)}
              </span>
              {routeDefinition.firstClearRewards &&
                game.prestige.lifetimeRouteCompletions[routeId] <= 0 && (
                  <span>
                    <b>First clear</b>{" "}
                    {formatRewardDefinitions(routeDefinition.firstClearRewards)}
                  </span>
                )}
              <span>
                <b>Intel</b>{" "}
                {routeIntel.unlocked
                  ? routeIntel.intel
                  : `Locked - ${routeIntel.lockReason}`}
              </span>
              <span className={lockReason ? "route-lock" : ""}>
                {lockReason ? (
                  <>
                    <b>Locked</b> {lockReason}
                  </>
                ) : (
                  routeDefinition.description
                )}
              </span>
            </button>
          );
        })}
      </div>
      <button
        className={[
          "primary-action",
          dispatchButtonIsObjective ? "objective-target-action" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        aria-current={dispatchButtonIsObjective ? "step" : undefined}
        disabled={!canDispatchSelectedRoute}
        onClick={onStart}
      >
        {game.expedition.active
          ? `Crew returns in ${formatTimer(game.expedition.remainingMs)}`
          : selectedRouteLockReason
            ? `Locked: ${selectedRouteLockReason}`
            : `Dispatch ${route.name} for ${formatCostObject(
                route.cost
              )} - ${formatTimer(selectedRouteDurationMs)}`}
      </button>
      <button
        className="secondary-action"
        onClick={onOpenPrestige}
      >
        Major expedition plan:{" "}
        {majorExpeditionReadiness.isReady
          ? `${format(routeMemoryPreview)} route memory ready`
          : launchStatusCopy}
      </button>
    </div>
  );
}

function ObjectivePanelMarker({ objective }: { objective: RunObjective }) {
  return (
    <div className="objective-panel-marker">
      <span>Next Commons Step</span>
      <strong>{objective.title}</strong>
      {objective.progress && (
        <small>
          {objective.progress.label}: {format(objective.progress.current)} /{" "}
          {format(objective.progress.required)}
        </small>
      )}
    </div>
  );
}

function ExpeditionStateCard({ game }: { game: GameState }) {
  const activeRoute = game.expedition.routeId
    ? ROUTES[game.expedition.routeId]
    : null;
  const completedThisRun = ROUTE_ORDER.reduce(
    (sum, routeId) => sum + game.prestige.currentRunRouteCompletions[routeId],
    0
  );
  const activeProgressPercent =
    game.expedition.active && game.expedition.durationMs > 0
      ? Math.floor(
          ((game.expedition.durationMs - game.expedition.remainingMs) /
            game.expedition.durationMs) *
            100
        )
      : 0;

  return (
    <div className="state-card">
      <div className={game.expedition.active ? "active-timer" : ""}>
        <span>Active expedition timer</span>
        <strong>
          {game.expedition.active && activeRoute
            ? `${formatTimer(game.expedition.remainingMs)} until return`
            : "No crew outside"}
        </strong>
        <small>
          {game.expedition.active && activeRoute
            ? `${activeRoute.name} is ${format(
                activeProgressPercent
              )}% complete.`
            : "Gate is idle and mildly humming."}
        </small>
      </div>
      <div>
        <span>Completed this run</span>
        <strong>{format(completedThisRun)} routes</strong>
        <small>
          {ROUTE_ORDER.map(
            (routeId) =>
              `${ROUTES[routeId].name}: ${
                game.prestige.currentRunRouteCompletions[routeId]
              }`
          ).join(" / ")}
        </small>
      </div>
    </div>
  );
}

function MapPanel({
  game,
  onOpen
}: {
  game: GameState;
  onOpen: (panel: PanelId) => void;
}) {
  const visitedIds = BUILDING_ORDER.filter(
    (buildingId) => game.buildings[buildingId].visited
  );
  const affordableProjectCount = getAffordableProjectCount(game);

  return (
    <div className="panel-grid">
      <p className="panel-copy">
        Buildings appear here and on the bottom quickbar after you visit them in
        the village.
      </p>
      <div className="map-grid">
        {visitedIds.map((id) => (
          <button
            key={id}
            className={
              id === "project_board" && affordableProjectCount > 0
                ? "has-badge"
                : ""
            }
            onClick={() => onOpen(id)}
          >
            <strong>{BUILDINGS[id].displayName}</strong>
            <span>{BUILDINGS[id].description}</span>
            {id === "project_board" && affordableProjectCount > 0 && (
              <span className="map-badge">
                {affordableProjectCount} ready
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function PrestigePanel({
  game,
  onPrestige,
  onPurchaseMemoryUpgrade
}: {
  game: GameState;
  onPrestige: () => void;
  onPurchaseMemoryUpgrade: (upgradeId: RouteMemoryUpgradeId) => void;
}) {
  const majorExpeditionReadiness = getMajorExpeditionReadiness(game);
  const routeMemoryReward =
    majorExpeditionReadiness.rewardPreview.find(
      (reward) => reward.resource === "routeMemory"
    )?.amount ?? 0;
  const isFirstMajorExpedition = game.prestige.runs === 0;
  const launchStatusCopy = getMajorExpeditionPlanCopy(game);
  const checklistItems = getMajorExpeditionChecklistItems(
    game,
    majorExpeditionReadiness
  );
  const showMemoryPrimer =
    game.prestige.runs > 0 || game.resources.routeMemory > 0;
  const memoryPrimerUpgrades = getMemoryPrimerUpgradeStatus(game);

  return (
    <div className="panel-grid">
      <p className="panel-copy">
        {MAJOR_EXPEDITION_COPY.panelIntro}
      </p>
      <div className="ceremony-card">
        <span>Departure ceremony</span>
        <strong>
          {isFirstMajorExpedition
            ? "First launch from Rainline Commons"
            : `Run ${format(game.prestige.runs + 1)} launch from Rainline Commons`}
        </strong>
        <small>{MAJOR_EXPEDITION_COPY.ceremony}</small>
      </div>
      <div className="prestige-checklist">
        <div className="checklist-summary">
          <span>Launch status</span>
          <strong>
            {isFirstMajorExpedition
              ? launchStatusCopy
              : majorExpeditionReadiness.isReady
              ? "Ready to launch"
              : launchStatusCopy}
          </strong>
        </div>
        {checklistItems.map((item) => (
          <div
            key={item.id}
            className={item.complete ? "checklist-row complete" : "checklist-row"}
          >
            <span>{item.label}</span>
            <strong>{formatRequirementProgress(item.current, item.required)}</strong>
          </div>
        ))}
        {isFirstMajorExpedition && (
          <div className="checklist-row">
            <span>Later-run paths</span>
            <strong>Route data and blueprint paths open after first departure</strong>
          </div>
        )}
      </div>
      <div className="prestige-box">
        <span>Route memory reward</span>
        <strong>{format(routeMemoryReward)} route memory</strong>
        <span>Persists</span>
        <strong>Route memory, blueprints, lifetime route stats, and quick access</strong>
        <span>Resets</span>
        <strong>
          Biomass, scrap, route data, route discoveries, project-board builds,
          normal upgrades, active expeditions, and parts and supplies return to
          the starting kit
        </strong>
      </div>
      {showMemoryPrimer && (
        <section className="memory-primer" aria-label={MEMORY_PRIMER_COPY.title}>
          <div className="memory-primer-header">
            <span>{MEMORY_PRIMER_COPY.eyebrow}</span>
            <strong>{MEMORY_PRIMER_COPY.title}</strong>
            <small>{MEMORY_PRIMER_COPY.intro}</small>
          </div>
          <div className="memory-upgrade-list">
            {memoryPrimerUpgrades.map((upgrade) => (
              <article
                key={upgrade.id}
                className={[
                  "memory-upgrade",
                  upgrade.purchased ? "complete" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div>
                  <h3>{upgrade.name}</h3>
                  <p>{upgrade.description}</p>
                  <span>{upgrade.effect}</span>
                </div>
                <button
                  disabled={!upgrade.canPurchase}
                  onClick={() => onPurchaseMemoryUpgrade(upgrade.id)}
                >
                  {upgrade.purchased
                    ? "Remembered"
                    : upgrade.lockReason
                      ? upgrade.lockReason
                      : `Spend ${format(upgrade.cost.amount)} route memory`}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
      <button
        className="primary-action"
        disabled={!majorExpeditionReadiness.isReady}
        onClick={() => {
          if (
            window.confirm(
              buildMajorExpeditionConfirmationText(
                routeMemoryReward,
                isFirstMajorExpedition
              )
            )
          ) {
            onPrestige();
          }
        }}
      >
        {majorExpeditionReadiness.isReady
          ? MAJOR_EXPEDITION_COPY.launchReady
          : MAJOR_EXPEDITION_COPY.launchLocked}
      </button>
    </div>
  );
}

function MiriDialogPanel({ game }: { game: GameState }) {
  return (
    <div className="panel-grid">
      <div className="dialog-card">
        {getMiriPanelLines(game).map((line, index) => (
          <p key={`${line}-${index}`}>{line}</p>
        ))}
      </div>
    </div>
  );
}

function UpgradeCard({
  upgradeId,
  game,
  onClick
}: {
  upgradeId: UpgradeId;
  game: GameState;
  onClick: () => void;
}) {
  const definition = UPGRADE_DEFS[upgradeId];
  const cost = getUpgradeCost(game, upgradeId);
  const disabled = !canBuyUpgrade(game, upgradeId);

  return (
    <article className="upgrade-card">
      <div>
        <h3>{definition.displayName}</h3>
        <p>{definition.description}</p>
      </div>
      <div className="upgrade-footer">
        <div className="upgrade-meta">
          <span>Level {game.upgrades[upgradeId]}</span>
          <span>Cost {formatCostList(cost)}</span>
        </div>
        <button disabled={disabled} onClick={onClick}>
          {disabled ? "Need resources" : "Upgrade"}
        </button>
      </div>
    </article>
  );
}

export default App;
