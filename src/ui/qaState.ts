import { MEMORY_PRIMER_ORDER, ROUTE_ORDER } from "../sim/balance";
import {
  advanceGame,
  completeMajorExpedition,
  completeVillageProject,
  createInitialGameState,
  equipGearwellItem,
  pressureAssistBiomassToParts,
  purchaseSignalArchiveRecord,
  startExpedition,
  upgradePumphouseValve
} from "../sim/core";
import { LIGHT_SOFT_STORAGE_LIMIT } from "../sim/lightSoftCap";
import type {
  CompanionInstance,
  DropInstance,
  GameState,
  PanelId,
  ResourceBag,
  RouteCompletionState,
  RouteId
} from "../sim/types";
import {
  HUB_ZONE_IDS,
  type HubZoneId
} from "../village/hubZones";
import {
  HUB_ZONE_PLATE_STATES,
  type HubZonePlateState
} from "../village/hubZonePlateArtifact";

type DevQaPanel = PanelId | "map" | "prestige" | "miri" | "atlas" | null;

interface DevQaStateFixture {
  readonly state: GameState;
  readonly activePanel: DevQaPanel;
  readonly selectedRoute?: RouteId;
}

export interface DevHubScreenshotParams {
  readonly zoneId: HubZoneId;
  readonly plateState: HubZonePlateState;
  readonly reducedMotion: boolean;
}

type DevQaStateId =
  | "visual-initial-village"
  | "command-fresh-grow"
  | "command-convert-ready"
  | "command-pack-ready"
  | "command-dispatch-ready"
  | "command-route-in-progress"
  | "command-signal-ready"
  | "interlock-workshop-no-steam"
  | "interlock-workshop-steam-available"
  | "interlock-pumphouse-tradeoff"
  | "interlock-equip-none"
  | "interlock-equip-mid"
  | "interlock-equip-max"
  | "interlock-equip-before"
  | "interlock-equip-after"
  | "interlock-gauges"
  | "interlock-soft-cap-bridge"
  | "interlock-soft-cap-wall"
  | "b3-followup-greenhouse-softcap"
  | "b3-followup-memory-primer-softcap"
  | "first-route-return"
  | "first-project-ready"
  | "first-project-ready-board"
  | "first-project-built"
  | "first-major-ready"
  | "post-prestige"
  | "signal-archive"
  | "rainline-condition"
  | "watershed-ready"
  | "first-route-picker"
  | "visual-reveal-cards"
  | "visual-companion-habitat"
  | "visual-evidence-ledger";

