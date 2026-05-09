import { describe, expect, it } from "vitest";

import { createInitialGameState } from "../sim/state";
import { RESOURCE_HARD_CAPS } from "../sim/finiteCap";
import { serializeGame } from "../sim/save";
import type {
  CompanionInstance,
  DropInstance,
  GameState
} from "../sim/types";
import {
  HUB_ZONE_IDS,
  type HubZoneId
} from "./hubZones";
import { getHubZonePlateState } from "./HubZonePlate";
import {
  getVillageVisualState,
  getVillageVisualTransitionKeys
} from "./visualState";
import type {
  VillageVisualPlateStateIntent,
  VillageVisualReactivitySystemId,
  VillageVisualToastType
} from "./visualTypes";

const CHROME_TOAST_TYPES = [
  "drop",
  "companion",
  "codex",
  "evidence",
  "sister"
] as const satisfies readonly VillageVisualToastType[];

const EXPECTED_FANOUT = {
  drops: {
    zoneId: "lantern-gate-plaza",
    plateState: "active",
    toastType: "drop"
  },
  companions: {
    zoneId: "glowhouse-interior",
    plateState: "active",
    toastType: "companion"
  },
  evidence: {
    zoneId: "rainline-dock",
    plateState: "event-trigger",
    toastType: "evidence"
  },
  sisterChain: {
    zoneId: "rainline-dock",
    plateState: "event-trigger",
    toastType: "sister"
  },
  watershedSeal: {
    zoneId: "lantern-gate-plaza",
    plateState: "active",
    toastType: "codex"
  },
  routeMemory: {
    zoneId: "project-board-archive",
    plateState: "active",
    toastType: "codex"
  },
  automation: {
    zoneId: "solder-nook-interior",
    plateState: "active",
    toastType: "codex"
  },
  finiteCaps: {
    zoneId: "commons-plaza",
    plateState: "active",
    toastType: "codex"
  }
} as const satisfies Readonly<
  Record<
    VillageVisualReactivitySystemId,
    {
      readonly zoneId: HubZoneId;
      readonly plateState: VillageVisualPlateStateIntent;
      readonly toastType: VillageVisualToastType;
    }
  >
>;

const PLATE_STATE_ORDER: Readonly<Record<string, number>> = {
  idle: 0,
  active: 1,
  "event-trigger": 2,
  "condition-applied": 3,
  "reduced-motion": 4
};

describe("visual reactivity fan-out", () => {
  it("keeps the eight required systems mapped to canonical zones and toast types", () => {
    const visual = getVillageVisualState(createInitialGameState(0));

    expect(visual.reactionSignals.map((signal) => signal.systemId)).toEqual(
      Object.keys(EXPECTED_FANOUT)
    );

    for (const signal of visual.reactionSignals) {
      const expected = EXPECTED_FANOUT[signal.systemId];
      expect(signal.zoneId).toBe(expected.zoneId);
      expect(signal.plateState).toBe(expected.plateState);
      expect(signal.toastType).toBe(expected.toastType);
      expect(HUB_ZONE_IDS).toContain(signal.zoneId);
      expect(CHROME_TOAST_TYPES).toContain(signal.toastType);
      expect(signal.count).toBeGreaterThanOrEqual(0);
      expect(signal.label.length).toBeGreaterThan(0);
    }
  });

  it.each([
    ["drops", withDrop],
    ["companions", withCompanion],
    ["evidence", withEvidence],
    ["sisterChain", withSisterScene],
    ["watershedSeal", withWatershedSeal],
    ["routeMemory", withRouteMemory],
    ["automation", withAutomation],
    ["finiteCaps", withFiniteCap]
  ] as const)(
    "activates %s with a zone-plate and toast fan-out contract",
    (systemId, mutateState) => {
      const base = createInitialGameState(0);
      const beforeVisual = getVillageVisualState(base);
      const visual = getVillageVisualState(mutateState(base));
      const signal = visual.reactionSignals.find(
        (candidate) => candidate.systemId === systemId
      );
      const expected = EXPECTED_FANOUT[systemId];

      expect(signal).toBeDefined();
      expect(signal?.active).toBe(true);
      expect(signal?.zoneId).toBe(expected.zoneId);
      expect(signal?.plateState).toBe(expected.plateState);
      expect(signal?.toastType).toBe(expected.toastType);
      expect(signal?.sourceKeys.length).toBeGreaterThan(0);
      expect(getVillageVisualTransitionKeys(beforeVisual, visual)).toContain(
        `system:${systemId}`
      );

      const plateState = getHubZonePlateState(expected.zoneId, visual, false);
      expect(PLATE_STATE_ORDER[plateState]).toBeGreaterThanOrEqual(
        PLATE_STATE_ORDER[expected.plateState]
      );
    }
  );

  it("keeps fan-out derived and out of the save payload", () => {
    const state = withAutomation(withFiniteCap(createInitialGameState(0)));
    const visual = getVillageVisualState(state);

    expect(
      visual.reactionSignals.filter((signal) => signal.active).map(
        (signal) => signal.systemId
      )
    ).toEqual(["automation", "finiteCaps"]);
    expect(serializeGame(state)).not.toContain("reactionSignals");
    expect(serializeGame(state)).not.toContain("VillageVisualReactivitySignal");
  });
});

