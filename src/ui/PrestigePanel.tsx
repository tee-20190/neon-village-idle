import { type ReactNode, useState } from "react";
import {
  MAJOR_EXPEDITION_COPY,
  MEMORY_PRIMER_COPY,
  RAINLINE_CONDITIONS_COPY,
  SIGNAL_ARCHIVE_COPY,
  WATERSHED_CONFIG,
  WATERSHED_COPY
} from "../sim/balance";
import {
  getRouteDurationMs,
  getMajorExpeditionPreview,
  getArchiveMarginCodesRouteMemoryBonus,
  getCrewLanternChecklistSuppliesFloor,
  getDockhandReturnDrillSpeedBonus,
  getMemoryPrimerUpgradeStatus,
  getMudprintSortingRitualRouteDataMultiplier,
  getMudprintSortingRitualRouteMemoryBonus,
  getRainlineConditionStatus,
  getRainTickIndexSpeedBonus,
  getRainlinePostcardRoutineRouteDataMultiplier,
  getRates,
  getSalvageHabitsScrapFloor,
  getSignalArchiveRecordStatus,
  getSkylightSeedCacheBiomassMultiplier,
  getSolderLabelHabitPartsFloor,
  getWatershedGenerationMultiplier,
  getWatershedReadiness,
  getWatershedSealStatuses,
  isVillageProjectCompleted
} from "../sim/core";
import {
  getChargeProjection,
  getLightSoftCapPrestigePreview
} from "../sim/lightSoftCap";
import type {
  GameState,
  RainlineConditionId,
  RouteMemoryUpgradeId,
  RunObjective,
  SignalArchiveRecordId,
  WatershedReadiness,
  WatershedSealId
} from "../sim/types";
import {
  formatCostList,
  formatNumber as format,
  formatRate,
  formatResourceAmount,
  formatRequirementProgress,
  formatTimer
} from "./format";
import { ObjectivePanelMarker } from "./ObjectivePanelMarker";

type PrestigeFocus =
  | "major"
  | "memory"
  | "archive"
  | "conditions"
  | "watershed"
  | null;

const MAJOR_EXPEDITION_ART_URL = new URL(
  "../../visuals/generated/runtime/route_old_arcology_door_720.jpg",
  import.meta.url
).href;

export function getMajorExpeditionPlanCopy(game: GameState): string {
  return game.prestige.runs === 0
    ? "First launch path: finish Old Arcology Door returns."
    : game.prestige.signalArchive.purchasedRecordIds.includes("dry_map_index")
      ? "Archive-backed paths: route data, blueprints, or Old Arcology clears."
      : "Later-run paths: route data, blueprints, or Old Arcology clears.";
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
    `Return: ${formatResourceAmount("routeMemory", routeMemoryReward)} route memory.`,
    resetCopy,
    "Persists: route memory, blueprints, lifetime route stats, visited-building quick access, and the village return marker."
  ].join("\n\n");
}

function buildWatershedConfirmationText(
  readiness: WatershedReadiness
): string {
  return [
    WATERSHED_COPY.confirmationTitle,
    WATERSHED_COPY.confirmationBody,
    `Return: ${readiness.rewardPreview.marks} ${WATERSHED_COPY.markName}${
      readiness.rewardPreview.marks === 1 ? "" : "s"
    }.`,
    `Resets: ${readiness.resetSummary.join(" ")}`,
    `After ceremony: lifetime marks ${readiness.rewardPreview.lifetimeMarksAfter}.`
  ].join("\n\n");
}

