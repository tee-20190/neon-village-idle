import type { Fixer, GameState, JobDef } from "../sim/types";
import { JOBS, JOB_ORDER, UPGRADES, UPGRADE_ORDER } from "../sim/content";
import {
  buyUpgrade,
  canBuyUpgrade,
  crankSnackMilestoneStatus,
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
import { formatMissingLine } from "./resourceText";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}

export function WorksPanel({
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: Props) {
  const slots = maxFixerSlots(state);
  const idleFixers = state.fixers.filter((f) => f.jobMsRemaining <= 0);
  const manualPreview = manualWorkPreview(state);
  const snackMilestone = crankSnackMilestoneStatus(state.manual.clicks);
  return (
    <div className="wta-panel-body wta-works-panel">
      <div className="wta-works-priority">
        <section className="wta-panel-section wta-works-crank">
          <h2>
            Hand Crank <span className="wta-pill">{state.manual.clicks} pulls</span>
          </h2>
          <p>
            Active clicking speeds the first loop. Pull the crank for immediate Scrap;
            once Power is online, each pull also throws a small spark into the ledger.
            The first 10 pulls get grace; after that, a steady beat pays more.
          </p>
          <div
            className={objectiveClass("manual-crank", objectiveTargetId, highlightTargetId, "wta-clicker-card")}
            data-objective-target="manual-crank"
            tabIndex={objectiveTargetId === "manual-crank" ? -1 : undefined}
          >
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
              <span>
                {snackMilestone.reached
                  ? snackMilestone.label
                  : `${snackMilestone.remaining} pulls to snack milestone`}
              </span>
              {manualPreview.gracePullsRemaining > 0 && (
                <span>{manualPreview.gracePullsRemaining} grace pulls before recovery matters</span>
              )}
              {manualPreview.cadenceMult < 1 && (
                <span>Crank recovering - wait half a beat for full leverage</span>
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

      <section className="wta-panel-section wta-works-upgrades">
        <h2>Upgrades</h2>
        <p>Permanent improvements to The Works. Buy these before routing more economy through systems.</p>
        <div className="wta-card-grid wta-upgrade-grid">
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
            const targetId = `upgrade-${id}`;
            return (
              <div
                key={id}
                className={objectiveClass(
                  targetId,
                  objectiveTargetId,
                  highlightTargetId,
                  `wta-card wta-upgrade-card ${canBuy ? "is-buildable" : "is-unaffordable"}`
                )}
                data-objective-target={targetId}
                tabIndex={objectiveTargetId === targetId ? -1 : undefined}
              >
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
                    className={`wta-card-button ${objectiveTargetId === targetId ? "is-primary-action" : ""}`}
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

      <div className="wta-works-secondary">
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
                  objectiveTargetId={objectiveTargetId}
                  highlightTargetId={highlightTargetId}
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
      </div>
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
  objectiveTargetId,
  highlightTargetId,
  onDispatch
}: {
  job: JobDef;
  unlocked: boolean;
  state: GameState;
  idleCount: number;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
  onDispatch: () => void;
}) {
  const isDefaultJob = job.id === pickDefaultJob(state)?.id;
  const targetId = isDefaultJob ? "jobs-best" : `job-${job.id}`;
  const busyTime = nextBusyTime(state);
  return (
    <div
      className={objectiveClass(
        targetId,
        objectiveTargetId,
        highlightTargetId,
        `wta-card ${unlocked ? "is-unlocked" : "is-locked"}`
      )}
      data-objective-target={targetId}
      tabIndex={objectiveTargetId === targetId ? -1 : undefined}
    >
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
              ? `Busy: ${fmtDuration(busyTime)}`
              : "Dispatch"
            : `Locked - ${job.unlockResource} ${job.unlockAmount}`}
        </button>
      </div>
      {!unlocked && job.unlockResource && (
        <div className="wta-missing-costs">
          {formatMissingLine({
            resource: job.unlockResource,
            need: job.unlockAmount,
            have: state.r[job.unlockResource],
            missing: Math.max(0, job.unlockAmount - state.r[job.unlockResource])
          })}
        </div>
      )}
    </div>
  );
}

function nextBusyTime(state: GameState): number {
  const busy = state.fixers
    .filter((fixer) => fixer.jobMsRemaining > 0)
    .map((fixer) => fixer.jobMsRemaining);
  return busy.length ? Math.min(...busy) : 0;
}

function objectiveClass(
  targetId: string,
  objectiveTargetId: string | undefined,
  highlightTargetId: string | null | undefined,
  base: string
): string {
  return `${base} ${objectiveTargetId === targetId ? "is-objective-target" : ""} ${highlightTargetId === targetId ? "is-objective-flash" : ""}`;
}
