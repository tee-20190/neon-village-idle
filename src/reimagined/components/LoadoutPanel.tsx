import type { Equipment, FixerLoadout, GameState } from "../sim/types";
import {
  discardItem,
  applyLoadoutFrame,
  effectiveModsForFixer,
  equipItem,
  equipmentDescription,
  equipmentLabel,
  saveLoadoutFrame,
  selectFixer,
  unequipItem
} from "../sim/engine";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function LoadoutPanel({ state, dispatch }: Props) {
  const fixer = state.fixers.find((f) => f.id === state.selectedFixerId) ?? state.fixers[0];
  if (!fixer) return null;

  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Loadout</h2>
        <p>
          Each fixer carries up to 3 pieces of gear. Tools amplify yields, Mods shape
          tempo, Tokens are flat power. Drops appear at the bottom; click a slot to
          unequip, or pick from inventory.
        </p>
        <div className="wta-row" style={{ flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {state.fixers.map((f) => (
            <button
              key={f.id}
              className={`wta-toggle ${f.id === fixer.id ? "is-on" : ""}`}
              onClick={() => dispatch((s) => selectFixer(s, f.id))}
            >
              {f.name}
            </button>
          ))}
        </div>
        <div className="wta-frame-row">
          {(["A", "B"] as const).map((frame) => (
            <div
              key={frame}
              className={`wta-frame ${state.activeLoadoutFrame === frame ? "is-on" : ""}`}
            >
              <strong>Frame {frame}</strong>
              <span>{frameSummary(state, frame)}</span>
              <div className="wta-row">
                <button
                  className="wta-card-button"
                  onClick={() =>
                    dispatch((s) => applyLoadoutFrame(s, frame, fixer.id))
                  }
                >
                  Apply
                </button>
                <button
                  className="wta-card-button"
                  onClick={() =>
                    dispatch((s) => saveLoadoutFrame(s, frame, fixer.id))
                  }
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="wta-loadout">
          {(["tool", "mod", "token"] as const).map((slot) => (
            <Slot
              key={slot}
              kind={slot}
              eq={fixer.loadout[slot]}
              onUnequip={() => dispatch((s) => unequipItem(s, fixer.id, slot))}
            />
          ))}
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Inventory <span className="wta-pill">{state.inventory.length}</span></h2>
        {state.inventory.length === 0 ? (
          <p className="wta-empty">No drops yet. Send fixers on deeper hauls to find gear.</p>
        ) : (
          <div className="wta-inv">
            {state.inventory.map((eq) => (
              <div className="wta-inv-row" key={eq.id}>
                <div className="wta-inv-meta">
                  <strong className={`wta-rarity-${eq.rarity}`}>{equipmentLabel(eq)}</strong>
                  <span className="wta-card-meta">
                    {eq.rarity} {eq.kind} - x{eq.strength.toFixed(2)} strength
                  </span>
                  <span className="wta-card-desc">{equipmentDescription(eq)}</span>
                  <span className="wta-card-meta">
                    Equip preview: {equipmentCompareLine(state, fixer.id, eq)}
                  </span>
                </div>
                <div className="wta-inv-actions">
                  <button onClick={() => dispatch((s) => equipItem(s, fixer.id, eq.id))}>
                    Equip
                  </button>
                  <button onClick={() => dispatch((s) => discardItem(s, eq.id))}>
                    Discard
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function equipmentCompareLine(
  state: GameState,
  fixerId: string,
  eq: Equipment
): string {
  const fixer = state.fixers.find((f) => f.id === fixerId);
  if (!fixer) return "No fixer selected.";
  const before = effectiveModsForFixer(state, fixer);
  const next = equipItem(state, fixerId, eq.id);
  const afterFixer = next.fixers.find((f) => f.id === fixerId);
  if (!afterFixer) return "No change.";
  const after = effectiveModsForFixer(next, afterFixer);
  const parts = [
    delta("scrap", before.scrapMult, after.scrapMult, "x"),
    delta("power", before.powerMult, after.powerMult, "x"),
    delta("drop", before.dropMult, after.dropMult, "x"),
    delta("duration", before.durationMult, after.durationMult, "x", true),
    delta("idle power", before.idlePower, after.idlePower, "+")
  ].filter(Boolean);
  return parts.length ? parts.join("; ") : "no immediate stat change";
}

function delta(
  label: string,
  before: number,
  after: number,
  prefix: "x" | "+",
  lowerIsBetter = false
): string | null {
  const changed = Math.abs(after - before) >= 0.005;
  if (!changed) return null;
  const direction = lowerIsBetter
    ? after < before ? "better" : "slower"
    : after > before ? "better" : "lower";
  const fmtVal = (value: number) =>
    prefix === "x" ? `x${value.toFixed(2)}` : `+${value.toFixed(2)}`;
  return `${label} ${fmtVal(before)} -> ${fmtVal(after)} ${direction}`;
}

function frameSummary(state: GameState, frame: "A" | "B"): string {
  const saved = state.loadoutFrames[frame];
  const count = Number(Boolean(saved.tool)) + Number(Boolean(saved.mod)) + Number(Boolean(saved.token));
  return count > 0 ? `${count}/3 slots saved` : "empty frame";
}

function Slot({
  kind,
  eq,
  onUnequip
}: {
  kind: keyof FixerLoadout;
  eq: Equipment | null;
  onUnequip: () => void;
}) {
  return (
    <div className={`wta-slot ${eq ? "is-equipped" : ""}`}>
      <span className="wta-slot-kind">{kind}</span>
      {eq ? (
        <>
          <span className={`wta-slot-name wta-rarity-${eq.rarity}`}>
            {equipmentLabel(eq)}
          </span>
          <span className="wta-slot-desc">{equipmentDescription(eq)}</span>
          <span className="wta-slot-meta">
            x{eq.strength.toFixed(2)} - {eq.rarity}
          </span>
          <button
            className="wta-card-button"
            style={{ marginTop: "auto", alignSelf: "flex-start", padding: "4px 8px", fontSize: 10 }}
            onClick={onUnequip}
          >
            Unequip
          </button>
        </>
      ) : (
        <span className="wta-empty">Empty</span>
      )}
    </div>
  );
}
