import type { GameState } from "../sim/types";
import { LIGHT_SOFTCAPS } from "../sim/content";
import { fmt } from "../format";

interface Props {
  state: GameState;
}

export function LightPanel({ state }: Props) {
  const lift =
    (state.upgrades["light_softcap"] ?? 0) +
    (state.ascension.perks.lightSoftCap ?? 0);
  const caps = LIGHT_SOFTCAPS.map((c) => ({
    ...c,
    threshold: c.threshold * Math.pow(1.5, lift)
  }));
  const stage = state.lightCapStage;

  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Light</h2>
        <p>
          Light is a slowly-accumulating reservoir. Each soft-cap threshold scales
          incoming Light down. Any Light above the safety floor slowly blooms into
          Charge.
        </p>
        <div className="wta-light-stage">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={stage >= i ? "is-on" : ""} />
          ))}
        </div>
        <div className="wta-card">
          <div className="wta-card-row">
            <span className="wta-card-title">Current</span>
            <span className="wta-card-meta">{fmt(state.r.light)} Light</span>
          </div>
          <div className="wta-stack">
            {caps.map((c, i) => (
              <div key={i} className="wta-card-row">
                <span className="wta-soft-cap-label">
                  Soft cap {i + 1} - {fmt(c.threshold, 0)} threshold
                </span>
                <span className="wta-card-meta">
                  retains {(c.retain * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Tactics</h2>
        <p>
          Buying "Raise the Lattice" pushes the soft-caps higher. After your first
          Ascension, "lightSoftCap" perks compound - and Cathedral Route hauls become
          worth the wait.
        </p>
      </section>
    </div>
  );
}
