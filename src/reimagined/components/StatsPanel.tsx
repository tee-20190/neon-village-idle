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
  const posture = state.worksPosture.selectedId
    ? getWorksPosturePreview(state, state.worksPosture.selectedId)
    : null;

  return (
    <div className="wta-panel-body">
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
                : "Neutral. No route/workbench/refinery priority is selected."}
            </div>
            <div className="wta-card-meta">
              {posture
                ? `Source: ${posture.history.label} ${posture.history.value}; switch or clear from Major Expedition.`
                : "Neutral posture creates no Next Action or tab badge."}
            </div>
          </div>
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