function withDrop(state: GameState): GameState {
  const drop: DropInstance = {
    instanceId: 1,
    defId: "drop.lantern_bead",
    rolledRarity: "rare",
    rolledModifierValue: 4,
    refinementLevel: 0,
    acquiredAt: 1,
    acquiredRoute: "market_alley_ruins"
  };
  return {
    ...state,
    drops: {
      ...state.drops,
      unlocked: true,
      inventory: [drop],
      discoveredDefs: [drop.defId],
      nextInstanceId: 2
    }
  };
}

function withCompanion(state: GameState): GameState {
  const companion: CompanionInstance = {
    instanceId: 1,
    defId: "companion.rowan_sprout",
    bondXp: 0,
    bondLevel: 0,
    discoveredAt: 1,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: [companion],
      discoveredDefs: [companion.defId],
      displayed: [companion.instanceId, null, null],
      nextInstanceId: 2
    }
  };
}

function withEvidence(state: GameState): GameState {
  return {
    ...state,
    worldEvidence: {
      ...state.worldEvidence,
      discoveredEvidenceIds: ["evidence.market_alley_terraces"],
      discoveredPostcardIds: ["destination_postcard_market_alley_terraces"],
      lastRevealPostcardId: "destination_postcard_market_alley_terraces"
    }
  };
}

function withSisterScene(state: GameState): GameState {
  return {
    ...withEvidence(state),
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        generation: 1,
        lifetimeMarks: 1,
        sealLevels: {
          ...state.prestige.watershed.sealLevels,
          rows_under_glass: 1
        }
      }
    }
  };
}

function withWatershedSeal(state: GameState): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        generation: 1,
        lifetimeMarks: 1,
        sealLevels: {
          ...state.prestige.watershed.sealLevels,
          rows_under_glass: 1
        }
      }
    }
  };
}

function withRouteMemory(state: GameState): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      routeMemory: 3
    },
    prestige: {
      ...state.prestige,
      lifetimeRouteCompletions: {
        ...state.prestige.lifetimeRouteCompletions,
        market_alley_ruins: 1
      },
      memoryPrimer: {
        purchasedUpgradeIds: ["remembered_rows"]
      }
    }
  };
}

function withAutomation(state: GameState): GameState {
  return {
    ...state,
    automation: {
      ...state.automation,
      autoPressParts: true
    }
  };
}

function withFiniteCap(state: GameState): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      biomass: RESOURCE_HARD_CAPS.biomass
    }
  };
}
