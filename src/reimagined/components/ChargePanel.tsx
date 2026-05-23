import type { GameState } from "../sim/types";
import { ASCEND_CHARGE_THRESHOLD } from "../sim/content";
import { fmt, fmtRate } from "../format";

interface Props {
  state: GameState;
}

export function ChargePanel({ state }: Props) {
  const pct = Math.min(100, (state.r.charge / ASCEND_CHARGE_THRESHOLD) * 100);
  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Charge</h2>
        <p>
          Light burns down into Charge - the climbing fuel of the mechanism. When
          Charge hits {ASCEND_CHARGE_THRESHOLD}, pair it with enough Height and
          Insight to begin the Major Expedition.
        </p>
        <p>
          Routes are the main way to fill this meter: Gear Stair Survey and
          higher routes bring direct Charge, Height, and Insight. Passive Light
          pressure is supplemental.
        </p>
        <div className="wta-ascend-meter">
          <div style={{ width: `${pct}%` }} />
        </div>
        <div className="wta-row">
          <span className="wta-card-meta">{fmt(state.r.charge)} / {ASCEND_CHARGE_THRESHOLD}</span>
          <span className="wta-grow" />
          <span className="wta-card-meta">{fmtRate(state.rates.charge)}</span>
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Why bother?</h2>
        <p>
          The first Major Expedition unlocks Auto-Patrol, keeps Workshop automation
          you built, and mints Cogs for permanent perks. Turns Above make the next
          cycle's jobs, crank, and routes start faster.
        </p>
      </section>
    </div>
  );
}
