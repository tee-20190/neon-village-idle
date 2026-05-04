import "./App.css";
import { useState } from "react";
import {
  BUILDING_ORDER,
  BUILDINGS,
  PROJECT_ORDER,
  ROUTE_ORDER,
  ROUTES,
  UPGRADE_DEFS
} from "./sim/balance";
import {
  canBuyUpgrade,
  canCompleteVillageProject,
  canStartExpedition,
  getAutomationStatus,
  getAutomationSummary,
  getAutomationMaxSupplyTarget,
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
  getMiriPanelLines,
  getUpgradeEffectPreview,
  getUpgradeCost,
  getWorkshopSmartPressPlan,
  isVillageProjectCompleted
} from "./sim/core";
import type {
  GameState,
  AutomationState,
  PanelId,
  RunObjective,
  RouteId,
  UpgradeId
} from "./sim/types";
import type { ActivePanel } from "./ui/gameController";
import {
  formatChanceRewards,
  formatCostList,
  formatCostObject,
  formatNumber as format,
  formatResourceObject,
  formatRewardDefinitions,
  formatTimer,
  formatTimerPair,
  getMissingCosts
} from "./ui/format";
import { useGameController } from "./ui/gameController";
import { ObjectivePanelMarker } from "./ui/ObjectivePanelMarker";
import {
  getMajorExpeditionPlanCopy,
  PrestigePanel
} from "./ui/PrestigePanel";
import { ProjectBoardPanel } from "./ui/ProjectBoardPanel";
import PhaserVillage from "./village/PhaserVillage";

const RESOURCE_ICON_URLS = {
  biomass: new URL("../visuals/generated/icons/biomass.svg", import.meta.url).href,
  parts: new URL("../visuals/generated/icons/parts.svg", import.meta.url).href,
  supplies: new URL("../visuals/generated/icons/supplies.svg", import.meta.url).href,
  scrap: new URL("../visuals/generated/icons/scrap.svg", import.meta.url).href,
  routeData: new URL("../visuals/generated/icons/route_data.svg", import.meta.url).href,
  blueprints: new URL("../visuals/generated/icons/blueprints.svg", import.meta.url).href,
  routeMemory: new URL("../visuals/generated/icons/route_memory.svg", import.meta.url).href
} as const;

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

function getRouteTimingNote(game: GameState, routeId: RouteId): string | null {
  if (isVillageProjectCompleted(game, "rig-lantern-gate-beacon")) {
    return "Lantern Gate Beacon active: this timer is shortened by cleaner routing.";
  }

  if (routeId === "neon_drain_switchyard") {
    return "Map the Switchyard pins this route to the commons board.";
  }

  return null;
}

function getAffordableProjectCount(game: GameState): number {
  return PROJECT_ORDER.filter((projectId) =>
    canCompleteVillageProject(game, projectId)
  ).length;
}

function App() {
  const controller = useGameController();
  const [newGameConfirmOpen, setNewGameConfirmOpen] = useState(false);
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
            <div className="eyebrow">Build 0.6 · Watershed</div>
            <h1>Rainline Commons</h1>
          </div>
          <div className="save-cluster">
            <button onClick={controller.save}>Save</button>
            <button onClick={controller.load}>Load</button>
            <button onClick={() => setNewGameConfirmOpen(true)}>New</button>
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
          expeditionDuration={activeExpedition?.durationMs ?? 0}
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
                onPressSmartPlan={controller.pressWorkshopSmartPlan}
                onSetAutomation={controller.setAutomationConfig}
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
                onSetAutomation={controller.setAutomationConfig}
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
                objective={runObjective}
                onPrestige={controller.launchMajorExpedition}
                onCompleteWatershed={controller.completeWatershed}
                onPurchaseMemoryUpgrade={controller.purchaseMemoryPrimerUpgrade}
                onPurchaseWatershedSeal={controller.purchaseWatershedSeal}
                onPurchaseSignalArchiveRecord={
                  controller.purchaseSignalArchiveRecord
                }
                onStartRainlineCondition={controller.startRainlineCondition}
              />
            )}

            {activePanel === "miri" && <MiriDialogPanel game={game} />}
          </section>
        )}

        {newGameConfirmOpen && (
          <NewGameConfirmationModal
            onCancel={() => setNewGameConfirmOpen(false)}
            onConfirm={() => {
              controller.newGame();
              setNewGameConfirmOpen(false);
            }}
          />
        )}
      </section>
    </main>
  );
}