function getMemoryPrimerVisibleEffect(
  game: GameState,
  upgradeId: RouteMemoryUpgradeId
): string {
  const projectedGame = {
    ...game,
    resources: {
      ...game.resources
    },
    prestige: {
      ...game.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: Array.from(
          new Set([
            ...game.prestige.memoryPrimer.purchasedUpgradeIds,
            upgradeId
          ])
        )
      }
    }
  };

  switch (upgradeId) {
    case "remembered_rows":
      return formatLightRatePrimerEffect(game, projectedGame);
    case "lantern_recall":
      return `Visible value: Market Alley timer ${formatTimer(
        getRouteDurationMs(game, "market_alley_ruins")
      )} -> ${formatTimer(
        getRouteDurationMs(projectedGame, "market_alley_ruins")
      )}.`;
    case "salvage_habits":
      return `Visible value: starting recovery ${formatResourceAmount(
        "scrap",
        game.resources.scrap
      )} scrap -> at least ${formatResourceAmount(
        "scrap",
        getSalvageHabitsScrapFloor(projectedGame)
      )} scrap.`;
    case "skylight_seed_cache":
      return formatLightRatePrimerEffect(game, projectedGame);
    case "dockhand_return_drill":
      return `Visible value: route crew speed +${(
        getDockhandReturnDrillSpeedBonus(projectedGame) * 100
      ).toFixed(1)}%.`;
    case "solder_label_habit":
      return `Visible value: starting recovery ${formatResourceAmount(
        "parts",
        game.resources.parts
      )} parts -> at least ${formatResourceAmount(
        "parts",
        getSolderLabelHabitPartsFloor(projectedGame)
      )} parts.`;
    case "archive_margin_codes":
      return `Visible value: Major Expedition reward +${formatResourceAmount(
        "routeMemory",
        getArchiveMarginCodesRouteMemoryBonus(projectedGame)
      )} route memory.`;
    case "rainline_postcard_routine":
      return `Visible value: route data rewards x${getRainlinePostcardRoutineRouteDataMultiplier(
        projectedGame
      ).toFixed(2)}.`;
    case "rain_tick_index":
      return `Visible value: route crew speed +${(
        getRainTickIndexSpeedBonus(projectedGame) * 100
      ).toFixed(1)}%.`;
    case "crew_lantern_checklist":
      return `Visible value: starting recovery ${formatResourceAmount(
        "supplies",
        game.resources.supplies
      )} supplies -> at least ${formatResourceAmount(
        "supplies",
        getCrewLanternChecklistSuppliesFloor(projectedGame)
      )} supplies.`;
    case "mudprint_sorting_ritual":
      return `Visible value: route data rewards x${getMudprintSortingRitualRouteDataMultiplier(
        projectedGame
      ).toFixed(2)} and Major Expedition +${formatResourceAmount(
        "routeMemory",
        getMudprintSortingRitualRouteMemoryBonus(projectedGame)
      )}.`;
  }
}

function formatLightRatePrimerEffect(
  game: GameState,
  projectedGame: GameState
): string {
  const rates = getRates(game);
  const projectedRates = getRates(projectedGame);
  const label =
    rates.lightSoftCap.status === "soft-capped" ||
    projectedRates.lightSoftCap.status === "soft-capped"
      ? "effective Light"
      : "biomass";

  return `Visible value: ${label} ${formatRate(
    rates.biomassPerSecond,
    1
  )} -> ${formatRate(projectedRates.biomassPerSecond, 1)}.`;
}

function getPrestigeFocus(objective: RunObjective): PrestigeFocus {
  switch (objective.id) {
    case "launch_major_expedition":
      return "major";
    case "spend_route_memory":
      return "memory";
    case "study_signal_archive":
      return "archive";
    case "start_rainline_condition":
      return "conditions";
    case "complete_watershed":
    case "spend_watershed_mark":
      return "watershed";
    default:
      return objective.targetPanel === "prestige" ? "major" : null;
  }
}

function objectiveFirst<T extends { id: string }>(
  items: T[],
  targetId: string | null | undefined
): T[] {
  if (!targetId) return items;

  return [...items].sort((left, right) => {
    if (left.id === targetId) return -1;
    if (right.id === targetId) return 1;
    return 0;
  });
}

function SecondaryPrestigeSystems({
  children
}: {
  children: ReactNode;
}) {
  return (
    <details className="prestige-secondary-systems">
      <summary>Other departure systems</summary>
      <div className="prestige-secondary-grid">{children}</div>
    </details>
  );
}

