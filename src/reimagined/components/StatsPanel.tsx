import { useState } from "react";
import type { GameState } from "../sim/types";
import { PROJECTS } from "../sim/content";
import { fmt, fmtDuration } from "../format";
import {
  getPlannerRecommendation,
  getWorksDiagnostics,
  type PlanningHorizon
} from "../sim/diagnostics";
import { getWorksPosturePreview } from "../sim/engine";
import { routeCostReducerBreakdown } from "../sim/infrastructure";
import { worksPostureFitRecommendation } from "../sim/worksPosture";
import {
  deriveWorksLedgerEntries,
  worksLedgerDefinitionRows
} from "../sim/worksLedger";
import { deriveStatsLiveDiffRows } from "../display";
import {
  deriveAllocationGrammarRows,
  deriveFormulaSourceRows,
  deriveSaveTrustRows
} from "../sim/trust";
import { STORAGE_KEY } from "../sim/save";
import { deriveProgressionMuseumExhibits } from "../sim/progressionMuseum";
import { deriveWorksAudioHooks } from "../sim/audioHooks";
import { deriveDarkPatternAuditRows } from "../sim/darkPatternAudit";
import { deriveClosedBetaReadinessRows } from "../sim/closedBetaReadiness";
import { deriveQaInstrumentationRows } from "../sim/qaInstrumentation";
import { deriveLiveRatesSummary } from "../sim/playerPanelPhase2";

interface Props {
  state: GameState;
}

