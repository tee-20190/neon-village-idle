import { describe, expect, it } from "vitest";
import {
  BASE_BIOMASS_PER_PART,
  BASE_PARTS_PER_SUPPLY,
  BIOMASS_PER_PART_DISCOUNT_PER_LEVEL,
  BUILDING_ORDER,
  BUILDINGS,
  OFFLINE_CAP_MS,
  PRESTIGE_REQUIREMENTS,
  PROJECTS,
  ROUTE_ORDER,
  ROUTES,
  SAVE_VERSION
} from "./balance";
import {
  advanceGame,
  applyRunObjectiveAction,
  applyOfflineProgress,
  canBuyUpgrade,
  canCompleteVillageProject,
  canStartExpedition,
  buyUpgrade,
  completeVillageProject,
  completeMajorExpedition,
  convertBiomassToParts,
  convertPartsToSupplies,
  createEmptyRouteCompletions,
  createInitialGameState,
  getAvailableRoutes,
  getAvailableVillageProjectIds,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getMajorExpeditionReadiness,
  getMiriDialogue,
  getMiriPanelLines,
  getPrestigePreview,
  getQuickbarBuildingIds,
  getRates,
  getRouteChanceRewardPreview,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRunObjective,
  getUpgradeCost,
  getVillageProjectLockReason,
  isVillageProjectCompleted,
  markBuildingVisited,
  pressGlowhouseBiomass,
  setAutomationConfig,
  talkToMiri,
  startExpedition
} from "./core";
import { createInitialWatershedSealLevels } from "./state";
import { deserializeGame, serializeGame } from "./save";
import { OPENING_MARKET_ALLEY_DURATION_MS } from "./expeditions";
import type { GameState, ResourceId, RouteId, VillageProjectId } from "./types";

