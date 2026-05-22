import type { Fixer, GameState, JobDef } from "../sim/types";
import { JOBS, JOB_ORDER, UPGRADES, UPGRADE_ORDER } from "../sim/content";
import {
  buyUpgrade,
  canBuyUpgrade,
  dispatchFixer,
  effectiveModsForFixer,
  isJobUnlocked,
  manualWork,
  manualWorkPreview,
  maxFixerSlots,
  selectFixer,
  upgradeCost
} from "../sim/engine";
import { fmt, fmtDuration } from "../format";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function WorksPanel({ state, dispatch }: Props) {
  const slots = maxFixerSlots(state);
  const idleFixers = state.fixers.filter((f) => f.jobMsRemaining <= 0);
  const manualPreview = manualWorkPreview(state);
  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>
          Hand Crank <span className="wta-pill">{state.manual.clicks} pulls</span>
        </h2>
        <p>
          Active clicking speeds the first loop. Pull the crank for immediate Scrap;
          once Power is online, each pull also throws a small spark into the ledger.
          It pays best on a steady beat; frantic pulls lose leverage.
        </p>
        <div className="wta-clicker-card">
          <button
            type="button"
            className="wta-clicker-button"
            onClick={() => dispatch((s) => manualWork(s))}
          >
            <span>Crank The Works</span>
            <strong>+{fmt(manualPreview.scrap, 1)} Scrap</strong>
          </button>
          <div className="wta-clicker-stats">
            <span>Streak x{Math.max(1, state.manual.streak)}</span>
            {manualPreview.cadenceMult < 1 && (
              <span>Crank recovering - next pull is softened</span>
            )}
            <span>
              Last +{fmt(state.manual.lastScrap, 1)} scrap
              {state.manual.lastPower > 0
                ? ` / +${fmt(state.manual.lastPower, 2)} power`
                : ""}
            </span>
            <span>
              {manualPreview.power > 0
                ? `Next also +${fmt(manualPreview.power, 2)} power`
                : "Power spark unlocks after early Scrap"}
            </span>
          </div>
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>
          Fixers <span className="wta-pill">{state.fixers.length} / {slots}</span>
        </h2>
        <p>
          Dispatch fixers from the conveyor. Idle fixers wait at the bench. Equip them
          in the Loadout panel once drops arrive.
        </p>
        <div className="wta-stack">
          {state.fixers.map((f) => (
            <FixerRow
              key={f.id}
              fixer={f}
              state={state}
              onClick={() => dispatch((s) => selectFixer(s, f.id))}
              onDispatch={(jobId) => dispatch((s) => dispatchFixer(s, f.id, jobId))}
              selected={state.selectedFixerId === f.id}
            />
          ))}
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Jobs</h2>
        <p>
          Pick a job for an idle fixer. Longer hauls yield more, but tie up the fixer.
        </p>
        <div className="wta-card-grid">
          {JOB_ORDER.map((id) => {
            const job = JOBS[id];
            const unlocked = isJobUnlocked(state, job);
            return (
              <JobCard
                key={id}
                job={job}
                unlocked={unlocked}
                state={state}
                idleCount={idleFixers.length}
                onDispatch={() => {
                  const f = idleFixers[0];
                  if (!f) return;
                  dispatch((s) => dispatchFixer(s, f.id, job.id));
                }}
              />
            );
          })}
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Upgrades</h2>
        <p>Permanent improvements to The Works. Costs scale with purchases.</p>
        <div className="wta-card-grid">
          {UPGRADE_ORDER.map((id) => {
            const def = UPGRADES[id];
            // Show upgrades whose unlock condition has been seen at least once.
            const seen =
              def.unlockResource === null ||
              state.r[def.unlockResource] >= def.unlockAmount ||
              (state.upgrades[id] ?? 0) > 0;
            if (!seen) return null;
            const owned = state.upgrades[id] ?? 0;
            const cost = upgradeCost(state, id);
            const canBuy = canBuyUpgrade(state, id);
            return (
              <div key={id} className="wta-card is-unlocked">
                <div className="wta-card-row">
                  <div>
                    <div className="wta-card-title">
                      {def.label}{" "}
                      <span className="wta-card-meta">
                        {def.maxPurchases > 0
                          ? `${owned}/${def.maxPurchases}`
                          : `x${owned}`}
                      </span>
                    </div>
                    <div className="wta-card-desc">{def.description}</div>
                  </div>
                </div>
                <div className="wta-card-row">
                  <span className="wta-card-meta">
                    Cost: {fmt(cost, 0)} {def.costResource}
                  </span>
                  <button
                    className="wta-card-button"
                    disabled={!canBuy}
                    onClick={() => dispatch((s) => buyUpgrade(s, id))}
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

function FixerRow({
  fixer,
  state,
  onClick,
  onDispatch,
  selected
}: {
  fixer: Fixer;
  state: GameState;
  onClick: () => void;
  onDispatch: (jobId: string) => void;
  selected: boolean;
}) {
  const job = fixer.jobId ? JOBS[fixer.jobId] : null;
  const progress = fixer.jobMsRemaining > 0 ? Math.max(0, fixer.jobProgress) : 0;
  const idle = fixer.jobMsRemaining <= 0;
  const mods = effectiveModsForFixer(state, fixer);
  const summary =
    `Scrap x${mods.scrapMult.toFixed(2)} - Power x${mods.powerMult.toFixed(2)} - Dur x${mods.durationMult.toFixed(2)}`;
  return (
    <div
      className={`wta-fixer ${selected ? "is-selected" : ""}`}
      onClick={onClick}
    >
      <div className="wta-fixer-name">{fixer.name}</div>
      <div className="wta-fixer-progress">
        <div className="wta-progress">
          <div style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="wta-card-meta" style={{ marginTop: 4 }}>{summary}</div>
      </div>
      <div className="wta-fixer-job">
        {idle ? (
          <button
            className="wta-card-button"
            onClick={(e) => {
              e.stopPropagation();
              // Dispatch to a sensible default: best affordable unlocked job
              const job = pickDefaultJob(state);
              if (job) onDispatch(job.id);
            }}
          >
            Dispatch
          </button>
        ) : (
          <span>
            {job?.label}
            <br />
            <span className="wta-card-meta">{fmtDuration(fixer.jobMsRemaining)}</span>
          </span>
        )}
      </div>
    </div>
  );
}

function pickDefaultJob(state: GameState): JobDef | null {
  for (let i = JOB_ORDER.length - 1; i >= 0; i--) {
    const j = JOBS[JOB_ORDER[i]];
    if (!j) continue;
    if (!isJobUnlocked(state, j)) continue;
    return j;
  }
  return null;
}

function JobCard({
  job,
  unlocked,
  state,
  idleCount,
  onDispatch
}: {
  job: JobDef;
  unlocked: boolean;
  state: GameState;
  idleCount: number;
  onDispatch: () => void;
}) {
  return (
    <div className={`wta-card ${unlocked ? "is-unlocked" : "is-locked"}`}>
      <div className="wta-card-row">
        <span className="wta-card-title">{job.label}</span>
        <span className="wta-card-meta">{fmtDuration(job.durationMs)}</span>
      </div>
      <div className="wta-card-desc">{job.description}</div>
      <div className="wta-card-row">
        <span className="wta-card-meta">
          Yield: {job.baseScrap} scrap
          {job.basePower ? `, ${job.basePower} power` : ""}
          {job.dropChance ? `, drop ${Math.round(job.dropChance * 100)}%` : ""}
        </span>
        <button
          className="wta-card-button"
          disabled={!unlocked || idleCount === 0}
          onClick={onDispatch}
        >
          {unlocked
            ? idleCount === 0
              ? "All busy"
              : "Dispatch"
            : `Locked - ${job.unlockResource} ${job.unlockAmount}`}
        </button>
      </div>
      {!unlocked && job.unlockResource && (
        <div className="wta-card-meta">
          {state.r[job.unlockResource].toFixed(0)} / {job.unlockAmount}{" "}
          {job.unlockResource}
        </div>
      )}
    </div>
  );
}