export function StatsPanel({ state }: Props) {
  const [horizon, setHorizon] = useState<PlanningHorizon>("short");
  const builtProjects = Object.keys(state.projects).filter((id) => state.projects[id]);
  const perkCount = Object.values(state.ascension.perks).reduce(
    (total, stacks) => total + (stacks ?? 0),
    0
  );
  const routeCompression = routeCostReducerBreakdown(state);
  const works = getWorksDiagnostics(state);
  const plan = getPlannerRecommendation(state, horizon);
  const posturePreview = state.worksPosture.active !== "balanced"
    ? getWorksPosturePreview(state, state.worksPosture.active)
    : null;
  const posture = posturePreview?.unlocked ? posturePreview : null;
  const postureFit = worksPostureFitRecommendation(state);
  const ledgerEntries = deriveWorksLedgerEntries(state);
  const glossaryRows = worksLedgerDefinitionRows();
  const allocationRows = deriveAllocationGrammarRows(state);
  const formulaRows = deriveFormulaSourceRows(state);
  const saveTrustRows = deriveSaveTrustRows(state, STORAGE_KEY);
  const museumRows = deriveProgressionMuseumExhibits(state);
  const audioHooks = deriveWorksAudioHooks(state);
  const darkPatternRows = deriveDarkPatternAuditRows(state);
  const closedBetaRows = deriveClosedBetaReadinessRows(state);
  const qaRows = deriveQaInstrumentationRows();
  const liveDiff = deriveStatsLiveDiffRows(state);
  const liveRates = deriveLiveRatesSummary(state);
  const [showAllLiveDiff, setShowAllLiveDiff] = useState(false);
  const liveDiffRows = showAllLiveDiff ? liveDiff.rows : liveDiff.rows.slice(0, 20);

  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section" data-region="stats-live-diff">
        <h2>{liveDiff.title} <span className="wta-pill">live diff</span></h2>
        {liveDiffRows.length > 0 ? (
          <div className="wta-live-diff-table" role="table" aria-label={`${liveDiff.title} resource diff`}>
            <div role="row" className="wta-live-diff-head">
              <span>Resource</span>
              <span>Before/source</span>
              <span>After/value</span>
              <span>Delta</span>
              <span>Source</span>
            </div>
            {liveDiffRows.map((row) => (
              <div key={row.id} role="row" className="wta-live-diff-row">
                <span>{row.resource}</span>
                <span>{row.before}</span>
                <span>{row.after}</span>
                <span>{row.delta}</span>
                <span>{row.source}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="wta-empty">No route return or Works Ledger delta is filed yet.</p>
        )}
        {liveDiff.rows.length > 20 ? (
          <button
            type="button"
            className="wta-card-button"
            onClick={() => setShowAllLiveDiff((value) => !value)}
          >
            {showAllLiveDiff ? "Show fewer" : "Show all"}
          </button>
        ) : null}
      </section>
      <section className="wta-panel-section" data-region="live-rates">
        <h2>Live Rates <span className="wta-pill">numeric</span></h2>
        <div className="wta-stat-grid">
          {liveRates.rates.map((row) => (
            <Stat key={row.id} label={row.label} val={formatRateValue(row.perSec)} />
          ))}
        </div>
        <div className="wta-live-rate-grid">
          <div className="wta-card">
            <div className="wta-card-title">Refinery throughput</div>
            <div className="wta-contract-list">
              {liveRates.refinery.map((row) => (
                <span key={row.id}>
                  <strong>{row.label}</strong>
                  {row.enabled ? "Enabled" : "Off"} at {Math.round(row.allocation * 100)}%
                  <small>
                    -{formatRateValue(row.inputPerSec)} {row.inputResource} / +{formatRateValue(row.outputPerSec)} {row.outputResource}
                  </small>
                </span>
              ))}
            </div>
          </div>
          {liveRates.selectedRoute ? (
            <div className="wta-card">
              <div className="wta-card-title">Selected route: {liveRates.selectedRoute.routeLabel}</div>
              <div className="wta-card-meta">Duration: {fmtDuration(liveRates.selectedRoute.durationMs)}</div>
              <div className="wta-live-diff-table is-net-flow" role="table" aria-label="Selected route duration and cost decomposition">
                <div role="row" className="wta-live-diff-head">
                  <span>Resource</span>
                  <span>Cost now</span>
                  <span>Rate carry</span>
                  <span>Return</span>
                  <span>Net</span>
                </div>
                {liveRates.selectedRoute.rows.map((row) => (
                  <div key={row.resource} role="row" className="wta-live-diff-row">
                    <span>{row.resource}</span>
                    <span>{formatSignedValue(-row.costNow)}</span>
                    <span>{formatSignedValue(row.generatedDuringRoute)}</span>
                    <span>{formatSignedValue(row.rewardOnReturn)}</span>
                    <span>{formatSignedValue(row.netDelta)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
      <section className="wta-panel-section" data-objective-target="stats-roadmap">
        <h2>Current Works State <span className="wta-pill">diagnosis</span></h2>
        <div className="wta-card-grid">
          <div className="wta-card is-built">
            <div className="wta-card-title">{works.bottleneck.label}</div>
            <div className="wta-card-desc">{works.bottleneck.detail}</div>
            <div className="wta-card-meta">
              Panel: {panelLabel(works.bottleneck.panel)}
            </div>
          </div>
          <div className="wta-card">
            <div className="wta-card-title">Next threshold</div>
            <div className="wta-card-desc">{works.nextThreshold}</div>
          </div>
          <div className="wta-card">
            <div className="wta-card-title">Source math</div>
            <ul className="wta-source-list">
              {works.sourceLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Bottleneck Roadmap <span className="wta-pill">planner</span></h2>
        <div className="wta-segmented" role="group" aria-label="Planning horizon">
          {(["short", "overnight", "climb"] as const).map((id) => (
            <button
              key={id}
              type="button"
              className={horizon === id ? "is-on" : ""}
              aria-pressed={horizon === id}
              onClick={() => setHorizon(id)}
            >
              {horizonLabel(id)}
            </button>
          ))}
        </div>
        <div className="wta-card is-built">
          <div className="wta-card-row">
            <span className="wta-card-title">{plan.label}</span>
            <span className="wta-card-badge is-online">{panelLabel(plan.panel)}</span>
          </div>
          <div className="wta-card-desc">{plan.action}</div>
          <div className="wta-card-meta">{plan.reason}</div>
          <div className="wta-card-meta">Source: {plan.source}</div>
        </div>
      </section>

      <section className="wta-panel-section" data-region="trust-drawers">
        <h2>Trust Drawers <span className="wta-pill">sources</span></h2>
        <details className="wta-solved-surface" open={state.settings.densityMode !== "compact"}>
          <summary>Shared allocation grammar</summary>
          <div className="wta-contract-list">
            {allocationRows.map((row) => (
              <span key={row.label}>
                <strong>{row.label}</strong>
                {row.detail}
                <small>Source: {row.source}</small>
              </span>
            ))}
          </div>
        </details>
        <details className="wta-solved-surface">
          <summary>Formula source drawers</summary>
          <div className="wta-contract-list">
            {formulaRows.map((row) => (
              <span key={row.label}>
                <strong>{row.label}</strong>
                {row.detail}
                <small>Source: {row.source}</small>
              </span>
            ))}
          </div>
        </details>
        <details className="wta-solved-surface">
          <summary>Save/export trust</summary>
          <div className="wta-contract-list">
            {saveTrustRows.map((row) => (
              <span key={row.label}>
                <strong>{row.label}</strong>
                {row.detail}
                <small>Source: {row.source}</small>
              </span>
            ))}
          </div>
        </details>
      </section>

      <section className="wta-panel-section" data-objective-target="stats-cycle">
        <h2>Current Advantage</h2>
        <div className="wta-card-grid">
          <div className="wta-card is-built">
            <div className="wta-card-title">Turns Above</div>
            <div className="wta-card-desc">
              {state.ascension.turns > 0
                ? `+${Math.round(state.ascension.turns * 6)}% fixer yields, +${Math.round(state.ascension.turns * 4)}% crank leverage, and faster routes this cycle.`
                : "No remembered turns yet. The first Major Expedition makes Cycle 2 start faster."}
            </div>
          </div>
          <div className="wta-card">
            <div className="wta-card-title">Permanent Machinery</div>
            <div className="wta-card-desc">
              {builtProjects.length > 0
                ? `${builtProjects.length} Workshop project${builtProjects.length === 1 ? "" : "s"} online: ${builtProjects
                    .map((id) => PROJECTS[id]?.label ?? id)
                    .join(", ")}.`
                : "No Workshop projects built yet."}
            </div>
          </div>
          <div className="wta-card">
            <div className="wta-card-title">Perk Memory</div>
            <div className="wta-card-desc">
              {perkCount > 0
                ? `${perkCount} permanent perk stack${perkCount === 1 ? "" : "s"} active.`
                : "Cogs are unspent or not yet earned."}
            </div>
          </div>
          {state.infrastructure.bestRouteReturn ? (
            <div className="wta-card">
              <div className="wta-card-title">Machine Remembers</div>
              <div className="wta-card-desc">
                {state.infrastructure.bestRouteReturn.routeLabel} remains certified
                in The Works Ledger for {Math.round(routeCompression.current * 100)}%
                launch-cost compression.
              </div>
            </div>
          ) : null}
          <div className="wta-card">
            <div className="wta-card-title">Works Posture</div>
            <div className="wta-card-desc">
              {posture
                ? `${posture.label}: ${posture.effectText}`
                : "Neutral. No route/stability/refinery priority is selected."}
            </div>
            <div className="wta-card-meta">
              {posture
                ? `Source: ${posture.history.label} ${posture.history.value}; switch or clear from Major Expedition.`
                : "Neutral posture creates no Next Action or tab badge."}
            </div>
            <div className="wta-card-meta">{postureFit.line}</div>
            <div className="wta-card-meta">{postureFit.caveat}</div>
          </div>
        </div>
      </section>

      <section className="wta-panel-section" data-region="works-ledger">
        <h2>The Works Ledger <span className="wta-pill">proof anchor</span></h2>
        <p>
          One permanent home for what The Works has actually proven. Atlas
          explains it; Workshop and Workbench act on it.
        </p>
        <div className="wta-card-grid">
          {(ledgerEntries.length > 0 ? ledgerEntries.slice(0, 6) : glossaryRows.slice(0, 3)).map((entry) => (
            <div key={entry.id} className="wta-card">
              <div className="wta-card-row">
                <span className="wta-card-title">{entry.label}</span>
                <span className="wta-card-meta">{entry.permanence}</span>
              </div>
              <div className="wta-card-desc">{entry.detail}</div>
              <div className="wta-card-meta">Source: {entry.source}</div>
            </div>
          ))}
        </div>
        <details className="wta-solved-surface">
          <summary>Terms used by the Ledger</summary>
          <div className="wta-contract-list">
            {glossaryRows.map((entry) => (
              <span key={entry.id}>
                <strong>{entry.label}</strong>
                {entry.detail}
              </span>
            ))}
          </div>
        </details>
        <details className="wta-solved-surface">
          <summary>Works Glossary</summary>
          <div className="wta-contract-list">
            {glossaryRows.map((entry) => (
              <span key={`glossary-${entry.id}`}>
                <strong>{entry.label}</strong>
                {entry.detail}
                <small>Surface: {entry.source}</small>
              </span>
            ))}
          </div>
        </details>
      </section>

      <section className="wta-panel-section" data-region="progression-museum">
        <h2>Progression Museum <span className="wta-pill">stage proof</span></h2>
        <p>
          Mechanical milestones that have changed what The Works can show. This
          is an index of proof, not a second map.
        </p>
        <div className="wta-card-grid">
          {museumRows.map((row) => (
            <div key={row.id} className={`wta-card ${row.status !== "locked" ? "is-built" : ""}`}>
              <div className="wta-card-row">
                <span className="wta-card-title">{row.label}</span>
                <span className="wta-card-meta">{row.status}</span>
              </div>
              <div className="wta-card-desc">{row.detail}</div>
              <div className="wta-card-meta">Proof: {row.proof}</div>
              <div className="wta-card-meta">Stage cue: {row.stageCue}</div>
            </div>
          ))}
        </div>
        <details className="wta-solved-surface">
          <summary>Audio identity hooks</summary>
          <div className="wta-contract-list">
            {audioHooks.map((hook) => (
              <span key={hook.id}>
                <strong>{hook.label}</strong>
                {hook.trigger}
                <small>{hook.hookKey ? `Hook: ${hook.hookKey}` : "Hook waiting for proof"}</small>
                <small>{hook.assetStatus}</small>
                <small>{hook.restraint}</small>
              </span>
            ))}
          </div>
        </details>
      </section>

      <section className="wta-panel-section" data-region="closed-beta-readiness">
        <h2>Closed-Beta Readiness <span className="wta-pill">truth</span></h2>
        <p>
          Local proof rows and exact blockers. This section separates repo-ready
          work from deployed-link, final-asset, and human playtest evidence.
        </p>
        <div className="wta-card-grid">
          {closedBetaRows.map((row) => (
            <div
              key={row.id}
              className={`wta-card ${row.status === "ready" ? "is-built" : ""}`}
            >
              <div className="wta-card-row">
                <span className="wta-card-title">{row.label}</span>
                <span className="wta-card-meta">{row.status}</span>
              </div>
              <div className="wta-card-desc">{row.detail}</div>
              <div className="wta-card-meta">Proof: {row.proof}</div>
            </div>
          ))}
        </div>
        <details className="wta-solved-surface" data-region="local-qa-instrumentation">
          <summary>Local QA instrumentation</summary>
          <div className="wta-contract-list">
            {qaRows.map((row) => (
              <span key={row.id}>
                <strong>{row.label}</strong>
                {row.query}
                <small>{row.expectedSelector}</small>
                <small>{row.purpose}</small>
              </span>
            ))}
          </div>
        </details>
      </section>

      <section className="wta-panel-section" data-region="dark-pattern-audit">
        <h2>Dark-Pattern Audit <span className="wta-pill">guardrails</span></h2>
        <div className="wta-card-grid">
          {darkPatternRows.map((row) => (
            <div
              key={row.id}
              className={`wta-card ${row.status === "pass" ? "is-built" : ""}`}
            >
              <div className="wta-card-row">
                <span className="wta-card-title">{row.label}</span>
                <span className="wta-card-meta">{row.status}</span>
              </div>
              <div className="wta-card-desc">{row.detail}</div>
              <div className="wta-card-meta">Proof: {row.proof}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>This Cycle</h2>
        <div className="wta-stat-grid">
          <Stat label="Cycle" val={String(state.cycle)} />
          <Stat label="Fixers" val={String(state.fixers.length)} />
          <Stat label="Crank pulls" val={String(state.manual.clicks)} />
          <Stat label="Click streak" val={String(state.manual.streak)} />
          <Stat label="Charge bank" val={fmt(state.r.charge, 0)} />
          <Stat label="Insight" val={fmt(state.r.insight, 0)} />
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Lifetime</h2>
        <div className="wta-stat-grid">
          <Stat label="Scrap collected" val={fmt(state.lifetime.scrap)} />
          <Stat label="Power made" val={fmt(state.lifetime.power)} />
          <Stat label="Height proof" val={fmt(state.lifetime.height, 0)} />
          <Stat label="Insight proof" val={fmt(state.lifetime.insight, 0)} />
          <Stat label="Routes returned" val={String(state.lifetime.routes)} />
          <Stat label="Ascensions" val={String(state.lifetime.ascends)} />
          <Stat label="Turns Above" val={String(state.ascension.turns)} />
          <Stat label="Time played" val={fmtDuration(state.lifetime.timePlayedMs)} />
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Projects Built</h2>
        {builtProjects.length === 0 ? (
          <p className="wta-empty">No projects yet. Visit the Workshop.</p>
        ) : (
          <ul className="wta-project-list">
            {builtProjects.map((id) => (
              <li key={id}>{PROJECTS[id]?.label ?? id}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="wta-panel-section">
        <h2>Perks Bought</h2>
        {Object.keys(state.ascension.perks).length === 0 ? (
          <p className="wta-empty">No perks yet. Ascend at least once.</p>
        ) : (
          <ul className="wta-project-list">
            {Object.entries(state.ascension.perks).map(([trait, stacks]) => (
              <li key={trait}>
                {trait}: x{stacks}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function panelLabel(panel: GameState["activePanel"]): string {
  switch (panel) {
    case "works":
      return "The Works";
    case "routes":
      return "Routes";
    case "workshop":
      return "Workshop";
    case "refinery":
      return "Refinery";
    case "loadout":
      return "Loadout";
    case "light":
      return "Light";
    case "charge":
      return "Charge";
    case "ascend":
      return "Major Expedition";
    case "stats":
      return "Stats";
    default:
      return "The Works";
  }
}

function horizonLabel(horizon: PlanningHorizon): string {
  switch (horizon) {
    case "short":
      return "Short";
    case "overnight":
      return "Away";
    case "climb":
      return "Climb";
  }
}

function Stat({ label, val }: { label: string; val: string }) {
  return (
    <div className="wta-stat-card">
      <span className="wta-stat-label">{label}</span>
      <strong className="wta-stat-val">{val}</strong>
    </div>
  );
}

function formatRateValue(value: number): string {
  if (Math.abs(value) < 0.005) return "0.00/s";
  return `${fmt(value, Math.abs(value) < 10 ? 2 : 1)}/s`;
}

function formatSignedValue(value: number): string {
  if (Math.abs(value) < 0.005) return "0";
  return `${value > 0 ? "+" : ""}${fmt(value, Math.abs(value) < 10 ? 1 : 0)}`;
}
