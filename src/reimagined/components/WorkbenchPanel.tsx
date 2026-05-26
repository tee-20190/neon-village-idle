import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ROUTES } from "../sim/content";
import {
  abandonWorkbenchCalibration,
  chooseWorkbenchMemory,
  completeWorkbenchCalibration,
  formatRewardLine,
  getWorksPosturePreview,
  toggleWorkbenchAutomation,
  toggleWorkbenchAutomationRule
} from "../sim/engine";
import {
  CALIBRATION_PUZZLE_ORDER,
  CALIBRATION_PUZZLES,
  CHARGE_PATH_OPTIONS,
  KIT_ITEM_OPTIONS,
  ROUTE_SIGNAL_DECODE_OPTIONS,
  WORKBENCH_GEAR,
  WORKBENCH_MEMORY_CHOICES,
  scoreCalibrationPuzzle,
  signalForPuzzle
} from "../sim/workbench";
import type { CalibrationInput } from "../sim/workbench";
import type {
  CalibrationPuzzleType,
  GameState,
  RouteCalibrationState,
  WorkbenchMemoryChoiceId
} from "../sim/types";
import {
  deriveWorksAtlasClueRows,
  deriveWorksLedgerEntries
} from "../sim/worksLedger";
import { fmtDuration } from "../format";
import type { GameAction } from "../useGame";

const GEARWELL_PUMPHOUSE_PANEL_URL = new URL(
  "../../../visuals/generated/runtime/gearwell_pumphouse_panel_1280.webp",
  import.meta.url
).href;

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}