describe("simulation core", () => {
  it("creates the requested initial resource and building model", () => {
    const start = createInitialGameState(1000);

    expect(Object.keys(start.resources)).toEqual([
      "biomass",
      "parts",
      "supplies",
      "scrap",
      "routeData",
      "blueprints",
      "routeMemory",
      "steam",
      "charge"
    ]);
    expect(start.resources.biomass).toBe(0);
    expect(start.upgrades).toEqual({
      better_grow_lights: 0,
      recycled_tooling: 0,
      drone_packing: 0,
      village_routing_terminal: 0
    });
    expect(start.prestige).toEqual({
      runs: 0,
      currentRunBlueprints: 0,
      currentRunRouteCompletions: createEmptyRouteCompletions(),
      lifetimeRouteCompletions: createEmptyRouteCompletions(),
      memoryPrimer: {
        purchasedUpgradeIds: []
      },
      watershed: {
        generation: 0,
        marks: 0,
        lifetimeMarks: 0,
        majorExpeditionsThisGeneration: 0,
        sealLevels: createInitialWatershedSealLevels(),
        lastCompletedAtMs: null
      },
      signalArchive: {
        purchasedRecordIds: [],
        activeConditionId: null,
        completedConditionIds: []
      }
    });
    expect(start.villageProjects).toEqual({
      completedProjectIds: []
    });
    expect(BUILDING_ORDER).toEqual([
      "greenhouse",
      "workshop",
      "expedition_gate",
      "project_board"
    ]);
    expect(Object.keys(start.buildings)).toEqual(BUILDING_ORDER);

    for (const buildingId of BUILDING_ORDER) {
      expect(start.buildings[buildingId]).toMatchObject({
        id: buildingId,
        displayName: BUILDINGS[buildingId].displayName,
        unlocked: true,
        visited: false,
        panelId: BUILDINGS[buildingId].panelId,
        quickbarAvailable: false
      });
    }
  });

  it("marks buildings visited before exposing them to quick access", () => {
    const start = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, supplies: 1 }
    };
    const visited = markBuildingVisited(start, "workshop");

    expect(getQuickbarBuildingIds(start)).toEqual([]);
    expect(visited.buildings.workshop.visited).toBe(true);
    expect(visited.buildings.workshop.quickbarAvailable).toBe(true);
    expect(getQuickbarBuildingIds(visited)).toEqual(["workshop"]);
    expect(markBuildingVisited(visited, "workshop")).toBe(visited);
  });

  it("keeps first-clear route intel concrete and prefix-free", () => {
    const expectedIntel: Record<RouteId, string> = {
      market_alley_ruins:
        "Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, chase Skylights while Flooded Server Farm offers richer salvage.",
      rooftop_scrapline:
        "Scrapline awning marks prove the Commons has more than one safe first route; next, spend the salvage toward Skylights.",
      flooded_server_farm:
        "Server tank labels connect the farm to Canal Relay Rooftops; next, use that rooftop route to trace the switchyard grid.",
      canal_relay_rooftops:
        "Canal relay pings prove the breaker marks match Map the Switchyard; next, build that Board project to open Neon Drain Switchyard.",
      neon_drain_switchyard:
        "Switchyard breaker map connects a clean line to the Old Arcology Door; next, clear the door repeatedly for first Major Expedition readiness.",
      old_arcology_door:
        "Arcology patrol rhythm proves the door can anchor a Major Expedition; next, finish six Old Arcology Door returns to launch.",
      signal_lantern_causeway:
        "Causeway lantern spacing proves the old routes can branch without losing home; courier traces point toward denser village work beyond the rainline.",
      mirror_lane_underpass:
        "Mirror Lane braces prove the causeway can branch safely; next, follow transit-yard rain shelters beyond the underpass.",
      stormglass_transit_yard:
        "Stormglass bay timings prove the Aqueduct Signal Spine can route high water; next, trace the signal gutters upstream.",
      aqueduct_signal_spine:
        "Aqueduct signal rubrics connect cleanly to market roof awnings; next, scout the blackout blocks from sheltered signs.",
      blackout_market_roofs:
        "Blackout Market ledgers prove the pumpworks gallery can be pressure-safe; next, read the civic valve tags before the water rises.",
      civic_pumpworks_gallery:
        "Pumpworks pressure notes prove backwash can be planned around; next, file the pressure map before harder condition runs.",
      sump_orchard_walkway:
        "Sump orchard waterlists prove late overflow can be measured; next, trace the crosswind service bridge.",
      kettle_bridge_service:
        "Kettle Bridge brace notes prove the crosswind route can hold; next, follow the old ticket hall lights.",
      lamplit_ticket_hall:
        "Ticket Hall stub indexes connect to observatory rainmark timestamps; next, climb the dripline steps.",
      dripline_observatory_steps:
        "Observatory rain logs connect to the north pump causeway roll; next, seal the final causeway edge.",
      north_pump_causeway:
        "North Pump Causeway roll proves Rainline Commons has a dry edge; next, file the causeway roll before Drops work."
    };

    for (const routeId of ROUTE_ORDER) {
      const intel = ROUTES[routeId].firstClearIntel;
      expect(intel).toBe(expectedIntel[routeId]);
      expect(intel).toMatch(/^(?!Recovered intel:)(?!First-clear intel:).+/);
      expect(intel).toMatch(/\b(prove|proves|connect|connects)\b/);
      if (routeId === "signal_lantern_causeway") {
        expect(intel).toMatch(/; courier traces point .+\.$/);
      } else {
        expect(intel).toMatch(/; next, .+\.$/);
      }
    }
  });

  it("keeps Miri as a simple reactive NPC dialogue source", () => {
    const start = createInitialGameState();
    const withScrap = {
      ...start,
      resources: { ...start.resources, scrap: 1 }
    };
    const marketReady = {
      ...start,
      resources: { ...start.resources, supplies: 1 }
    };
    const firstRun = startExpedition(marketReady, "market_alley_ruins");
    const afterFirstExpedition = advanceGame(
      firstRun,
      firstRun.expedition.durationMs
    );
    const boardDiscovered = markBuildingVisited(start, "project_board");
    const firstProjectReady = {
      ...afterFirstExpedition,
      resources: {
        ...afterFirstExpedition.resources,
        ...projectCostResources("patch-glowhouse-skylights")
      }
    };
    const withGlowhousePatched = completeVillageProject(
      firstProjectReady,
      "patch-glowhouse-skylights"
    );
    const beaconReady = {
      ...withGlowhousePatched,
      resources: {
        ...withGlowhousePatched.resources,
        ...projectCostResources("rig-lantern-gate-beacon")
      }
    };
    const withBeacon = completeVillageProject(
      beaconReady,
      "rig-lantern-gate-beacon"
    );
    const withSwitchyardClear = {
      ...withBeacon,
      prestige: {
        ...withBeacon.prestige,
        currentRunRouteCompletions: {
          ...withBeacon.prestige.currentRunRouteCompletions,
          neon_drain_switchyard: 1
        }
      }
    };
    const prestigeNearlyReady = {
      ...start,
      prestige: {
        ...start.prestige,
        currentRunRouteCompletions: {
          ...start.prestige.currentRunRouteCompletions,
          old_arcology_door:
            PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions - 1
        }
      }
    };
    const prestigeReady = {
      ...start,
      prestige: {
        ...start.prestige,
        currentRunRouteCompletions: {
          ...start.prestige.currentRunRouteCompletions,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };
    const notified = talkToMiri(withScrap);

    expect(getMiriDialogue(start)).toContain("Miri:");
    expect(getMiriDialogue(withScrap)).toContain("Good scrap");
    expect(getMiriDialogue(afterFirstExpedition)).toBe(
      "Miri: You've got enough to patch the Glowhouse. Rain gets into everything eventually."
    );
    expect(getMiriDialogue(boardDiscovered)).toBe(
      "Miri: The Board is where we stop surviving and start choosing what this place becomes."
    );
    expect(getMiriDialogue(firstProjectReady)).toBe(
      "Miri: You've got enough to patch the Glowhouse. Rain gets into everything eventually."
    );
    expect(getMiriDialogue(withGlowhousePatched)).toBe(
      "Miri: Glowhouse is patched. The plants look smug, which is probably healthy."
    );
    expect(getMiriDialogue(withBeacon)).toBe(
      "Miri: The gate beacon works. Crews now get lost ten percent faster, which is progress."
    );
    expect(getMiriDialogue(withSwitchyardClear)).toBe(
      "Miri: That route's ugly, but it points straight at the old door."
    );
    expect(getMiriDialogue(prestigeNearlyReady)).toBe(
      "Miri: You're close to the kind of trip people pretend they're not scared of."
    );
    expect(getMiriDialogue(prestigeReady)).toBe(
      "Miri: If we go, we come back different. Better maps. Fewer excuses."
    );
    expect(notified.notifications[0]).toBe(getMiriDialogue(withScrap));
  });

  it("lets Miri react to Signal Archive records and Rainline Conditions", () => {
    const start = createInitialGameState();
    const withConditionLedger = {
      ...start,
      prestige: {
        ...start.prestige,
        runs: 1,
        signalArchive: {
          ...start.prestige.signalArchive,
          purchasedRecordIds: [
            "rainline_markers",
            "dry_map_index",
            "gate_timing_notes",
            "switchyard_records",
            "condition_ledger"
          ]
        }
      }
    } satisfies GameState;
    const withActiveCondition = {
      ...withConditionLedger,
      prestige: {
        ...withConditionLedger.prestige,
        signalArchive: {
          ...withConditionLedger.prestige.signalArchive,
          activeConditionId: "thin_supplies"
        }
      }
    } satisfies GameState;
    const withMasteredConditions = {
      ...withConditionLedger,
      prestige: {
        ...withConditionLedger.prestige,
        signalArchive: {
          ...withConditionLedger.prestige.signalArchive,
          purchasedRecordIds: [
            ...withConditionLedger.prestige.signalArchive.purchasedRecordIds,
            "ration_schedule",
            "floodplain_notches",
            "backup_beacon_protocol"
          ],
          completedConditionIds: [
            "switchyard_blackout",
            "thin_supplies",
            "flood_season",
            "no_beacon_run"
          ]
        }
      }
    } satisfies GameState;

    expect(getMiriDialogue(withConditionLedger)).toBe(
      "Miri: Condition Ledger is filed. The bad runs have names now, which means they can start paying rent."
    );
    expect(getMiriDialogue(withActiveCondition)).toBe(
      "Miri: Condition run is set. That means fewer excuses, not fewer mistakes."
    );
    expect(getMiriDialogue(withMasteredConditions)).toBe(
      "Miri: No Beacon Run is mastered. The gate went quiet and you came back anyway."
    );
    expect(getMiriPanelLines(withMasteredConditions)).toContain(
      "Backup Beacon Protocol keeps crews faster after a mastered no-beacon departure."
    );
  });

  it("derives the first-run objective HUD sequence from simulation state", () => {
    const start = createInitialGameState();
    const initialObjective = getRunObjective(start);
    expect(initialObjective).toMatchObject({
      id: "visit_greenhouse",
      title: "Grow once in the Glowhouse",
      description:
        "Open the Glowhouse, then press the highlighted Grow once button. Biomass starts the parts-to-supplies route chain.",
      status: "active",
      actionLabel: "Open Grow",
      targetPanel: "greenhouse",
      targetBuildingId: "greenhouse"
    });
    expect(initialObjective).not.toHaveProperty("secondaryObjectives");
    expect(initialObjective).not.toHaveProperty("agenda");

    const glowhouseOpened = markBuildingVisited(start, "greenhouse");
    expect(getRunObjective(glowhouseOpened)).toMatchObject({
      id: "visit_greenhouse"
    });

    const glowhouseVisited = pressGlowhouseBiomass(glowhouseOpened);
    expect(getRunObjective(glowhouseVisited)).toMatchObject({
      id: "visit_workshop",
      title: "Press parts at the Solder Nook",
      targetPanel: "workshop",
      targetBuildingId: "workshop"
    });

    const workshopReady = glowhouseVisited;
    expect(getRunObjective(workshopReady)).toMatchObject({
      id: "visit_workshop",
      title: "Press parts at the Solder Nook",
      description:
        "Open the Solder Nook, then press the highlighted parts button. Parts become the first expedition supply.",
      actionLabel: "Open Solder Nook",
      targetPanel: "workshop",
      targetBuildingId: "workshop"
    });

    const workshopOpened = markBuildingVisited(workshopReady, "workshop");
    expect(getRunObjective(workshopOpened)).toMatchObject({
      id: "visit_workshop"
    });

    const workshopVisited = convertBiomassToParts(
      workshopOpened,
      getRates(workshopOpened).partsPerSupply
    );
    expect(getRunObjective(workshopVisited)).toMatchObject({
      id: "craft_supplies",
      title: "Pack supplies for Market Alley",
      targetPanel: "workshop",
      targetBuildingId: "workshop"
    });

    const gateReady = convertPartsToSupplies(workshopVisited, 1);
    expect(getRunObjective(gateReady)).toMatchObject({
      id: "visit_expedition_gate",
      title: "Dispatch Market Alley",
      description:
        "Open the Lantern Gate, then send the highlighted Market Alley crew. The return starts the Board loop.",
      actionLabel: "Open Lantern Gate",
      targetPanel: "expedition_gate",
      targetBuildingId: "expedition_gate",
      targetRouteId: "market_alley_ruins"
    });

    const gateVisited = withOnboardingActions(
      markBuildingVisited(workshopVisited, "expedition_gate"),
      ["greenhouse", "workshop", "expedition_gate"]
    );
    expect(getRunObjective(gateVisited)).toMatchObject({
      id: "craft_supplies",
      title: "Pack supplies for Market Alley",
      description: "Convert parts into the first expedition supply.",
      actionLabel: "Pack supplies",
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      availableNow: true,
      targetRouteId: "market_alley_ruins",
      progress: {
        label: "Supplies for Market Alley"
      }
    });

    const biomassReady = {
      ...gateVisited,
      resources: {
        ...gateVisited.resources,
        parts: 0,
        biomass: getRates(gateVisited).biomassPerPart
      }
    };
    expect(getRunObjective(biomassReady)).toMatchObject({
      id: "craft_parts",
      title: "Press parts for Market Alley",
      description: "Convert biomass into the parts needed for supplies.",
      actionLabel: "Press parts",
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetRouteId: "market_alley_ruins",
      progress: {
        label: "Parts for Market Alley"
      }
    });

    const partsReady = {
      ...gateVisited,
      resources: {
        ...gateVisited.resources,
        parts: getRates(gateVisited).partsPerSupply
      }
    };
    expect(getRunObjective(partsReady)).toMatchObject({
      id: "craft_supplies",
      title: "Pack supplies for Market Alley",
      description: "Convert parts into the first expedition supply.",
      actionLabel: "Pack supplies",
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetRouteId: "market_alley_ruins",
      progress: {
        label: "Supplies for Market Alley"
      }
    });

    const marketReady = withOnboardingActions(
      markBuildingVisited(gateReady, "expedition_gate"),
      ["greenhouse", "workshop", "expedition_gate"]
    );
    expect(getRunObjective(marketReady)).toMatchObject({
      id: "first_market_run",
      title: "Choose a starter dispatch",
      description:
        "Pick a starter route. Fast, steady, and richer routes trade time, supplies, and payoff without dead-ending Skylights.",
      actionLabel: "Dispatch crew",
      targetPanel: "expedition_gate",
      availableNow: true,
      targetRouteId: "market_alley_ruins"
    });

    const running = startExpedition(marketReady, "market_alley_ruins");
    expect(getRunObjective(running)).toMatchObject({
      id: "active_expedition",
      title: "Wait for Market Alley Ruins",
      description: "The crew return is the next progress event.",
      actionLabel: "Watch route",
      targetPanel: "expedition_gate",
      targetRouteId: "market_alley_ruins",
      progress: {
        label: "Crew return"
      }
    });

    const afterMarket = advanceGame(running, running.expedition.durationMs);
    expect(getRunObjective(afterMarket)).toMatchObject({
      id: "complete_project",
      title: "Build Patch Glowhouse Skylights",
      actionLabel: "Build project",
      targetPanel: "project_board",
      targetProjectId: "patch-glowhouse-skylights"
    });

    const boardVisited = withOnboardingActions(
      markBuildingVisited(afterMarket, "project_board")
    );
    expect(getRunObjective(boardVisited)).toMatchObject({
      id: "complete_project",
      title: "Build Patch Glowhouse Skylights",
      targetPanel: "project_board",
      targetProjectId: "patch-glowhouse-skylights"
    });

    const routeReadyForPatch = {
      ...boardVisited,
      resources: {
        ...boardVisited.resources,
        supplies: ROUTES.flooded_server_farm.cost.supplies ?? 0
      }
    };
    expect(getRunObjective(routeReadyForPatch)).toMatchObject({
      id: "complete_project",
      title: "Build Patch Glowhouse Skylights",
      targetPanel: "project_board",
      targetProjectId: "patch-glowhouse-skylights"
    });

    const patchReady = {
      ...boardVisited,
      resources: {
        ...boardVisited.resources,
        ...projectCostResources("patch-glowhouse-skylights")
      }
    };
    expect(getRunObjective(patchReady)).toMatchObject({
      id: "complete_project",
      title: "Build Patch Glowhouse Skylights",
      actionLabel: "Build project",
      targetPanel: "project_board",
      targetProjectId: "patch-glowhouse-skylights"
    });

    const patchBuilt = completeVillageProject(
      patchReady,
      "patch-glowhouse-skylights"
    );
    const beaconReady = {
      ...patchBuilt,
      resources: {
        ...patchBuilt.resources,
        ...projectCostResources("rig-lantern-gate-beacon")
      }
    };
    expect(getRunObjective(beaconReady)).toMatchObject({
      id: "complete_project",
      title: "Build Rig Lantern Gate Beacon",
      actionLabel: "Build project",
      targetPanel: "project_board",
      targetProjectId: "rig-lantern-gate-beacon"
    });

    const beaconBuilt = completeVillageProject(
      beaconReady,
      "rig-lantern-gate-beacon"
    );
    const switchyardMapReady = {
      ...beaconBuilt,
      resources: {
        ...beaconBuilt.resources,
        ...projectCostResources("map-the-switchyard")
      }
    };
    expect(getRunObjective(switchyardMapReady)).toMatchObject({
      id: "complete_project",
      title: "Build Map the Switchyard",
      actionLabel: "Build project",
      targetPanel: "project_board",
      targetProjectId: "map-the-switchyard"
    });

    const switchyardUnlocked = completeVillageProject(
      switchyardMapReady,
      "map-the-switchyard"
    );
    const switchyardReady = {
      ...switchyardUnlocked,
      resources: {
        ...switchyardUnlocked.resources,
        supplies: 5
      }
    };
    expect(getRunObjective(switchyardReady)).toMatchObject({
      id: "dispatch_route",
      title: "Run Neon Drain Switchyard",
      actionLabel: "Dispatch crew",
      targetPanel: "expedition_gate",
      targetRouteId: "neon_drain_switchyard"
    });

    const switchyardRun = startExpedition(
      switchyardReady,
      "neon_drain_switchyard"
    );
    const afterSwitchyard = advanceGame(
      switchyardRun,
      switchyardRun.expedition.durationMs
    );
    const oldDoorReady = {
      ...afterSwitchyard,
      resources: {
        ...afterSwitchyard.resources,
        supplies: 10
      }
    };
    expect(getRunObjective(oldDoorReady)).toMatchObject({
      id: "dispatch_route",
      title: "Complete Old Arcology Door",
      description:
        "Old Arcology Door clears are the first-launch path. Finish 6 returns to unlock the Major Expedition.",
      actionLabel: "Dispatch crew",
      targetPanel: "expedition_gate",
      targetRouteId: "old_arcology_door",
      progress: {
        label: "Old Arcology returns",
        current: 0,
        required: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    });

    let prestigeReady = oldDoorReady;
    for (
      let index = 0;
      index < PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions;
      index += 1
    ) {
      const runningOldDoor = startExpedition(
        {
          ...prestigeReady,
          resources: {
            ...prestigeReady.resources,
            supplies: 10
          }
        },
        "old_arcology_door"
      );
      prestigeReady = advanceGame(
        runningOldDoor,
        runningOldDoor.expedition.durationMs
      );
    }
    expect(getRunObjective(prestigeReady)).toMatchObject({
      id: "launch_major_expedition",
      title: "Launch the Major Expedition",
      description:
        "Old Arcology Door completion path is complete. Open the plan, confirm what resets and persists, then launch for route memory.",
      actionLabel: "Review departure",
      targetPanel: "prestige"
    });
    expect(
      [
        start,
        glowhouseVisited,
        workshopVisited,
        gateVisited,
        biomassReady,
        partsReady,
        marketReady,
        running,
        afterMarket,
        boardVisited,
        routeReadyForPatch,
        patchReady,
        beaconReady,
        switchyardMapReady,
        switchyardReady,
        oldDoorReady,
        prestigeReady
      ].map((state) => {
        const objective = getRunObjective(state);
        return {
          id: objective.id,
          title: objective.title,
          targetPanel: objective.targetPanel ?? null,
          targetRouteId: objective.targetRouteId ?? null,
          targetProjectId: objective.targetProjectId ?? null
        };
      })
    ).toEqual([
      {
        id: "visit_greenhouse",
        title: "Grow once in the Glowhouse",
        targetPanel: "greenhouse",
        targetRouteId: null,
        targetProjectId: null
      },
      {
        id: "visit_workshop",
        title: "Press parts at the Solder Nook",
        targetPanel: "workshop",
        targetRouteId: null,
        targetProjectId: null
      },
      {
        id: "craft_supplies",
        title: "Pack supplies for Market Alley",
        targetPanel: "workshop",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null
      },
      {
        id: "craft_supplies",
        title: "Pack supplies for Market Alley",
        targetPanel: "workshop",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null
      },
      {
        id: "craft_parts",
        title: "Press parts for Market Alley",
        targetPanel: "workshop",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null
      },
      {
        id: "craft_supplies",
        title: "Pack supplies for Market Alley",
        targetPanel: "workshop",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null
      },
      {
        id: "first_market_run",
        title: "Choose a starter dispatch",
        targetPanel: "expedition_gate",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null
      },
      {
        id: "active_expedition",
        title: "Wait for Market Alley Ruins",
        targetPanel: "expedition_gate",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null
      },
      {
        id: "complete_project",
        title: "Build Patch Glowhouse Skylights",
        targetPanel: "project_board",
        targetRouteId: null,
        targetProjectId: "patch-glowhouse-skylights"
      },
      {
        id: "complete_project",
        title: "Build Patch Glowhouse Skylights",
        targetPanel: "project_board",
        targetRouteId: null,
        targetProjectId: "patch-glowhouse-skylights"
      },
      {
        id: "complete_project",
        title: "Build Patch Glowhouse Skylights",
        targetPanel: "project_board",
        targetRouteId: null,
        targetProjectId: "patch-glowhouse-skylights"
      },
      {
        id: "complete_project",
        title: "Build Patch Glowhouse Skylights",
        targetPanel: "project_board",
        targetRouteId: null,
        targetProjectId: "patch-glowhouse-skylights"
      },
      {
        id: "complete_project",
        title: "Build Rig Lantern Gate Beacon",
        targetPanel: "project_board",
        targetRouteId: null,
        targetProjectId: "rig-lantern-gate-beacon"
      },
      {
        id: "complete_project",
        title: "Build Map the Switchyard",
        targetPanel: "project_board",
        targetRouteId: null,
        targetProjectId: "map-the-switchyard"
      },
      {
        id: "dispatch_route",
        title: "Run Neon Drain Switchyard",
        targetPanel: "expedition_gate",
        targetRouteId: "neon_drain_switchyard",
        targetProjectId: null
      },
      {
        id: "dispatch_route",
        title: "Complete Old Arcology Door",
        targetPanel: "expedition_gate",
        targetRouteId: "old_arcology_door",
        targetProjectId: null
      },
      {
        id: "launch_major_expedition",
        title: "Launch the Major Expedition",
        targetPanel: "prestige",
        targetRouteId: null,
        targetProjectId: null
      }
    ]);
  });

  it("marks the Glowhouse visited from the fresh objective action", () => {
    const start = createInitialGameState();
    const next = applyRunObjectiveAction(start, getRunObjective(start));

    expect(getRunObjective(start)).toMatchObject({
      id: "visit_greenhouse"
    });
    expect(next.buildings.greenhouse.visited).toBe(true);
    expect(next.buildings.greenhouse.quickbarAvailable).toBe(true);
  });

  it("presses parts from the current objective when enough biomass is available", () => {
    const visited = withOnboardingActions(markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    ), ["greenhouse", "workshop", "expedition_gate"]);
    const biomassReady = {
      ...visited,
      resources: {
        ...visited.resources,
        biomass: getRates(visited).biomassPerPart * 10,
        parts: 0,
        supplies: 0
      }
    };

    expect(getRunObjective(biomassReady)).toMatchObject({
      id: "craft_parts",
      targetRouteId: "market_alley_ruins"
    });
    const withParts = applyRunObjectiveAction(
      biomassReady,
      getRunObjective(biomassReady)
    );

    expect(withParts.resources.parts).toBe(getRates(visited).partsPerSupply);
    expect(withParts.resources.biomass).toBeLessThan(
      biomassReady.resources.biomass
    );
  });

  it("packs supplies from the current objective when enough parts are available", () => {
    const visited = withOnboardingActions(markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    ), ["greenhouse", "workshop", "expedition_gate"]);

    const supplyReady = {
      ...visited,
      resources: {
        ...visited.resources,
        parts: getRates(visited).partsPerSupply * 10,
        supplies: 0
      }
    };

    expect(getRunObjective(supplyReady)).toMatchObject({
      id: "craft_supplies",
      targetRouteId: "market_alley_ruins"
    });
    const withSupplies = applyRunObjectiveAction(
      supplyReady,
      getRunObjective(supplyReady)
    );

    expect(withSupplies.resources.supplies).toBeGreaterThan(
      supplyReady.resources.supplies
    );
    expect(withSupplies.resources.supplies).toBe(1);
    expect(withSupplies.resources.parts).toBeLessThan(supplyReady.resources.parts);
  });

  it("starts Market Alley from the current objective when supplies are ready", () => {
    const visited = withOnboardingActions(markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    ), ["greenhouse", "workshop", "expedition_gate"]);

    const routeReady = {
      ...visited,
      resources: { ...visited.resources, supplies: 1 }
    };

    expect(getRunObjective(routeReady)).toMatchObject({
      id: "first_market_run",
      targetRouteId: "market_alley_ruins"
    });
    const running = applyRunObjectiveAction(
      routeReady,
      getRunObjective(routeReady)
    );

    expect(running.expedition.active).toBe(true);
    expect(running.expedition.routeId).toBe("market_alley_ruins");
    expect(running.resources.supplies).toBe(0);
  });

  it("completes an affordable targeted project from the current objective", () => {
    const visited = withOnboardingActions(markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    ), ["greenhouse", "workshop", "expedition_gate"]);
    const routeReady = {
      ...visited,
      resources: { ...visited.resources, supplies: 1 }
    };
    const running = startExpedition(routeReady, "market_alley_ruins");
    const afterMarket = advanceGame(running, running.expedition.durationMs);
    const boardVisited = markBuildingVisited(afterMarket, "project_board");
    const projectReady = {
      ...boardVisited,
      resources: {
        ...boardVisited.resources,
        ...projectCostResources("patch-glowhouse-skylights")
      }
    };

    expect(getRunObjective(projectReady)).toMatchObject({
      id: "complete_project",
      targetProjectId: "patch-glowhouse-skylights"
    });
    const completed = applyRunObjectiveAction(
      projectReady,
      getRunObjective(projectReady)
    );

    expect(
      isVillageProjectCompleted(completed, "patch-glowhouse-skylights")
    ).toBe(true);
    expect(completed.resources.scrap).toBeLessThan(projectReady.resources.scrap);
  });

  it("does not launch the Major Expedition objective without explicit permission", () => {
    const prestigeReady = {
      ...createInitialGameState(),
      prestige: {
        ...createInitialGameState().prestige,
        currentRunRouteCompletions: {
          ...createInitialGameState().prestige.currentRunRouteCompletions,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };
    const objective = getRunObjective(prestigeReady);

    expect(objective).toMatchObject({
      id: "launch_major_expedition"
    });
    expect(applyRunObjectiveAction(prestigeReady, objective)).toBe(prestigeReady);
    expect(
      applyRunObjectiveAction(prestigeReady, objective, {
        allowMajorExpedition: false
      })
    ).toBe(prestigeReady);
  });

  it("launches the Major Expedition objective when explicit permission is set", () => {
    const prestigeReady = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        biomass: 100,
        scrap: 50,
        routeMemory: 2
      },
      prestige: {
        ...createInitialGameState().prestige,
        currentRunRouteCompletions: {
          ...createInitialGameState().prestige.currentRunRouteCompletions,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };
    const prestigeObjective = getRunObjective(prestigeReady);
    const launched = applyRunObjectiveAction(prestigeReady, prestigeObjective, {
      allowMajorExpedition: true
    });

    expect(prestigeObjective).toMatchObject({
      id: "launch_major_expedition"
    });
    expect(launched).not.toBe(prestigeReady);
    expect(launched.prestige.runs).toBe(1);
    expect(launched.notifications[0]).toBe(
      "Departure ceremony: Rainline Commons gathers at the Lantern Gate while Miri reads the route marks aloud and the crew carries the village plan past the rainline."
    );
    expect(launched.notifications.join(" ")).not.toMatch(/prestige reset/i);
    expect(launched.resources.routeMemory).toBeGreaterThan(
      prestigeReady.resources.routeMemory
    );
    expect(launched.resources.biomass).toBe(0);
    expect(launched.resources.scrap).toBe(0);
  });

  it("produces biomass deterministically over time", () => {
    const start = createInitialGameState(1000);
    const after = advanceGame(start, 10_000);

    expect(getRates(start).biomassPerSecond).toBe(5);
    expect(after.resources.biomass).toBeCloseTo(50, 3);
  });

  it("applies route memory as a permanent production and expedition reward bonus", () => {
    const start = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, supplies: 1 }
    };
    const withMemory = {
      ...start,
      resources: { ...start.resources, routeMemory: 3 }
    };

    expect(getRates(withMemory).biomassPerSecond).toBeCloseTo(5.075, 3);
    expect(getRates(withMemory).expeditionMultiplier).toBeCloseTo(1.015, 3);
    expect(
      getRouteGuaranteedRewardPreview(withMemory, "market_alley_ruins").scrap
    ).toBeCloseTo(8.12, 3);
    expect(getRouteChanceRewardPreview(withMemory, "market_alley_ruins")).toEqual([
      expect.objectContaining({
        resource: "scrap",
        amount: 4.06,
        chance: 0.05
      })
    ]);
  });

  it("buys upgrades only when resources are available", () => {
    const start = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, supplies: 1 }
    };
    const funded = {
      ...start,
      resources: { ...start.resources, biomass: 25 }
    };
    const cost = getUpgradeCost(funded, "better_grow_lights");
    expect(canBuyUpgrade(funded, "better_grow_lights")).toBe(true);
    expect(canBuyUpgrade(start, "better_grow_lights")).toBe(false);
    const upgraded = buyUpgrade(funded, "better_grow_lights");

    expect(cost).toEqual([{ resource: "biomass", amount: 25 }]);
    expect(upgraded.upgrades.better_grow_lights).toBe(1);
    expect(upgraded.resources.biomass).toBe(0);
    expect(getRates(upgraded).biomassPerSecond).toBe(6);

    const unchanged = buyUpgrade(start, "better_grow_lights");
    expect(unchanged).toBe(start);
    expect(unchanged.upgrades.better_grow_lights).toBe(0);
  });

  it("converts biomass into parts and parts into supplies at base workshop ratios", () => {
    const start = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        biomass: BASE_BIOMASS_PER_PART,
        parts: BASE_PARTS_PER_SUPPLY
      }
    };
    const withParts = convertBiomassToParts(start);
    const withSupplies = convertPartsToSupplies(start);

    expect(getRates(start).biomassPerPart).toBe(BASE_BIOMASS_PER_PART);
    expect(getRates(start).partsPerSupply).toBe(BASE_PARTS_PER_SUPPLY);
    expect(getMaxBiomassToPartsBatches(start)).toBe(1);
    expect(getMaxPartsToSuppliesBatches(start)).toBe(1);
    expect(withParts.resources.biomass).toBe(0);
    expect(withParts.resources.parts).toBe(start.resources.parts + 1);
    expect(withParts.resources.supplies).toBe(start.resources.supplies);
    expect(withSupplies.resources.parts).toBe(0);
    expect(withSupplies.resources.supplies).toBe(start.resources.supplies + 1);
  });

  it("applies workshop upgrades to conversion and expedition rates", () => {
    const funded = {
      ...createInitialGameState(),
      resources: {
        biomass: 0,
        parts: 100,
        supplies: 100,
        scrap: 0,
        routeData: 10,
        blueprints: 0,
        routeMemory: 0,
        steam: 0,
        charge: 0
      }
    };

    const tooExpensiveDronePacking = {
      ...funded,
      resources: { ...funded.resources, supplies: 0 }
    };
    expect(buyUpgrade(tooExpensiveDronePacking, "drone_packing")).toBe(
      tooExpensiveDronePacking
    );

    const tooled = buyUpgrade(funded, "recycled_tooling");
    const packed = buyUpgrade(funded, "drone_packing");
    const routed = buyUpgrade(funded, "village_routing_terminal");

    expect(getRates(tooled).biomassPerPart).toBe(
      BASE_BIOMASS_PER_PART - BIOMASS_PER_PART_DISCOUNT_PER_LEVEL
    );
    expect(getRates(packed).expeditionMultiplier).toBeGreaterThan(
      getRates(funded).expeditionMultiplier
    );
    expect(getRates(routed).expeditionSpeedMultiplier).toBeGreaterThan(
      getRates(funded).expeditionSpeedMultiplier
    );
    expect(getRouteDurationMs(routed, "market_alley_ruins")).toBeLessThan(
      getRouteDurationMs(funded, "market_alley_ruins")
    );
  });

  it("starts and completes an expedition with deterministic rewards", () => {
    const start = {
      ...createInitialGameState(),
      resources: {
        biomass: 100,
        parts: 100,
        supplies: 100,
        scrap: 0,
        routeData: 0,
        blueprints: 0,
        routeMemory: 0,
        steam: 0,
        charge: 0
      }
    };
    expect(canStartExpedition(start, "market_alley_ruins")).toBe(true);
    expect(canStartExpedition(start, "flooded_server_farm")).toBe(false);
    expect(getRouteDurationMs(start, "market_alley_ruins")).toBe(
      OPENING_MARKET_ALLEY_DURATION_MS
    );

    const running = startExpedition(start, "market_alley_ruins");

    expect(running.expedition.active).toBe(true);
    expect(canStartExpedition(running, "market_alley_ruins")).toBe(false);
    expect(running.expedition).toMatchObject({
      routeId: "market_alley_ruins",
      startedAtMs: start.totalElapsedMs,
      remainingMs: OPENING_MARKET_ALLEY_DURATION_MS,
      durationMs: OPENING_MARKET_ALLEY_DURATION_MS,
      expectedCompletionAtMs:
        start.totalElapsedMs + OPENING_MARKET_ALLEY_DURATION_MS,
      cost: { supplies: 1 }
    });
    expect(running.resources.supplies).toBe(99);

    const almostComplete = advanceGame(running, running.expedition.durationMs - 1);
    expect(almostComplete.expedition.active).toBe(true);

    const completed = advanceGame(running, running.expedition.durationMs);
    expect(completed.expedition.active).toBe(false);
    expect(completed.resources.scrap).toBeGreaterThan(running.resources.scrap);
    expect(
      completed.prestige.currentRunRouteCompletions.market_alley_ruins
    ).toBe(1);
    expect(
      completed.prestige.lifetimeRouteCompletions.market_alley_ruins
    ).toBe(1);

    const chanceReady = {
      ...start,
      rngSeed: 1972
    };
    const chanceRun = startExpedition(chanceReady, "market_alley_ruins");
    const chanceCompleted = advanceGame(
      chanceRun,
      chanceRun.expedition.durationMs
    );

    expect(chanceCompleted.resources.scrap).toBe(32);
    expect(chanceCompleted.notifications[0]).toContain("+12 scrap");
    expect(chanceCompleted.notifications).toContain(
      "First clear of Market Alley Ruins: +20 scrap, +1 route data."
    );
    expect(chanceCompleted.notifications).toContain(
      "Market Alley side cache: a vending alcove coughs up usable scrap."
    );
  });

  it("keeps Market Alley at the normal duration after a previous lifetime clear", () => {
    const start = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        supplies: 1
      },
      prestige: {
        ...createInitialGameState().prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 0
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 1
        }
      }
    };

    expect(getRouteDurationMs(start, "market_alley_ruins")).toBe(
      ROUTES.market_alley_ruins.durationMs
    );
    expect(startExpedition(start, "market_alley_ruins").expedition.durationMs)
      .toBe(ROUTES.market_alley_ruins.durationMs);
  });

  it("reveals route progression through first expedition rewards", () => {
    const start = {
      ...createInitialGameState(),
      resources: { ...createInitialGameState().resources, supplies: 1 }
    };

    expect(getAvailableRoutes(start)).toEqual([
      "market_alley_ruins",
      "rooftop_scrapline"
    ]);
    expect(startExpedition(start, "flooded_server_farm")).toBe(start);
    expect(startExpedition(start, "old_arcology_door")).toBe(start);

    const firstRun = startExpedition(start, "market_alley_ruins");
    const afterMarket = advanceGame(firstRun, firstRun.expedition.durationMs);
    expect(afterMarket.resources.scrap).toBeGreaterThan(0);
    expect(getAvailableRoutes(afterMarket)).toContain("flooded_server_farm");

    const withRouteData = {
      ...start,
      resources: { ...start.resources, routeData: 1 }
    };
    expect(getAvailableRoutes(withRouteData)).not.toContain("old_arcology_door");

    const serverReady = {
      ...afterMarket,
      resources: { ...afterMarket.resources, supplies: 3 }
    };
    const running = startExpedition(serverReady, "flooded_server_farm");
    const completed = advanceGame(running, running.expedition.durationMs);

    expect(completed.discoveries).toContain("flooded_server_farm");
    expect(completed.resources.routeData).toBeGreaterThan(start.resources.routeData);
    expect(getAvailableRoutes(completed)).toContain("canal_relay_rooftops");
    expect(getAvailableRoutes(completed)).not.toContain("old_arcology_door");

    const mapped = {
      ...completed,
      villageProjects: {
        completedProjectIds: [
          "patch-glowhouse-skylights",
          "rig-lantern-gate-beacon",
          "map-the-switchyard"
        ] as VillageProjectId[]
      }
    };
    expect(getAvailableRoutes(mapped)).toContain("neon_drain_switchyard");
    expect(getAvailableRoutes(mapped)).not.toContain("old_arcology_door");
    expect(ROUTE_ORDER.indexOf("canal_relay_rooftops")).toBe(
      ROUTE_ORDER.indexOf("flooded_server_farm") + 1
    );
    expect(ROUTE_ORDER.indexOf("neon_drain_switchyard")).toBe(
      ROUTE_ORDER.indexOf("canal_relay_rooftops") + 1
    );
    expect(ROUTE_ORDER.indexOf("neon_drain_switchyard")).toBeLessThan(
      ROUTE_ORDER.indexOf("old_arcology_door")
    );
    expect(ROUTES.neon_drain_switchyard).toMatchObject({
      durationMs: ROUTES.neon_drain_switchyard.durationMs,
      unlock: { project: "map-the-switchyard" },
      cost: { supplies: 5 },
      guaranteedRewards: {
        scrap: 48,
        routeData: 4,
        blueprints: 1
      }
    });
    expect(ROUTES.neon_drain_switchyard.chanceRewards).toEqual([
      {
        resource: "routeData",
        amount: 2,
        chance: 0.05,
        notification: "Switchyard side cache: breaker tags add extra route data."
      }
    ]);
    expect(ROUTES.neon_drain_switchyard.firstClearRewards).toEqual(
      expect.arrayContaining([
        { resource: "blueprints", amount: 1 },
        expect.objectContaining({ resource: "routeData", amount: 10 })
      ])
    );

    const switchyardRun = startExpedition(
      {
        ...mapped,
        resources: { ...mapped.resources, supplies: 100 }
      },
      "neon_drain_switchyard"
    );
    const afterSwitchyard = advanceGame(
      switchyardRun,
      switchyardRun.expedition.durationMs
    );
    expect(afterSwitchyard.discoveries).toContain("neon_drain_switchyard");
    expect(getAvailableRoutes(afterSwitchyard)).toContain("old_arcology_door");
    expect(afterSwitchyard.resources.blueprints).toBeGreaterThanOrEqual(1);
    expect(afterSwitchyard.notifications[0]).toContain(
      "Crew returned from Neon Drain Switchyard:"
    );
    expect(afterSwitchyard.notifications[0]).toContain("blueprints");
    expect(afterSwitchyard.notifications[0]).not.toContain("+10 route data");
    expect(
      afterSwitchyard.notifications.some(
        (note) =>
          note.startsWith("First clear of Neon Drain Switchyard:") &&
          note.includes("route data") &&
          note.includes("blueprints")
      )
    ).toBe(true);
    expect(afterSwitchyard.notifications).toContain(
      "Neon Drain Switchyard reveals a cleaner path toward the Major Expedition."
    );
    expect(afterSwitchyard.notifications).toContain(
      "Recovered intel: Switchyard breaker map connects a clean line to the Old Arcology Door; next, clear the door repeatedly for first Major Expedition readiness."
    );

    const repeatReady = {
      ...mapped,
      resources: { ...mapped.resources, supplies: 100 },
      discoveries: [
        ...mapped.discoveries,
        "neon_drain_switchyard"
      ] as RouteId[],
      prestige: {
        ...mapped.prestige,
        currentRunRouteCompletions: {
          ...mapped.prestige.currentRunRouteCompletions,
          neon_drain_switchyard: 1
        },
        lifetimeRouteCompletions: {
          ...mapped.prestige.lifetimeRouteCompletions,
          neon_drain_switchyard: 1
        }
      }
    };
    const repeatRun = startExpedition(repeatReady, "neon_drain_switchyard");
    const afterRepeat = advanceGame(repeatRun, repeatRun.expedition.durationMs);
    expect(
      afterRepeat.notifications.some((note) =>
        note.startsWith("First clear of Neon Drain Switchyard")
      )
    ).toBe(false);
  });

  it("applies village project costs, formula hooks, and route unlocks", () => {
    const start = createInitialGameState();
    expect(getAvailableVillageProjectIds(start)).toEqual([]);
    expect(getVillageProjectLockReason(start, "patch-glowhouse-skylights")).toBe(
      "Clear any starter route once."
    );

    const patchReady = {
      ...start,
      resources: {
        ...start.resources,
        ...projectCostResources("patch-glowhouse-skylights")
      },
      prestige: {
        ...start.prestige,
        currentRunRouteCompletions: {
          ...start.prestige.currentRunRouteCompletions,
          market_alley_ruins: 1
        }
      }
    };

    expect(getAvailableVillageProjectIds(patchReady)).toContain(
      "patch-glowhouse-skylights"
    );
    expect(canCompleteVillageProject(patchReady, "patch-glowhouse-skylights")).toBe(
      true
    );

    const withLights = completeVillageProject(
      patchReady,
      "patch-glowhouse-skylights"
    );
    expect(
      isVillageProjectCompleted(withLights, "patch-glowhouse-skylights")
    ).toBe(true);
    expect(withLights.resources.scrap).toBe(0);
    expect(withLights.resources.biomass).toBe(0);
    expect(getRates(withLights).biomassPerSecond).toBeCloseTo(5.5, 3);
    expect(completeVillageProject(withLights, "patch-glowhouse-skylights")).toBe(
      withLights
    );

    const beaconReady = {
      ...withLights,
      resources: {
        ...withLights.resources,
        ...projectCostResources("rig-lantern-gate-beacon")
      }
    };
    const marketDurationBeforeBeacon = getRouteDurationMs(
      beaconReady,
      "market_alley_ruins"
    );
    expect(canCompleteVillageProject(beaconReady, "rig-lantern-gate-beacon")).toBe(
      true
    );

    const withBeacon = completeVillageProject(beaconReady, "rig-lantern-gate-beacon");
    expect(
      isVillageProjectCompleted(withBeacon, "rig-lantern-gate-beacon")
    ).toBe(true);
    expect(withBeacon.resources.scrap).toBe(0);
    expect(withBeacon.resources.routeData).toBe(0);
    expect(getRouteDurationMs(withBeacon, "market_alley_ruins")).toBeLessThan(
      marketDurationBeforeBeacon
    );

    const mapReady = {
      ...withBeacon,
      resources: {
        ...withBeacon.resources,
        ...projectCostResources("map-the-switchyard")
      }
    };
    expect(getAvailableVillageProjectIds(mapReady)).toContain("map-the-switchyard");
    expect(canCompleteVillageProject(mapReady, "map-the-switchyard")).toBe(true);

    const withSwitchyard = completeVillageProject(mapReady, "map-the-switchyard");
    expect(isVillageProjectCompleted(withSwitchyard, "map-the-switchyard")).toBe(
      true
    );
    expect(getAvailableRoutes(withSwitchyard)).toContain("neon_drain_switchyard");
    expect(getAvailableVillageProjectIds(withSwitchyard)).toContain(
      "archive-departure-plans"
    );

    const archiveReady = {
      ...withSwitchyard,
      resources: { ...withSwitchyard.resources, routeData: 255, blueprints: 2 },
      prestige: {
        ...withSwitchyard.prestige,
        currentRunBlueprints: PRESTIGE_REQUIREMENTS.blueprints,
        currentRunRouteCompletions: {
          ...withSwitchyard.prestige.currentRunRouteCompletions,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };
    expect(canCompleteVillageProject(archiveReady, "archive-departure-plans")).toBe(
      true
    );

    const withArchive = completeVillageProject(
      archiveReady,
      "archive-departure-plans"
    );
    expect(
      isVillageProjectCompleted(withArchive, "archive-departure-plans")
    ).toBe(true);
    expect(withArchive.resources.blueprints).toBe(0);
    expect(withArchive.resources.routeData).toBe(180);

    const sameResourcesWithoutArchive = {
      ...withArchive,
      villageProjects: withSwitchyard.villageProjects
    };
    expect(getPrestigePreview(withArchive).routeMemoryGained).toBe(
      getPrestigePreview(sameResourcesWithoutArchive).routeMemoryGained + 2
    );
  });

  it("applies offline progress when deserializing a save", () => {
    const start = createInitialGameState(1000);
    const raw = serializeGame(start, 1000);
    const loaded = deserializeGame(raw, 61_000);

    expect(loaded.resources.biomass).toBeCloseTo(300, 3);
    expect(loaded.notifications[0]).toContain("While you were away for 1m");
    expect(loaded.notifications[0]).toContain("300 biomass");
  });

  it("serializes save metadata with version and lastSavedAt", () => {
    const raw = serializeGame(createInitialGameState(1000), 12_345);
    const payload = JSON.parse(raw);

    expect(payload.version).toBe(SAVE_VERSION);
    expect(payload.lastSavedAt).toBe(12_345);
    expect(payload.savedAt).toBeUndefined();
    expect(payload.state.version).toBe(SAVE_VERSION);
  });

  it("keeps legacy savedAt saves loadable for offline progress", () => {
    const raw = JSON.stringify({
      version: 6,
      savedAt: 1000,
      state: createInitialGameState(1000)
    });
    const loaded = deserializeGame(raw, 31_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources.biomass).toBeCloseTo(150, 3);
  });

  it("defaults missing village project and route completion state when loading old saves", () => {
    const {
      villageProjects: _villageProjects,
      prestige: _prestige,
      ...legacyState
    } = createInitialGameState(1000);
    const raw = JSON.stringify({
      version: 8,
      savedAt: 1000,
      state: {
        ...legacyState,
        version: 8,
        prestige: {
          runs: 0,
          currentRunBlueprints: 0
        }
      }
    });

    const loaded = deserializeGame(raw, 1000);

    expect(loaded.villageProjects).toEqual({ completedProjectIds: [] });
    expect(loaded.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(loaded.prestige.lifetimeRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(loaded.prestige.memoryPrimer).toEqual({ purchasedUpgradeIds: [] });
    expect(loaded.prestige.signalArchive).toEqual({
      purchasedRecordIds: [],
      activeConditionId: null,
      completedConditionIds: []
    });
  });

  it("migrates legacy project completion records into completed project ids", () => {
    const { villageProjects: _villageProjects, ...legacyState } =
      createInitialGameState(1000);
    const raw = JSON.stringify({
      version: 8,
      savedAt: 1000,
      state: {
        ...legacyState,
        version: 8,
        projects: {
          market_string_lights: { completed: true, completedAtMs: 12_000 },
          canal_relay_beacon: { completed: true, completedAtMs: 20_000 },
          arcology_go_bag: { completed: false, completedAtMs: null }
        }
      }
    });

    const loaded = deserializeGame(raw, 1000);

    expect(loaded.villageProjects.completedProjectIds).toEqual([
      "patch-glowhouse-skylights",
      "rig-lantern-gate-beacon"
    ]);
  });

  it("caps offline production at the MVP limit", () => {
    const start = createInitialGameState(1000);
    const loaded = applyOfflineProgress(start, OFFLINE_CAP_MS + 60 * 60 * 1000);

    expect(loaded.resources.biomass).toBeCloseTo(
      (OFFLINE_CAP_MS / 1000) * getRates(start).biomassPerSecond,
      3
    );
    expect(loaded.notifications[0]).toContain("(capped)");
  });

  it("completes active expeditions during offline progress", () => {
    const running = startExpedition(
      {
        ...createInitialGameState(1000),
        resources: {
          biomass: 0,
          parts: 8,
          supplies: 10,
          scrap: 1,
          routeData: 0,
          blueprints: 0,
          routeMemory: 0,
          steam: 0,
          charge: 0
        }
      },
      "flooded_server_farm"
    );
    const raw = serializeGame(running, 1000);
    const loaded = deserializeGame(raw, 181_000);

    expect(loaded.expedition.active).toBe(false);
    expect(loaded.resources.scrap).toBeGreaterThan(running.resources.scrap);
    expect(loaded.resources.routeData).toBeGreaterThan(running.resources.routeData);
    expect(
      loaded.notifications.some((note) =>
        note.startsWith(
          "Crew returned from Flooded Server Farm: +36 scrap, +2 route data, +2 steam."
        )
      )
    ).toBe(true);
    expect(
      loaded.notifications.some((note) =>
        note.startsWith(
          "First clear of Flooded Server Farm: +10 scrap, +2 route data, +1 blueprints."
        )
      )
    ).toBe(true);
  });

  it("keeps offline first Market Alley completion consistent with active ticking", () => {
    const visited = withOnboardingActions(
      markBuildingVisited(
        markBuildingVisited(
          pressGlowhouseBiomass(
            markBuildingVisited(createInitialGameState(1000), "greenhouse")
          ),
          "workshop"
        ),
        "expedition_gate"
      ),
      ["greenhouse", "workshop", "expedition_gate"]
    );
    const routeReady = {
      ...visited,
      resources: { ...visited.resources, supplies: 1 }
    };
    const running = startExpedition(routeReady, "market_alley_ruins");
    const activeCompleted = advanceGame(running, running.expedition.durationMs);
    const offlineCompleted = deserializeGame(
      serializeGame(running, running.totalElapsedMs),
      running.expedition.expectedCompletionAtMs
    );
    const activeObjective = getRunObjective(activeCompleted);
    const offlineObjective = getRunObjective(offlineCompleted);
    const activeRouteNotifications = getRouteReturnNotifications(activeCompleted);
    const offlineRouteNotifications = getRouteReturnNotifications(offlineCompleted);

    expect(activeCompleted.resources.scrap).toBe(offlineCompleted.resources.scrap);
    expect(activeCompleted.resources.routeData).toBe(
      offlineCompleted.resources.routeData
    );
    expect(activeCompleted.resources.blueprints).toBe(
      offlineCompleted.resources.blueprints
    );
    expect(activeCompleted.prestige.currentRunRouteCompletions).toEqual(
      offlineCompleted.prestige.currentRunRouteCompletions
    );
    expect(activeCompleted.discoveries).toEqual(offlineCompleted.discoveries);
    expect(activeCompleted.expedition.active).toBe(false);
    expect(offlineCompleted.expedition.active).toBe(false);
    expect(activeObjective).toMatchObject({
      id: "complete_project",
      title: "Build Patch Glowhouse Skylights",
      actionLabel: "Build project",
      targetPanel: "project_board",
      targetBuildingId: "project_board"
    });
    expect(offlineObjective).toMatchObject({
      id: activeObjective.id,
      title: activeObjective.title,
      actionLabel: activeObjective.actionLabel,
      targetPanel: activeObjective.targetPanel,
      targetBuildingId: activeObjective.targetBuildingId
    });
    expect(activeRouteNotifications).toEqual(offlineRouteNotifications);
    expect(offlineRouteNotifications).toEqual([
      "Crew returned from Market Alley Ruins: +12 scrap, +2 steam. Miri stamps the map before anyone can call it luck.",
      "First clear of Market Alley Ruins: +20 scrap, +1 route data.",
      "Recovered intel: Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, chase Skylights while Flooded Server Farm offers richer salvage."
    ]);
    expect(offlineCompleted.notifications[0]).toContain("While you were away");
  });

  it("chains earned auto-repeat expeditions during offline progress", () => {
    const earnedRoutineState = {
      ...createInitialGameState(1000),
      resources: {
        ...createInitialGameState().resources,
        supplies: 10
      },
      prestige: {
        ...createInitialGameState().prestige,
        memoryPrimer: {
          purchasedUpgradeIds: ["lantern_recall" as const]
        }
      }
    };
    const configured = setAutomationConfig(earnedRoutineState, {
      autoRepeatRouteId: "market_alley_ruins"
    });
    const running = startExpedition(configured, "market_alley_ruins");
    const loaded = applyOfflineProgress(
      running,
      OPENING_MARKET_ALLEY_DURATION_MS +
        ROUTES.market_alley_ruins.durationMs * 2 +
        1000
    );

    expect(
      loaded.prestige.lifetimeRouteCompletions.market_alley_ruins
    ).toBeGreaterThanOrEqual(3);
    expect(loaded.offlineReport?.expeditionsCompleted).toBeGreaterThanOrEqual(3);
    expect(loaded.offlineReport?.summary).toContain("expeditions returned");
  });

  it("migrates legacy upgrade ids when loading old saves", () => {
    const legacyState = {
      ...createInitialGameState(1000),
      version: 3,
      upgrades: {
        greenhouse_growth: 2,
        workshop_recycler: 1,
        drone_frames: 3
      }
    };
    const raw = JSON.stringify({
      version: 3,
      savedAt: 1000,
      state: legacyState
    });

    const loaded = deserializeGame(raw, 1000);

    expect(loaded.upgrades).toEqual({
      better_grow_lights: 2,
      recycled_tooling: 1,
      drone_packing: 3,
      village_routing_terminal: 0
    });
  });

  it("unlocks prestige through repeated Old Arcology Door completions", () => {
    let state = {
      ...createInitialGameState(),
      resources: {
        biomass: 0,
        parts: 8,
        supplies: 100,
        scrap: 0,
        routeData: 1,
        blueprints: 0,
        routeMemory: 0,
        steam: 0,
        charge: 0
      },
      discoveries: [
        "market_alley_ruins",
        "neon_drain_switchyard"
      ] as RouteId[]
    };

    for (let index = 0; index < PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions; index += 1) {
      const running = startExpedition(state, "old_arcology_door");
      state = advanceGame(running, running.expedition.durationMs);
    }

    expect(state.prestige.currentRunRouteCompletions.old_arcology_door).toBe(
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
    );
    expect(state.prestige.lifetimeRouteCompletions.old_arcology_door).toBe(
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
    );
    expect(getPrestigePreview(state).canPrestige).toBe(true);
    expect(getPrestigePreview(state).routeMemoryGained).toBeGreaterThan(0);
  });

  it("reports major expedition readiness without making archive prep a hard gate", () => {
    const state = {
      ...createInitialGameState(),
      resources: {
        biomass: 0,
        parts: 8,
        supplies: 10,
        scrap: 0,
        routeData: PRESTIGE_REQUIREMENTS.routeData,
        blueprints: 0,
        routeMemory: 0,
        steam: 0,
        charge: 0
      },
      prestige: {
        ...createInitialGameState().prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };

    const readiness = getMajorExpeditionReadiness(state);
    const routeMemoryPreview = readiness.rewardPreview.find(
      (reward) => reward.resource === "routeMemory"
    );

    expect(readiness.isReady).toBe(true);
    expect(routeMemoryPreview?.amount).toBeGreaterThan(0);
    expect(readiness.checklist).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "oldArcologyDoorCompletions",
          label: "First launch path: Old Arcology Door completions",
          complete: true
        }),
        expect.objectContaining({
          id: "archiveDeparturePlans",
          current: false,
          required: true,
          complete: false
        })
      ])
    );
  });

  it("performs a pure prestige reset while keeping permanent progress", () => {
    const visited = markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    );
    const start = {
      ...visited,
      totalElapsedMs: 123_000,
      expeditionCount: 4,
      resources: {
        biomass: 500,
        parts: 140,
        supplies: 45,
        scrap: 90,
        routeData: PRESTIGE_REQUIREMENTS.routeData,
        blueprints: PRESTIGE_REQUIREMENTS.blueprints,
        routeMemory: 2,
        steam: 3,
        charge: 0
      },
      upgrades: {
        better_grow_lights: 2,
        recycled_tooling: 1,
        drone_packing: 1,
        village_routing_terminal: 1
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1,
        currentRunBlueprints: PRESTIGE_REQUIREMENTS.blueprints,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: 7
        }
      }
    };
    const running = startExpedition(start, "market_alley_ruins");
    const preview = getPrestigePreview(running);

    const prestiged = completeMajorExpedition(running);

    expect(preview.canPrestige).toBe(true);
    expect(prestiged.prestige.runs).toBe(2);
    expect(prestiged.resources.routeMemory).toBe(2 + preview.routeMemoryGained);
    expect(prestiged.resources.blueprints).toBe(PRESTIGE_REQUIREMENTS.blueprints);
    expect(prestiged.resources.biomass).toBe(0);
    expect(prestiged.resources.parts).toBe(0);
    expect(prestiged.resources.supplies).toBe(0);
    expect(prestiged.resources.scrap).toBe(0);
    expect(prestiged.resources.routeData).toBe(0);
    expect(prestiged.resources.steam).toBe(0);
    expect(prestiged.upgrades).toEqual(createInitialGameState().upgrades);
    expect(prestiged.expedition.active).toBe(false);
    expect(prestiged.totalElapsedMs).toBe(running.totalElapsedMs);
    expect(prestiged.expeditionCount).toBe(running.expeditionCount);
    expect(prestiged.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(prestiged.prestige.currentRunBlueprints).toBe(0);
    expect(prestiged.prestige.lifetimeRouteCompletions.old_arcology_door).toBe(7);
    expect(getPrestigePreview(prestiged).canPrestige).toBe(false);
    expect(getAvailableRoutes(prestiged)).not.toContain("old_arcology_door");
    expect(prestiged.buildings.workshop.visited).toBe(true);
  });

  it("keeps future top-level persistent fields through the prestige reset path", () => {
    const futureState = {
      ...createInitialGameState(),
      futurePersistentMarker: { keep: true },
      prestige: {
        ...createInitialGameState().prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    } as GameState & { futurePersistentMarker: { keep: boolean } };

    const prestiged = completeMajorExpedition(futureState);

    expect(
      (prestiged as GameState & { futurePersistentMarker?: { keep: boolean } })
        .futurePersistentMarker
    ).toEqual({ keep: true });
    expect(prestiged.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
  });

  it("writes a first major expedition return summary", () => {
    const ready = {
      ...createInitialGameState(),
      resources: {
        biomass: 0,
        parts: 8,
        supplies: 10,
        scrap: 0,
        routeData: PRESTIGE_REQUIREMENTS.routeData,
        blueprints: 2,
        routeMemory: 0,
        steam: 0,
        charge: 0
      },
      prestige: {
        ...createInitialGameState().prestige,
        currentRunBlueprints: 2,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 1,
          neon_drain_switchyard: 1,
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };
    const preview = getPrestigePreview(ready);

    const prestiged = completeMajorExpedition(ready);

    expect(prestiged.notifications[0]).toBe(
      "Departure ceremony: Rainline Commons gathers at the Lantern Gate while Miri reads the route marks aloud and the crew carries the village plan past the rainline."
    );
    expect(prestiged.notifications[1]).toBe(
      `First Major Expedition returned with ${preview.routeMemoryGained} route memory remembered by Rainline Commons.`
    );
    expect(prestiged.notifications.join(" ")).not.toMatch(/prestige reset/i);
    expect(prestiged.notifications).toContain(
      "Route memory is ready at the Lantern Gate. Spend it before the next run settles into routine."
    );
    const summary = prestiged.notifications.find((notification) =>
      notification.startsWith("First return summary:")
    );
    expect(summary).toContain("Market Alley Ruins");
    expect(summary).toContain("Neon Drain Switchyard");
    expect(prestiged.notifications).toContain(
      `A rainline marker now burns beside the Lantern Gate with ${preview.routeMemoryGained} route memory etched into permanent village remembrance. The next run starts familiar, not empty.`
    );
    expect(getMiriDialogue(prestiged)).toBe(
      "Miri: See that mark by the gate? That is us coming back with proof, not just stories."
    );
  });

  it("does not prestige before a major expedition threshold is met", () => {
    const start = createInitialGameState();

    expect(getPrestigePreview(start)).toMatchObject({
      canPrestige: false,
      routeMemoryGained: 0
    });
    expect(completeMajorExpedition(start)).toBe(start);
  });
});

function projectCostResources(
  projectId: keyof typeof PROJECTS
): Partial<Record<ResourceId, number>> {
  return Object.fromEntries(
    PROJECTS[projectId].cost.map((cost) => [cost.resource, cost.amount])
  ) as Partial<Record<ResourceId, number>>;
}

function getRouteReturnNotifications(state: GameState): string[] {
  return state.notifications.filter(
    (notification) =>
      notification.startsWith("Crew returned from") ||
      notification.startsWith("First clear of") ||
      notification.startsWith("Recovered intel:") ||
      notification.endsWith("added to the village route board.")
  );
}

function withOnboardingActions(
  state: GameState,
  buildingIds: Array<keyof GameState["onboarding"]["firstActionAt"]> = [
    "greenhouse",
    "workshop",
    "expedition_gate",
    "project_board"
  ]
): GameState {
  return {
    ...state,
    onboarding: {
      ...state.onboarding,
      firstActionAt: {
        ...state.onboarding.firstActionAt,
        ...Object.fromEntries(
          buildingIds.map((buildingId) => [buildingId, state.totalElapsedMs])
        )
      }
    }
  };
}