export function getDevQaStateFromLocation(): DevQaStateFixture | null {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;

  const hubScreenshotParams = getDevHubScreenshotParamsFromLocation();
  if (hubScreenshotParams) {
    return {
      state: {
        ...markOnboardingDone(createInitialGameState(0)),
        currentZoneId: hubScreenshotParams.zoneId
      },
      activePanel: null
    };
  }

  const qaState = new URLSearchParams(window.location.search).get(
    "qaState"
  ) as DevQaStateId | null;
  if (!qaState) return null;

  switch (qaState) {
    case "visual-initial-village":
      return {
        state: markOnboardingDone(createInitialGameState(0)),
        activePanel: null
      };
    case "command-fresh-grow":
      return {
        state: makeCommandFreshGrowState(),
        activePanel: "greenhouse",
        selectedRoute: "market_alley_ruins"
      };
    case "command-convert-ready":
      return {
        state: makeCommandConvertReadyState(),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "command-pack-ready":
      return {
        state: makeCommandPackReadyState(),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "command-dispatch-ready":
      return {
        state: makeCommandDispatchReadyState(),
        activePanel: "expedition_gate",
        selectedRoute: "market_alley_ruins"
      };
    case "command-route-in-progress":
      return {
        state: makeCommandRouteInProgressState(),
        activePanel: "expedition_gate",
        selectedRoute: "market_alley_ruins"
      };
    case "command-signal-ready":
      return {
        state: makeCommandSignalReadyState(),
        activePanel: "expedition_gate",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-workshop-no-steam":
      return {
        state: makeInterlockWorkshopNoSteamState(),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-workshop-steam-available":
      return {
        state: makeInterlockSteamAvailableState(),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-pumphouse-tradeoff":
      return {
        state: makeInterlockTradeoffState(),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-equip-none":
    case "interlock-equip-before":
      return {
        state: makeInterlockTradeoffState(),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-equip-mid":
      return {
        state: equipGearwellItem(makeInterlockTradeoffState(), 4),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-equip-max":
    case "interlock-equip-after":
      return {
        state: equipGearwellItem(makeInterlockTradeoffState(), 6),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-gauges":
      return {
        state: equipGearwellItem(makeInterlockSteamAvailableState(), 2),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-soft-cap-bridge":
      return {
        state: applySoftCapBridgeQaOverrides(
          makeInterlockSoftCapBridgeState(readQaLightAmount(52_400_000))
        ),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "interlock-soft-cap-wall":
      return {
        state: makeInterlockSoftCapBridgeState(LIGHT_SOFT_STORAGE_LIMIT),
        activePanel: "workshop",
        selectedRoute: "market_alley_ruins"
      };
    case "b3-followup-greenhouse-softcap":
      return {
        state: makeB3FollowupSoftCapRateState(),
        activePanel: "greenhouse",
        selectedRoute: "market_alley_ruins"
      };
    case "b3-followup-memory-primer-softcap":
      return {
        state: makeB3FollowupMemoryPrimerSoftCapState(),
        activePanel: "prestige",
        selectedRoute: "market_alley_ruins"
      };
    case "first-route-return":
      return {
        state: makeFirstRouteReturnState(),
        activePanel: "expedition_gate",
        selectedRoute: "flooded_server_farm"
      };
    case "first-project-ready":
      return {
        state: makeFirstProjectReadyState(),
        activePanel: "project_board"
      };
    case "first-project-ready-board":
      return {
        state: makeFirstProjectReadyBoardState(),
        activePanel: "project_board"
      };
    case "first-project-built":
      return {
        state: makeFirstProjectBuiltState(),
        activePanel: "project_board"
      };
    case "first-major-ready":
      return {
        state: makeFirstMajorReadyState(),
        activePanel: "prestige",
        selectedRoute: "old_arcology_door"
      };
    case "post-prestige":
      return {
        state: makePostPrestigeState(),
        activePanel: "prestige"
      };
    case "signal-archive":
      return {
        state: makeSignalArchiveTargetState(),
        activePanel: "prestige"
      };
    case "rainline-condition":
      return {
        state: makeRainlineConditionState(),
        activePanel: "prestige",
        selectedRoute: "neon_drain_switchyard"
      };
    case "watershed-ready":
      return {
        state: makeWatershedReadyState(),
        activePanel: "prestige"
      };
    case "first-route-picker":
      return {
        state: makeFirstRoutePickerState(),
        activePanel: "atlas"
      };
    case "visual-reveal-cards":
      return {
        state: makeVisualRevealCardsState(),
        activePanel: "expedition_gate",
        selectedRoute: "signal_lantern_causeway"
      };
    case "visual-companion-habitat":
      return {
        state: makeVisualRevealCardsState(),
        activePanel: "greenhouse"
      };
    case "visual-evidence-ledger":
      return {
        state: makeVisualEvidenceLedgerState(),
        activePanel: "atlas",
        selectedRoute: "signal_lantern_causeway"
      };
    default:
      return null;
  }
}

export function getDevHubScreenshotParamsFromLocation():
  | DevHubScreenshotParams
  | null {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  const zoneId = params.get("qaHubZone");
  const plateState = params.get("qaHubState");
  if (!isHubZoneId(zoneId) || !isHubZonePlateState(plateState)) {
    return null;
  }

  return {
    zoneId,
    plateState,
    reducedMotion:
      plateState === "reduced-motion" || params.get("qaReducedMotion") === "1"
  };
}

function makeFirstRouteReturnState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...markOnboardingDone(base),
    resources: withResources(base.resources, {
      biomass: 700,
      parts: 12,
      supplies: 0,
      scrap: 28,
      routeData: 1
    }),
    discoveries: ["market_alley_ruins"],
    prestige: {
      ...base.prestige,
      currentRunRouteCompletions: withRouteCompletions({
        market_alley_ruins: 1
      }),
      lifetimeRouteCompletions: withRouteCompletions({
        market_alley_ruins: 1
      })
    },
    notifications: [
      "Crew returned from Market Alley Ruins: +8 scrap. Miri stamps the map before anyone can call it luck.",
      "First clear of Market Alley Ruins: +20 scrap, +1 route data.",
      "Recovered intel: Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, chase Skylights while Flooded Server Farm offers richer salvage."
    ]
  };
}

function makeCommandFreshGrowState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...base,
    buildings: {
      ...base.buildings,
      greenhouse: {
        ...base.buildings.greenhouse,
        visited: true,
        quickbarAvailable: true
      }
    }
  };
}

function makeCommandConvertReadyState(): GameState {
  const base = markOnboardingDone(createInitialGameState(0));
  return {
    ...base,
    resources: withResources(base.resources, {
      biomass: 360,
      parts: 0,
      supplies: 0
    })
  };
}

function makeCommandPackReadyState(): GameState {
  const base = makeCommandConvertReadyState();
  return {
    ...base,
    resources: withResources(base.resources, {
      biomass: 240,
      parts: 3,
      supplies: 0
    })
  };
}

function makeCommandDispatchReadyState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...markOnboardingDone(base),
    resources: withResources(base.resources, {
      biomass: 360,
      parts: 3,
      supplies: 1
    })
  };
}

function makeCommandRouteInProgressState(): GameState {
  const dispatched = startExpedition(
    makeCommandDispatchReadyState(),
    "market_alley_ruins"
  );
  const elapsedMs = 1000;
  return {
    ...dispatched,
    totalElapsedMs: dispatched.expedition.startedAtMs + elapsedMs,
    expedition: {
      ...dispatched.expedition,
      remainingMs: Math.max(1, dispatched.expedition.durationMs - elapsedMs)
    }
  };
}

function makeCommandSignalReadyState(): GameState {
  const afterReturn = makeFirstProjectReadyBoardState();
  const dispatched = startExpedition(
    {
      ...afterReturn,
      resources: withResources(afterReturn.resources, {
        supplies: 1
      })
    },
    "market_alley_ruins"
  );
  return advanceGame(dispatched, 8_000);
}

function makeInterlockWorkshopNoSteamState(): GameState {
  const base = markOnboardingDone(createInitialGameState(0));
  return {
    ...base,
    resources: withResources(base.resources, {
      biomass: 120,
      parts: 0,
      supplies: 1,
      steam: 0
    })
  };
}

function makeInterlockSteamAvailableState(): GameState {
  const base = makeInterlockWorkshopNoSteamState();
  const start = {
    ...base,
    resources: withResources(base.resources, {
      biomass: 180,
      supplies: 2
    })
  };
  const dispatched = startExpedition(start, "market_alley_ruins");
  const returned = advanceGame(dispatched, dispatched.expedition.durationMs);
  return {
    ...returned,
    resources: withResources(returned.resources, {
      biomass: 180,
      parts: 0
    })
  };
}

function makeInterlockTradeoffState(): GameState {
  const base = markOnboardingDone(createInitialGameState(0));
  return {
    ...base,
    resources: withResources(base.resources, {
      biomass: 240,
      parts: 0,
      supplies: 3,
      steam: 5
    }),
    works: {
      ...base.works,
      surfaces: {
        ...base.works.surfaces,
        pumphouse: { unlocked: true }
      },
      pumphouse: {
        ...base.works.pumphouse,
        unlocked: true,
        lastPressureSource: "Route return: market_alley_ruins"
      }
    }
  };
}

function makeInterlockSoftCapBridgeState(
  rawLightAmount = 52_400_000
): GameState {
  const base = equipGearwellItem(makeInterlockTradeoffState(), 2);
  return {
    ...base,
    resources: withResources(base.resources, {
      biomass: rawLightAmount,
      steam: 5
    })
  };
}

function makeB3FollowupMemoryPrimerSoftCapState(): GameState {
  const base = makeB3FollowupSoftCapRateState(makePostPrestigeState());
  return {
    ...base,
    resources: withResources(base.resources, {
      routeMemory: 5
    }),
    prestige: {
      ...base.prestige,
      runs: 1,
      memoryPrimer: {
        purchasedUpgradeIds: []
      }
    }
  };
}

function makeB3FollowupSoftCapRateState(
  base = markOnboardingDone(createInitialGameState(0))
): GameState {
  return {
    ...base,
    resources: withResources(base.resources, {
      biomass: 200_000_000
    }),
    upgrades: {
      ...base.upgrades,
      better_grow_lights: 100
    }
  };
}

function makeFirstProjectReadyState(): GameState {
  const afterReturn = makeFirstRouteReturnState();
  return {
    ...afterReturn,
    resources: withResources(afterReturn.resources, {
      biomass: 700,
      scrap: 58,
      routeData: 3,
      blueprints: 1
    }),
    discoveries: ["market_alley_ruins", "flooded_server_farm"],
    prestige: {
      ...afterReturn.prestige,
      currentRunRouteCompletions: withRouteCompletions({
        market_alley_ruins: 1,
        flooded_server_farm: 1
      }),
      lifetimeRouteCompletions: withRouteCompletions({
        market_alley_ruins: 1,
        flooded_server_farm: 1
      })
    },
    notifications: [
      "Crew returned from Flooded Server Farm: +46 scrap, +4 route data, +1 blueprint. Miri stamps the map before anyone can call it luck.",
      "First clear of Flooded Server Farm: +10 scrap, +2 route data, +1 blueprint.",
      "Recovered intel: Server tank labels connect the farm to Canal Relay Rooftops; next, use that rooftop route to trace the switchyard grid."
    ]
  };
}

function makeFirstProjectReadyBoardState(): GameState {
  const ready = makeFirstProjectReadyState();
  return {
    ...ready,
    notifications: stripRouteReturnNotifications(ready.notifications)
  };
}

function makeFirstProjectBuiltState(): GameState {
  const built = completeVillageProject(
    makeFirstProjectReadyState(),
    "patch-glowhouse-skylights"
  );
  return {
    ...built,
    notifications: stripRouteReturnNotifications(built.notifications)
  };
}

function makeFirstMajorReadyState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...markOnboardingDone(base),
    resources: withResources(base.resources, {
      biomass: 5000,
      parts: 500,
      supplies: 100,
      scrap: 400,
      routeData: 120,
      blueprints: 6
    }),
    discoveries: [
      "market_alley_ruins",
      "flooded_server_farm",
      "canal_relay_rooftops",
      "neon_drain_switchyard",
      "old_arcology_door"
    ],
    villageProjects: {
      completedProjectIds: [
        "patch-glowhouse-skylights",
        "rig-lantern-gate-beacon",
        "map-the-switchyard"
      ]
    },
    prestige: {
      ...base.prestige,
      currentRunBlueprints: 6,
      currentRunRouteCompletions: withRouteCompletions({
        market_alley_ruins: 1,
        flooded_server_farm: 1,
        canal_relay_rooftops: 1,
        neon_drain_switchyard: 1,
        old_arcology_door: 6
      }),
      lifetimeRouteCompletions: withRouteCompletions({
        market_alley_ruins: 1,
        flooded_server_farm: 1,
        canal_relay_rooftops: 1,
        neon_drain_switchyard: 3,
        old_arcology_door: 6
      })
    },
    notifications: [
      "QA fixture: first Major Expedition is ready through Old Arcology Door."
    ]
  };
}

function makePostPrestigeState(): GameState {
  return completeMajorExpedition(makeFirstMajorReadyState());
}

function makeSignalArchiveTargetState(): GameState {
  const postPrestige = makePostPrestigeState();
  return {
    ...postPrestige,
    resources: withResources(postPrestige.resources, {
      routeMemory: 8,
      routeData: 80,
      blueprints: 8
    }),
    prestige: {
      ...postPrestige.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: [...MEMORY_PRIMER_ORDER]
      }
    }
  };
}

function makeRainlineConditionState(): GameState {
  let state = makeSignalArchiveTargetState();
  state = purchaseSignalArchiveRecord(state, "rainline_markers");
  state = purchaseSignalArchiveRecord(state, "dry_map_index");
  state = purchaseSignalArchiveRecord(state, "gate_timing_notes");
  state = purchaseSignalArchiveRecord(state, "switchyard_records");
  return state;
}

function makeWatershedReadyState(): GameState {
  const postPrestige = makePostPrestigeState();
  return {
    ...postPrestige,
    prestige: {
      ...postPrestige.prestige,
      runs: 10,
      watershed: {
        ...postPrestige.prestige.watershed,
        majorExpeditionsThisGeneration: 10
      }
    },
    notifications: ["QA fixture: Watershed Ceremony is ready."]
  };
}

function makeFirstRoutePickerState(): GameState {
  const watershedReady = makeWatershedReadyState();
  return {
    ...watershedReady,
    world: {
      ...watershedReady.world,
      firstRouteId: null
    },
    prestige: {
      ...watershedReady.prestige,
      watershed: {
        ...watershedReady.prestige.watershed,
        generation: 1
      }
    },
    notifications: ["QA fixture: first route choice is available in Atlas."]
  };
}

function makeVisualRevealCardsState(): GameState {
  const base = makeFirstRouteReturnState();
  const drop: DropInstance = {
    instanceId: 1,
    defId: "drop.lantern_bead",
    rolledRarity: "legendary",
    rolledModifierValue: 8,
    refinementLevel: 0,
    acquiredAt: base.totalElapsedMs,
    acquiredRoute: "signal_lantern_causeway"
  };
  const blankIconDrop: DropInstance = {
    instanceId: 2,
    defId: "drop.mossglass",
    rolledRarity: "rare",
    rolledModifierValue: 6,
    refinementLevel: 0,
    acquiredAt: base.totalElapsedMs + 1,
    acquiredRoute: "signal_lantern_causeway"
  };
  const companion: CompanionInstance = {
    instanceId: 1,
    defId: "companion.rowan_sprout",
    bondXp: 0,
    bondLevel: 0,
    discoveredAt: base.totalElapsedMs,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };

  return {
    ...base,
    discoveries: [
      "market_alley_ruins",
      "flooded_server_farm",
      "signal_lantern_causeway"
    ],
    drops: {
      ...base.drops,
      unlocked: true,
      inventory: [drop, blankIconDrop],
      discoveredDefs: [drop.defId, blankIconDrop.defId],
      nextInstanceId: 3,
      locker: {
        ...base.drops.locker,
        selectedInstanceId: drop.instanceId,
        lastRevealInstanceId: drop.instanceId
      }
    },
    companions: {
      ...base.companions,
      unlocked: true,
      inventory: [companion],
      discoveredDefs: [companion.defId],
      displayed: [companion.instanceId, null, null],
      nextInstanceId: 2,
      ui: {
        ...base.companions.ui,
        selectedInstanceId: companion.instanceId,
        lastRevealInstanceId: companion.instanceId
      }
    },
    notifications: ["QA fixture: visual reveal card smoke surface is ready."]
  };
}

function makeVisualEvidenceLedgerState(): GameState {
  const base = makeVisualRevealCardsState();
  return {
    ...base,
    discoveries: [
      "market_alley_ruins",
      "flooded_server_farm",
      "canal_relay_rooftops",
      "neon_drain_switchyard",
      "old_arcology_door",
      "signal_lantern_causeway"
    ],
    worldEvidence: {
      ...base.worldEvidence,
      acknowledgedEvidenceIds: [
        "evidence.market_alley_terraces",
        "evidence.server_farm_dome"
      ],
      acknowledgedPostcardIds: [
        "destination_postcard_market_alley_terraces"
      ],
      featuredPostcardId: "destination_postcard_server_farm_dome",
      lastRevealPostcardId: "destination_postcard_signal_lantern_causeway"
    },
    prestige: {
      ...base.prestige,
      lifetimeRouteCompletions: withRouteCompletions({
        market_alley_ruins: 2,
        flooded_server_farm: 2,
        canal_relay_rooftops: 1,
        neon_drain_switchyard: 1,
        old_arcology_door: 1,
        signal_lantern_causeway: 1
      }),
      watershed: {
        ...base.prestige.watershed,
        generation: 1,
        lifetimeMarks: 1,
        sealLevels: {
          ...base.prestige.watershed.sealLevels,
          rows_under_glass: 1
        }
      }
    },
    notifications: ["QA fixture: visual Atlas Evidence Ledger is ready."]
  };
}

function markOnboardingDone(state: GameState): GameState {
  return {
    ...state,
    onboarding: {
      ...state.onboarding,
      firstActionAt: {
        greenhouse: 1,
        workshop: 1,
        expedition_gate: 1,
        project_board: 1
      },
      viewedPanelIds: [
        "greenhouse",
        "workshop",
        "expedition_gate",
        "project_board"
      ]
    },
    buildings: Object.fromEntries(
      Object.entries(state.buildings).map(([buildingId, building]) => [
        buildingId,
        {
          ...building,
          visited: true,
          quickbarAvailable: true
        }
      ])
    ) as GameState["buildings"]
  };
}

function withResources(
  resources: ResourceBag,
  patch: Partial<ResourceBag>
): ResourceBag {
  return {
    ...resources,
    ...patch
  };
}

function withRouteCompletions(
  patch: Partial<RouteCompletionState>
): RouteCompletionState {
  return Object.fromEntries(
    ROUTE_ORDER.map((routeId) => [routeId, patch[routeId] ?? 0])
  ) as RouteCompletionState;
}

function readQaLightAmount(fallback: number): number {
  if (typeof window === "undefined") return fallback;
  const raw = new URLSearchParams(window.location.search).get("qaLight");
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0
    ? Math.min(value, LIGHT_SOFT_STORAGE_LIMIT)
    : fallback;
}

function applySoftCapBridgeQaOverrides(state: GameState): GameState {
  return applyQaPumphouseBranchOverride(applyQaRigOverride(state));
}

function applyQaRigOverride(state: GameState): GameState {
  if (typeof window === "undefined") return state;
  const raw = new URLSearchParams(window.location.search).get("qaRig");
  if (!raw) return state;
  if (raw === "none") {
    return {
      ...state,
      gearwellEquipment: {
        ...state.gearwellEquipment,
        equipped: {
          ...state.gearwellEquipment.equipped,
          workshop_rig: null
        }
      }
    };
  }
  const instanceId = Number(raw);
  return Number.isInteger(instanceId) && instanceId > 0
    ? equipGearwellItem(state, instanceId)
    : state;
}

function applyQaPumphouseBranchOverride(state: GameState): GameState {
  if (typeof window === "undefined") return state;
  const branch = new URLSearchParams(window.location.search).get("qaPumphouse");
  if (branch === "valve") return upgradePumphouseValve(state);
  if (branch === "press") return pressureAssistBiomassToParts(state, 1);
  return state;
}

function stripRouteReturnNotifications(notifications: string[]): string[] {
  return notifications.filter(
    (notification) =>
      !notification.startsWith("Crew returned from ") &&
      !notification.startsWith("First clear of ") &&
      !notification.startsWith("Recovered intel:")
  );
}

function isHubZoneId(value: string | null): value is HubZoneId {
  return HUB_ZONE_IDS.includes(value as HubZoneId);
}

function isHubZonePlateState(
  value: string | null
): value is HubZonePlateState {
  return HUB_ZONE_PLATE_STATES.includes(value as HubZonePlateState);
}