export function WorkbenchPanel({
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: Props) {
  const [selectedPuzzle, setSelectedPuzzle] =
    useState<CalibrationPuzzleType>("pressure_stabilizer");
  const activeRoute = state.activeRoute ? ROUTES[state.activeRoute.routeId] : null;
  const calibration = state.activeRoute?.calibration ?? null;
  const signal = calibration ? signalForPuzzle(calibration, selectedPuzzle) : null;
  const [input, setInput] = useState<CalibrationInput>(() =>
    defaultInputFor(selectedPuzzle, signal)
  );
  const preview = useMemo(
    () =>
      signal
        ? scoreCalibrationPuzzle(signal, selectedPuzzle, input, state.workbench)
        : null,
    [signal, selectedPuzzle, input, state.workbench]
  );
  const hasOpenSlot =
    Boolean(calibration) &&
    (calibration?.slotsUsed ?? 0) < (calibration?.slotCapacity ?? 0);
  const latestSession =
    calibration?.sessions[calibration.sessions.length - 1] ??
    state.workbench.sessions[state.workbench.sessions.length - 1] ??
    null;

  useEffect(() => {
    setInput(defaultInputFor(selectedPuzzle, signal));
  }, [selectedPuzzle, signal?.id]);

  return (
    <div
      className="wta-panel-body wta-workbench"
      data-region="workbench"
      data-objective-target="workbench-active"
      tabIndex={-1}
    >
      <section className="wta-panel-section wta-workbench-grid">
        <div className="wta-workbench-main">
          <div className="wta-workbench-head">
            <div>
              <h2>Workbench <span className="wta-pill">Calibration</span></h2>
              <p>Idle routes complete the path. Calibration improves the ride.</p>
            </div>
            <RouteStatus state={state} />
          </div>

          <PumphouseVisualPlate />

          <PuzzleTabs
            calibration={calibration}
            selectedPuzzle={selectedPuzzle}
            onSelect={setSelectedPuzzle}
          />

          <div
            className={`wta-card is-workbench-machine ${objectiveTargetId === "workbench-tune" ? "is-objective-target" : ""} ${highlightTargetId === "workbench-tune" ? "is-objective-flash" : ""}`}
            data-objective-target="workbench-tune"
            tabIndex={-1}
          >
            <div className="wta-card-row">
              <span className="wta-card-title">
                {CALIBRATION_PUZZLES[selectedPuzzle].name}
              </span>
              <span className="wta-card-meta">
                {calibration
                  ? `${calibration.slotsUsed}/${calibration.slotCapacity} route slots`
                  : "route signal idle"}
              </span>
            </div>

            {activeRoute && signal && preview ? (
              <>
                <PuzzleControl
                  puzzle={selectedPuzzle}
                  signalTarget={preview.target}
                  preview={preview}
                  input={input}
                  onChange={setInput}
                />

                <div className="wta-tune-readout">
                  <div>
                    <span>Projected grade</span>
                    <strong>{preview.gradeLabel}</strong>
                  </div>
                  <div>
                    <span>Score</span>
                    <strong>{preview.score}%</strong>
                  </div>
                  <div>
                    <span>Reward</span>
                    <strong>{preview.rewardDescription}</strong>
                  </div>
                </div>

                <div className="wta-row wta-workbench-actions">
                  <span className="wta-card-meta">
                    Signal: {cleanSignalTags(signal.tags).join(" / ")}
                  </span>
                  <div className="wta-row">
                    <button
                      className="wta-ghost-button"
                      onClick={() =>
                        dispatch((s) => abandonWorkbenchCalibration(s, selectedPuzzle))
                      }
                    >
                      Abandon
                    </button>
                    <button
                      className="wta-card-button"
                      disabled={!hasOpenSlot}
                      onClick={() =>
                        dispatch((s) =>
                          completeWorkbenchCalibration(s, selectedPuzzle, input)
                        )
                      }
                    >
                      Apply Calibration
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="wta-workbench-idle">
                <strong>No live {CALIBRATION_PUZZLES[selectedPuzzle].name} signal.</strong>
                <span>Routes keep moving while the bench is quiet.</span>
              </div>
            )}
          </div>

          <RouteImpact state={state} previewText={preview?.previewText ?? null} />

          {latestSession ? (
            <div className="wta-card is-workbench-result">
              <div className="wta-card-row">
                <span className="wta-card-title">
                  Last tune: {CALIBRATION_PUZZLES[latestSession.puzzleType].name}
                </span>
                <span className="wta-card-meta">{latestSession.score}%</span>
              </div>
              <div className="wta-card-desc">
                Applied {latestSession.finalReward?.description ?? "practice mark"}.
              </div>
              <div className="wta-card-meta">
                {latestSession.generatedModifiers.join(" ")}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="wta-workbench-side">
          <PostureStatusCard state={state} />
          <OperatorCard state={state} />
          <MemoryChoiceCard state={state} dispatch={dispatch} />
          <AutomationCard state={state} dispatch={dispatch} />
          <AtlasTeaser state={state} />
          <WorkbenchLedger state={state} />
        </aside>
      </section>
    </div>
  );
}

function PostureStatusCard({ state }: { state: GameState }) {
  const postureId = state.worksPosture.active;
  if (postureId === "balanced") return null;
  const preview = getWorksPosturePreview(state, postureId);
  if (!preview.unlocked) return null;
  const workbenchDelta = preview.deltas.find((delta) => delta.label === "Workbench route slots");
  if (!workbenchDelta || workbenchDelta.before === workbenchDelta.after) return null;
  return (
    <div className="wta-card is-posture-mini">
      <div className="wta-card-row">
        <span className="wta-card-title">Works posture</span>
        <span className="wta-card-meta">{preview.label}</span>
      </div>
      <div className="wta-card-desc">{preview.effectText}</div>
      <div className="wta-card-meta">
        Workbench slots now: {workbenchDelta.after}
      </div>
      <div className="wta-card-meta">Switch or clear it from Major Expedition.</div>
    </div>
  );
}

function PumphouseVisualPlate() {
  return (
    <div
      className="wta-pumphouse-plate"
      data-region="pumphouse-visual-plate"
      role="img"
      aria-label="Pumphouse interior visual plate"
    >
      <img src={GEARWELL_PUMPHOUSE_PANEL_URL} alt="" aria-hidden="true" loading="lazy" />
      <div className="wta-pumphouse-plate-label" aria-hidden="true">
        <span>Pumphouse</span>
        <strong>Pressure bench under The Works</strong>
      </div>
    </div>
  );
}

function PuzzleTabs({
  calibration,
  selectedPuzzle,
  onSelect
}: {
  calibration: RouteCalibrationState | null;
  selectedPuzzle: CalibrationPuzzleType;
  onSelect: (puzzle: CalibrationPuzzleType) => void;
}) {
  return (
    <div className="wta-puzzle-tabs" role="tablist" aria-label="Workbench puzzles">
      {CALIBRATION_PUZZLE_ORDER.map((puzzle) => {
        const signal = calibration ? signalForPuzzle(calibration, puzzle) : null;
        const resolved = Boolean(calibration?.sessions.some((s) => s.puzzleType === puzzle));
        return (
          <button
            key={puzzle}
            role="tab"
            aria-selected={selectedPuzzle === puzzle}
            className={`${selectedPuzzle === puzzle ? "is-active" : ""} ${
              signal ? "is-live" : "is-quiet"
            }`}
            onClick={() => onSelect(puzzle)}
          >
            <span>{CALIBRATION_PUZZLES[puzzle].name}</span>
            <small>{resolved ? "filed" : signal ? "live" : "quiet"}</small>
          </button>
        );
      })}
    </div>
  );
}

function PuzzleControl({
  puzzle,
  signalTarget,
  preview,
  input,
  onChange
}: {
  puzzle: CalibrationPuzzleType;
  signalTarget: number;
  preview: ReturnType<typeof scoreCalibrationPuzzle>;
  input: CalibrationInput;
  onChange: (input: CalibrationInput) => void;
}) {
  if (puzzle === "pressure_stabilizer") {
    const value = input.valveSetting ?? signalTarget;
    return (
      <>
        <div
          className="wta-pressure-dial"
          style={{
            "--needle": `${value}%`,
            "--safe-min": `${preview.safeMin}%`,
            "--safe-max": `${preview.safeMax}%`
          } as CSSProperties}
          aria-label="Pressure stabilizer gauge"
        >
          <div className="wta-pressure-track">
            <div className="wta-pressure-band" />
            <div className="wta-pressure-needle" />
          </div>
          <div className="wta-pressure-scale">
            <span>0</span>
            <span>{Math.round(signalTarget)}</span>
            <span>100</span>
          </div>
        </div>
        <label className="wta-valve-control">
          <span>Valve setting</span>
          <input
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(event) =>
              onChange({ ...input, valveSetting: Number(event.target.value) })
            }
          />
          <strong>{Math.round(value)}%</strong>
        </label>
      </>
    );
  }

  if (puzzle === "charge_routing") {
    const selected = input.chargePath ?? CHARGE_PATH_OPTIONS[0].id;
    return (
      <div className="wta-choice-grid">
        {CHARGE_PATH_OPTIONS.map((option) => (
          <button
            key={option.id}
            className={selected === option.id ? "is-selected" : ""}
            onClick={() => onChange({ ...input, chargePath: option.id })}
          >
            {option.label}
          </button>
        ))}
      </div>
    );
  }

  if (puzzle === "light_charge_balance") {
    const value = input.balanceSetting ?? signalTarget;
    return (
      <label className="wta-valve-control is-balance">
        <span>Light / Charge</span>
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(event) =>
            onChange({ ...input, balanceSetting: Number(event.target.value) })
          }
        />
        <strong>{Math.round(value)}%</strong>
      </label>
    );
  }

  if (puzzle === "route_signal_decode") {
    const selected = input.decodedSignal ?? ROUTE_SIGNAL_DECODE_OPTIONS[0].id;
    return (
      <div className="wta-choice-grid">
        {ROUTE_SIGNAL_DECODE_OPTIONS.map((option) => (
          <button
            key={option.id}
            className={selected === option.id ? "is-selected" : ""}
            onClick={() => onChange({ ...input, decodedSignal: option.id })}
          >
            {option.label}
          </button>
        ))}
      </div>
    );
  }

  const selected = new Set(input.kitItems ?? []);
  return (
    <div className="wta-kit-grid">
      {KIT_ITEM_OPTIONS.map((option) => (
        <label key={option.id} className={selected.has(option.id) ? "is-selected" : ""}>
          <input
            type="checkbox"
            checked={selected.has(option.id)}
            onChange={() => {
              const next = new Set(selected);
              if (next.has(option.id)) next.delete(option.id);
              else next.add(option.id);
              onChange({ ...input, kitItems: Array.from(next) });
            }}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

function RouteStatus({ state }: { state: GameState }) {
  if (!state.activeRoute) {
    return (
      <div className="wta-workbench-status">
        <span>Route</span>
        <strong>Bench idle</strong>
      </div>
    );
  }
  const route = ROUTES[state.activeRoute.routeId];
  const calibration = state.activeRoute.calibration;
  return (
    <div className="wta-workbench-status">
      <span>{route?.label ?? "Route"}</span>
      <strong>{fmtDuration(state.activeRoute.msRemaining)}</strong>
      <small>
        {calibration.slotsUsed > 0
          ? `${calibration.slotsUsed}/${calibration.slotCapacity} filed`
          : `Expected ${formatRewardLine(route?.reward ?? {})}`}
      </small>
    </div>
  );
}

function RouteImpact({
  state,
  previewText
}: {
  state: GameState;
  previewText: string | null;
}) {
  const calibration = state.activeRoute?.calibration;
  if (!calibration) return null;
  return (
    <div className="wta-card is-workbench-impact">
      <div className="wta-card-row">
        <span className="wta-card-title">Route impact</span>
        <span className="wta-card-meta">{calibration.slotsUsed}/{calibration.slotCapacity} optional</span>
      </div>
      <div className="wta-impact-grid">
        <Impact label="Speed" value={calibration.speedBoost} />
        <Impact label="Quality" value={calibration.qualityBoost} />
        <Impact label="Choice" value={calibration.choiceBoost} />
        <Impact label="Stability" value={calibration.stabilityBoost} />
      </div>
      <div className="wta-card-desc">
        {previewText ?? calibration.previewText ?? "No reward is required for this route to finish."}
      </div>
    </div>
  );
}

function Impact({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <span>{label}</span>
      <strong>+{Math.round(value * 100)}%</strong>
    </div>
  );
}

function OperatorCard({ state }: { state: GameState }) {
  const operator = state.workbench.operator;
  const gearIds = [
    operator.equippedGear.lamp,
    operator.equippedGear.gloves,
    operator.equippedGear.compass,
    operator.equippedGear.tuningFork,
    operator.equippedGear.satchel,
    operator.equippedGear.routeCoat
  ];
  return (
    <div className="wta-card">
      <div className="wta-card-row">
        <span className="wta-card-title">{operator.callsign}</span>
        <span className="wta-card-meta">Operator</span>
      </div>
      <div className="wta-operator-hands" aria-hidden="true">
        <span />
        <span />
      </div>
      <div className="wta-stack">
        <span className="wta-card-meta">Hands: {operator.handsState}</span>
        <span className="wta-card-meta">Known signals: {operator.knownSignals.length}</span>
        <span className="wta-card-meta">Route history: {operator.routeHistory.length}</span>
      </div>
      <div className="wta-gear-list">
        {gearIds.map((id) => {
          const gear = WORKBENCH_GEAR[id];
          if (!gear) return null;
          return (
            <span key={id}>
              <strong>{gear.name}</strong>
              <small>{Math.round((operator.toolWear[id] ?? 0) * 100)}% wear</small>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function MemoryChoiceCard({
  state,
  dispatch
}: {
  state: GameState;
  dispatch: (action: GameAction) => void;
}) {
  if (!state.workbench.pendingMemoryChoice && !state.workbench.selectedMemory) return null;
  return (
    <div className="wta-card is-memory-choice" data-region="route-memory-primer">
      <div className="wta-card-row">
        <span className="wta-card-title">Route Memory Primer</span>
        <span className="wta-card-meta">
          {state.workbench.pendingMemoryChoice ? "choose first memory" : "filed"}
        </span>
      </div>
      {state.workbench.pendingMemoryChoice ? (
        <div className="wta-choice-grid is-memory">
          {(Object.keys(WORKBENCH_MEMORY_CHOICES) as WorkbenchMemoryChoiceId[]).map(
            (choice) => (
              <button
                key={choice}
                onClick={() =>
                  dispatch((s) => chooseWorkbenchMemory(s, choice))
                }
              >
                <span>{WORKBENCH_MEMORY_CHOICES[choice].label}</span>
                <small>{WORKBENCH_MEMORY_CHOICES[choice].description}</small>
              </button>
            )
          )}
        </div>
      ) : (
        <div className="wta-card-desc">
          {state.workbench.selectedMemory
            ? WORKBENCH_MEMORY_CHOICES[state.workbench.selectedMemory].description
            : null}
        </div>
      )}
    </div>
  );
}

function AutomationCard({
  state,
  dispatch
}: {
  state: GameState;
  dispatch: (action: GameAction) => void;
}) {
  const learnedRules = state.workbench.automation.rules.filter(
    (rule) => state.workbench.operator.puzzleMastery[rule.puzzleType] >= rule.minMastery
  );
  const trainingRules = state.workbench.automation.rules.filter(
    (rule) => state.workbench.operator.puzzleMastery[rule.puzzleType] < rule.minMastery
  );
  const hasMasteredRule = learnedRules.length > 0;
  const hasAnyMastery =
    state.workbench.sessions.length > 0 ||
    Object.values(state.workbench.operator.puzzleMastery).some((level) => level > 0);
  if (!hasAnyMastery && !hasMasteredRule && !state.workbench.automation.enabled) {
    return null;
  }
  return (
    <div className="wta-card">
      <div className="wta-card-row">
        <span className="wta-card-title">Mastery & Presets</span>
        <button
          className={`wta-toggle ${state.workbench.automation.enabled ? "is-on" : ""}`}
          disabled={!hasMasteredRule}
          onClick={() => dispatch((s) => toggleWorkbenchAutomation(s))}
        >
          Auto {state.workbench.automation.enabled ? "ON" : "OFF"}
        </button>
      </div>
      <div className="wta-mastery-grid">
        {CALIBRATION_PUZZLE_ORDER.map((puzzle) => (
          <span key={puzzle}>
            {CALIBRATION_PUZZLES[puzzle].name}
            <strong>Lv {state.workbench.operator.puzzleMastery[puzzle]}</strong>
          </span>
        ))}
      </div>
      <div className="wta-card-desc">
        Presets unlock only after the matching signal has been filed enough times.
        When automation fires, it spends one live route slot and records what it did.
      </div>
      {state.workbench.automation.lastRun ? (
        <div className="wta-card-meta">Last rule: {state.workbench.automation.lastRun}</div>
      ) : null}
      <div className="wta-stack">
        {learnedRules.length > 0 ? (
          learnedRules.map((rule) => {
            const preset = state.workbench.automation.presets.find(
              (item) => item.id === rule.presetId
            );
            return (
              <button
                key={rule.id}
                className={`wta-rule-button ${rule.enabled ? "is-on" : ""}`}
                title={`${rule.condition} Preset: ${preset?.label ?? rule.presetId}.`}
                onClick={() => dispatch((s) => toggleWorkbenchAutomationRule(s, rule.id))}
              >
                <span>{rule.label}</span>
                <small>{preset ? `Preset: ${preset.label}` : "Preset missing"}</small>
              </button>
            );
          })
        ) : (
          <span className="wta-card-meta">
            No learned rule is ready. File two clean matching signals before this runs itself.
          </span>
        )}
      </div>
      {trainingRules.length > 0 && hasAnyMastery ? (
        <details className="wta-solved-surface">
          <summary>Training rules ({trainingRules.length})</summary>
          <div className="wta-solved-list">
            {trainingRules.map((rule) => (
              <div key={rule.id} className="wta-solved-row">
                <div>
                  <strong>{rule.label}</strong>
                  <span>
                    Lv {state.workbench.operator.puzzleMastery[rule.puzzleType]} / {rule.minMastery} before automation.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}

function AtlasTeaser({ state }: { state: GameState }) {
  const clueRows = deriveWorksAtlasClueRows(state).filter((row) => row.status !== "hidden");
  return (
    <div className="wta-card">
      <div className="wta-card-row">
        <span className="wta-card-title">Ascension Atlas</span>
        <span className="wta-card-meta">
          {clueRows.length > 0
            ? `${clueRows.filter((row) => row.status === "proven").length}/${clueRows.length} proven`
            : "Fragments"}
        </span>
      </div>
      <div className="wta-atlas-stack">
        {state.workbench.atlas.tiers.map((tier) => (
          <div
            key={tier.tier}
            className={`wta-atlas-tier is-${tier.status}`}
          >
            <span>Tier {tier.tier}</span>
            <strong>{tier.label}</strong>
            <small>{tier.signal}</small>
          </div>
        ))}
      </div>
      <div className="wta-card-desc">
        {state.workbench.atlas.lastFlicker ?? "Above The Works: signal unreadable."}
      </div>
      {clueRows.length > 0 ? (
        <details className="wta-solved-surface" data-region="atlas-clue-ledger">
          <summary>Atlas clue ledger</summary>
          <div className="wta-contract-list">
            {clueRows.map((row) => (
              <span key={row.id}>
                <strong>{row.label} - {row.status}</strong>
                {row.status === "proven" ? row.proof : row.clue}
              </span>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}

function WorkbenchLedger({ state }: { state: GameState }) {
  const workbenchEntries = state.workbench.ledgerEntries.slice(-3).reverse();
  const worksEntries = deriveWorksLedgerEntries(state).slice(0, 4);
  return (
    <div className="wta-card">
      <div className="wta-card-row">
        <span className="wta-card-title">The Works Ledger</span>
        <span className="wta-card-meta">
          {worksEntries.length + state.workbench.ledgerEntries.length} proofs
        </span>
      </div>
      <div className="wta-stack">
        {worksEntries.length > 0 ? (
          worksEntries.map((entry) => (
            <span key={entry.id} className="wta-card-meta">
              <strong>{entry.label}:</strong> {entry.detail}
            </span>
          ))
        ) : workbenchEntries.length > 0 ? (
          workbenchEntries.map((entry) => (
            <span key={entry.id} className="wta-card-meta">
              {entry.text}
            </span>
          ))
        ) : (
          <span className="wta-card-meta">
            The page is blank except for pressure soot.
          </span>
        )}
      </div>
    </div>
  );
}

function defaultInputFor(
  puzzle: CalibrationPuzzleType,
  signal: ReturnType<typeof signalForPuzzle>
): CalibrationInput {
  const targetTag = signal?.tags.find((tag) => tag.startsWith("target:"))?.slice(7);
  if (puzzle === "pressure_stabilizer") {
    return { valveSetting: Math.round(signal?.intensity ?? 62) };
  }
  if (puzzle === "charge_routing") {
    return { chargePath: targetTag ?? "safe_venting" };
  }
  if (puzzle === "light_charge_balance") {
    return { balanceSetting: Number(targetTag ?? signal?.intensity ?? 50) };
  }
  if (puzzle === "route_signal_decode") {
    return { decodedSignal: targetTag ?? ROUTE_SIGNAL_DECODE_OPTIONS[0].id };
  }
  const kitItems =
    signal?.tags.filter((tag) => KIT_ITEM_OPTIONS.some((item) => item.id === tag)) ??
    ["rope", "sealant", "lamp"];
  return { kitItems };
}

function cleanSignalTags(tags: string[]): string[] {
  return tags.filter((tag) => !tag.startsWith("target:")).slice(0, 4);
}
