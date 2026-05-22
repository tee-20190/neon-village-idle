import type { GameState } from "../sim/types";
import { PROJECTS } from "../sim/content";
import { fmt, fmtDuration } from "../format";

interface Props {
  state: GameState;
}

export function StatsPanel({ state }: Props) {
  const builtProjects = Object.keys(state.projects).filter((id) => state.projects[id]);
  const perkCount = Object.values(state.ascension.perks).reduce(
    (total, stacks) => total + (stacks ?? 0),
    0
  );

  return (
    <div className="wta-panel-body">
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

function Stat({ label, val }: { label: string; val: string }) {
  return (
    <div className="wta-stat-card">
      <span className="wta-stat-label">{label}</span>
      <strong className="wta-stat-val">{val}</strong>
    </div>
  );
}
