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
  shortLabel: string;
  group: "core" | "progression" | "systems" | "meta";
  unlock: (s: GameState) => boolean;
  unlockReason: string;
}[] = [
  {
    id: "works",
    label: "The Works",
    shortLabel: "Works",
    group: "core",
    unlock: () => true,
    unlockReason: ""
  },
  {
    id: "routes",
    label: "Routes",
    shortLabel: "Rtes",
    group: "core",
    unlock: (s) => s.r.power >= 4 || s.r.height > 0 || s.lifetime.routes > 0,
    unlockReason: "Reach 4 Power or return a route."
  },
  {
    id: "workbench",
    label: "Workbench",
    shortLabel: "Wkbn",
    group: "systems",
    unlock: (s) => Boolean(s.activeRoute) || s.lifetime.routes > 0,
    unlockReason: "Launch or return any route."
  },
  {
    id: "refinery",
    label: "Refinery",
    shortLabel: "Ref",
    group: "core",
    unlock: isRefineryTabUnlocked,
    unlockReason: "Return a route or enable a refinery line."
  },
  {
    id: "workshop",
    label: "Workshop",
    shortLabel: "Shop",
    group: "progression",
    unlock: isWorkshopTabUnlocked,
    unlockReason: "File route Height or Insight proof."
  },
  {
    id: "light",
    label: "Light",
    shortLabel: "Light",
    group: "systems",
    unlock: (s) => s.r.light > 0 || s.r.power >= 30,
    unlockReason: "Bank Light or reach 30 Power."
  },
  {
    id: "loadout",
    label: "Loadout",
    shortLabel: "Load",
    group: "progression",
    unlock: (s) => s.inventory.length > 0 || s.fixers.some((f) => f.loadout.tool || f.loadout.mod || f.loadout.token),
    unlockReason: "Find gear or equip a kit."
  },
  {
    id: "charge",
    label: "Charge",
    shortLabel: "Chg",
    group: "systems",
    unlock: (s) => s.r.charge > 0 || s.r.light >= 50,
    unlockReason: "Bank Charge or reach 50 Light."
  },
  {
    id: "ascend",
    label: "Ascend",
    shortLabel: "Asc",
    group: "progression",
    unlock: (s) => s.r.charge >= 100 || s.ascension.count > 0,
    unlockReason: "Bank 100 Charge to preview the climb."
  },
  {
    id: "stats",
    label: "Stats",
    shortLabel: "Stats",
    group: "meta",
    unlock: (s) =>
      s.lifetime.routes > 0 ||
      s.r.height > 0 ||
      s.r.insight > 0 ||
      s.ascension.count > 0,
    unlockReason: "Return a route or file proof."
  }
];

export interface TabViewState {
  id: GameState["activePanel"];
  label: string;
  shortLabel: string;
  group: (typeof TABS)[number]["group"];
  unlocked: boolean;
  unlockReason: string;
}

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

export function deriveTabViewStates(state: GameState): TabViewState[] {
  return TABS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    shortLabel: tab.shortLabel,
    group: tab.group,
    unlocked: tab.unlock(state),
    unlockReason: tab.unlockReason
  }));
}

export function Tabs({ state, onSelect, objective }: Props) {
  const cueTabId = firstCueTabId(state, objective);
  const tabStates = deriveTabViewStates(state);
  const lockedCount = tabStates.filter((tab) => !tab.unlocked).length;
  const nextUnlock = tabStates.find((tab) => !tab.unlocked && tab.unlockReason);
  return (
    <div className="wta-tabs" role="tablist">
      {TAB_GROUPS.map((group) => {
        const tabs = tabStates.filter((tab) => tab.group === group.id && tab.unlocked);
        if (tabs.length === 0) return null;
        return (
          <div key={group.id} className="wta-tab-group" data-group={group.id}>
            <span className="wta-tab-group-label">{group.label}</span>
            <div className="wta-tab-group-buttons">
              {tabs.map((tab) => {
                const isActive = state.activePanel === tab.id;
                const isObjective = objective ? objective.panel === tab.id : false;
                const isLoudObjective =
                  isObjective && objective
                    ? objective.priority !== "wait" && objective.tone !== "normal"
                    : false;
                const cue = getPanelReadinessCue(state, tab.id, objective);
                const showCue =
                  tab.unlocked && !isActive && cue.status !== "none" && tab.id === cueTabId;
                const badge =
                  showCue && (cue.status === "ready" || cue.status === "reward")
                    ? cue.badge ?? "!"
                    : isLoudObjective
                      ? "!"
                      : null;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    aria-label={tab.label}
                    title={cue.status === "none" ? undefined : cue.label}
                    className={`${isActive ? "is-active" : ""} ${isLoudObjective ? "is-objective-tab" : ""} ${showCue ? `is-cue-${cue.status}` : ""}`}
                    onClick={() => onSelect(tab.id)}
                  >
                    {isActive ? (
                      <span className="wta-tab-active-glyph" aria-hidden="true">
                        ▶
                      </span>
                    ) : null}
                    <span className="wta-tab-label-full">{tab.label}</span>
                    <span className="wta-tab-label-short" aria-hidden="true">
                      {tab.shortLabel}
                    </span>
                    {badge ? (
                      <span className="wta-tab-badge" aria-hidden="true" title={cue.payoff ?? cue.label}>
                        {badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {lockedCount > 0 ? (
        <span
          className="wta-tab-more"
          title={nextUnlock?.unlockReason ?? "More systems unlock as The Works proves routes."}
        >
          More to unlock ({lockedCount})
        </span>
      ) : null}
    </div>
  );
}

function firstCueTabId(
  state: GameState,
  objective: NextActionTarget | undefined
): GameState["activePanel"] | null {
  const objectiveTab = objective?.panel;
  if (
    objectiveTab &&
    state.activePanel !== objectiveTab &&
    TABS.some((tab) => tab.id === objectiveTab && tab.unlock(state))
  ) {
    return objectiveTab;
  }
  for (const tab of TABS) {
    if (state.activePanel === tab.id || !tab.unlock(state)) continue;
    const cue = getPanelReadinessCue(state, tab.id, objective);
    if (cue.status !== "none") return tab.id;
  }
  return null;
}
