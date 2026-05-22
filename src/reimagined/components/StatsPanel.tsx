import type { GameState } from "../sim/types";
import { PROJECTS } from "../sim/content";
import { fmt, fmtDuration } from "../format";

interface Props {
  state: GameState;
}

export function StatsPanel({ state }: Props) {
  const builtProjects = Object.keys(state.projects).filter((id) => state.projects[id]);

  return (
    <div className="wta-panel-body">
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

function Stat({ label, val }: { label: string; val: string }) {
  return (
    <div className="wta-stat-card">
      <span className="wta-stat-label">{label}</span>
      <strong className="wta-stat-val">{val}</strong>
    </div>
  );
}
