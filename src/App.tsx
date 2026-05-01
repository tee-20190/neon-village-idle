import "./App.css";
import {
  BUILDING_ORDER,
  BUILDINGS,
  PRESTIGE_REQUIREMENTS,
  ROUTE_ORDER,
  ROUTES,
  UPGRADE_DEFS
} from "./sim/balance";
import {
  getPrestigePreview,
  getQuickbarBuildingIds,
  getRates,
  getRouteLockReason,
  getMiriPanelLines,
  getUpgradeCost
} from "./sim/core";
import type {
  GameState,
  PanelId,
  ResourceId,
  RouteId,
  UpgradeId
} from "./sim/types";
import type { ActivePanel } from "./ui/gameController";
import { useGameController } from "./ui/gameController";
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
  map: {
    eyebrow: "Fast Access",
    title: "Village Map"
  },
  prestige: {
    eyebrow: "Major Expedition",
    title: "Prestige Plan"
  },
  miri: {
    eyebrow: "NPC",
    title: "Miri"
  }
};

function format(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}m`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)}k`;
  return value.toFixed(value >= 100 ? 0 : 1);
}

function formatCost(resource: ResourceId, amount: number): string {
  return `${format(amount)} ${RESOURCE_LABELS[resource]}`;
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

function formatDuration(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  if (seconds < 90) return `${seconds}s`;
  return `${Math.ceil(seconds / 60)}m`;
}

function formatRequirementProgress(current: number, required: number) {
  return `${format(current)} / ${format(required)}`;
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
    expeditionRoute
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
          <section className="panel" aria-label="Active panel">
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
                onBuy={controller.buyUpgrade}
              />
            )}

            {activePanel === "workshop" && (
              <WorkshopPanel
                game={game}
                onConvertBiomassToParts={controller.convertBiomassToParts}
                onConvertPartsToSupplies={controller.convertPartsToSupplies}
                onBuy={controller.buyUpgrade}
              />
            )}

            {activePanel === "expedition_gate" && (
              <ExpeditionPanel
                game={game}
                selectedRoute={selectedRoute}
                availableRoutes={availableRoutes}
                onSelectRoute={controller.selectRoute}
                onStart={controller.startSelectedExpedition}
                onOpenPrestige={() => controller.openPanel("prestige")}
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
  if (quickbarIds.length === 0) return null;

  return (
    <nav className="quickbar" aria-label="Quick access">
      <button
        className={activePanel === "map" ? "active" : ""}
        onClick={() => onOpen("map")}
      >
        Map
      </button>
      {quickbarIds.map((id) => (
        <button
          key={id}
          className={activePanel === id ? "active" : ""}
          onClick={() => onOpen(id)}
          title={BUILDINGS[id].displayName}
        >
          {BUILDINGS[id].shortName}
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
            <span>{Math.ceil(expeditionRemaining / 1000)}s until return</span>
          </>
        ) : (
          <>
            <strong>Gate idle</strong>
            <span>Drones are warming under the awning.</span>
          </>
        )}
      </div>
      <div className="dock-card feed">
        <div className="eyebrow">Village Feed</div>
        {notifications.slice(0, 4).map((note, index) => (
          <p key={`${note}-${index}`}>{note}</p>
        ))}
      </div>
    </aside>
  );
}

function GreenhousePanel({
  game,
  onBuy
}: {
  game: GameState;
  onBuy: (id: UpgradeId) => void;
}) {
  const rates = getRates(game);
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        Humid racks turn streetlight runoff into soft green biomass. The better
        the racks, the louder the tiny fans get.
      </p>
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

function WorkshopPanel({
  game,
  onConvertBiomassToParts,
  onConvertPartsToSupplies,
  onBuy
}: {
  game: GameState;
  onConvertBiomassToParts: (batches: number) => void;
  onConvertPartsToSupplies: (batches: number) => void;
  onBuy: (id: UpgradeId) => void;
}) {
  const rates = getRates(game);
  const biomassToPartsBatches = Math.floor(
    game.resources.biomass / rates.biomassPerPart
  );
  const partsToSuppliesBatches = Math.floor(
    game.resources.parts / rates.partsPerSupply
  );
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        The workshop presses wet biomass into parts, packs parts into sealed
        expedition supplies, and buys the odd little upgrades that keep the
        village moving. It smells like basil, solder, and questionable warranty
        claims.
      </p>
      <div className="panel-stats">
        <Metric label="Biomass" value={format(game.resources.biomass)} />
        <Metric label="Parts" value={format(game.resources.parts)} />
        <Metric label="Supplies" value={format(game.resources.supplies)} />
      </div>
      <button
        className="primary-action"
        disabled={biomassToPartsBatches <= 0}
        onClick={() => onConvertBiomassToParts(1)}
      >
        Press {format(rates.biomassPerPart)} biomass to 1 part
      </button>
      <button
        className="primary-action"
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

function ExpeditionPanel({
  game,
  selectedRoute,
  availableRoutes,
  onSelectRoute,
  onStart,
  onOpenPrestige
}: {
  game: GameState;
  selectedRoute: RouteId;
  availableRoutes: RouteId[];
  onSelectRoute: (route: RouteId) => void;
  onStart: () => void;
  onOpenPrestige: () => void;
}) {
  const route = ROUTES[selectedRoute];
  const active = game.expedition.active;
  const rates = getRates(game);
  const availableRouteSet = new Set(availableRoutes);
  const visibleRouteIds = ROUTE_ORDER.filter(
    (routeId) => availableRouteSet.has(routeId) || routeId === selectedRoute
  );
  const selectedRouteLocked = !availableRouteSet.has(selectedRoute);
  const selectedRouteCost = Object.entries(route.cost).map(
    ([resource, amount]) => ({
      resource: resource as ResourceId,
      amount: amount ?? 0
    })
  );
  const canAffordSelectedRoute = selectedRouteCost.every(
    (cost) => game.resources[cost.resource] >= cost.amount
  );
  const prestigePreview = getPrestigePreview(game);
  const selectedRouteDurationMs = Math.ceil(
    route.durationMs / rates.expeditionSpeedMultiplier
  );
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        Send little crews beyond the lantern line. They bring back scrap, route
        data, blueprint fragments, and sometimes objects that hum at the wrong
        time of night.
      </p>
      <ExpeditionStateCard game={game} />
      <div className="route-list">
        {visibleRouteIds.map((routeId) => {
          const routeDefinition = ROUTES[routeId];
          const lockReason = getRouteLockReason(game, routeId);
          const durationMs = Math.ceil(
            routeDefinition.durationMs / rates.expeditionSpeedMultiplier
          );

          return (
            <button
              key={routeId}
              className={[
                "route",
                selectedRoute === routeId ? "active" : "",
                lockReason ? "locked" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onSelectRoute(routeId)}
            >
              <strong>{routeDefinition.name}</strong>
              <span>
                {formatDuration(durationMs)} route - {formatCostObject(routeDefinition.cost)}
              </span>
              <span>
                Reward:{" "}
                {formatResourceObject(
                  routeDefinition.guaranteedRewards,
                  rates.expeditionMultiplier
                )}
              </span>
              <span>
                Chance:{" "}
                {formatChanceRewards(
                  routeDefinition.chanceRewards,
                  rates.expeditionMultiplier
                )}
              </span>
              <span>{lockReason ?? routeDefinition.description}</span>
            </button>
          );
        })}
      </div>
      <button
        className="primary-action"
        disabled={
          active ||
          selectedRouteLocked ||
          !canAffordSelectedRoute
        }
        onClick={onStart}
      >
        Dispatch {route.name} for {formatCostObject(route.cost)} -{" "}
        {formatDuration(selectedRouteDurationMs)}
      </button>
      <button
        className="secondary-action"
        onClick={onOpenPrestige}
      >
        Major expedition plan:{" "}
        {prestigePreview.canPrestige
          ? `${format(prestigePreview.routeMemoryGained)} route memory ready`
          : "requirements pending"}
      </button>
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

  return (
    <div className="state-card">
      <div>
        <span>Active</span>
        <strong>
          {game.expedition.active && activeRoute
            ? activeRoute.name
            : "No crew outside"}
        </strong>
        <small>
          {game.expedition.active
            ? `${formatDuration(game.expedition.remainingMs)} remaining`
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

  return (
    <div className="map-grid">
      {visitedIds.map((id) => (
        <button
          key={id}
          onClick={() => onOpen(id)}
        >
          <strong>{BUILDINGS[id].displayName}</strong>
          <span>{BUILDINGS[id].description}</span>
        </button>
      ))}
    </div>
  );
}

function PrestigePanel({
  game,
  onPrestige
}: {
  game: GameState;
  onPrestige: () => void;
}) {
  const prestigePreview = getPrestigePreview(game);

  return (
    <div className="panel-grid">
      <p className="panel-copy">
        A major expedition resets the current village run and turns route
        knowledge into permanent route memory.
      </p>
      <div className="prestige-box">
        <span>Route data</span>
        <strong>
          {formatRequirementProgress(
            game.resources.routeData,
            PRESTIGE_REQUIREMENTS.routeData
          )}
        </strong>
        <span>Blueprints this run</span>
        <strong>
          {formatRequirementProgress(
            game.prestige.currentRunBlueprints,
            PRESTIGE_REQUIREMENTS.blueprints
          )}
        </strong>
        <span>Old Arcology Door</span>
        <strong>
          {formatRequirementProgress(
            game.prestige.currentRunRouteCompletions.old_arcology_door,
            PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
          )}
        </strong>
        <span>Reward preview</span>
        <strong>
          {format(prestigePreview.routeMemoryGained)} permanent route memory
        </strong>
        <span>Keeps</span>
        <strong>Route memory, blueprints, stats, and quick access</strong>
      </div>
      <button
        className="primary-action"
        disabled={!prestigePreview.canPrestige}
        onClick={onPrestige}
      >
        Launch major expedition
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
  const disabled = cost.some(
    (entry) => game.resources[entry.resource] < entry.amount
  );

  return (
    <article className="upgrade-card">
      <div>
        <h3>{definition.displayName}</h3>
        <p>{definition.description}</p>
      </div>
      <div className="upgrade-footer">
        <span>Level {game.upgrades[upgradeId]}</span>
        <button disabled={disabled} onClick={onClick}>
          Buy: {formatCostList(cost)}
        </button>
      </div>
    </article>
  );
}

export default App;
