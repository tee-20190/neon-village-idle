import { describe, expect, it, vi } from "vitest";
import {
  completeMajorExpedition,
  completeWatershed,
  createEmptyRouteCompletions,
  createInitialCompanionsState,
  createInitialDropsState,
  createInitialGearwellEquipmentState,
  createInitialGameState,
  createInitialWorldEvidenceState,
  getRouteIntelStatus,
  getWatershedReadiness,
  startExpedition
} from "./core";
import { PRESTIGE_REQUIREMENTS, SAVE_VERSION, WATERSHED_CONFIG } from "./balance";
import { RESOURCE_HARD_CAPS, RESOURCE_STORAGE_LIMITS } from "./finiteCap";
import { getRoutineRowDescriptors } from "./automation";
import { deserializeGame, serializeGame } from "./save";
import { SUPPORTED_SAVE_VERSIONS } from "./saveVersion";
import { createInitialWorksState } from "./works";
import { createInitialWatershedSealLevels } from "./state";
import type {
  AchievementId,
  AutomationState,
  CompanionInstance,
  DropInstance,
  GameState,
  RainlineConditionId,
  RouteId,
  RouteMemoryUpgradeId,
  SignalArchiveRecordId,
  VillageProjectId
} from "./types";

describe("save and migration contracts", () => {
  it("uses save version 27 for the Charge interlock proof", () => {
    expect(SAVE_VERSION).toBe(27);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(19);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(20);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(21);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(22);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(23);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(24);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(25);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(26);
    expect(SUPPORTED_SAVE_VERSIONS).toContain(27);
  });

  it("starts fresh games with zero Charge and a banked Charge plan", () => {
    const fresh = createInitialGameState(1_000);

    expect(fresh.resources.charge).toBe(0);
    expect(fresh.chargePlan.spendMode).toBe("bank");
  });

  it("creates initial world ascension state", () => {
    expect(createInitialGameState(1_000).world).toEqual({
      worldTier: 0,
      currentVillageId: "rainline-commons",
      firstRouteId: null
    });
  });

  it("migrates v18 saves into current drops, companions, achievements, and evidence defaults", () => {
    const {
      achievements: _achievements,
      companions: _companions,
      drops: _drops,
      gearwellEquipment: _gearwellEquipment,
      works: _works,
      sisterScenesSeen: _sisterScenesSeen,
      worldEvidence: _worldEvidence,
      ...legacyState
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 18,
      lastSavedAt: 1_000,
      state: {
        ...legacyState,
        version: 18
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.achievements).toEqual({ unlockedIds: [] });
    expect(loaded.drops).toEqual(createInitialDropsState());
    expect(loaded.companions).toEqual(createInitialCompanionsState());
    expect(loaded.gearwellEquipment).toEqual(createInitialGearwellEquipmentState());
    expect(loaded.works).toEqual(createInitialWorksState());
    expect(loaded.resources.steam).toBe(0);
    expect(loaded.worldEvidence).toEqual(createInitialWorldEvidenceState());
    expect(loaded.sisterScenesSeen).toEqual([]);
  });

  it("migrates a synthesized v24 save into current Pumphouse defaults", () => {
    const {
      works: _works,
      ...v24State
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 24,
      lastSavedAt: 1_000,
      state: {
        ...v24State,
        version: 24,
        resources: {
          ...v24State.resources,
          steam: undefined
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources.steam).toBe(0);
    expect(loaded.works).toEqual(createInitialWorksState());
  });

  it("migrates v24 saves into v25 without losing the pre-Steam resource set", () => {
    const {
      works: _works,
      ...v24State
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 24,
      lastSavedAt: 1_000,
      state: {
        ...v24State,
        version: 24,
        resources: {
          ...v24State.resources,
          biomass: 12_345,
          parts: 123,
          supplies: 45,
          scrap: 6_789,
          routeData: 321,
          blueprints: 12,
          routeMemory: 34,
          steam: undefined
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources).toMatchObject({
      biomass: 12_345,
      parts: 123,
      supplies: 45,
      scrap: 6_789,
      routeData: 321,
      blueprints: 12,
      routeMemory: 34,
      steam: 0
    });
  });

  it("forward-reads legacy v25 Pumphouse totalSteamSpent as lifetimeSteamSpent", () => {
    const base = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 25,
      lastSavedAt: 1_000,
      state: {
        ...base,
        version: 25,
        works: {
          ...base.works,
          pumphouse: {
            unlocked: true,
            pressureValveLevel: 2,
            totalSteamSpent: 7,
            lastPressureSource: "legacy fixture"
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);
    const serialized = serializeGame(loaded, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.works.pumphouse.lifetimeSteamSpent).toBe(7);
    expect(loaded.works.pumphouse.pressureValveLevel).toBe(2);
    expect(serialized).toContain("lifetimeSteamSpent");
    expect(serialized).not.toContain("totalSteamSpent");
  });

  it("migrates v25 saves through the soft-cap bridge without adding soft-cap payload", () => {
    const base = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 25,
      lastSavedAt: 1_000,
      state: {
        ...base,
        version: 25,
        resources: {
          ...base.resources,
          biomass: RESOURCE_HARD_CAPS.biomass + 2_400_000
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);
    const serialized = serializeGame(loaded, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources.biomass).toBe(52_400_000);
    expect(loaded.resources.charge).toBe(0);
    expect(serialized).not.toContain("softCap");
  });

  it("migrates v26 saves into v27 with deterministic Charge defaults", () => {
    const base = createInitialGameState(1_000);
    const { chargePlan: _chargePlan, ...v26State } = base;
    const { charge: _charge, ...v26Resources } = base.resources;
    const raw = JSON.stringify({
      version: 26,
      lastSavedAt: 1_000,
      state: {
        ...v26State,
        version: 26,
        resources: {
          ...v26Resources,
          biomass: 200_000_000
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources.charge).toBe(0);
    expect(loaded.chargePlan.spendMode).toBe("bank");
  });

  it("round-trips positive Charge and the bank-vs-spend plan", () => {
    const initial = createInitialGameState(1_000);
    const state = {
      ...initial,
      resources: {
        ...initial.resources,
        charge: 42
      },
      chargePlan: {
        spendMode: "route_memory_catalyst" as const
      }
    };

    const loaded = deserializeGame(serializeGame(state, 2_000), 2_000);

    expect(loaded.resources.charge).toBe(42);
    expect(loaded.chargePlan.spendMode).toBe("route_memory_catalyst");
  });

  it("keeps Charge stable across simulated session breaks", () => {
    const initial = createInitialGameState(1_000);
    const state = {
      ...initial,
      resources: {
        ...initial.resources,
        charge: 17
      },
      chargePlan: {
        spendMode: "route_memory_catalyst" as const
      }
    };

    const firstLoad = deserializeGame(serializeGame(state, 2_000), 4_000);
    const secondLoad = deserializeGame(
      serializeGame(firstLoad, 5_000),
      9_000
    );

    expect(firstLoad.resources.charge).toBe(17);
    expect(secondLoad.resources.charge).toBe(17);
    expect(secondLoad.chargePlan.spendMode).toBe("route_memory_catalyst");
  });

  it("migrates a synthesized v20 save into current companion and evidence defaults", () => {
    const {
      companions: _companions,
      sisterScenesSeen: _sisterScenesSeen,
      worldEvidence: _worldEvidence,
      ...v20State
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 20,
      lastSavedAt: 1_000,
      state: {
        ...v20State,
        version: 20
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.companions).toEqual(createInitialCompanionsState());
    expect(loaded.worldEvidence).toEqual(createInitialWorldEvidenceState());
    expect(loaded.sisterScenesSeen).toEqual([]);
  });

  it("migrates a synthesized v21 save into current evidence and normalizes instance ids", () => {
    const drop = makeDrop(1, "drop.silt_glass");
    const companion = makeCompanion(1, "companion.rowan_sprout");
    const {
      sisterScenesSeen: _sisterScenesSeen,
      worldEvidence: _worldEvidence,
      ...v21State
    } = createInitialGameState(1_000);
    const routeCompletions = createEmptyRouteCompletions();
    routeCompletions.market_alley_ruins = 2;
    routeCompletions.flooded_server_farm = 1;
    const raw = JSON.stringify({
      version: 21,
      lastSavedAt: 1_000,
      state: {
        ...v21State,
        version: 21,
        drops: {
          ...createInitialDropsState(),
          inventory: [drop],
          equipped: { lens: 999, kit: 1, charm: null },
          discoveredDefs: ["drop.silt_glass"],
          nextInstanceId: 2
        },
        companions: {
          ...createInitialCompanionsState(),
          inventory: [companion],
          discoveredDefs: ["companion.rowan_sprout"],
          displayed: [1, 999, 1],
          nextInstanceId: 2
        },
        prestige: {
          ...v21State.prestige,
          lifetimeRouteCompletions: routeCompletions,
          watershed: {
            ...v21State.prestige.watershed,
            generation: 1,
            lifetimeMarks: 1
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.worldEvidence).toEqual({
      discoveredEvidenceIds: [
        "evidence.market_alley_terraces",
        "evidence.server_farm_dome",
        "evidence.greenline_locked_preview"
      ],
      acknowledgedEvidenceIds: [],
      discoveredPostcardIds: [
        "destination_postcard_market_alley_terraces",
        "destination_postcard_server_farm_dome",
        "atlas_tier_1_greenline_postcard"
      ],
      acknowledgedPostcardIds: [],
      featuredPostcardId: null,
      lastRevealPostcardId: null
    });
    expect(loaded.sisterScenesSeen).toEqual([]);
    expect(loaded.drops.equipped).toEqual({ lens: null, kit: 1, charm: null });
    expect(loaded.companions.displayed).toEqual([1, null, null]);
  });

  it("round-trips current world, achievement, drops, companions, and evidence state through save/load", () => {
    const drop = makeDrop(1, "drop.silt_glass");
    const companion = makeCompanion(1, "companion.rowan_sprout");
    const state: GameState = {
      ...createInitialGameState(1_000),
      drops: {
        ...createInitialDropsState(),
        inventory: [drop],
        equipped: {
          lens: 1,
          kit: null,
          charm: null
        },
        pity: {
          routeReturnsSinceRare: 3,
          nextGuaranteedRareAt: 20,
          unlockGuaranteeFired: true
        },
        discoveredDefs: ["drop.silt_glass"],
        unlocked: true,
        nextInstanceId: 2,
        locker: {
          selectedInstanceId: 1,
          acknowledgedInstanceIds: [1],
          lastRevealInstanceId: 1
        }
      },
      companions: {
        ...createInitialCompanionsState(),
        unlocked: true,
        inventory: [companion],
        discoveredDefs: ["companion.rowan_sprout"],
        displayed: [1, null, null] as [number | null, number | null, number | null],
        nextInstanceId: 2,
        discovery: {
          routeReturnsSinceDiscovery: 2,
          unlockGuaranteeFired: true
        },
        bond: {
          windowStartedAtMs: 1_000,
          progressThisWindow: 45
        },
        codex: {
          claimedTierIds: ["tier_25" as const]
        }
      },
      world: {
        worldTier: 0,
        currentVillageId: "rainline-commons" as const,
        firstRouteId: "market_alley_ruins" as RouteId
      },
      worldEvidence: {
        discoveredEvidenceIds: ["evidence.market_alley_terraces"],
        acknowledgedEvidenceIds: ["evidence.market_alley_terraces"],
        discoveredPostcardIds: ["destination_postcard_market_alley_terraces"],
        acknowledgedPostcardIds: ["destination_postcard_market_alley_terraces"],
        featuredPostcardId: "destination_postcard_market_alley_terraces",
        lastRevealPostcardId: "destination_postcard_market_alley_terraces"
      },
      sisterScenesSeen: ["sister.dock_first_watershed" as const]
    };

    const loaded = deserializeGame(serializeGame(state, 2_000), 2_000);

    expect(loaded.world).toEqual(state.world);
    expect(loaded.drops).toEqual(state.drops);
    expect(loaded.companions).toEqual(state.companions);
    expect(loaded.worldEvidence).toEqual(state.worldEvidence);
    expect(loaded.sisterScenesSeen).toEqual(state.sisterScenesSeen);
  });

  it("normalizes malformed Sister scene ids without bumping save version", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        sisterScenesSeen: [
          "sister.dock_first_watershed",
          "missing.sister_scene",
          "sister.dock_first_watershed",
          "sister.greenline_warning"
        ]
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.sisterScenesSeen).toEqual([
      "sister.dock_first_watershed",
      "sister.greenline_warning"
    ]);
  });

  it("normalizes old active expeditions with default Signal Crew state", () => {
    const routeCompletions = createEmptyRouteCompletions();
    routeCompletions.market_alley_ruins = 1;
    const ready = {
      ...createInitialGameState(1_000),
      resources: {
        ...createInitialGameState(1_000).resources,
        supplies: 1
      },
      prestige: {
        ...createInitialGameState(1_000).prestige,
        currentRunRouteCompletions: routeCompletions,
        lifetimeRouteCompletions: routeCompletions
      }
    };
    const active = startExpedition(ready, "market_alley_ruins");
    const { signal: _signal, ...legacyExpedition } = active.expedition;
    const raw = JSON.stringify({
      version: 22,
      lastSavedAt: 1_000,
      state: {
        ...active,
        version: 22,
        expedition: legacyExpedition
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.expedition.signal).toEqual({
      checksThisRoute: 0,
      bonusMsApplied: 0,
      lastCheckedAtMs: 0,
      nextReadyAtMs: active.expedition.startedAtMs + 8_000
    });
  });

  it("normalizes malformed companion displayed instance ids", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        companions: {
          ...createInitialCompanionsState(),
          unlocked: true,
          inventory: [
            makeCompanion(1, "companion.rowan_sprout"),
            makeCompanion(2, "companion.dock_mote")
          ],
          discoveredDefs: [
            "companion.rowan_sprout",
            "companion.dock_mote",
            "missing.companion"
          ],
          displayed: [1, 1, 999],
          nextInstanceId: 3,
          codex: {
            claimedTierIds: ["tier_25", "bad_tier"]
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.companions.displayed).toEqual([1, null, null]);
    expect(loaded.companions.discoveredDefs).toEqual([
      "companion.rowan_sprout",
      "companion.dock_mote"
    ]);
    expect(loaded.companions.codex.claimedTierIds).toEqual(["tier_25"]);
  });

  it("drops unknown companion definitions from saves with one warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        companions: {
          ...createInitialCompanionsState(),
          unlocked: true,
          inventory: [makeCompanion(1, "missing.companion")],
          discoveredDefs: ["missing.companion"],
          displayed: [1, null, null],
          nextInstanceId: 2
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.companions.inventory).toEqual([]);
    expect(loaded.companions.displayed).toEqual([null, null, null]);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("defaults missing v21 companion UI state safely", () => {
    const companion = makeCompanion(1, "companion.rowan_sprout");
    const { ui: _ui, ...companionsWithoutUi } = {
      ...createInitialCompanionsState(),
      unlocked: true,
      inventory: [companion],
      discoveredDefs: ["companion.rowan_sprout"],
      displayed: [1, null, null] as [number | null, number | null, number | null],
      nextInstanceId: 2
    };
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        companions: companionsWithoutUi
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.companions.ui).toEqual({
      selectedInstanceId: null,
      acknowledgedInstanceIds: [],
      lastRevealInstanceId: null,
      selectedHabitat: "all"
    });
  });

  it("normalizes malformed companion UI instance ids", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        companions: {
          ...createInitialCompanionsState(),
          unlocked: true,
          inventory: [
            makeCompanion(1, "companion.rowan_sprout"),
            makeCompanion(2, "companion.dock_mote")
          ],
          discoveredDefs: ["companion.rowan_sprout", "companion.dock_mote"],
          displayed: [1, 2, null],
          nextInstanceId: 3,
          ui: {
            selectedInstanceId: 999,
            acknowledgedInstanceIds: [1, 999, 2, 2],
            lastRevealInstanceId: 2,
            selectedHabitat: "bad-habitat"
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.companions.ui).toEqual({
      selectedInstanceId: null,
      acknowledgedInstanceIds: [1, 2],
      lastRevealInstanceId: 2,
      selectedHabitat: "all"
    });
  });

  it("defaults missing v20 drop locker state safely", () => {
    const drop = makeDrop(1, "drop.silt_glass");
    const { locker: _locker, ...dropsWithoutLocker } = {
      ...createInitialDropsState(),
      inventory: [drop],
      discoveredDefs: ["drop.silt_glass"],
      unlocked: true,
      nextInstanceId: 2
    };
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        drops: dropsWithoutLocker
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.drops.locker).toEqual({
      selectedInstanceId: null,
      acknowledgedInstanceIds: [],
      lastRevealInstanceId: null
    });
  });

  it("normalizes malformed drop locker instance ids", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        drops: {
          ...createInitialDropsState(),
          inventory: [
            makeDrop(1, "drop.silt_glass"),
            makeDrop(2, "drop.canal_spool")
          ],
          discoveredDefs: ["drop.silt_glass", "drop.canal_spool"],
          unlocked: true,
          nextInstanceId: 3,
          locker: {
            selectedInstanceId: 999,
            acknowledgedInstanceIds: [1, 1, "bad", 2, 999],
            lastRevealInstanceId: "2"
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.drops.locker).toEqual({
      selectedInstanceId: null,
      acknowledgedInstanceIds: [1, 2],
      lastRevealInstanceId: null
    });
  });

  it("normalizes legacy v20 starter drop ids into the canonical 0.15 roster", () => {
    const state = {
      ...createInitialGameState(1_000),
      drops: {
        ...createInitialDropsState(),
        inventory: [
          makeDrop(1, "silt_glass_lens"),
          makeDrop(2, "canal_memory_lens"),
          makeDrop(3, "canal_spool_kit"),
          makeDrop(4, "drain_hook_kit"),
          makeDrop(5, "pebble_knot_charm"),
          makeDrop(6, "lantern_receipt_charm")
        ],
        equipped: {
          lens: 1,
          kit: 3,
          charm: 6
        },
        pity: {
          routeReturnsSinceRare: 2,
          nextGuaranteedRareAt: 20,
          unlockGuaranteeFired: true
        },
        discoveredDefs: [
          "silt_glass_lens",
          "canal_memory_lens",
          "canal_spool_kit",
          "drain_hook_kit",
          "pebble_knot_charm",
          "lantern_receipt_charm"
        ],
        unlocked: true,
        nextInstanceId: 7
      }
    };

    const loaded = deserializeGame(serializeGame(state, 2_000), 2_000);

    expect(loaded.drops.inventory.map((drop) => drop.defId)).toEqual([
      "drop.silt_glass",
      "drop.silt_glass",
      "drop.canal_spool",
      "drop.drain_hook",
      "drop.pebble_knot",
      "drop.lantern_bead"
    ]);
    expect(loaded.drops.discoveredDefs).toEqual([
      "drop.silt_glass",
      "drop.canal_spool",
      "drop.drain_hook",
      "drop.pebble_knot",
      "drop.lantern_bead"
    ]);
    expect(loaded.drops.equipped).toEqual({
      lens: 1,
      kit: 3,
      charm: 6
    });
  });

  it("normalizes equipped drop ids that are absent from inventory", () => {
    const state = {
      ...createInitialGameState(1_000),
      drops: {
        ...createInitialDropsState(),
        equipped: {
          lens: 9999,
          kit: null,
          charm: null
        },
        unlocked: true
      }
    };

    const loaded = deserializeGame(serializeGame(state, 2_000), 2_000);

    expect(loaded.drops.equipped.lens).toBeNull();
  });

  it("drops unknown inventory definitions with a single warning on load", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        drops: {
          ...createInitialDropsState(),
          inventory: [makeDrop(1, "unknown_drop_def")],
          discoveredDefs: ["unknown_drop_def"],
          unlocked: "yes",
          pity: {
            routeReturnsSinceRare: 99,
            nextGuaranteedRareAt: 20,
            unlockGuaranteeFired: false
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.drops.inventory).toEqual([]);
    expect(loaded.drops.discoveredDefs).toEqual([]);
    expect(loaded.drops.unlocked).toBe(true);
    expect(loaded.drops.pity.routeReturnsSinceRare).toBe(25);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("persists the current hub zone through save/load", () => {
    const state = {
      ...createInitialGameState(1_000),
      currentZoneId: "project-board-archive" as const
    };

    const loaded = deserializeGame(serializeGame(state, 2_000), 2_000);

    expect(loaded.currentZoneId).toBe("project-board-archive");
  });

  it("defaults old saves without currentZoneId to commons-plaza", () => {
    const {
      currentZoneId: _currentZoneId,
      ...legacyState
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: legacyState
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.currentZoneId).toBe("commons-plaza");
  });

  it("prevents pre-Watershed saves from respawning at the Rainline Dock", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        currentZoneId: "rainline-dock"
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.currentZoneId).toBe("commons-plaza");
  });

  it("allows Rainline Dock respawn after first Watershed completion", () => {
    const state = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...state,
        currentZoneId: "rainline-dock",
        prestige: {
          ...state.prestige,
          watershed: {
            ...state.prestige.watershed,
            generation: 1,
            lifetimeMarks: 1
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.currentZoneId).toBe("rainline-dock");
  });

  it("normalizes malformed world ascension fields", () => {
    const state = {
      ...createInitialGameState(1_000),
      world: {
        worldTier: 99,
        currentVillageId: "nonexistent-village",
        firstRouteId: "fake-route-id-999"
      }
    };
    const raw = JSON.stringify({
      version: 18,
      lastSavedAt: 1_000,
      state
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.world).toEqual({
      worldTier: 0,
      currentVillageId: "rainline-commons",
      firstRouteId: null
    });
  });

  it("old-ish partial save without villageProjects or routeCompletions loads with safe defaults", () => {
    const {
      villageProjects: _villageProjects,
      prestige: _prestige,
      ...legacyState
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 8,
      lastSavedAt: 1_000,
      state: {
        ...legacyState,
        version: 8,
        prestige: {
          runs: 0,
          currentRunBlueprints: 0
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.villageProjects).toEqual({ completedProjectIds: [] });
    expect(loaded.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(loaded.prestige.lifetimeRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(loaded.prestige.memoryPrimer).toEqual({ purchasedUpgradeIds: [] });
    expect(loaded.prestige.watershed).toEqual({
      generation: 0,
      marks: 0,
      lifetimeMarks: 0,
      majorExpeditionsThisGeneration: 0,
      sealLevels: createInitialWatershedSealLevels(),
      lastCompletedAtMs: null
    });
    expect(loaded.prestige.signalArchive).toEqual({
      purchasedRecordIds: [],
      activeConditionId: null,
      completedConditionIds: []
    });
    expect(loaded.automation).toEqual({
      autoPressParts: false,
      autoPackSupplies: false,
      supplyTarget: 3,
      autoRepeatRouteId: null,
      routinesOnboardingDismissed: false
    });
    expect(loaded.achievements).toEqual({ unlockedIds: [] });
  });

  it("old saves without Watershed normalize cleanly without free marks", () => {
    const start = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 10,
      lastSavedAt: 1_000,
      state: {
        ...start,
        version: 10,
        prestige: {
          ...start.prestige,
          runs: 12,
          watershed: undefined
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.prestige.watershed.marks).toBe(0);
    expect(loaded.prestige.watershed.lifetimeMarks).toBe(0);
    expect(loaded.prestige.watershed.majorExpeditionsThisGeneration).toBe(9);
    expect(getWatershedReadiness(loaded).isReady).toBe(false);
  });

  it("save/load preserves Watershed marks and seal levels", () => {
    const state = {
      ...createInitialGameState(1_000),
      prestige: {
        ...createInitialGameState(1_000).prestige,
        watershed: {
          ...createInitialGameState(1_000).prestige.watershed,
          generation: 2,
          marks: 3,
          lifetimeMarks: 4,
          sealLevels: {
            ...createInitialWatershedSealLevels(),
            gate_afterimage: 2
          }
        }
      }
    };

    const loaded = deserializeGame(serializeGame(state, 5_000), 5_000);

    expect(loaded.prestige.watershed.generation).toBe(2);
    expect(loaded.prestige.watershed.marks).toBe(3);
    expect(loaded.prestige.watershed.lifetimeMarks).toBe(4);
    expect(loaded.prestige.watershed.sealLevels.gate_afterimage).toBe(2);
  });

  it("loads pre-Memory-Primer saves with resources intact and automation off", () => {
    const {
      automation: _automation,
      prestige: _prestige,
      ...legacyState
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 9,
      lastSavedAt: 1_000,
      state: {
        ...legacyState,
        version: 9,
        resources: {
          biomass: 42,
          parts: 17,
          supplies: 5,
          scrap: 13,
          routeData: 21,
          blueprints: 2
        },
        prestige: {
          runs: 1,
          currentRunBlueprints: 2,
          currentRunRouteCompletions: {
            ...createEmptyRouteCompletions(),
            market_alley_ruins: 3
          },
          lifetimeRouteCompletions: {
            ...createEmptyRouteCompletions(),
            market_alley_ruins: 8,
            old_arcology_door: 6
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources).toMatchObject({
      biomass: 42,
      parts: 17,
      supplies: 5,
      scrap: 13,
      routeData: 21,
      blueprints: 2,
      routeMemory: 0,
      steam: 0
    });
    expect(loaded.prestige.memoryPrimer).toEqual({ purchasedUpgradeIds: [] });
    expect(loaded.prestige.watershed).toEqual({
      generation: 0,
      marks: 0,
      lifetimeMarks: 0,
      majorExpeditionsThisGeneration: 1,
      sealLevels: createInitialWatershedSealLevels(),
      lastCompletedAtMs: null
    });
    expect(loaded.automation).toEqual({
      autoPressParts: false,
      autoPackSupplies: false,
      supplyTarget: 3,
      autoRepeatRouteId: null,
      routinesOnboardingDismissed: false
    });
    expect(loaded.prestige.lifetimeRouteCompletions).toMatchObject({
      market_alley_ruins: 8,
      old_arcology_door: 6
    });
  });

  it("save/load round trip preserves completed projects, route counts, and Memory Primer", () => {
    const completedProjectIds: VillageProjectId[] = [
      "patch-glowhouse-skylights",
      "rig-lantern-gate-beacon",
      "map-the-switchyard"
    ];
    const purchasedUpgradeIds = [
      "remembered_rows",
      "lantern_recall",
      "salvage_habits"
    ] as const;
    const purchasedRecordIds: SignalArchiveRecordId[] = [
      "rainline_markers",
      "dry_map_index",
      "gate_timing_notes",
      "switchyard_records",
      "condition_ledger",
      "ration_schedule",
      "floodplain_notches",
      "backup_beacon_protocol"
    ];
    const activeConditionId: RainlineConditionId = "flood_season";
    const completedConditionIds: RainlineConditionId[] = [
      "switchyard_blackout",
      "thin_supplies",
      "no_beacon_run"
    ];
    const unlockedIds: AchievementId[] = [
      "first_crew_home",
      "first_project_built",
      "first_major_expedition"
    ];
    const state = {
      ...createInitialGameState(1_000),
      resources: {
        ...createInitialGameState(1_000).resources,
        blueprints: 5,
        routeMemory: 2
      },
      automation: {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 4,
        autoRepeatRouteId: "market_alley_ruins" as RouteId,
        routinesOnboardingDismissed: true
      },
      achievements: {
        unlockedIds
      },
      villageProjects: { completedProjectIds },
      prestige: {
        ...createInitialGameState(1_000).prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 2,
          neon_drain_switchyard: 1
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 4,
          neon_drain_switchyard: 1
        },
        memoryPrimer: {
          purchasedUpgradeIds: [...purchasedUpgradeIds]
        },
        watershed: {
          generation: 1,
          marks: 1,
          lifetimeMarks: 3,
          majorExpeditionsThisGeneration: 4,
          sealLevels: {
            ...createInitialWatershedSealLevels(),
            rows_under_glass: 1,
            gate_afterimage: 1
          },
          lastCompletedAtMs: 4_000
        },
        signalArchive: {
          purchasedRecordIds,
          activeConditionId,
          completedConditionIds
        }
      }
    };

    const loaded = deserializeGame(serializeGame(state, 5_000), 5_000);

    expect(loaded.villageProjects.completedProjectIds).toEqual(
      completedProjectIds
    );
    expect(loaded.prestige.currentRunRouteCompletions).toEqual(
      state.prestige.currentRunRouteCompletions
    );
    expect(loaded.prestige.lifetimeRouteCompletions).toEqual(
      state.prestige.lifetimeRouteCompletions
    );
    expect(loaded.resources.blueprints).toBe(5);
    expect(loaded.resources.routeMemory).toBe(2);
    expect(loaded.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      "remembered_rows",
      "lantern_recall",
      "salvage_habits"
    ]);
    expect(loaded.prestige.watershed).toEqual({
      generation: 1,
      marks: 1,
      lifetimeMarks: 3,
      majorExpeditionsThisGeneration: 4,
      sealLevels: {
        ...createInitialWatershedSealLevels(),
        rows_under_glass: 1,
        gate_afterimage: 1
      },
      lastCompletedAtMs: 4_000
    });
    expect(loaded.prestige.signalArchive).toEqual({
      purchasedRecordIds,
      activeConditionId: "flood_season",
      completedConditionIds
    });
    expect(loaded.automation).toEqual({
      autoPressParts: true,
      autoPackSupplies: true,
      supplyTarget: 4,
      autoRepeatRouteId: "market_alley_ruins",
      routinesOnboardingDismissed: true
    });
    expect(loaded.achievements.unlockedIds).toEqual(unlockedIds);
    expect(getRouteIntelStatus(loaded, "market_alley_ruins").unlocked).toBe(
      true
    );
    expect(getRouteIntelStatus(loaded, "flooded_server_farm").unlocked).toBe(
      false
    );
  });

  it("warns when an old save version is migrated", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION - 1,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        version: SAVE_VERSION - 1
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.notifications).toContain(
      `Save v${SAVE_VERSION - 1} was migrated to v${SAVE_VERSION}.`
    );
  });

  it("loads unversioned legacy saves through migration defaults", () => {
    const {
      version: _version,
      buildings: _buildings,
      ...legacyState
    } = createInitialGameState(1_000);
    const {
      routeData: _routeData,
      ...legacyResources
    } = legacyState.resources;
    const raw = JSON.stringify({
      lastSavedAt: 1_000,
      state: {
        ...legacyState,
        resources: {
          ...legacyResources,
          data: 12
        },
        visitedBuildings: ["greenhouse"]
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources.routeData).toBe(12);
    expect(loaded.buildings.greenhouse.visited).toBe(true);
    expect(loaded.notifications).toContain(
      "Save had no version marker, so it was loaded through the current migration defaults."
    );
  });

  it("recovers from a corrupted non-object save payload", () => {
    const loaded = deserializeGame("null", 1_000);

    expect(loaded).toEqual(createInitialGameState(1_000));
  });

  it("warns but still loads best-effort when a save version is newer", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION + 1,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        version: SAVE_VERSION + 1,
        resources: {
          ...createInitialGameState(1_000).resources,
          biomass: 11
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources.biomass).toBe(11);
    expect(loaded.notifications).toContain(
      `Save v${SAVE_VERSION + 1} is newer than this build; loaded best-effort as v${SAVE_VERSION}.`
    );
  });

  it("round-trips high-but-valid resource values through save/load", () => {
    const initial = createInitialGameState(1_000);
    const highButValid = RESOURCE_HARD_CAPS.scrap - 1;
    const state = {
      ...initial,
      resources: {
        ...initial.resources,
        scrap: highButValid
      }
    };

    const raw = serializeGame(state, 2_000);
    const loaded = deserializeGame(raw, 2_000);

    expect(loaded.resources.scrap).toBe(highButValid);
  });

  it("loads pre-cap saves and clamps values above storage limits without throwing", () => {
    const initial = createInitialGameState(1_000);
    const legacyState = {
      ...initial,
      version: 10,
      resources: {
        ...initial.resources,
        biomass: RESOURCE_HARD_CAPS.biomass + 123,
        scrap: RESOURCE_HARD_CAPS.scrap + 456,
        routeMemory: RESOURCE_HARD_CAPS.routeMemory + 1
      }
    };
    const raw = JSON.stringify({
      version: 10,
      savedAt: 1_000,
      state: legacyState
    });

    expect(() => deserializeGame(raw, 1_000)).not.toThrow();

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources.biomass).toBe(RESOURCE_HARD_CAPS.biomass + 123);
    expect(loaded.resources.scrap).toBe(RESOURCE_HARD_CAPS.scrap);
    expect(loaded.resources.routeMemory).toBe(RESOURCE_HARD_CAPS.routeMemory);
  });

  it("clamps impossible legacy Light values at the B3 storage limit", () => {
    const initial = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 10,
      savedAt: 1_000,
      state: {
        ...initial,
        resources: {
          ...initial.resources,
          biomass: RESOURCE_STORAGE_LIMITS.biomass + 1
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources.biomass).toBe(RESOURCE_STORAGE_LIMITS.biomass);
  });

  it("loads malformed resource values without a data-loss panic", () => {
    const initial = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 10,
      savedAt: 1_000,
      state: {
        ...initial,
        resources: {
          ...initial.resources,
          biomass: "not-a-number",
          parts: -10,
          supplies: null
        }
      }
    });

    expect(() => deserializeGame(raw, 1_000)).not.toThrow();

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources.biomass).toBe(0);
    expect(loaded.resources.parts).toBe(0);
    expect(loaded.resources.supplies).toBe(0);
  });

  it("round-trips routinesOnboardingDismissed through save/load", () => {
    const state = withAutomation(createInitialGameState(1_000), {
      routinesOnboardingDismissed: true
    });
    const loaded = deserializeGame(serializeGame(state, 1_000), 1_000);

    expect(loaded.automation.routinesOnboardingDismissed).toBe(true);
  });

  it("defaults routinesOnboardingDismissed to false for legacy saves missing the field", () => {
    const initial = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: SAVE_VERSION,
      lastSavedAt: 1_000,
      state: {
        ...initial,
        automation: {
          autoPressParts: false,
          autoPackSupplies: false,
          supplyTarget: 3,
          autoRepeatRouteId: null
        }
      }
    });
    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.automation.routinesOnboardingDismissed).toBe(false);
  });

  it("Watershed reset wipes Memory Primers and active routine toggles, preserves dismissal flag and supply target", () => {
    const ready = buildWatershedReadyStateForTest();
    const automated = withAutomation(
      withMemoryPrimer(
        withMemoryPrimer(withMemoryPrimer(ready, "remembered_rows"), "salvage_habits"),
        "lantern_recall"
      ),
      {
        autoPressParts: true,
        autoPackSupplies: true,
        autoRepeatRouteId: "market_alley_ruins",
        supplyTarget: 7,
        routinesOnboardingDismissed: true
      }
    );

    expect(getWatershedReadiness(automated).isReady).toBe(true);
    const reset = completeWatershed(automated);

    expect(reset.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([]);
    expect(reset.automation.autoPressParts).toBe(false);
    expect(reset.automation.autoPackSupplies).toBe(false);
    expect(reset.automation.autoRepeatRouteId).toBeNull();
    expect(reset.automation.supplyTarget).toBe(7);
    expect(reset.automation.routinesOnboardingDismissed).toBe(true);
    expect(reset.prestige.watershed.generation).toBe(
      automated.prestige.watershed.generation + 1
    );
    expect(reset.prestige.watershed.marks).toBeGreaterThanOrEqual(
      automated.prestige.watershed.marks
    );
    for (const row of getRoutineRowDescriptors(reset)) {
      expect(row.status).toBe("locked");
    }
  });

  it("Major Expedition (non-Watershed) preserves earned routines and active toggles", () => {
    const ready = buildMajorExpeditionReadyStateForTest();
    const automated = withAutomation(
      withMemoryPrimer(ready, "remembered_rows"),
      { autoPressParts: true }
    );
    const reset = completeMajorExpedition(automated);

    expect(reset.prestige.memoryPrimer.purchasedUpgradeIds).toContain(
      "remembered_rows"
    );
    expect(reset.automation.autoPressParts).toBe(true);
  });
});

function withMemoryPrimer(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: Array.from(
          new Set([
            ...state.prestige.memoryPrimer.purchasedUpgradeIds,
            upgradeId
          ])
        )
      }
    }
  };
}

function makeDrop(instanceId: number, defId: string): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: "common",
    rolledModifierValue: 2,
    refinementLevel: 0,
    acquiredAt: 1_000,
    acquiredRoute: "market_alley_ruins"
  };
}

function makeCompanion(instanceId: number, defId: string): CompanionInstance {
  return {
    instanceId,
    defId,
    bondXp: 25,
    bondLevel: 0,
    discoveredAt: 1_000,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };
}

function withAutomation(
  state: GameState,
  automation: Partial<AutomationState>
): GameState {
  return { ...state, automation: { ...state.automation, ...automation } };
}

function buildMajorExpeditionReadyStateForTest(): GameState {
  const state = createInitialGameState(1_000);
  return {
    ...state,
    prestige: {
      ...state.prestige,
      currentRunRouteCompletions: {
        ...state.prestige.currentRunRouteCompletions,
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };
}

function buildWatershedReadyStateForTest(): GameState {
  let state = createInitialGameState(1_000);

  for (let index = 0; index < WATERSHED_CONFIG.requiredMajorExpeditions; index += 1) {
    state = completeMajorExpedition({
      ...state,
      prestige: {
        ...state.prestige,
        currentRunRouteCompletions: {
          ...state.prestige.currentRunRouteCompletions,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    });
  }

  return state;
}
