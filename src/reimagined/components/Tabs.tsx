import type { GameState } from "../sim/types";
import { getPanelReadinessCue, type NextActionTarget } from "../sim/engine";

interface Props {
  state: GameState;
  onSelect: (panel: GameState["activePanel"]) => void;
  objective?: NextActionTarget;
}

const TABS: {
  id: GameState["activePanel"];
  label: string;
  group: "core" | "progression" | "systems" | "meta";
  unlock: (s: GameState) => boolean;
  hideWhenLocked?: boolean;
}[] = [
  {
    id: "works",
    label: "The Works",
    group: "core",
    unlock: () => true
  },
  {
    id: "routes",
    label: "Routes",
    group: "core",
    unlock: (s) => s.r.power >= 4 || s.r.height > 0 || s.lifetime.routes > 0
  },
  {
    id: "workbench",
    label: "Workbench",
    group: "systems",
    unlock: (s) => Boolean(s.activeRoute) || s.lifetime.routes > 0,
    hideWhenLocked: true
  },
  {
    id: "refinery",
    label: "Refinery",
    group: "core",
    unlock: isRefineryTabUnlocked,
    hideWhenLocked: true
  },
  {
    id: "workshop",
    label: "Workshop",
    group: "progression",
    unlock: isWorkshopTabUnlocked,
    hideWhenLocked: true
  },
  {
    id: "light",
    label: "Light",
    group: "systems",
    unlock: (s) => s.r.light > 0 || s.r.power >= 30,
    hideWhenLocked: true
  },
  {
    id: "loadout",
    label: "Loadout",
    group: "progression",
    unlock: (s) => s.inventory.length > 0 || s.fixers.some((f) => f.loadout.tool || f.loadout.mod || f.loadout.token),
    hideWhenLocked: true
  },
  {
    id: "charge",
    label: "Charge",
    group: "systems",
    unlock: (s) => s.r.charge > 0 || s.r.light >= 50,
    hideWhenLocked: true
  },
  {
    id: "ascend",
    label: "Ascend",
    group: "progression",
    unlock: (s) => s.r.charge >= 100 || s.ascension.count > 0,
    hideWhenLocked: true
  },
  {
    id: "stats",
    label: "Stats",
    group: "meta",
    unlock: (s) => s.lifetime.timePlayedMs > 30_000 || s.lifetime.routes > 0,
    hideWhenLocked: true
  }
];

const TAB_GROUPS: {
  id: (typeof TABS)[number]["group"];
  label: string;
}[] = [
  { id: "core", label: "Core" },
  { id: "progression", label: "Progression" },
  { id: "systems", label: "Systems" },
  { id: "meta", label: "Meta" }
];

export function isWorkshopTabUnlocked(state: GameState): boolean {
  return (
    state.r.insight >= 4 ||
    state.r.height > 0 ||
    state.lifetime.routes > 0 ||
    Object.values(state.projects).some(Boolean)
  );
}

export function isRefineryTabUnlocked(state: GameState): boolean {
  return (
    state.lifetime.routes > 0 ||
    state.r.height > 0 ||
    Object.values(state.refinery).some((line) => line.enabled)
  );
}

export function Tabs({ state, onSelect, objective }: Props) {
  return (
    <div className="wta-tabs" role="tablist">
      {TAB_GROUPS.map((group) => {
        const tabs = TABS.filter((tab) => tab.group === group.id).filter((tab) => {
          const unlocked = tab.unlock(state);
          return unlocked || !tab.hideWhenLocked;
        });
        if (tabs.length === 0) return null;
        return (
          <div key={group.id} className="wta-tab-group" data-group={group.id}>
            <span className="wta-tab-group-label">{group.label}</span>
            <div className="wta-tab-group-buttons">
              {tabs.map((tab) => {
                const unlocked = tab.unlock(state);
                const isActive = state.activePanel === tab.id;
                const isObjective = objective ? objective.panel === tab.id : false;
                const isLoudObjective =
                  isObjective && objective
                    ? objective.priority !== "wait" && objective.tone !== "normal"
                    : false;
                const cue = getPanelReadinessCue(state, tab.id, objective);
                const showCue = unlocked && !isActive && cue.status !== "none";
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    title={cue.status === "none" ? undefined : cue.label}
                    className={`${isActive ? "is-active" : ""} ${unlocked ? "" : "is-locked"} ${isLoudObjective ? "is-objective-tab" : ""} ${showCue ? `is-cue-${cue.status}` : ""}`}
                    disabled={!unlocked}
                    onClick={() => unlocked && onSelect(tab.id)}
                  >
                    {tab.label}
                    {showCue && cue.badge ? (
                      <span className="wta-tab-badge" aria-hidden="true" title={cue.payoff ?? cue.label}>
                        {cue.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
