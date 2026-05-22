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
          Charge hits {ASCEND_CHARGE_THRESHOLD}, you can Ascend.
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
          The first Ascension permanently slots Auto-Patrol and Refinery automation,
          and unlocks Pressure Mode. Each successive Ascend mints Cogs you can spend on
          permanent perks.
        </p>
      </section>
    </div>
  );
}
