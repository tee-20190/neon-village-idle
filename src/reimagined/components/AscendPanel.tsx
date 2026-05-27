import { useEffect, useState, type CSSProperties } from "react";
import type { GameState } from "../sim/types";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  ASCENSION_PERKS,
  ASCENSION_PERK_ORDER
} from "../sim/content";
import { aboveEngineSpikeReport } from "../sim/aboveEngineSpike";
import {
  ascend,
  buyPerk,
  canAscend,
  clearWorksPosture,
  completeWatershed,
  getWorksPosturePreviews,
  selectWorksPosture,
  toggleAutoPatrol,
  togglePressure
} from "../sim/engine";
import { fmt } from "../format";
import type { GameAction } from "../useGame";
import {
  majorExpeditionCeremonyPlan,
  majorExpeditionCompletionReport,
  previewAscension,
  secondRunComparisonReport
} from "../sim/diagnostics";
import { watershedReadinessReport } from "../sim/watershed";
import { WORKS_POSTURES, worksPostureComprehensionChecks } from "../sim/worksPosture";
import type { WorksPostureId } from "../sim/types";
import {
  deriveExpeditionReadinessSummary,
  hasAuthoredRouteMemoryPrimer
} from "../sim/playerPanelPhase2";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}

export function AscendPanel({
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [ceremonyStepIndex, setCeremonyStepIndex] = useState<number | null>(null);
  const preview = previewAscension(state);
  const ceremonySteps = majorExpeditionCeremonyPlan(state);
  const activeCeremonyStep =
    ceremonyStepIndex === null ? null : ceremonySteps[ceremonyStepIndex] ?? null;
  const completionReport = majorExpeditionCompletionReport(state);
  const secondRunReport = secondRunComparisonReport(state);
  const watershedReport = watershedReadinessReport(state);
  const aboveEngineReport = aboveEngineSpikeReport(
    watershedReport.ready
      ? {
          ...state,
          watershed: {
            ...state.watershed,
            count: Math.max(1, state.watershed.count + 1)
          }
        }
      : state
  );
  const posturePreviews = getWorksPosturePreviews(state);
  const postureUnlocked = posturePreviews.some((item) => item.unlocked);
  const postureChecks = postureUnlocked ? worksPostureComprehensionChecks(state) : [];
  const pending = preview.reward.cogs;
  const turns = preview.reward.turns;
  const canAsc = canAscend(state);
  const expeditionReadiness = deriveExpeditionReadinessSummary(state);
  const routeMemoryPrimerAuthored = hasAuthoredRouteMemoryPrimer(state);

  useEffect(() => {
    if (ceremonyStepIndex === null || !canAsc) return;
    const delay = state.settings.reducedMotion ? 80 : 520;
    const timeout = window.setTimeout(() => {
      if (ceremonyStepIndex < ceremonySteps.length - 1) {
        setCeremonyStepIndex(ceremonyStepIndex + 1);
        return;
      }
      setCeremonyStepIndex(null);
      dispatch((s) => ascend(s));
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [canAsc, ceremonyStepIndex, ceremonySteps.length, dispatch, state.settings.reducedMotion]);

  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>
          Major Expedition{" "}
          <span className="wta-pill">
            {state.ascension.count === 0 ? "First Climb" : `Tier ${state.ascension.count}`}
          </span>
        </h2>
        <p>
          Cash in Charge plus route proof to climb. The cycle resets, but Cogs,
          perks, gear, rig frames, Workshop projects, and automation settings
          survive the expedition.
        </p>
        <div
          className={objectiveClass(
            "ascend-ready",
            objectiveTargetId,
            highlightTargetId,
            `wta-card wta-ascend-contract ${canAsc ? "is-buildable" : "is-unaffordable"}`
          )}
          data-objective-target="ascend-ready"
          tabIndex={objectiveTargetId === "ascend-ready" ? -1 : undefined}
        >
          <div className="wta-card-row">
            <span className="wta-card-title">
              {canAsc ? "Major Expedition Ready" : "Expedition Reward"}
            </span>
            <span className={`wta-card-badge ${canAsc ? "is-ready" : ""}`}>
              {canAsc ? "Ready" : "Charging"}
            </span>
          </div>
          <div className="wta-ascend-reward">
            <span>Reward</span>
            <strong>
              {preview.reward.label}
            </strong>
          </div>
          <ExpeditionLedger
            kept={preview.keptRows}
            reset={preview.resetRows}
            converted={preview.convertedRows}
            newlyEasier={[...preview.easierRows, ...preview.postResetProofRows]}
          />
          <div className="wta-requirement-list">
            <Requirement
              label="Charge"
              have={state.r.charge}
              need={ASCEND_CHARGE_THRESHOLD}
            />
            <Requirement
              label="Height"
              have={state.r.height}
              need={ASCEND_HEIGHT_THRESHOLD}
              precision={0}
            />
            <Requirement
              label="Insight"
              have={state.r.insight}
              need={ASCEND_INSIGHT_THRESHOLD}
              precision={0}
            />
          </div>
          <div className="wta-expedition-readiness" data-region="expedition-readiness">
            <div className="wta-card-row">
              <strong>Expedition readiness</strong>
              <span className={`wta-card-badge ${expeditionReadiness.ready ? "is-ready" : ""}`}>
                {expeditionReadiness.percent}%
              </span>
            </div>
            <div className="wta-progress is-route-threshold" aria-label={`Expedition readiness ${expeditionReadiness.percent}%`}>
              <div style={{ width: `${expeditionReadiness.percent}%` }} />
            </div>
            <div className="wta-contract-list">
              {expeditionReadiness.rows.map((row) => (
                <span key={row.resource}>
                  <strong>{row.label}</strong>
                  {fmt(row.have, row.resource === "charge" ? 0 : 0)} / {fmt(row.need, 0)}
                  {row.missing > 0 ? `; missing ${fmt(row.missing, 0)}` : "; ready"}
                </span>
              ))}
            </div>
          </div>
          <div className="wta-card-row">
            <button
              className={`wta-card-button ${canAsc ? "is-primary-action" : ""}`}
              disabled={!canAsc}
              onClick={() => setConfirmOpen(true)}
            >
              {canAsc ? "Crank the Major Expedition" : "Not ready"}
            </button>
          </div>
          {expeditionReadiness.oneMoreRoute ? (
            <div className="wta-ascend-preview-note">
              <strong>One more route</strong>
              <span>{expeditionReadiness.oneMoreRoute.note}</span>
              <span>
                Cog/Turn preview: {formatSigned(expeditionReadiness.oneMoreRoute.cogsDelta)} Cog
                {Math.abs(expeditionReadiness.oneMoreRoute.cogsDelta) === 1 ? "" : "s"},{" "}
                {formatSigned(expeditionReadiness.oneMoreRoute.turnsDelta)} Turns.
              </span>
              <span>
                Deltas: {expeditionReadiness.oneMoreRoute.deltas
                  .map((delta) => `${delta.label} ${formatSigned(delta.delta)}`)
                  .join(" / ")}
              </span>
            </div>
          ) : null}
          {preview.readiness ? (
            <div className="wta-ascend-preview-note">
              <strong>Route readiness</strong>
              <span>{preview.readiness.effectLine}</span>
              <span>Consumed when this Major Expedition begins.</span>
            </div>
          ) : null}
          <div className="wta-ascend-preview-note">
            <strong>Newly easier</strong>
            <span>{preview.easierRows[0]?.detail}</span>
          </div>
          <div className="wta-card-meta">After expedition: {preview.postExpedition}</div>
        </div>
      </section>

      {completionReport ? (
        <section className="wta-panel-section" data-region="major-expedition-complete">
          <h2>{completionReport.title} <span className="wta-pill">remembered</span></h2>
          <div className="wta-card is-built">
            <div className="wta-card-title">Completion report</div>
            <div className="wta-card-desc">{completionReport.ceremony}</div>
            <div className="wta-contract-list">
              {completionReport.rows.map((row) => (
                <span key={row.label}>
                  <strong>{row.label}</strong>
                  {row.detail}
                </span>
              ))}
            </div>
            <div className="wta-card-meta">{completionReport.nextStep}</div>
          </div>
        </section>
      ) : null}

      {secondRunReport ? (
        <section className="wta-panel-section" data-region="second-run-comparison">
          <h2>{secondRunReport.title} <span className="wta-pill">before / after</span></h2>
          <div className="wta-card">
            <div className="wta-card-title">Second-run comparison</div>
            <div className="wta-card-desc">{secondRunReport.summary}</div>
            <div className="wta-contract-list">
              {secondRunReport.rows.map((row) => (
                <span key={row.label}>
                  <strong>{row.label}</strong>
                  {row.firstRun} to {row.secondRun}. {row.detail}
                </span>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="wta-panel-section" data-region="watershed-proof">
        <h2>Watershed <span className="wta-pill">{watershedReport.ready ? "ready" : "proof"}</span></h2>
        <div className={`wta-card ${watershedReport.ready ? "is-buildable" : "is-unaffordable"}`}>
          <div className="wta-card-row">
            <span className="wta-card-title">{watershedReport.title}</span>
            <span className={`wta-card-badge ${watershedReport.ready ? "is-ready" : ""}`}>
              {state.watershed.count} complete
            </span>
          </div>
          <div className="wta-card-desc">{watershedReport.summary}</div>
          <div className="wta-contract-list">
            {watershedReport.rows.map((row) => (
              <span key={row.id}>
                <strong>{row.label}</strong>
                {row.current} / {row.target}. {row.detail}
              </span>
            ))}
          </div>
          <details className="wta-solved-surface">
            <summary>Reset contract</summary>
            <div className="wta-contract-list">
              <span><strong>Kept</strong>{watershedReport.kept.join("; ")}</span>
              <span><strong>Reset</strong>{watershedReport.reset.join("; ")}</span>
              <span><strong>Converted</strong>{watershedReport.converted.join("; ")}</span>
              <span><strong>Newly easier</strong>{watershedReport.newlyEasier.join("; ")}</span>
            </div>
          </details>
          <div className="wta-solved-surface" data-region="above-engine-proof">
            <div className="wta-card-row">
              <span className="wta-card-title">{aboveEngineReport.title}</span>
              <span className={`wta-card-badge ${aboveEngineReport.passed ? "is-ready" : ""}`}>
                {aboveEngineReport.passed ? "Passed" : aboveEngineReport.prerequisitesMet ? "Check" : "Locked"}
              </span>
            </div>
            <div className="wta-card-desc">{aboveEngineReport.summary}</div>
            <div className="wta-contract-list">
              {aboveEngineReport.rows.map((row) => (
                <span key={row.id}>
                  <strong>{row.label}</strong>
                  {row.status}. {row.detail}
                </span>
              ))}
            </div>
            <div className="wta-card-meta">{aboveEngineReport.nextAction}</div>
          </div>
          <div className="wta-card-row">
            <span className="wta-card-meta">
              Proof marks {state.watershed.proofMarks}; Echoes {state.watershed.echoes}{" "}
              {state.watershed.echoes > 0 ? "active" : "locked"}
            </span>
            <button
              type="button"
              className={`wta-card-button ${watershedReport.ready ? "is-primary-action" : ""}`}
              disabled={!watershedReport.ready}
              onClick={() => dispatch((s) => completeWatershed(s))}
            >
              Hold Watershed
            </button>
          </div>
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Expedition Preview</h2>
        <div className="wta-contract-grid">
          <PreviewRows title="Kept" rows={preview.keptRows} />
          <PreviewRows title="Reset" rows={preview.resetRows} />
          <PreviewRows title="Converted" rows={preview.convertedRows} />
          <PreviewRows title="Newly easier" rows={preview.easierRows} />
          <PreviewRows title="Post-reset proof" rows={preview.postResetProofRows} />
          <div className="wta-card">
            <div className="wta-card-title">Next cycle effect</div>
            <div className="wta-card-desc">
              Turns Above boost fixer yields, Hand Crank leverage, and route
              speed immediately. Cogs buy permanent perks before the next climb.
            </div>
            <div className="wta-card-meta">{preview.postExpedition}</div>
          </div>
        </div>
      </section>

      {state.ascension.count >= 1 && (
        <section className="wta-panel-section">
          <h2>Automation & Pressure</h2>
        <p>
          Stack these on top of your fixers. Auto-Patrol becomes available after
          the first expedition. Pressure Mode taxes Scrap for faster, richer
          dispatches once the throttle project is online.
        </p>
          <div className="wta-row" style={{ flexWrap: "wrap", gap: 8 }}>
            <button
              className={`wta-toggle ${state.automation.autoPatrol ? "is-on" : ""}`}
              onClick={() => dispatch((s) => toggleAutoPatrol(s))}
            >
              Auto-Patrol - {state.automation.autoPatrol ? "ON" : "OFF"}
            </button>
            <button
              className={`wta-toggle ${state.pressure.active ? "is-on" : ""}`}
              onClick={() => dispatch((s) => togglePressure(s))}
            >
              Pressure - {state.pressure.active ? "ON" : "OFF"}
            </button>
          </div>
        </section>
      )}

      {postureUnlocked ? (
        <section className="wta-panel-section" data-region="works-posture">
          <h2>Works Posture <span className="wta-pill">one slot</span></h2>
          <p>
            Pick one reversible next-cycle priority. It is free, switchable, and
            does not spend Cogs, Charge, Light, or route memory.
          </p>
          <WorksPostureDial
            previews={posturePreviews}
            activeId={state.worksPosture.active}
            dispatch={dispatch}
          />
          <div className="wta-card-grid is-posture-grid">
            {posturePreviews.map((item) => (
              <div
                key={item.id}
                className={`wta-card is-posture ${item.selected ? "is-built" : "is-buildable"}`}
                data-region={`works-posture-${item.id}`}
              >
                <div className="wta-card-row">
                  <span className="wta-card-title">{item.label}</span>
                  <span className={`wta-card-badge ${item.selected ? "is-ready" : ""}`}>
                    {item.selected ? "Active" : item.priority}
                  </span>
                </div>
                <div className="wta-card-desc">{item.summary}</div>
                <div className="wta-card-meta">Effect: {item.effectText}</div>
                <div className="wta-card-meta">
                  Source: {item.history.label} {item.history.value}. Formula: {item.history.formula}
                </div>
                <div className="wta-posture-deltas" aria-label={`${item.label} deltas`}>
                  {item.deltas.map((delta) => (
                    <span key={delta.label}>
                      <strong>{delta.label}</strong>
                      {delta.before} -&gt; {delta.after}
                      <small>{delta.detail}</small>
                    </span>
                  ))}
                </div>
                <details className="wta-solved-surface">
                  <summary>What changes / what does not</summary>
                  <div className="wta-contract-list">
                    {item.changesNow.map((line) => (
                      <span key={line}><strong>Changes</strong>{line}</span>
                    ))}
                    {item.doesNotChange.map((line) => (
                      <span key={line}><strong>Does not</strong>{line}</span>
                    ))}
                  </div>
                </details>
                <div className="wta-card-meta">{item.warning}</div>
                <div className="wta-card-row">
                  {item.selected ? (
                    <button
                      type="button"
                      className="wta-card-button"
                      onClick={() => dispatch((s) => clearWorksPosture(s))}
                    >
                      Clear posture
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="wta-card-button"
                      disabled={!item.unlocked}
                      onClick={() =>
                        dispatch((s) => selectWorksPosture(s, item.id as WorksPostureId))
                      }
                    >
                      {state.worksPosture.active !== "balanced" ? "Switch posture" : "Select posture"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <details className="wta-card is-posture-qa" data-region="works-posture-qa">
            <summary>Posture comprehension check</summary>
            <div className="wta-contract-list">
              {postureChecks.map((check) => (
                <span key={check.question}>
                  <strong>{check.question}</strong>
                  {check.expectedAnswer}
                </span>
              ))}
            </div>
          </details>
        </section>
      ) : null}

      <section className="wta-panel-section">
        <h2>Perks</h2>
        <p>
          Spend Cogs on permanent multipliers. Most perks stack additively per cog
          spent.
        </p>
        <div className="wta-perks">
          {ASCENSION_PERK_ORDER.map((id) => {
            const perk = ASCENSION_PERKS[id];
            const traitKey = perk.trait;
            const stacks = state.ascension.perks[traitKey] ?? 0;
            const affordable = state.r.cogs >= perk.cogCost;
            const label = labelForTrait(traitKey);
            const targetId = `perk-${id}`;
            return (
              <div
                key={id}
                className={objectiveClass(
                  targetId,
                  objectiveTargetId,
                  highlightTargetId,
                  `wta-card ${affordable ? "is-buildable" : "is-unaffordable"}`
                )}
                data-objective-target={targetId}
                tabIndex={objectiveTargetId === targetId ? -1 : undefined}
              >
                <div className="wta-card-row">
                  <span className="wta-card-title">{label}</span>
                  <span className="wta-card-meta">x{stacks}</span>
                </div>
                <div className="wta-card-desc">{descForTrait(traitKey, perk.magnitude)}</div>
                <div className="wta-card-row">
                  <span className="wta-card-meta">{perk.cogCost} Cog{perk.cogCost > 1 ? "s" : ""}</span>
                  <button
                    className={`wta-card-button ${objectiveTargetId === targetId ? "is-primary-action" : ""}`}
                    disabled={!affordable}
                    onClick={() => dispatch((s) => buyPerk(s, id))}
                  >
                    Buy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      {confirmOpen && canAsc && (
        <div className="wta-confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="wta-expedition-confirm-title">
          <div className="wta-confirm-card">
            <span className="wta-offline-kicker">Major Expedition</span>
            <h3 id="wta-expedition-confirm-title">Begin the climb?</h3>
            <p>
              This resets Scrap, Power, Light, Charge, Height, Insight, active jobs,
              active route, and cycle upgrades. You keep Cogs, perks, gear, rigs,
              Workshop projects, automation settings, lifetime stats, and any
              Route Memory-certified launch compression.
            </p>
            <div className="wta-ascend-reward">
              <span>Expedition reward</span>
              <strong>
                +{pending} Cog{pending === 1 ? "" : "s"} / +{turns} Turns Above
              </strong>
            </div>
            <div className="wta-confirm-ledger">
              <PreviewRows title="Kept" rows={preview.keptRows} compact />
              <PreviewRows title="Reset" rows={preview.resetRows} compact />
              <PreviewRows title="Converted" rows={preview.convertedRows} compact />
              <PreviewRows title="Post-reset proof" rows={preview.postResetProofRows} compact />
            </div>
            {!routeMemoryPrimerAuthored ? (
              <div className="wta-warning-card" data-region="route-memory-primer-warning">
                <strong>Route Memory primer not authored</strong>
                <span>
                  This climb can still proceed, but no Workbench primer has been
                  chosen to explain the next run's route-memory identity.
                </span>
              </div>
            ) : null}
            <div className="wta-row-end">
              <button className="wta-card-button" onClick={() => setConfirmOpen(false)}>
                Cancel
              </button>
              <button
                className="wta-card-button is-primary-action"
                onClick={() => {
                  setConfirmOpen(false);
                  setCeremonyStepIndex(1);
                }}
              >
                Crank the Major Expedition
              </button>
            </div>
          </div>
        </div>
      )}
      {activeCeremonyStep ? (
        <div
          className="wta-confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wta-expedition-ceremony-title"
          data-region="major-expedition-ceremony"
        >
          <div className="wta-confirm-card">
            <span className="wta-offline-kicker">Major Expedition</span>
            <h3 id="wta-expedition-ceremony-title">{activeCeremonyStep.label}</h3>
            <p>{activeCeremonyStep.detail}</p>
            <div className="wta-contract-list">
              {ceremonySteps.map((step, index) => (
                <span key={step.id}>
                  <strong>{index < (ceremonyStepIndex ?? 0) ? "Filed" : index === ceremonyStepIndex ? "Now" : "Next"}</strong>
                  {step.label}
                </span>
              ))}
            </div>
            <div className="wta-row-end">
              <button
                className="wta-card-button"
                onClick={() => {
                  setCeremonyStepIndex(null);
                  dispatch((s) => ascend(s));
                }}
              >
                Complete ceremony
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PreviewRows({
  title,
  rows,
  compact = false
}: {
  title: string;
  rows: { label: string; detail: string }[];
  compact?: boolean;
}) {
  return (
    <div className={`wta-card ${compact ? "is-compact-contract" : ""}`}>
      <div className="wta-card-title">{title}</div>
      <div className="wta-contract-list">
        {rows.map((row) => (
          <span key={row.label}>
            <strong>{row.label}</strong>
            {row.detail}
          </span>
        ))}
      </div>
    </div>
  );
}

function ExpeditionLedger({
  kept,
  reset,
  converted,
  newlyEasier
}: {
  kept: { label: string; detail: string }[];
  reset: { label: string; detail: string }[];
  converted: { label: string; detail: string }[];
  newlyEasier: { label: string; detail: string }[];
}) {
  return (
    <div className="wta-major-ledger" aria-label="Major Expedition ledger">
      <LedgerColumn title="KEPT" subtitle="things the machine remembers" rows={kept} />
      <LedgerColumn title="RESET" subtitle="cycled with the machine" rows={reset} />
      <LedgerColumn title="CONVERTED" subtitle="proof traded into climb hardware" rows={converted} />
      <LedgerColumn title="NEWLY EASIER" subtitle="post-reset proof and next opening" rows={newlyEasier} />
    </div>
  );
}

function LedgerColumn({
  title,
  subtitle,
  rows
}: {
  title: string;
  subtitle: string;
  rows: { label: string; detail: string }[];
}) {
  return (
    <div className="wta-major-ledger-col">
      <strong>{title}</strong>
      <small>{subtitle}</small>
      <ul>
        {rows.slice(0, 5).map((row) => (
          <li key={`${title}-${row.label}`}>
            <span>{row.label}</span>
            {row.detail}
          </li>
        ))}
      </ul>
    </div>
  );
}

function WorksPostureDial({
  previews,
  activeId,
  dispatch
}: {
  previews: ReturnType<typeof getWorksPosturePreviews>;
  activeId: WorksPostureId;
  dispatch: (action: GameAction) => void;
}) {
  const activeDef = WORKS_POSTURES[activeId] ?? WORKS_POSTURES.balanced;
  const options = [
    {
      id: "balanced" as const,
      label: WORKS_POSTURES.balanced.shortLabel,
      summary: WORKS_POSTURES.balanced.summary,
      unlocked: true
    },
    ...previews.map((item) => ({
      id: item.id as WorksPostureId,
      label: item.label.replace(" Posture", ""),
      summary: item.summary,
      unlocked: item.unlocked
    }))
  ];
  const activeIndex = Math.max(
    0,
    options.findIndex((item) => item.id === activeId)
  );

  return (
    <div className="wta-posture-dial-wrap" data-region="works-posture-dial">
      <div
        className="wta-posture-dial"
        role="radiogroup"
        aria-label="Works Posture dial"
        style={{ "--wta-posture-index": activeIndex } as CSSProperties}
      >
        <span className="wta-posture-dial-arrow" aria-hidden="true" />
        {options.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === activeId}
            className={item.id === activeId ? "is-active" : ""}
            disabled={!item.unlocked}
            onClick={() =>
              dispatch((s) =>
                item.id === "balanced"
                  ? clearWorksPosture(s)
                  : selectWorksPosture(s, item.id)
              )
            }
          >
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <p className="wta-posture-dial-summary">
        <strong>{activeDef.label}</strong>
        {activeDef.summary}
      </p>
    </div>
  );
}

function Requirement({
  label,
  have,
  need,
  precision = 1
}: {
  label: string;
  have: number;
  need: number;
  precision?: number;
}) {
  const missing = Math.max(0, need - have);
  const ready = missing <= 0;
  return (
    <div className={`wta-requirement ${ready ? "is-ready" : ""}`}>
      <span>
        <span className="wta-requirement-check" aria-hidden="true">
          {ready ? "✓" : "□"}
        </span>
        {label}
      </span>
      <strong>
        {fmt(have, precision)} / {fmt(need, precision)}
      </strong>
      <small>{ready ? "Ready" : `Missing ${fmt(missing, precision)}`}</small>
    </div>
  );
}

function labelForTrait(t: string): string {
  switch (t) {
    case "scrapBonus": return "Scrap Bonus";
    case "powerBonus": return "Power Bonus";
    case "fixerSlots": return "Extra Fixer";
    case "lightSoftCap": return "Lift the Lattice";
    case "chargeRate": return "Faster Charge";
    case "automationTier": return "Automation Tier";
    default: return t;
  }
}

function descForTrait(t: string, mag: number): string {
  switch (t) {
    case "scrapBonus": return `+${(mag * 100).toFixed(0)}% scrap per stack.`;
    case "powerBonus": return `+${(mag * 100).toFixed(0)}% power per stack.`;
    case "fixerSlots": return `+${mag} fixer slot.`;
    case "lightSoftCap": return `+50% to all soft-cap thresholds per stack (compounded).`;
    case "chargeRate": return `+${(mag * 100).toFixed(0)}% charge rate per stack.`;
    case "automationTier": return `Reserved for future automation scripting; no current runtime effect.`;
    default: return "";
  }
}

function formatSigned(value: number): string {
  if (Math.abs(value) < 0.005) return "0";
  return `${value > 0 ? "+" : ""}${fmt(value, Math.abs(value) < 10 ? 1 : 0)}`;
}

function objectiveClass(
  targetId: string,
  objectiveTargetId: string | undefined,
  highlightTargetId: string | null | undefined,
  base: string
): string {
  return `${base} ${objectiveTargetId === targetId ? "is-objective-target" : ""} ${highlightTargetId === targetId ? "is-objective-flash" : ""}`;
}
