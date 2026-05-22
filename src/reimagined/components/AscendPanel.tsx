import type { GameState } from "../sim/types";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  ASCENSION_PERKS,
  ASCENSION_PERK_ORDER
} from "../sim/content";
import {
  ascend,
  buyPerk,
  canAscend,
  pendingCogs,
  pendingTurns,
  toggleAutoPatrol,
  togglePressure
} from "../sim/engine";
import { fmt } from "../format";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function AscendPanel({ state, dispatch }: Props) {
  const pending = pendingCogs(state);
  const turns = pendingTurns(state);
  const canAsc = canAscend(state);
  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Major Expedition <span className="wta-pill">Lvl {state.ascension.count}</span></h2>
        <p>
          Cash in Charge plus route proof to climb. The cycle resets, but Cogs,
          perks, gear, rig frames, Workshop projects, and automation settings
          survive the expedition.
        </p>
        <div className="wta-card">
          <div className="wta-card-row">
            <span className="wta-card-title">Pending Cogs</span>
            <span className="wta-card-meta">{pending}</span>
          </div>
          <div className="wta-card-meta">
            Charge {fmt(state.r.charge)} / {ASCEND_CHARGE_THRESHOLD} required
          </div>
          <div className="wta-card-meta">
            Height {fmt(state.r.height, 0)} / {ASCEND_HEIGHT_THRESHOLD} and Insight{" "}
            {fmt(state.r.insight, 0)} / {ASCEND_INSIGHT_THRESHOLD} required
          </div>
          <div className="wta-card-meta">
            Reward: {canAsc ? `+${pending} Cogs and +${turns} Turns Above` : "at least +1 Cog and +1 Turn Above once all requirements are met"}
          </div>
          <div className="wta-card-row">
            <button
              className="wta-card-button"
              disabled={!canAsc}
              onClick={() => {
                if (
                  canAsc &&
                  window.confirm(
                    `Begin the Major Expedition? You will gain ${pending} Cog${pending === 1 ? "" : "s"} and reset this cycle.`
                  )
                ) {
                  dispatch((s) => ascend(s));
                }
              }}
            >
              {canAsc ? "Begin Expedition" : "Not ready"}
            </button>
          </div>
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Expedition Contract</h2>
        <div className="wta-card-grid">
          <div className="wta-card">
            <div className="wta-card-title">Kept</div>
            <div className="wta-card-desc">
              Cogs, bought perks, inventory and equipped gear, saved loadout
              frames, all rigs, Workshop projects, preferred route, automation
              toggles, settings, and lifetime stats.
            </div>
          </div>
          <div className="wta-card">
            <div className="wta-card-title">Reset</div>
            <div className="wta-card-desc">
              Scrap, Power, Light, Charge, Height, Insight, job upgrades, active
              jobs, active route, and temporary cycle pacing.
            </div>
          </div>
          <div className="wta-card">
            <div className="wta-card-title">Cycle 2 Difference</div>
            <div className="wta-card-desc">
              Turns Above now boost fixer yields, Hand Crank leverage, and route
              speed immediately. Cogs buy permanent perks before the next climb.
            </div>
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
            return (
              <div key={id} className="wta-card is-unlocked">
                <div className="wta-card-row">
                  <span className="wta-card-title">{label}</span>
                  <span className="wta-card-meta">x{stacks}</span>
                </div>
                <div className="wta-card-desc">{descForTrait(traitKey, perk.magnitude)}</div>
                <div className="wta-card-row">
                  <span className="wta-card-meta">{perk.cogCost} Cog{perk.cogCost > 1 ? "s" : ""}</span>
                  <button
                    className="wta-card-button"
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
