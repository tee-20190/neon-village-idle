import type { ChangeEvent, ReactElement } from "react";

import { ROUTES } from "../sim/balance";
import {
  getAutomationMaxSupplyTarget,
  getRoutineRowDescriptors,
  ROUTINE_IDS,
  type RoutineId,
  type RoutineRowDescriptor,
  type RoutineRowStatus
} from "../sim/automation";
import type { AutomationState, GameState, RouteId } from "../sim/types";

export interface RememberedRoutinesPanelProps {
  readonly game: GameState;
  readonly onSetAutomation: (patch: Partial<AutomationState>) => void;
}

export interface RoutineRowProps {
  readonly descriptor: RoutineRowDescriptor;
  readonly disabled?: boolean;
  readonly maxSupplyTarget?: number;
  readonly availableRoutes?: readonly RouteId[];
  readonly onToggle?: (enabled: boolean) => void;
  readonly onSupplyTargetChange?: (target: number) => void;
  readonly onRouteSelect?: (routeId: RouteId | null) => void;
}

interface RoutinesOnboardingHintProps {
  readonly firstEarnedRoutineLabel: string | null;
  readonly onDismiss: () => void;
}

const ROUTINE_STATUS_LABELS: Record<RoutineRowStatus, string> = {
  locked: "Locked",
  earned: "Earned",
  paused: "Paused",
  active: "Active"
};

const ROUTINE_LABELS: Record<RoutineId, string> = {
  auto_press_parts: "Auto-press parts",
  auto_pack_supplies: "Auto-pack supplies",
  auto_repeat_route: "Auto-repeat route"
};

export function RememberedRoutinesPanel({
  game,
  onSetAutomation
}: RememberedRoutinesPanelProps): ReactElement {
  const descriptors = getRoutineRowDescriptors(game);
  const hasEarnedRoutine = descriptors.some(
    (row) => row.status === "earned" || row.status === "active"
  );
  const showHint =
    game.automation.routinesOnboardingDismissed === false && hasEarnedRoutine;
  const firstEarnedRoutine =
    ROUTINE_IDS.map((id) => descriptors.find((row) => row.id === id)).find(
      (row) => row?.status === "earned" || row?.status === "active"
    ) ?? null;
  const patchAutomation = (patch: Partial<AutomationState>) => {
    onSetAutomation(
      showHint ? { ...patch, routinesOnboardingDismissed: true } : patch
    );
  };

  return (
    <section className="automation-panel" aria-label="Remembered Routines">
      <div>
        <strong>Remembered Routines</strong>
        <span>
          The village keeps the rhythms you have already proved. Routines are
          comfort helpers, not a replacement for planning the next route.
        </span>
      </div>
      {showHint && (
        <RoutinesOnboardingHint
          firstEarnedRoutineLabel={firstEarnedRoutine?.label ?? null}
          onDismiss={() =>
            onSetAutomation({ routinesOnboardingDismissed: true })
          }
        />
      )}
      <div className="automation-controls">
        {descriptors.map((descriptor) => (
          <RoutineRow
            key={descriptor.id}
            descriptor={descriptor}
            disabled={descriptor.status === "locked"}
            maxSupplyTarget={getAutomationMaxSupplyTarget(game)}
            availableRoutes={game.discoveries}
            onToggle={(enabled) => {
              if (descriptor.id === "auto_press_parts") {
                patchAutomation({ autoPressParts: enabled });
              }
              if (descriptor.id === "auto_pack_supplies") {
                patchAutomation({ autoPackSupplies: enabled });
              }
            }}
            onSupplyTargetChange={(target) =>
              patchAutomation({ supplyTarget: target })
            }
            onRouteSelect={(routeId) =>
              patchAutomation({ autoRepeatRouteId: routeId })
            }
          />
        ))}
      </div>
    </section>
  );
}

export function RoutineRow({
  descriptor,
  disabled = false,
  maxSupplyTarget = 30,
  availableRoutes = [],
  onToggle,
  onSupplyTargetChange,
  onRouteSelect
}: RoutineRowProps): ReactElement {
  const routeOptions = Array.from(
    new Set(
      descriptor.id === "auto_repeat_route" &&
        typeof descriptor.value === "string"
        ? [descriptor.value, ...availableRoutes]
        : availableRoutes
    )
  );

  return (
    <article
      className={`routine-row ${descriptor.status}`}
      data-testid="routine-row"
      data-routine-id={descriptor.id}
      aria-disabled={disabled ? "true" : "false"}
    >
      <div>
        <span className="routine-row__status">
          {ROUTINE_STATUS_LABELS[descriptor.status]}
        </span>
        <strong>{ROUTINE_LABELS[descriptor.id]}</strong>
        <span className="routine-row__copy">{descriptor.earnedReason}</span>
        <span className="routine-row__preview">
          {descriptor.nextTickPreview}
        </span>
      </div>
      <div className="routine-row__control">
        {descriptor.controlKind === "toggle" && (
          <label className={disabled ? "automation-toggle locked" : "automation-toggle"}>
            <input
              type="checkbox"
              checked={descriptor.value === true}
              disabled={disabled}
              onChange={(event) => {
                if (!disabled) onToggle?.(event.target.checked);
              }}
            />
            <span>{ROUTINE_LABELS[descriptor.id]}</span>
          </label>
        )}
        {descriptor.controlKind === "supplyTarget" && (
          <>
            <label className={disabled ? "automation-toggle locked" : "automation-toggle"}>
              <input
                type="checkbox"
                checked={descriptor.status === "active"}
                disabled={disabled}
                onChange={(event) => {
                  if (!disabled) onToggle?.(event.target.checked);
                }}
              />
              <span>{ROUTINE_LABELS[descriptor.id]}</span>
            </label>
            <label className="automation-target">
              <span>Supply target</span>
              <input
                type="number"
                min={0}
                max={maxSupplyTarget}
                step={1}
                value={Number(descriptor.value)}
                disabled={disabled}
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  if (!disabled) {
                    onSupplyTargetChange?.(Number(event.target.value));
                  }
                }}
              />
            </label>
          </>
        )}
        {descriptor.controlKind === "routeSelect" && (
          <label className="automation-target route-repeat-target">
            <span>Repeat route</span>
            <select
              value={typeof descriptor.value === "string" ? descriptor.value : ""}
              disabled={disabled}
              onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                if (!disabled) {
                  onRouteSelect?.(
                  event.target.value ? (event.target.value as RouteId) : null
                  );
                }
              }}
            >
              <option value="">None</option>
              {routeOptions.map((routeId) => (
                <option key={routeId} value={routeId}>
                  {ROUTES[routeId].name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </article>
  );
}

function RoutinesOnboardingHint({
  firstEarnedRoutineLabel,
  onDismiss
}: RoutinesOnboardingHintProps): ReactElement {
  const copy =
    firstEarnedRoutineLabel === "Auto-press parts"
      ? "The village can remember this rhythm now. Toggle Auto-press parts to let the Solder Nook keep up while you plan the next route."
      : "The village can remember this rhythm now. Toggle a routine to let the Solder Nook keep up while you plan the next route.";

  return (
    <div className="routine-row__hint">
      <span>{copy}</span>
      <button
        type="button"
        aria-label="Dismiss remembered routines hint"
        onClick={onDismiss}
      >
        Got it
      </button>
    </div>
  );
}