function NewGameConfirmationModal({
  onCancel,
  onConfirm
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="modal-scrim" role="presentation">
      <section
        className="confirmation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-game-confirm-title"
      >
        <div className="eyebrow">New Game</div>
        <h2 id="new-game-confirm-title">Wake the village from the beginning?</h2>
        <p>
          The lanterns go dark, this local save is cleared, and Rainline Commons
          starts again at the first Glowhouse visit.
        </p>
        <p>
          Route memory, projects, expeditions, quick access, and stored
          resources return to the opening state.
        </p>
        <div className="confirmation-actions">
          <button className="secondary-action" onClick={onCancel}>
            Keep current run
          </button>
          <button className="primary-action danger-action" onClick={onConfirm}>
            Begin again
          </button>
        </div>
      </section>
    </div>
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
      <Metric
        label="Biomass"
        value={format(game.resources.biomass)}
        iconUrl={RESOURCE_ICON_URLS.biomass}
      />
      <Metric
        label="Parts"
        value={format(game.resources.parts)}
        iconUrl={RESOURCE_ICON_URLS.parts}
      />
      <Metric
        label="Supplies"
        value={format(game.resources.supplies)}
        iconUrl={RESOURCE_ICON_URLS.supplies}
      />
      <Metric
        label="Scrap"
        value={format(game.resources.scrap)}
        iconUrl={RESOURCE_ICON_URLS.scrap}
      />
      <Metric
        label="Route Data"
        value={format(game.resources.routeData)}
        iconUrl={RESOURCE_ICON_URLS.routeData}
      />
      <Metric
        label="Blueprints"
        value={format(game.resources.blueprints)}
        iconUrl={RESOURCE_ICON_URLS.blueprints}
      />
      <Metric
        label="Route Memory"
        value={format(game.resources.routeMemory)}
        iconUrl={RESOURCE_ICON_URLS.routeMemory}
      />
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
                {objective.id === "active_expedition"
                  ? formatTimerPair(
                      objective.progress.required - objective.progress.current,
                      objective.progress.required
                    )
                  : `${format(objective.progress.current)} / ${format(
                      objective.progress.required
                    )}`}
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
    case "spend_route_memory":
      return "Spend route memory";
    case "study_signal_archive":
      return "Open Signal Archive";
    case "start_rainline_condition":
      return "Open Conditions";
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

function Metric({
  label,
  value,
  iconUrl
}: {
  label: string;
  value: string;
  iconUrl?: string;
}) {
  return (
    <div className={iconUrl ? "metric metric-with-icon" : "metric"}>
      {iconUrl && <img src={iconUrl} alt="" aria-hidden="true" />}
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
  expeditionDuration,
  notifications
}: {
  expeditionRoute: (typeof ROUTES)[RouteId] | null;
  expeditionRemaining: number;
  expeditionDuration: number;
  notifications: string[];
}) {
  return (
    <aside className="status-dock">
      <div className="dock-card">
        <div className="eyebrow">Expedition</div>
        {expeditionRoute ? (
          <>
            <strong>{expeditionRoute.name}</strong>
            <span>{formatTimerPair(expeditionRemaining, expeditionDuration)}</span>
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
        Rainwater runs across repaired glass, warm racks, and gutter trays here.
        The Glowhouse grows biomass for the Solder Nook, where it becomes the
        parts and packed supplies that let crews cross the Lantern Gate.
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
  onPressSmartPlan,
  onSetAutomation,
  onBuy
}: {
  game: GameState;
  objective: RunObjective;
  onConvertBiomassToParts: (batches: number) => void;
  onConvertPartsToSupplies: (batches: number) => void;
  onPressSmartPlan: () => void;
  onSetAutomation?: (patch: Partial<AutomationState>) => void;
  onBuy: (id: UpgradeId) => void;
}) {
  const rates = getRates(game);
  const biomassToPartsBatches = getMaxBiomassToPartsBatches(game);
  const partsToSuppliesBatches = getMaxPartsToSuppliesBatches(game);
  const automation = getAutomationStatus(game);
  const automationSummary = getAutomationSummary(game);
  const automationMaxSupplyTarget = getAutomationMaxSupplyTarget(game);
  const showAutomation = game.prestige.runs > 0;
  const smartPressPlan = getWorkshopSmartPressPlan(game);
  const partsAreObjective = objective.id === "craft_parts";
  const suppliesAreObjective = objective.id === "craft_supplies";
  const biomassMissing = Math.max(0, rates.biomassPerPart - game.resources.biomass);
  const partsMissing = Math.max(0, rates.partsPerSupply - game.resources.parts);
  const biomassMissingLabel = `Need ${format(biomassMissing)} biomass`;
  const partsMissingLabel = `Need ${format(partsMissing)} parts`;
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        This bench turns Glowhouse biomass into sealed parts, then packs those
        parts into dry supplies. Every route starts with something waterproof
        enough to survive the drains beyond the gate.
      </p>
      {objective.targetPanel === "workshop" && (
        <ObjectivePanelMarker objective={objective} />
      )}
      <div className="panel-stats">
        <Metric label="Biomass" value={format(game.resources.biomass)} />
        <Metric label="Parts" value={format(game.resources.parts)} />
        <Metric label="Supplies" value={format(game.resources.supplies)} />
      </div>
      <div className="conversion-row">
        <div>
          <strong>Biomass to parts</strong>
          <span>{format(rates.biomassPerPart)} biomass makes 1 part.</span>
        </div>
        <div className="conversion-actions">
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
            {biomassToPartsBatches <= 0 ? biomassMissingLabel : "Press 1 part"}
          </button>
          <button
            className="secondary-action"
            disabled={biomassToPartsBatches <= 0}
            onClick={() => onConvertBiomassToParts(biomassToPartsBatches)}
          >
            {biomassToPartsBatches <= 0
              ? biomassMissingLabel
              : `Press max (${format(biomassToPartsBatches)} parts)`}
          </button>
        </div>
      </div>
      <div className="conversion-row">
        <div>
          <strong>Solder Nook helper</strong>
          <span>{smartPressPlan.reason}</span>
        </div>
        <button
          className="secondary-action"
          disabled={!smartPressPlan.enabled}
          onClick={onPressSmartPlan}
        >
          {smartPressPlan.label}
        </button>
      </div>
      <div className="conversion-row">
        <div>
          <strong>Parts to supplies</strong>
          <span>{format(rates.partsPerSupply)} parts packs 1 supply.</span>
        </div>
        <div className="conversion-actions">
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
            {partsToSuppliesBatches <= 0 ? partsMissingLabel : "Pack 1 supply"}
          </button>
          <button
            className="secondary-action"
            disabled={partsToSuppliesBatches <= 0}
            onClick={() => onConvertPartsToSupplies(partsToSuppliesBatches)}
          >
            {partsToSuppliesBatches <= 0
              ? partsMissingLabel
              : `Pack max (${format(partsToSuppliesBatches)} supplies)`}
          </button>
        </div>
      </div>
      {showAutomation && (
      <section className="automation-panel" aria-label="Solder Nook automation">
        <div>
          <strong>Routine memory</strong>
          <span>{automationSummary}</span>
        </div>
        <div className="automation-controls">
          <label
            className={
              automation.autoPressPartsUnlocked ? "automation-toggle" : "automation-toggle locked"
            }
          >
            <input
              type="checkbox"
              checked={automation.autoPressPartsActive}
              disabled={!automation.autoPressPartsUnlocked}
              onChange={(event) =>
                onSetAutomation?.({ autoPressParts: event.target.checked })
              }
            />
            <span>Auto-press parts</span>
          </label>
          <label
            className={
              automation.autoPackSuppliesUnlocked ? "automation-toggle" : "automation-toggle locked"
            }
          >
            <input
              type="checkbox"
              checked={automation.autoPackSuppliesActive}
              disabled={!automation.autoPackSuppliesUnlocked}
              onChange={(event) =>
                onSetAutomation?.({ autoPackSupplies: event.target.checked })
              }
            />
            <span>Auto-pack supplies</span>
          </label>
          <label className="automation-target">
            <span>Supply target</span>
            <input
              type="number"
              min={0}
              max={automationMaxSupplyTarget}
              step={1}
              value={game.automation.supplyTarget}
              disabled={!automation.autoPackSuppliesUnlocked}
              onChange={(event) =>
                onSetAutomation?.({ supplyTarget: Number(event.target.value) })
              }
            />
          </label>
        </div>
        <div className="automation-locks">
          <span>
            Auto-press:{" "}
            {automation.autoPressPartsUnlocked
              ? automation.autoPressUnlock.name
              : `learn ${automation.autoPressUnlock.name}`}
          </span>
          <span>
            Auto-pack:{" "}
            {automation.autoPackSuppliesUnlocked
              ? automation.autoPackUnlock.name
              : `learn ${automation.autoPackUnlock.name}`}
          </span>
        </div>
      </section>
      )}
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
  onSetAutomation,
  onStart,
  onOpenPrestige
}: {
  game: GameState;
  objective: RunObjective;
  selectedRoute: RouteId;
  availableRoutes: RouteId[];
  onSelectRoute: (route: RouteId) => void;
  onSetAutomation?: (patch: Partial<AutomationState>) => void;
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
  const automation = getAutomationStatus(game);
  const showAutomation = game.prestige.runs > 0;
  const repeatRouteActive =
    automation.autoPressPartsActive || automation.autoPackSuppliesActive;
  const selectedRepeatRouteId = game.automation.autoRepeatRouteId;
  const selectedRepeatRouteLockReason = selectedRepeatRouteId
    ? getRouteLockReason(game, selectedRepeatRouteId)
    : null;
  const repeatRouteStatus =
    selectedRepeatRouteId === null
      ? "No route selected for repeat dispatch."
      : repeatRouteActive
        ? selectedRepeatRouteLockReason
          ? `Waiting: ${selectedRepeatRouteLockReason}`
          : `Repeats ${ROUTES[selectedRepeatRouteId].name} when supplies are ready and no crew is out.`
        : "Turn on a learned Solder Nook routine before route repeat can launch crews.";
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
        The Lantern Gate sends supplied crews past the commons and into old
        drains, alleys, relays, and sealed doors. When they return, Miri stamps
        the route notes before the Board turns salvage into repairs.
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
          const routeTimingNote = getRouteTimingNote(game, routeId);
          const switchyardUnlocked =
            routeId === "neon_drain_switchyard" &&
            isVillageProjectCompleted(game, "map-the-switchyard") &&
            !lockReason;

          return (
            <button
              key={routeId}
              className={[
                "route",
                selectedRoute === routeId ? "active" : "",
                lockReason ? "locked" : "",
                availableRouteSet.has(routeId) ? "available" : "",
                switchyardUnlocked ? "switchyard-unlocked" : "",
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
              {routeTimingNote && (
                <span className="route-timing-note">{routeTimingNote}</span>
              )}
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
      {showAutomation && (
      <section className="automation-panel" aria-label="Route repeat automation">
        <div>
          <strong>Repeat dispatch</strong>
          <span>{repeatRouteStatus}</span>
        </div>
        <div className="automation-controls route-repeat-controls">
          <label className="automation-target route-repeat-target">
            <span>Repeat route</span>
            <select
              value={selectedRepeatRouteId ?? ""}
              disabled={
                !automation.autoPressPartsUnlocked &&
                !automation.autoPackSuppliesUnlocked
              }
              onChange={(event) =>
                onSetAutomation?.({
                  autoRepeatRouteId: event.target.value
                    ? (event.target.value as RouteId)
                    : null
                })
              }
            >
              <option value="">None</option>
              {visibleRouteIds.map((routeId) => (
                <option key={routeId} value={routeId}>
                  {ROUTES[routeId].name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="automation-locks">
          <span>
            Requires:{" "}
            {automation.autoPressPartsUnlocked
              ? automation.autoPressUnlock.name
              : `learn ${automation.autoPressUnlock.name}`}
          </span>
          <span>
            Launch check: supplies, unlock, and idle crew
          </span>
        </div>
      </section>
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
            ? formatTimerPair(
                game.expedition.remainingMs,
                game.expedition.durationMs
              )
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
        The Map is a rain-smudged directory of places you have actually reached:
        repaired glass, solder benches, gate relays, and board notes become
        quick routes back into the commons.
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
  const missingCosts = getMissingCosts(game.resources, cost);
  const preview = getUpgradeEffectPreview(game, upgradeId);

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
          <span>Now: {preview.current}</span>
          <span>Next: {preview.next}</span>
        </div>
        <button disabled={disabled} onClick={onClick}>
          {disabled
            ? missingCosts.length > 0
              ? `Need ${formatCostList(missingCosts)}`
              : "Unavailable"
            : "Upgrade"}
        </button>
      </div>
    </article>
  );
}

export default App;
