import type { GameState } from "../sim/types";

interface Props {
  state: GameState;
  onSelect: (panel: GameState["activePanel"]) => void;
}

const TABS: {
  id: GameState["activePanel"];
  label: string;
  unlock: (s: GameState) => boolean;
  pulseFlag?: keyof GameState["firstPrompts"];
}[] = [
  {
    id: "works",
    label: "The Works",
    unlock: () => true
  },
  {
    id: "routes",
    label: "Routes",
    unlock: (s) => s.r.power >= 4 || s.r.height > 0 || s.lifetime.routes > 0,
    pulseFlag: "routes"
  },
  {
    id: "refinery",
    label: "Refinery",
    unlock: (s) => s.r.scrap >= 25 || s.r.power > 0,
    pulseFlag: "refinery"
  },
  {
    id: "workshop",
    label: "Workshop",
    unlock: (s) =>
      s.r.insight >= 4 ||
      Object.values(s.projects).some(Boolean) ||
      s.rigs.inventoryIds.length > 0,
    pulseFlag: "workshop"
  },
  {
    id: "light",
    label: "Light",
    unlock: (s) => s.r.light > 0 || s.r.power >= 30
  },
  {
    id: "loadout",
    label: "Loadout",
    unlock: (s) => s.inventory.length > 0 || s.fixers.some((f) => f.loadout.tool || f.loadout.mod || f.loadout.token)
  },
  {
    id: "charge",
    label: "Charge",
    unlock: (s) => s.r.charge > 0 || s.r.light >= 50
  },
  {
    id: "ascend",
    label: "Ascend",
    unlock: (s) => s.r.charge >= 100 || s.ascension.count > 0,
    pulseFlag: "ascend"
  },
  {
    id: "stats",
    label: "Stats",
    unlock: (s) => s.lifetime.timePlayedMs > 30_000 || s.lifetime.routes > 0
  }
];

export function Tabs({ state, onSelect }: Props) {
  return (
    <div className="wta-tabs" role="tablist">
      {TABS.map((tab) => {
        const unlocked = tab.unlock(state);
        const isActive = state.activePanel === tab.id;
        const pulse =
          tab.pulseFlag &&
          unlocked &&
          !isActive &&
          state.firstPrompts[tab.pulseFlag];
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            className={`${isActive ? "is-active" : ""} ${unlocked ? "" : "is-locked"}`}
            disabled={!unlocked}
            onClick={() => unlocked && onSelect(tab.id)}
          >
            {tab.label}
            {pulse ? <span className="wta-tab-pulse" /> : null}
          </button>
        );
      })}
    </div>
  );
}