export function PrestigePanel({
  game,
  objective,
  onPrestige,
  onCompleteWatershed,
  onPurchaseMemoryUpgrade,
  onPurchaseWatershedSeal,
  onPurchaseSignalArchiveRecord,
  onStartRainlineCondition
}: {
  game: GameState;
  objective: RunObjective;
  onPrestige: () => void;
  onCompleteWatershed: () => void;
  onPurchaseMemoryUpgrade: (upgradeId: RouteMemoryUpgradeId) => void;
  onPurchaseWatershedSeal: (sealId: WatershedSealId) => void;
  onPurchaseSignalArchiveRecord: (recordId: SignalArchiveRecordId) => void;
  onStartRainlineCondition: (conditionId: RainlineConditionId) => void;
}) {
  const [showLaunchConfirm, setShowLaunchConfirm] = useState(false);
  const [showWatershedConfirm, setShowWatershedConfirm] = useState(false);
  const majorExpeditionPreview = getMajorExpeditionPreview(game);
  const softCapPrestigePreview = getLightSoftCapPrestigePreview(game);
  const chargeProjection = getChargeProjection(game);
  const routeMemoryReward =
    majorExpeditionPreview.rewardPreview.find(
      (reward) => reward.resource === "routeMemory"
    )?.amount ?? 0;
  const projectedChargeMint =
    majorExpeditionPreview.rewardPreview.find(
      (reward) => reward.resource === "charge"
    )?.amount ?? 0;
  const isFirstMajorExpedition = game.prestige.runs === 0;
  const launchStatusCopy = getMajorExpeditionPlanCopy(game);
  const checklistItems = majorExpeditionPreview.checklist;
  const nextRunImprovementItems = isFirstMajorExpedition
    ? MAJOR_EXPEDITION_COPY.firstRunImprovementItems
    : MAJOR_EXPEDITION_COPY.repeatRunImprovementItems;
  const showMemoryPrimer =
    game.prestige.runs > 0 || game.resources.routeMemory > 0;
  const showSignalArchive =
    game.prestige.runs > 0 ||
    game.prestige.signalArchive.purchasedRecordIds.length > 0;
  const focusMemoryPrimer = game.resources.routeMemory > 0;
  const memoryPrimerUpgrades = getMemoryPrimerUpgradeStatus(game);
  const archiveRecords = getSignalArchiveRecordStatus(game);
  const rainlineConditions = getRainlineConditionStatus(game);
  const watershedReadiness = getWatershedReadiness(game);
  const watershedSeals = getWatershedSealStatuses(game);
  const watershedConfirmationLines =
    buildWatershedConfirmationText(watershedReadiness).split("\n\n");
  const prestigeFocus = getPrestigeFocus(objective);
  const focusSignalArchive = prestigeFocus === "archive";
  const focusRainlineConditions = prestigeFocus === "conditions";
  const focusWatershed = prestigeFocus === "watershed";
  const watershedActionClassName =
    objective.id === "complete_watershed" || objective.id === "reset_watershed"
      ? "primary-action objective-target-action"
      : "primary-action";
  const highlightedMemoryUpgradeId =
    objective.id === "spend_route_memory"
      ? objective.targetMemoryPrimerUpgradeId
      : null;
  const highlightedWatershedUpgradeId =
    objective.id === "spend_watershed_mark"
      ? objective.targetWatershedUpgradeId
      : null;
  const highlightedArchiveRecordId =
    objective.id === "study_signal_archive"
      ? objective.targetSignalArchiveRecordId
      : null;
  const highlightedConditionId =
    objective.id === "start_rainline_condition"
      ? objective.targetRainlineConditionId
      : null;
  const memoryPrimerIsPrimaryObjective =
    focusMemoryPrimer && objective.id === "spend_route_memory";
  const showPostReturnPrimerOnly = memoryPrimerIsPrimaryObjective;
  const orderedMemoryPrimerUpgrades = objectiveFirst(
    memoryPrimerUpgrades,
    highlightedMemoryUpgradeId
  );
  const orderedArchiveRecords = objectiveFirst(
    archiveRecords,
    highlightedArchiveRecordId
  );
  const orderedRainlineConditions = objectiveFirst(
    rainlineConditions,
    highlightedConditionId
  );
  const orderedWatershedSeals = objectiveFirst(
    watershedSeals,
    highlightedWatershedUpgradeId
  );
  const useFocusedLateGameLayout =
    !showPostReturnPrimerOnly &&
    (focusSignalArchive || focusRainlineConditions || focusWatershed);
  const confirmationLines = buildMajorExpeditionConfirmationText(
    routeMemoryReward,
    isFirstMajorExpedition
  ).split("\n\n");
  const launchReadyCopy = majorExpeditionPreview.canPrestige
    ? "Departure path complete"
    : launchStatusCopy;
  const launchPathCopy = isFirstMajorExpedition
    ? "Old Arcology Door"
    : "Rainline Route";
  const actionFooter = !memoryPrimerIsPrimaryObjective ? (
    <div className="panel-action-footer major-expedition-actions">
      {showLaunchConfirm ? (
        <div className="confirmation-actions">
          <button
            className="secondary-action"
            onClick={() => setShowLaunchConfirm(false)}
          >
            Keep preparing
          </button>
          <button
            className="primary-action"
            disabled={!majorExpeditionPreview.canPrestige}
            onClick={() => {
              onPrestige();
              setShowLaunchConfirm(false);
            }}
          >
            Depart through the Lantern Gate
          </button>
        </div>
      ) : (
        <button
          className="primary-action"
          disabled={!majorExpeditionPreview.canPrestige}
          onClick={() => setShowLaunchConfirm(true)}
        >
          {majorExpeditionPreview.canPrestige
            ? MAJOR_EXPEDITION_COPY.launchReady
            : MAJOR_EXPEDITION_COPY.launchLocked}
        </button>
      )}
    </div>
  ) : null;
  const memoryPrimerSection = showMemoryPrimer ? (
    <section
      className={[
        "memory-primer",
        showPostReturnPrimerOnly ? "compact-primer" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={MEMORY_PRIMER_COPY.title}
    >
      <div className="memory-primer-header">
        <span>{MEMORY_PRIMER_COPY.eyebrow}</span>
        <strong>{MEMORY_PRIMER_COPY.title}</strong>
        <small>{MEMORY_PRIMER_COPY.intro}</small>
        <div className="memory-primer-meter">
          <span>{MEMORY_PRIMER_COPY.currentLabel}</span>
          <strong>
            {formatResourceAmount("routeMemory", game.resources.routeMemory)}
          </strong>
        </div>
      </div>
      <div className="memory-upgrade-list">
        {orderedMemoryPrimerUpgrades.map((upgrade) => {
          const isObjectiveTarget = upgrade.id === highlightedMemoryUpgradeId;
          return (
            <article
              key={upgrade.id}
              className={[
                "memory-upgrade",
                upgrade.purchased ? "complete" : "",
                isObjectiveTarget ? "objective-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={isObjectiveTarget ? "step" : undefined}
            >
              <div>
                <h3>{upgrade.name}</h3>
                <p>{upgrade.description}</p>
                <span>{upgrade.effect}</span>
                <span className="memory-upgrade-status">
                  Cost: {formatResourceAmount(
                    "routeMemory",
                    upgrade.cost.amount
                  )} route memory |{" "}
                  {upgrade.purchased
                    ? "Remembered"
                    : upgrade.canPurchase
                      ? "Ready to learn"
                      : "Locked"}
                </span>
                <span className="memory-upgrade-visible-effect">
                  {upgrade.purchased
                    ? `Remembered effect: ${upgrade.effect}`
                    : getMemoryPrimerVisibleEffect(game, upgrade.id)}
                </span>
                {isObjectiveTarget && (
                  <span className="objective-target-label">
                    Next commons step
                  </span>
                )}
              </div>
              <button
                disabled={!upgrade.canPurchase}
                onClick={() => onPurchaseMemoryUpgrade(upgrade.id)}
              >
                {upgrade.purchased
                  ? "Remembered"
                  : upgrade.lockReason
                    ? upgrade.lockReason
                    : `Spend ${formatResourceAmount(
                        "routeMemory",
                        upgrade.cost.amount
                      )} route memory`}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  ) : null;
  const signalArchiveSection = showSignalArchive && !showPostReturnPrimerOnly ? (
    <section
      className={[
        "memory-primer",
        "signal-archive",
        focusSignalArchive ? "prestige-focus-section" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={SIGNAL_ARCHIVE_COPY.title}
    >
      <div className="memory-primer-header">
        <span>{SIGNAL_ARCHIVE_COPY.eyebrow}</span>
        <strong>{SIGNAL_ARCHIVE_COPY.title}</strong>
        <small>{SIGNAL_ARCHIVE_COPY.intro}</small>
        <div className="memory-primer-meter">
          <span>{SIGNAL_ARCHIVE_COPY.currentLabel}</span>
          <strong>
            {format(game.prestige.signalArchive.purchasedRecordIds.length)} /{" "}
            {format(archiveRecords.length)}
          </strong>
        </div>
      </div>
      <div className="memory-upgrade-list">
        {orderedArchiveRecords.map((record) => {
          const isObjectiveTarget = record.id === highlightedArchiveRecordId;
          return (
            <article
              key={record.id}
              className={[
                "memory-upgrade",
                record.purchased ? "complete" : "",
                isObjectiveTarget ? "objective-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={isObjectiveTarget ? "step" : undefined}
            >
              <div>
                <h3>{record.name}</h3>
                <p>{record.description}</p>
                <span>{record.effect}</span>
                {isObjectiveTarget && (
                  <span className="objective-target-label">
                    Next commons step
                  </span>
                )}
              </div>
              <button
                disabled={!record.canPurchase}
                onClick={() => onPurchaseSignalArchiveRecord(record.id)}
              >
                {record.purchased
                  ? "Filed"
                  : record.lockReason
                    ? record.lockReason
                    : `File for ${formatCostList(record.cost)}`}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  ) : null;
  const rainlineConditionsSection =
    showSignalArchive && !showPostReturnPrimerOnly ? (
      <section
        className={[
          "memory-primer",
          "rainline-conditions",
          focusRainlineConditions ? "prestige-focus-section" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label={RAINLINE_CONDITIONS_COPY.title}
      >
        <div className="memory-primer-header">
          <span>{RAINLINE_CONDITIONS_COPY.eyebrow}</span>
          <strong>{RAINLINE_CONDITIONS_COPY.title}</strong>
          <small>{RAINLINE_CONDITIONS_COPY.intro}</small>
        </div>
        <div className="memory-upgrade-list">
          {orderedRainlineConditions.map((condition) => {
            const isObjectiveTarget = condition.id === highlightedConditionId;
            return (
              <article
                key={condition.id}
                className={[
                  "memory-upgrade",
                  condition.completed ? "complete" : "",
                  condition.active ? "active-condition" : "",
                  isObjectiveTarget ? "objective-target" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-current={isObjectiveTarget ? "step" : undefined}
              >
                <div>
                  <h3>{condition.name}</h3>
                  <p>{condition.description}</p>
                  <span>{condition.constraint}</span>
                  <span>Reward: {condition.reward}</span>
                  {isObjectiveTarget && (
                    <span className="objective-target-label">
                      Next commons step
                    </span>
                  )}
                </div>
                <button
                  disabled={!condition.canStart}
                  onClick={() => onStartRainlineCondition(condition.id)}
                >
                  {condition.active
                    ? "Active"
                    : condition.completed
                      ? "Mastered"
                      : condition.lockReason
                        ? condition.lockReason
                        : "Start condition"}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    ) : null;
  const showWatershed =
    !showPostReturnPrimerOnly &&
    watershedReadiness.isRevealed;
  const watershedSection = showWatershed ? (
    <section
      className={[
        "memory-primer",
        "signal-archive",
        "watershed-card",
        focusWatershed ? "prestige-focus-section" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={WATERSHED_COPY.title}
    >
      <div className="memory-primer-header">
        <span>{WATERSHED_COPY.eyebrow}</span>
        <strong>{WATERSHED_COPY.title}</strong>
        <p className="panel-copy">{WATERSHED_COPY.intro}</p>
        <div className="memory-primer-meter">
          <span>{WATERSHED_COPY.markName}</span>
          <strong>
            {WATERSHED_CONFIG.markIcon} {format(game.prestige.watershed.marks)}
          </strong>
        </div>
      </div>
      <section className="prestige-checklist watershed-progress" aria-label="Watershed progress">
        <div className="checklist-summary">
          <span>{watershedReadiness.progress.label}</span>
          <strong>
            {format(watershedReadiness.progress.current)} /{" "}
            {format(watershedReadiness.progress.required)}
          </strong>
        </div>
        <div
          className={
            watershedReadiness.isReady ? "checklist-row complete" : "checklist-row"
          }
        >
          <span>Rainline Generation {format(game.prestige.watershed.generation + 1)}</span>
          <strong>
            {watershedReadiness.isReady
              ? WATERSHED_COPY.ready
              : WATERSHED_COPY.locked}
          </strong>
        </div>
        <div className="checklist-row">
          <span>Generation multiplier</span>
          <strong>x{format(getWatershedGenerationMultiplier(game))}</strong>
        </div>
      </section>
      {showWatershedConfirm ? (
        <div className="confirmation-actions watershed-confirmation-actions">
          <button
            className="secondary-action"
            onClick={() => setShowWatershedConfirm(false)}
          >
            Keep preparing
          </button>
          <button
            className={watershedActionClassName}
            disabled={!watershedReadiness.isReady}
            onClick={() => {
              onCompleteWatershed();
              setShowWatershedConfirm(false);
            }}
          >
            Hold the Watershed Ceremony
          </button>
        </div>
      ) : (
        <button
          className={watershedActionClassName}
          disabled={!watershedReadiness.isReady}
          onClick={() => setShowWatershedConfirm(true)}
        >
          {watershedReadiness.isReady
            ? WATERSHED_COPY.launchReady
            : WATERSHED_COPY.launchLocked}
        </button>
      )}
      {showWatershedConfirm && (
        <section
          className="confirmation-card watershed-confirmation"
          aria-label="Confirm Watershed Ceremony"
        >
          <span>{watershedConfirmationLines[0]}</span>
          {watershedConfirmationLines.slice(1).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
      )}
      {game.prestige.watershed.lifetimeMarks > 0 && (
      <div className="memory-upgrade-list watershed-seal-grid">
        {orderedWatershedSeals.map((upgrade) => {
          const isObjectiveTarget =
            upgrade.id === highlightedWatershedUpgradeId;
          return (
            <article
              key={upgrade.id}
              className={[
                "memory-upgrade watershed-seal-card",
                upgrade.level > 0 ? "complete" : "",
                isObjectiveTarget ? "objective-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={isObjectiveTarget ? "step" : undefined}
            >
              <div>
                <h3>{upgrade.name}</h3>
                <p>{upgrade.description}</p>
                <span>{upgrade.effect}</span>
                <span className="memory-upgrade-status">
                  Level {format(upgrade.level)} | Cost:{" "}
                  {format(upgrade.cost)} Watershed Mark
                </span>
                {isObjectiveTarget && (
                  <span className="objective-target-label">
                    Next commons step
                  </span>
                )}
              </div>
              <button
                disabled={!upgrade.canPurchase}
                onClick={() => onPurchaseWatershedSeal(upgrade.id)}
              >
                {upgrade.lockReason ?? "Spend Watershed Mark"}
              </button>
            </article>
          );
        })}
      </div>
      )}
    </section>
  ) : null;
  const departureSections = (
    <>
      <section className="departure-plan-card" aria-label="Departure plan">
        <span>Departure plan</span>
        <strong>
          {majorExpeditionPreview.canPrestige
            ? "One launch path is ready"
            : launchStatusCopy}
        </strong>
        <small>{MAJOR_EXPEDITION_COPY.panelIntro}</small>
      </section>
      <section className="ceremony-card" aria-label="Departure ceremony">
        <span>Departure ceremony</span>
        <strong>
          {isFirstMajorExpedition
            ? "First launch from Rainline Commons"
            : `Run ${format(game.prestige.runs + 1)} launch from Rainline Commons`}
        </strong>
        <small>{MAJOR_EXPEDITION_COPY.ceremony}</small>
      </section>
      <section
        className="prestige-checklist"
        aria-label={MAJOR_EXPEDITION_COPY.readinessTitle}
      >
        <div className="checklist-summary">
          <span>{MAJOR_EXPEDITION_COPY.readinessTitle}</span>
          <strong>
            {isFirstMajorExpedition
              ? launchStatusCopy
              : majorExpeditionPreview.canPrestige
                ? "Ready to launch"
                : launchStatusCopy}
          </strong>
        </div>
        {checklistItems.map((item) => (
          <div
            key={item.id}
            className={
              item.complete ? "checklist-row complete" : "checklist-row"
            }
          >
            <span>{item.label}</span>
            <strong>
              {formatRequirementProgress(item.current, item.required)}
            </strong>
          </div>
        ))}
        {isFirstMajorExpedition && (
          <div className="checklist-row">
            <span>First-run rule</span>
            <strong>
              Only Old Arcology Door completions can launch the first departure
            </strong>
          </div>
        )}
      </section>
      <section
        className="departure-reward-card"
        aria-label={MAJOR_EXPEDITION_COPY.rewardTitle}
      >
        <div>
          <span>{MAJOR_EXPEDITION_COPY.rewardTitle}</span>
          <strong>
            {formatResourceAmount("routeMemory", routeMemoryReward)} route
            memory
          </strong>
        </div>
        <small>
          {isVillageProjectCompleted(game, "archive-departure-plans")
            ? MAJOR_EXPEDITION_COPY.archiveReady
            : MAJOR_EXPEDITION_COPY.archiveMissing}
        </small>
        {softCapPrestigePreview.projectedReward > 0 ? (
          <small>
            Soft-cap escape adds +
            {formatResourceAmount(
              "routeMemory",
              softCapPrestigePreview.projectedReward
            )}{" "}
            route memory through this departure.
          </small>
        ) : null}
        {projectedChargeMint > 0 ? (
          <small>
            Light pressure mints +
            {formatResourceAmount("charge", projectedChargeMint)} Charge;{" "}
            {chargeProjection.catalystChargeSpent > 0
              ? `${formatResourceAmount(
                  "charge",
                  chargeProjection.catalystChargeSpent
                )} will feed the route-memory catalyst.`
              : "the Gearwell plan is banking it."}
          </small>
        ) : null}
      </section>
      <section
        className="departure-ledger"
        aria-label={MAJOR_EXPEDITION_COPY.ledgerTitle}
      >
        <div className="departure-ledger-column">
          <span>Resets on departure</span>
          <ul>
            {MAJOR_EXPEDITION_COPY.resetItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="departure-ledger-column">
          <span>Persists after return</span>
          <ul>
            {MAJOR_EXPEDITION_COPY.persistItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
      <section
        className="departure-next-run"
        aria-label={MAJOR_EXPEDITION_COPY.nextRunTitle}
      >
        <span>{MAJOR_EXPEDITION_COPY.nextRunTitle}</span>
        <ul>
          {nextRunImprovementItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </>
  );
  const focusedLateGameSection =
    focusSignalArchive ? signalArchiveSection :
    focusRainlineConditions ? rainlineConditionsSection :
    focusWatershed ? watershedSection :
    null;

  const majorExpeditionPrimaryHeader = !memoryPrimerIsPrimaryObjective &&
    !useFocusedLateGameLayout ? (
      <>
        <section
          className="major-expedition-hero"
          aria-label="Major Expedition launch path"
        >
          <span
            className="major-expedition-hero-art"
            style={{ backgroundImage: `url(${MAJOR_EXPEDITION_ART_URL})` }}
            aria-hidden="true"
          />
          <div className="major-expedition-hero-copy">
            <span>Launch route</span>
            <strong>{launchPathCopy}</strong>
            <small>{MAJOR_EXPEDITION_COPY.panelIntro}</small>
          </div>
          <div className="major-expedition-hero-meter">
            <span>{MAJOR_EXPEDITION_COPY.readinessTitle}</span>
            <strong>{launchReadyCopy}</strong>
          </div>
        </section>
        {actionFooter}
        {objective.targetPanel === "prestige" && (
          <ObjectivePanelMarker objective={objective} />
        )}
        {showLaunchConfirm && (
          <section
            className="confirmation-card major-expedition-confirmation"
            aria-label="Confirm Major Expedition"
          >
            <span>{confirmationLines[0]}</span>
            {confirmationLines.slice(1).map((line) => (
              <p key={line}>{line}</p>
            ))}
          </section>
        )}
      </>
    ) : null;

  return (
    <div className="panel-grid major-expedition-panel">
      {majorExpeditionPrimaryHeader}
      {useFocusedLateGameLayout && objective.targetPanel === "prestige" && (
        <ObjectivePanelMarker objective={objective} />
      )}
      {memoryPrimerIsPrimaryObjective && memoryPrimerSection}
      {!showPostReturnPrimerOnly && (
        useFocusedLateGameLayout ? (
          <>
            {focusedLateGameSection}
            <SecondaryPrestigeSystems>
              {!focusSignalArchive && signalArchiveSection}
              {!focusRainlineConditions && rainlineConditionsSection}
              {!focusWatershed && watershedSection}
              {departureSections}
              {!focusMemoryPrimer && memoryPrimerSection}
            </SecondaryPrestigeSystems>
          </>
        ) : (
          <>
            {signalArchiveSection}
            {rainlineConditionsSection}
            {watershedSection}
            {departureSections}
            {!focusMemoryPrimer && memoryPrimerSection}
          </>
        )
      )}
    </div>
  );
}
