import { describe, expect, it } from "vitest";
import {
  applyLoadoutFrame,
  ascend,
  buildProject,
  buyPerk,
  buyUpgrade,
  canAscend,
  canBuyUpgrade,
  canStartRoute,
  clearWorksPosture,
  chooseWorkbenchMemory,
  completePressureCalibration,
  completeRoute,
  crankSnackMilestoneStatus,
  defaultRng,
  dismissTitle,
  dispatchFixer,
  equipRig,
  equipItem,
  effectiveModsForFixer,
  initialState,
  manualWork,
  manualWorkPreview,
  pendingCogs,
  pendingTurns,
  refineryRateMultiplier,
  getNextAction,
  getNextActionTarget,
  getPanelReadinessCue,
  getRouteLoopDecision,
  getWorksPosturePreview,
  applyQaState,
  applyRouteLoadoutMemory,
  isRouteCardPruned,
  routeDurationMs,
  routeReadinessBonus,
  routeReadinessEffectLine,
  routeRewardPreview,
  saveRouteLoadoutMemory,
  saveRigFrame,
  saveLoadoutFrame,
  applyRigFrame,
  selectWorksPosture,
  setDensityMode,
  setRouteDirective,
  setRouteLoopMode,
  setRouteLoopStopCondition,
  startRoute,
  shouldSurfaceRouteReturnNotice,
  tick,
  toggleCaptureMode,
  toggleQuietMode,
  runRefineryBatch,
  toggleAutoRoutes,
  toggleWorkbenchAutomation,
  toggleWorkbenchAutomationRule,
  upgradeCost
} from "./engine";
import {
  effectiveRouteCost,
  getInfrastructureForecast,
  getRefineryBatchPreview,
  routeCostReducerBreakdown
} from "./infrastructure";
import { buildSaveExportBundle, saveState, loadState, clearSave } from "./save";
import { simulateOffline } from "./offline";
import {
  getRouteForecast,
  getRouteReturnAutopsy,
  getRouteTopology,
  getWorksDiagnostics,
  majorExpeditionCompletionReport,
  previewAscension,
  secondRunComparisonReport
} from "./diagnostics";
import { canCompleteWatershed } from "./watershed";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  JOBS,
  PROJECT_ORDER,
  ROUTES
} from "./content";
import type { Equipment, GameState } from "./types";

describe("WTA sim - initial state", () => {
  it("has one fixer named Tib, zero resources, title not yet seen", () => {
    const s = initialState();
    expect(s.fixers.length).toBe(1);
    expect(s.fixers[0].name).toBe("Tib");
    expect(s.r.scrap).toBe(0);
    expect(s.hasSeenTitle).toBe(false);
    expect(s.v).toBe(18);
    expect(s.cycle).toBe(1);
    expect(s.settings.reducedMotion).toBe(false);
    expect(s.settings.densityMode).toBe("standard");
    expect(s.settings.quietMode).toBe(false);
    expect(s.settings.captureMode).toBe(false);
    expect(s.rigs.inventoryIds).toContain("lanternGovernor");
    expect(s.workbench.operator.callsign).toBe("Kettle-9");
    expect(s.refinery.scrap_to_power.allocation).toBe(0.2);
  });
});

describe("dismissTitle", () => {
  it("auto-dispatches the starter fixer on first entry", () => {
    const s = dismissTitle(initialState());
    expect(s.hasSeenTitle).toBe(true);
    expect(s.fixers[0].jobId).toBe("pick_scrap");
    expect(s.fixers[0].jobMsRemaining).toBeGreaterThan(0);
  });
});

describe("tick - fixer completion", () => {
  it("delivers scrap when a fixer finishes a pick_scrap job", () => {
    let s = dismissTitle(initialState());
    const seed = defaultRng(42);
    // Tick well past the duration
    for (let i = 0; i < 60; i++) s = tick(s, 100, seed);
    expect(s.r.scrap).toBeGreaterThan(0);
  });

  it("increments lifetime scrap on completion", () => {
    let s = dismissTitle(initialState());
    const seed = defaultRng(7);
    for (let i = 0; i < 60; i++) s = tick(s, 100, seed);
    expect(s.lifetime.scrap).toBeGreaterThan(0);
  });

  it("tracks wall-clock and time-played counters", () => {
    const before = initialState();
    const after = tick(before, 1000, defaultRng(3));
    expect(after.t).toBe(1000);
    expect(after.lastTickWall).toBe(before.lastTickWall + 1000);
    expect(after.lifetime.timePlayedMs).toBe(1000);
  });
});

describe("upgrades", () => {
  it("buys fixer_slot, hiring a second fixer", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 100 } };
    expect(canBuyUpgrade(s, "fixer_slot")).toBe(true);
    const before = s.fixers.length;
    s = buyUpgrade(s, "fixer_slot");
    expect(s.fixers.length).toBe(before + 1);
    expect(s.r.scrap).toBeLessThan(100);
  });

  it("upgrade cost scales", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 100_000 } };
    const c0 = upgradeCost(s, "fixer_slot");
    s = buyUpgrade(s, "fixer_slot");
    const c1 = upgradeCost(s, "fixer_slot");
    expect(c1).toBeGreaterThan(c0);
  });
});

describe("manual clicker", () => {
  it("adds immediate scrap and tracks click streaks", () => {
    let s = dismissTitle(initialState());
    s = manualWork(s);
    expect(s.r.scrap).toBeGreaterThan(0);
    expect(s.lifetime.scrap).toBe(s.r.scrap);
    expect(s.manual.clicks).toBe(1);
    expect(s.manual.streak).toBe(1);

    s = tick(s, 800, defaultRng(1));
    s = manualWork(s);
    expect(s.manual.clicks).toBe(2);
    expect(s.manual.streak).toBe(2);

    s = tick(s, 1600, defaultRng(1));
    s = manualWork(s);
    expect(s.manual.streak).toBe(1);
  });

  it("Crank Grip increases manual click yield", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 20 } };
    const before = manualWorkPreview(s).scrap;
    s = buyUpgrade(s, "hand_crank");
    const after = manualWorkPreview(s).scrap;
    expect(after).toBeGreaterThan(before);
  });

  it("gives first-pull grace and files a visible 10-pull snack milestone", () => {
    let s = dismissTitle(initialState());
    s = { ...s, t: 1_000 };
    s = manualWork(s);
    const firstPull = s.manual.lastScrap;
    s = manualWork(s);
    expect(s.manual.lastScrap).toBeGreaterThanOrEqual(firstPull);
    expect(manualWorkPreview(s).gracePullsRemaining).toBe(8);

    while (s.manual.clicks < 10) {
      s = manualWork(s);
    }

    expect(crankSnackMilestoneStatus(s.manual.clicks).reached).toBe(true);
    expect(s.log.at(-1)?.kind).toBe("milestone");
    expect(s.log.at(-1)?.text).toContain("10-pull snack milestone");

    const beforePenalty = s.manual.lastScrap;
    s = manualWork(s);
    expect(s.manual.lastScrap).toBeLessThan(beforePenalty);
  });
});

describe("refinery", () => {
  it("scrap -> power conversion drains scrap and produces power when enabled", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 100 } };
    s = {
      ...s,
      refinery: {
        ...s.refinery,
        scrap_to_power: { enabled: true, allocation: 1 }
      }
    };
    const before = { scrap: s.r.scrap, power: s.r.power };
    s = tick(s, 1000, defaultRng(1));
    expect(s.r.scrap).toBeLessThan(before.scrap);
    expect(s.r.power).toBeGreaterThan(before.power);
  });
});

describe("charge & ascend", () => {
  it("ascend mints cogs from charge and route proof", () => {
    let s = initialState();
    s = {
      ...s,
      r: {
        ...s.r,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      }
    };
    expect(canAscend(s)).toBe(true);
    expect(pendingCogs(s)).toBe(1);
    expect(pendingTurns(s)).toBeGreaterThan(0);
    const next = ascend(s);
    expect(next.r.cogs).toBe(1);
    expect(next.ascension.count).toBe(1);
    expect(next.r.charge).toBe(0);
    expect(next.lifetime.ascends).toBe(1);
  });

  it("buying a perk costs cogs and adds a stack", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, cogs: 5 } };
    s = buyPerk(s, "scrap_bonus");
    expect(s.r.cogs).toBe(4);
    expect(s.ascension.perks.scrapBonus).toBe(1);
  });

  it("makes Charge Condenser a real Refinery v2 rate upgrade", () => {
    const baseState: GameState = {
      ...initialState(),
      charging: true,
      r: { ...initialState().r, light: 100 }
    };
    const base = tick(baseState, 1000, defaultRng(1));
    const condenser = tick(
      {
        ...baseState,
        projects: { ...baseState.projects, charge_condenser: true }
      },
      1000,
      defaultRng(1)
    );

    expect(condenser.r.charge).toBeGreaterThan(base.r.charge);
    expect(condenser.r.light).toBeLessThan(base.r.light);
    expect(condenser.chargeRate).toBeGreaterThan(base.chargeRate);
  });

  it("preserves certified route compression through Route Memory and resets temporary state", () => {
    let s = routeMemoryAscensionReadyState();
    const certified = s.infrastructure.bestRouteReturn;
    expect(certified?.routeId).toBe("gear_stair");
    expect(s.routeReadiness.stacks.length).toBeGreaterThan(0);

    const post = ascend(s);
    const projectOnly = routeCostReducerBreakdown({
      ...post,
      infrastructure: { ...post.infrastructure, bestRouteReturn: null }
    });
    const preserved = routeCostReducerBreakdown(post);
    const projectOnlyCost = effectiveRouteCost(
      { ...post, infrastructure: { ...post.infrastructure, bestRouteReturn: null } },
      ROUTES.sump_dive.cost
    );
    const preservedCost = effectiveRouteCost(post, ROUTES.sump_dive.cost);

    expect(post.infrastructure.bestRouteReturn?.routeId).toBe("gear_stair");
    expect(post.completedRoutes.gear_stair).toBeGreaterThan(0);
    expect(post.lastRouteReturn?.routeLabel).toBe("Gear Stair Survey");
    expect(post.lastRouteReturn?.filedAtCycle).toBe(1);
    expect(post.cycle).toBe(2);
    expect(post.routeReadiness.stacks).toHaveLength(0);
    expect(post.r.charge).toBe(0);
    expect(post.r.height).toBe(0);
    expect(post.r.insight).toBe(0);
    expect(preserved.current).toBeGreaterThan(projectOnly.current);
    expect(preservedCost.scrap ?? 0).toBeLessThanOrEqual(projectOnlyCost.scrap ?? 0);
    expect(preservedCost.power ?? 0).toBeLessThanOrEqual(projectOnlyCost.power ?? 0);
  });

  it("files slow Calibration Rail progress and capped residue through Major Expedition", () => {
    const readyBase = routeMemoryAscensionReadyState();
    const ready: GameState = {
      ...readyBase,
      r: {
        ...readyBase.r,
        charge: ASCEND_CHARGE_THRESHOLD * 3,
        height: ASCEND_HEIGHT_THRESHOLD * 2,
        insight: ASCEND_INSIGHT_THRESHOLD * 2
      },
      worksLedger: {
        railXp: 96,
        residue: 23,
        routeFamilyMastery: {},
        atlasClues: {},
        lastRailSource: "fixture",
        lastResidueSource: "fixture"
      }
    };
    const preRailDuration = routeDurationMs(
      { ...ready, worksLedger: initialState().worksLedger },
      ROUTES.sump_dive
    );

    const post = ascend(ready);

    expect(post.worksLedger.railXp).toBeGreaterThan(ready.worksLedger.railXp);
    expect(post.worksLedger.residue).toBe(24);
    expect(post.r.scrap).toBeGreaterThan(0);
    expect(post.r.power).toBeGreaterThan(0);
    expect(post.worksLedger.lastRailSource).toContain("Calibration Rail XP");
    expect(post.worksLedger.lastResidueSource).toContain("24/24");
    expect(routeDurationMs(post, ROUTES.sump_dive)).toBeLessThan(preRailDuration);
  });

  it("advances bounded Sump mastery and Atlas proof through repeated route returns", () => {
    let state: GameState = {
      ...initialState(),
      hasSeenTitle: true,
      r: { ...initialState().r, scrap: 500, power: 80 }
    };

    state = completeRoute(startRoute(state, "sump_dive"));
    state = {
      ...state,
      r: { ...state.r, scrap: 500, power: 80 }
    };
    state = completeRoute(startRoute(state, "sump_dive"));

    const baselineCost = effectiveRouteCost(
      { ...state, worksLedger: initialState().worksLedger },
      ROUTES.sump_dive.cost,
      ROUTES.sump_dive
    );
    const masteredCost = effectiveRouteCost(state, ROUTES.sump_dive.cost, ROUTES.sump_dive);

    expect(state.worksLedger.routeFamilyMastery.sump).toBe(1);
    expect(state.worksLedger.atlasClues.sump_pressure).toBe("proven");
    expect(masteredCost.scrap ?? 0).toBeLessThan(baselineCost.scrap ?? 0);
    expect(effectiveRouteCost(state, ROUTES.gear_stair.cost, ROUTES.gear_stair)).toEqual(
      effectiveRouteCost(
        { ...state, worksLedger: initialState().worksLedger },
        ROUTES.gear_stair.cost,
        ROUTES.gear_stair
      )
    );
  });

  it("opens the Crown Intake route family as high-route proof without adding a detached map", () => {
    let state: GameState = {
      ...initialState(),
      hasSeenTitle: true,
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        light: 240,
        charge: 220,
        height: 160,
        insight: 40
      }
    };
    const baseCharge = routeRewardPreview(state, "crown_intake").charge ?? 0;

    expect(canStartRoute(state, "crown_intake")).toBe(true);
    state = completeRoute(startRoute(state, "crown_intake"));

    expect(state.lastRouteReturn?.routeLabel).toBe("Crown Intake Sounding");
    expect(state.lastRouteReturn?.foundRigLabel).toBe("Veil Gyroscope");
    expect(state.rigs.inventoryIds).toContain("veilGyroscope");

    state = {
      ...state,
      r: { ...state.r, light: 240, charge: 220, height: 160, insight: 40 }
    };
    state = completeRoute(startRoute(state, "crown_intake"));

    expect(routeRewardPreview(state, "crown_intake").charge ?? 0).toBe(baseCharge + 10);
    expect(getRouteForecast(state, "riser_echo").feedChains[0].sourceDistrict).toBe(
      "Crown Intake"
    );
  });

  it("does not preserve certified route compression without Route Memory", () => {
    const ready = routeMemoryAscensionReadyState();
    const withoutMemory = {
      ...ready,
      projects: {
        ...ready.projects,
        route_memory: false
      }
    };

    const post = ascend(withoutMemory);

    expect(post.infrastructure.bestRouteReturn).toBeNull();
    expect(post.completedRoutes.gear_stair).toBeUndefined();
    expect(post.lastRouteReturn).toBeNull();
  });

  it("keeps preserved route memory from firing stale route-return urgency", () => {
    const ascended = ascend(routeMemoryAscensionReadyState());
    const post = {
      ...ascended,
      r: { ...ascended.r, cogs: 0 },
      activePanel: "works" as const
    };
    const objective = getNextActionTarget(post);
    const routeCue = getPanelReadinessCue(post, "routes", objective);

    expect(post.lastRouteReturn?.filedAtCycle).not.toBe(post.cycle);
    expect(shouldSurfaceRouteReturnNotice(post)).toBe(false);
    expect(objective.priority).not.toBe("route-return");
    expect(routeCue.status).not.toBe("reward");
  });
});

function routeMemoryAscensionReadyState(): GameState {
  let s: GameState = {
    ...initialState(),
    hasSeenTitle: true,
    r: {
      ...initialState().r,
      scrap: 1_000,
      power: 500,
      light: 200,
      charge: ASCEND_CHARGE_THRESHOLD,
      height: ASCEND_HEIGHT_THRESHOLD,
      insight: ASCEND_INSIGHT_THRESHOLD
    },
    completedRoutes: { sump_dive: 2 },
    lifetime: { ...initialState().lifetime, routes: 2 },
    projects: {
      pumphouse_clock: true,
      coil_ledger: true,
      route_memory: true
    },
    routeReadiness: {
      ...initialState().routeReadiness,
      stacks: [
        {
          routeId: "gear_stair",
          routeLabel: "Gear Stair Survey",
          family: "gear"
        }
      ]
    },
    activePanel: "ascend"
  };
  s = completeRoute(startRoute(s, "gear_stair"));
  return {
    ...s,
    r: {
      ...s.r,
      scrap: 900,
      power: 420,
      light: 200,
      charge: ASCEND_CHARGE_THRESHOLD,
      height: ASCEND_HEIGHT_THRESHOLD,
      insight: ASCEND_INSIGHT_THRESHOLD
    }
  };
}

function worksPostureReadyState(): GameState {
  return {
    ...initialState(),
    hasSeenTitle: true,
    r: {
      ...initialState().r,
      scrap: 1_000,
      power: 500,
      light: 200,
      charge: 120,
      height: 120,
      insight: 24
    },
    lifetime: {
      ...initialState().lifetime,
      routes: 7,
      ascends: 1,
      timePlayedMs: 20 * 60_000
    },
    completedRoutes: { sump_dive: 3, gear_stair: 3, riser_echo: 1 },
    projects: { pumphouse_clock: true, coil_ledger: true, route_memory: true },
    infrastructure: {
      bestRouteReturn: {
        routeId: "gear_stair",
        routeLabel: "Gear Stair Survey",
        reward: { scrap: 48, power: 8, charge: 16, height: 34, insight: 5 },
        score: 80,
        completedCount: 3,
        filedAtCycle: 1
      }
    },
    ascension: { count: 1, perks: {}, turns: 2 },
    cycle: 2
  };
}

describe("Session 7 Works posture", () => {
  it("selects, switches, and clears one reversible posture slot", () => {
    const ready = worksPostureReadyState();
    const selected = selectWorksPosture(ready, "survey");
    const switched = selectWorksPosture(selected, "lamplight");
    const cleared = clearWorksPosture(switched);

    expect(selectWorksPosture(initialState(), "survey").worksPosture.active).toBe("balanced");
    expect(selected.worksPosture.active).toBe("survey");
    expect(selected.worksPosture.retunesThisExpedition).toBe(1);
    expect(switched.worksPosture.active).toBe("lamplight");
    expect(switched.worksPosture.retunesThisExpedition).toBe(2);
    expect(cleared.worksPosture.active).toBe("balanced");
    expect(cleared.worksPosture.retunesThisExpedition).toBe(3);
  });

  it("keeps Balanced posture behavior identical to no posture", () => {
    const ready = worksPostureReadyState();
    const balanced: GameState = {
      ...ready,
      worksPosture: {
        unlocked: true,
        active: "balanced",
        unlockedIds: ["survey", "lamplight", "foundry"],
        retunesThisExpedition: 0,
        lastRetunedAtExpedition: 0
      }
    };

    expect(routeRewardPreview(balanced, "riser_echo")).toEqual(
      routeRewardPreview(ready, "riser_echo")
    );
    expect(effectiveRouteCost(balanced, ROUTES.riser_echo.cost)).toEqual(
      effectiveRouteCost(ready, ROUTES.riser_echo.cost)
    );
    expect(refineryRateMultiplier(balanced)).toBe(refineryRateMultiplier(ready));
  });

  it("previews and applies Survey route-proof value with route dispatch snapshotting", () => {
    const ready = worksPostureReadyState();
    const preview = getWorksPosturePreview(ready, "survey");
    const selected = selectWorksPosture(ready, "survey");

    expect(preview.deltas[0].label).toContain("forecast");
    expect(preview.deltas[0].before).not.toBe(preview.deltas[0].after);
    expect(routeRewardPreview(selected, "riser_echo").charge ?? 0).toBeGreaterThan(
      routeRewardPreview(ready, "riser_echo").charge ?? 0
    );
    expect(routeDurationMs(selected, ROUTES.riser_echo)).toBe(routeDurationMs(ready, ROUTES.riser_echo));

    const launched = startRoute(selected, "riser_echo");
    const switched = selectWorksPosture(launched, "foundry");
    const returned = completeRoute(switched);

    expect(launched.activeRoute?.worksPostureId).toBe("survey");
    expect(returned.lastRouteReturn?.worksPosture?.label).toBe("Survey Posture");
    expect(getRouteReturnAutopsy(returned)?.contributions.map((item) => item.label)).toContain(
      "Works posture"
    );
  });

  it("applies Lamplight and Foundry postures to their exact existing surfaces", () => {
    const ready = worksPostureReadyState();
    const lamplight = selectWorksPosture(ready, "lamplight");
    const foundry = selectWorksPosture(ready, "foundry");
    const baseBatch = getRefineryBatchPreview(ready, "scrap_to_power");
    const postureBatch = getRefineryBatchPreview(foundry, "scrap_to_power");

    expect(effectiveRouteCost(lamplight, ROUTES.riser_echo.cost).light ?? 0).toBeLessThan(
      effectiveRouteCost(ready, ROUTES.riser_echo.cost).light ?? 0
    );
    expect(refineryRateMultiplier(foundry)).toBeGreaterThan(refineryRateMultiplier(ready));
    expect(postureBatch?.outputAmount ?? 0).toBeGreaterThan(baseBatch?.outputAmount ?? 0);
  });

  it("round-trips and migrates posture state through save/load", () => {
    clearSave();
    const selected = selectWorksPosture(worksPostureReadyState(), "foundry");
    saveState(selected);
    const loaded = loadState();

    expect(loaded?.worksPosture.active).toBe("foundry");
    expect(loaded?.worksPosture.retunesThisExpedition).toBe(1);

    clearSave();
    const legacy = {
      ...initialState(),
      v: 9,
      r: { ...initialState().r, scrap: 88 }
    } as Record<string, unknown>;
    delete legacy.worksPosture;
    localStorage.setItem("wta_combined_prototype_v2", JSON.stringify(legacy));

    const migrated = loadState();
    expect(migrated?.v).toBe(18);
    expect(migrated?.worksPosture.active).toBe("balanced");
    expect(migrated?.worksLedger.railXp).toBe(0);
    expect(migrated?.worksLedger.residue).toBe(0);
    expect(migrated?.worksTexture.acknowledgedAnomalyAtRouteCount).toBe(0);

    clearSave();
    const legacyPosture = {
      ...worksPostureReadyState(),
      worksPosture: {
        selectedId: "bench_steward",
        changedAtCycle: 2,
        changeCount: 1
      }
    } as Record<string, unknown>;
    localStorage.setItem("wta_combined_prototype_v2", JSON.stringify(legacyPosture));

    const migratedPosture = loadState();
    expect(migratedPosture?.worksPosture.active).toBe("lamplight");
    expect(migratedPosture?.worksPosture.unlockedIds).toEqual([
      "survey",
      "lamplight",
      "foundry"
    ]);
    clearSave();
  });

  it("unlocks only after Route Memory preserves certified proof through a Major Expedition", () => {
    const almostReady: GameState = {
      ...worksPostureReadyState(),
      cycle: 1,
      ascension: { count: 0, perks: {}, turns: 0 }
    };
    const noRouteMemory: GameState = {
      ...worksPostureReadyState(),
      projects: { pumphouse_clock: true, coil_ledger: true }
    };

    expect(getWorksPosturePreview(almostReady, "survey").unlocked).toBe(false);
    expect(getWorksPosturePreview(noRouteMemory, "survey").unlocked).toBe(false);
    expect(getWorksPosturePreview(worksPostureReadyState(), "survey").unlocked).toBe(true);
  });

  it("does not create NextAction or tab urgency from informational posture state alone", () => {
    const postureOnly: GameState = {
      ...initialState(),
      hasSeenTitle: true,
      ascension: { count: 1, perks: {}, turns: 1 },
      cycle: 2,
      worksPosture: {
        unlocked: true,
        active: "lamplight",
        unlockedIds: ["survey", "lamplight", "foundry"],
        retunesThisExpedition: 1,
        lastRetunedAtExpedition: 1
      }
    };
    const objective = getNextActionTarget(postureOnly);
    const ascendCue = getPanelReadinessCue(postureOnly, "ascend", objective);
    const routeCue = getPanelReadinessCue(postureOnly, "routes", objective);

    expect(objective.priority).not.toBe("cogs");
    expect(objective.targetId).not.toContain("posture");
    expect(ascendCue.status).not.toBe("ready");
    expect(routeCue.status).not.toBe("reward");
  });
});

describe("routes and projects", () => {
  it("starts and completes a timed route with height, insight, and a first drop", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 100, power: 20 } };
    expect(canStartRoute(s, "sump_dive")).toBe(true);

    s = startRoute(s, "sump_dive");
    expect(s.activeRoute?.routeId).toBe("sump_dive");

    s = completeRoute(s);
    expect(s.activeRoute).toBeNull();
    expect(s.r.height).toBeGreaterThan(0);
    expect(s.r.insight).toBeGreaterThan(0);
    expect(s.inventory.some((item) => item.id === "route_sump_dive_salvage")).toBe(true);
    expect(s.rigs.inventoryIds).toContain("coilBasket");
    expect(s.lastRouteReturn?.routeLabel).toBe("Sump Salvage Dive");
    expect(s.lastRouteReturn?.foundEquipmentLabel).toBe("Salvage Sense");
    expect(s.lastRouteReturn?.foundRigLabel).toBe("Coil Basket");
  });

  it("forecasts route reward and next threshold from simulator state", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 100, power: 20 } };
    const forecast = getRouteForecast(s, "sump_dive");

    s = completeRoute(startRoute(s, "sump_dive"));

    expect(forecast.expectedReward.height).toBeCloseTo(
      s.lastRouteReturn?.reward.height ?? 0
    );
    expect(forecast.expectedReward.insight).toBeCloseTo(
      s.lastRouteReturn?.reward.insight ?? 0
    );
    expect(forecast.nextThreshold.label).toBe("Sump Light Filter");
    expect(forecast.nextThreshold.beforeText).toContain("Height, and Insight only");
    expect(forecast.bottleneck).toContain("Sump Light Filter");
  });

  it("applies selected route directives to bounded reward previews and return summaries", () => {
    const ready = {
      ...initialState(),
      r: { ...initialState().r, scrap: 120, power: 24 }
    };
    const base = routeRewardPreview(ready, "sump_dive");
    const haulState = setRouteDirective(ready, "sump_dive", "materials");
    const proofState = setRouteDirective(ready, "sump_dive", "proof");
    const haul = routeRewardPreview(haulState, "sump_dive");
    const proof = routeRewardPreview(proofState, "sump_dive");

    expect(haul.scrap ?? 0).toBeGreaterThan(base.scrap ?? 0);
    expect(haul.height ?? 0).toBeLessThan(base.height ?? 0);
    expect(proof.height ?? 0).toBeGreaterThan(base.height ?? 0);
    expect(proof.power ?? 0).toBeLessThan(base.power ?? 0);

    const returned = completeRoute(startRoute(proofState, "sump_dive"));
    expect(returned.lastRouteReturn?.directive.label).toBe("Route proof");
    expect(returned.lastRouteReturn?.directive.returnText).toContain("threshold");
    expect(returned.lastRouteReturn?.reward.height ?? 0).toBeCloseTo(proof.height ?? 0);
    expect(getRouteReturnAutopsy(returned)?.contributions.map((item) => item.label)).toContain(
      "Directive"
    );
  });

  it("caps expedition prep readiness, makes its payoff inspectable, and consumes it on ascent", () => {
    let s = setRouteDirective(
      {
        ...initialState(),
        r: {
          ...initialState().r,
          scrap: 900,
          power: 260,
          charge: 550,
          height: ASCEND_HEIGHT_THRESHOLD,
          insight: ASCEND_INSIGHT_THRESHOLD
        },
        completedRoutes: { gear_stair: 5 },
        lifetime: { ...initialState().lifetime, routes: 5 }
      },
      "gear_stair",
      "expeditionPrep"
    );

    s = completeRoute(startRoute(s, "gear_stair"));
    s = { ...s, r: { ...s.r, scrap: 900, power: 260 } };
    s = completeRoute(startRoute(s, "gear_stair"));
    s = { ...s, r: { ...s.r, scrap: 900, power: 260 } };
    s = completeRoute(startRoute(s, "gear_stair"));

    expect(s.routeReadiness.stacks).toHaveLength(2);
    expect(routeReadinessBonus(s).charge).toBe(90);
    expect(routeReadinessEffectLine(s)).toContain("2/2 readiness");
    expect(s.lastRouteReturn?.readiness?.total).toBe(2);

    const withoutReadiness: GameState = {
      ...s,
      routeReadiness: { ...s.routeReadiness, stacks: [] }
    };
    expect(canAscend(s)).toBe(true);
    expect(pendingCogs(s)).toBeGreaterThan(pendingCogs(withoutReadiness));

    const next = ascend(s);
    expect(next.routeReadiness.stacks).toHaveLength(0);
    expect(next.r.cogs).toBeGreaterThan(pendingCogs(withoutReadiness));
  });

  it("lets Crown Intake readiness contribute capped Expedition proof", () => {
    let state: GameState = {
      ...initialState(),
      hasSeenTitle: true,
      r: {
        ...initialState().r,
        light: 240,
        charge: 220,
        height: 160,
        insight: 40
      }
    };
    state = setRouteDirective(state, "crown_intake", "expeditionPrep");
    state = completeRoute(startRoute(state, "crown_intake"));

    expect(state.routeReadiness.stacks[0]).toMatchObject({
      routeId: "crown_intake",
      family: "crown"
    });
    expect(routeReadinessBonus(state)).toEqual({ charge: 120, height: 35, insight: 3 });
    expect(routeReadinessEffectLine(state)).toContain("1/2 readiness");
  });

  it("lets Riser Echo feed a capped Gear Stair cadence bonus with attribution", () => {
    let s: GameState = {
      ...initialState(),
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        light: 180,
        height: 100,
        insight: 20
      }
    };
    const baseDuration = routeDurationMs(s, ROUTES.gear_stair);
    const baseCharge = routeRewardPreview(s, "gear_stair").charge ?? 0;

    s = completeRoute(startRoute(s, "riser_echo"));
    const oneStackDuration = routeDurationMs(s, ROUTES.gear_stair);
    expect(oneStackDuration).toBe(Math.round(baseDuration * 0.95));
    expect(s.lastRouteReturn?.feedChains[0].sourceDistrict).toBe("Riser Vents");
    expect(s.lastRouteReturn?.feedChains[0].targetDistrict).toBe("Gear Stair");
    expect(getRouteReturnAutopsy(s)?.contributions.map((item) => item.label)).toContain(
      "Route feed chain"
    );

    s = { ...s, r: { ...s.r, scrap: 1_000, power: 500, light: 180 } };
    s = completeRoute(startRoute(s, "riser_echo"));
    const cappedDuration = routeDurationMs(s, ROUTES.gear_stair);
    expect(cappedDuration).toBe(Math.round(baseDuration * 0.9));

    s = { ...s, r: { ...s.r, scrap: 1_000, power: 500, light: 180 } };
    s = completeRoute(startRoute(s, "riser_echo"));
    expect(routeDurationMs(s, ROUTES.gear_stair)).toBe(cappedDuration);

    const forecast = getRouteForecast(s, "gear_stair");
    expect(forecast.feedChains[0].stacks).toBe(2);
    expect(forecast.feedChains[0].durationReduction).toBeCloseTo(0.1);
    expect(forecast.feedChains[0].effectText).toContain("capped at 10%");
    expect(routeRewardPreview(s, "gear_stair").charge ?? 0).toBeGreaterThanOrEqual(baseCharge);

    const gearReturn = completeRoute(startRoute({
      ...s,
      r: { ...s.r, scrap: 1_000, power: 500, light: 180 }
    }, "gear_stair"));
    expect(
      getRouteReturnAutopsy(gearReturn)?.contributions.find(
        (item) => item.label === "Route feed chain" && item.detail.includes("Riser Vents -> Gear Stair")
      )
    ).toBeTruthy();
  });

  it("lets Gear Stair feed a capped Sump relay and exposes station topology status", () => {
    let s: GameState = {
      ...initialState(),
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        height: 80,
        insight: 12
      }
    };
    const baseDuration = routeDurationMs(s, ROUTES.sump_dive);

    s = completeRoute(startRoute(s, "gear_stair"));
    const oneStackDuration = routeDurationMs(s, ROUTES.sump_dive);
    expect(oneStackDuration).toBeLessThan(baseDuration);
    expect(s.lastRouteReturn?.feedChains[0].sourceDistrict).toBe("Gear Stair");
    expect(s.lastRouteReturn?.feedChains[0].targetDistrict).toBe("Sump Works");

    s = { ...s, r: { ...s.r, scrap: 1_000, power: 500, height: 80 } };
    s = completeRoute(startRoute(s, "gear_stair"));
    const cappedDuration = routeDurationMs(s, ROUTES.sump_dive);
    expect(cappedDuration).toBeLessThan(oneStackDuration);

    s = { ...s, r: { ...s.r, scrap: 1_000, power: 500, height: 80 } };
    s = completeRoute(startRoute(s, "gear_stair"));
    expect(routeDurationMs(s, ROUTES.sump_dive)).toBe(cappedDuration);
    expect(getRouteForecast(s, "sump_dive").feedChains[0].durationReduction).toBeCloseTo(0.08);

    const topology = getRouteTopology(s);
    const sumpNode = topology.nodes.find((node) => node.routeId === "sump_dive");
    const sumpRelay = topology.links.find((link) => link.id === "gear_stair_sump_relay");
    expect(sumpNode?.stationContext).toContain("Refinery + Workshop");
    expect(topology.stationCue.status).toBe("available");
    expect(topology.stationCue.detail).toContain("Pumphouse Clock");
    expect(sumpRelay?.status).toBe("2/2");
    expect(sumpRelay?.topologyText).toContain("drain relay");
  });

  it("lets filed Sump proof prime Gear Stair while preserving the Riser feed", () => {
    let s: GameState = {
      ...initialState(),
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        light: 180,
        height: 100,
        insight: 20
      }
    };
    const baseDuration = routeDurationMs(s, ROUTES.gear_stair);

    s = completeRoute(startRoute(s, "sump_dive"));
    s = { ...s, r: { ...s.r, scrap: 1_000, power: 500, light: 180 } };
    s = completeRoute(startRoute(s, "sump_dive"));

    const oneStack = getRouteForecast(s, "gear_stair").feedChains.find(
      (feed) => feed.id === "sump_prime_gear_switchback"
    );
    expect(oneStack?.stacks).toBe(1);
    expect(oneStack?.durationReduction).toBeCloseTo(0.03);
    expect(routeDurationMs(s, ROUTES.gear_stair)).toBe(Math.round(baseDuration * 0.97));
    expect(s.lastRouteReturn?.feedChains.some((feed) => feed.id === "sump_prime_gear_switchback")).toBe(true);

    for (let i = 0; i < 3; i += 1) {
      s = { ...s, r: { ...s.r, scrap: 1_000, power: 500, light: 180 } };
      s = completeRoute(startRoute(s, "sump_dive"));
    }

    const capped = getRouteForecast(s, "gear_stair").feedChains.find(
      (feed) => feed.id === "sump_prime_gear_switchback"
    );
    expect(capped?.stacks).toBe(2);
    expect(capped?.durationReduction).toBeCloseTo(0.06);

    s = { ...s, completedRoutes: { ...s.completedRoutes, riser_echo: 2 } };
    const feedIds = getRouteForecast(s, "gear_stair").feedChains.map((feed) => feed.id);
    expect(feedIds).toEqual(
      expect.arrayContaining(["riser_vent_gear_cadence", "sump_prime_gear_switchback"])
    );
    expect(routeDurationMs(s, ROUTES.gear_stair)).toBe(Math.round(baseDuration * 0.84));
  });

  it("derives full station topology from existing project unlock and cost state", () => {
    const s: GameState = {
      ...initialState(),
      r: {
        ...initialState().r,
        power: 40,
        charge: 40,
        height: 80,
        insight: 6
      },
      projects: { ...initialState().projects, pumphouse_clock: true }
    };
    const topology = getRouteTopology(s);
    const stations = new Map(topology.stations.map((station) => [station.projectId, station]));

    expect(topology.stations.map((station) => station.projectId)).toEqual(PROJECT_ORDER);
    expect(stations.get("pumphouse_clock")?.status).toBe("online");
    expect(stations.get("coil_ledger")?.status).toBe("available");
    expect(stations.get("gearwell_window")?.sourceDistrict).toContain("Riser Vents");
    expect(stations.get("route_memory")?.status).toBe("locked");
    expect(stations.get("route_memory")?.unlockText).toContain("Charge");
  });

  it("reports locked route and locked station topology without creating urgency", () => {
    const s: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, insight: 1 },
      activePanel: "works"
    };
    const topology = getRouteTopology(s);
    const gearNode = topology.nodes.find((node) => node.routeId === "gear_stair");
    const objective = getNextActionTarget(s);
    const routeCue = getPanelReadinessCue(s, "routes", objective);

    expect(gearNode?.state).toBe("locked");
    expect(gearNode?.status).toContain("Height");
    expect(topology.stationCue.status).toBe("locked");
    expect(topology.stationCue.detail).toContain("needs 1 more Insight");
    expect(objective.priority).not.toBe("route-return");
    expect(routeCue.status).not.toBe("reward");
  });

  it("forecasts saved route kit deltas and only applies them through explicit intent", () => {
    let s: GameState = {
      ...initialState(),
      r: { ...initialState().r, scrap: 400, power: 140, height: 20 },
      rigs: {
        ...initialState().rigs,
        inventoryIds: [...initialState().rigs.inventoryIds, "coilBasket" as const]
      }
    };

    s = equipRig(s, "coilBasket");
    s = saveRouteLoadoutMemory(s, "gear_stair");
    s = equipRig(s, "salvageYoke");

    const currentCharge = routeRewardPreview(s, "gear_stair").charge ?? 0;
    const forecast = getRouteForecast(s, "gear_stair");
    const saved = applyRouteLoadoutMemory(s, "gear_stair");
    const savedCharge = routeRewardPreview(saved, "gear_stair").charge ?? 0;

    expect(forecast.loadout.status).toBe("saved");
    expect(forecast.loadout.savedRewardLine).toBeTruthy();
    expect(forecast.loadout.deltaText).toContain("Charge");
    expect(savedCharge).toBeGreaterThan(currentCharge);
    expect(getRouteForecast(saved, "gear_stair").loadout.status).toBe("applied");
  });

  it("uses the applied route kit snapshot for completion and names it in return autopsy", () => {
    let s: GameState = {
      ...initialState(),
      r: { ...initialState().r, scrap: 400, power: 140, height: 20 },
      rigs: {
        ...initialState().rigs,
        inventoryIds: [...initialState().rigs.inventoryIds, "coilBasket" as const]
      }
    };

    s = equipRig(s, "coilBasket");
    s = saveRouteLoadoutMemory(s, "gear_stair");
    s = applyRouteLoadoutMemory(equipRig(s, "salvageYoke"), "gear_stair");
    const dispatchCharge = routeRewardPreview(s, "gear_stair").charge ?? 0;

    s = startRoute(s, "gear_stair");
    s = equipRig(s, "salvageYoke");
    s = completeRoute(s);

    expect(s.lastRouteReturn?.reward.charge ?? 0).toBeCloseTo(dispatchCharge);
    expect(s.lastRouteReturn?.loadoutIntent?.detail).toContain("Rig Frame");
    expect(getRouteReturnAutopsy(s)?.contributions.map((item) => item.label)).toContain(
      "Route kit memory"
    );
  });

  it("unlocks route-return breakpoints that change future route rewards", () => {
    const routeReady = {
      ...initialState(),
      r: { ...initialState().r, scrap: 120, power: 24 }
    };
    const beforeThreshold = {
      ...routeReady,
      completedRoutes: { sump_dive: 1 }
    };
    const atThreshold = {
      ...routeReady,
      completedRoutes: { sump_dive: 2 }
    };

    const before = completeRoute(startRoute(beforeThreshold, "sump_dive"));
    const after = completeRoute(startRoute(atThreshold, "sump_dive"));

    expect(before.lastRouteReturn?.reward.light ?? 0).toBe(0);
    expect(getRouteReturnAutopsy(before)?.contributions.map((item) => item.label)).toContain(
      "Breakpoint unlocked"
    );
    expect(
      getRouteReturnAutopsy(before)?.contributions.some((item) =>
        item.detail.includes("Sump Light Filter")
      )
    ).toBe(true);
    expect(routeRewardPreview(atThreshold, "sump_dive").light).toBe(2);
    expect(after.lastRouteReturn?.reward.light).toBe(2);
  });

  it("unlocks route-return breakpoints that change future route duration", () => {
    const routeReady = {
      ...initialState(),
      r: { ...initialState().r, scrap: 140, power: 40, height: 20 }
    };
    const beforeThreshold = {
      ...routeReady,
      completedRoutes: { gear_stair: 1 }
    };
    const atThreshold = {
      ...routeReady,
      completedRoutes: { gear_stair: 2 }
    };

    expect(routeDurationMs(atThreshold, ROUTES.gear_stair)).toBeLessThan(
      routeDurationMs(beforeThreshold, ROUTES.gear_stair)
    );
  });

  it("unlocks route-memory breakpoints that change auto-refinery reserve behavior", () => {
    const base = {
      ...initialState(),
      r: { ...initialState().r, scrap: 100, power: 9 },
      projects: { ...initialState().projects, coil_ledger: true },
      automation: {
        ...initialState().automation,
        autoRoutes: true,
        preferredRouteId: "sump_dive"
      },
      refinery: {
        ...initialState().refinery,
        power_to_light: { enabled: true, allocation: 1 }
      }
    };
    const beforeThreshold = tick(
      { ...base, completedRoutes: { sump_dive: 3 } },
      1000
    );
    const atThreshold = tick(
      { ...base, completedRoutes: { sump_dive: 4 } },
      1000
    );

    expect(atThreshold.r.power).toBeGreaterThan(beforeThreshold.r.power);
    expect(atThreshold.r.light).toBeLessThan(beforeThreshold.r.light);
    expect(atThreshold.activeRoute?.routeId).toBe("pressure_drain");
  });

  it("lets the Workbench pressure stabilizer apply a capped route-local speed reward", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 100, power: 20 } };
    s = startRoute(s, "sump_dive");
    const beforeRemaining = s.activeRoute?.msRemaining ?? 0;

    s = completePressureCalibration(s, 62);

    expect(s.activeRoute?.calibration.slotsUsed).toBe(1);
    expect(s.activeRoute?.calibration.speedBoost).toBeGreaterThan(0);
    expect(s.activeRoute?.calibration.speedBoost).toBeLessThanOrEqual(0.15);
    expect(s.activeRoute?.msRemaining ?? 0).toBeLessThan(beforeRemaining);
    expect(s.workbench.sessions).toHaveLength(1);
    expect(s.workbench.ledgerEntries[0].text).toContain("Pressure");

    const afterFirstTune = s;
    s = completePressureCalibration(s, 62);
    expect(s.activeRoute?.calibration.slotsUsed).toBe(1);
    expect(s.activeRoute?.calibration.speedBoost).toBe(
      afterFirstTune.activeRoute?.calibration.speedBoost
    );

    s = completeRoute(s);
    expect(s.lastRouteReturn?.calibration?.speedBoost).toBeGreaterThan(0);
    expect(s.lastRouteReturn?.calibration?.ledgerText).toContain("route speed");
  });

  it("builds route return autopsy fields from actual return summary", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, scrap: 100, power: 20 } };
    s = startRoute(s, "sump_dive");
    s = completePressureCalibration(s, 62);
    s = completeRoute(s);

    const autopsy = getRouteReturnAutopsy(s);

    expect(autopsy?.headline).toContain("Sump Salvage Dive landed");
    expect(autopsy?.contributions.map((item) => item.label)).toContain("Route baseline");
    expect(autopsy?.contributions.map((item) => item.label)).toContain(
      "Workbench calibration"
    );
    expect(autopsy?.bottleneck.length).toBeGreaterThan(0);
  });

  it("project scripts unlock route automation", () => {
    let s = initialState();
    s = {
      ...s,
      r: { ...s.r, charge: 50, insight: 10 },
      projects: { ...s.projects, coil_ledger: true }
    };
    s = toggleAutoRoutes(s);
    expect(s.automation.autoRoutes).toBe(true);
  });

  it("route loop promotes the default route to the strongest affordable route", () => {
    let s = initialState();
    s = {
      ...s,
      r: { ...s.r, scrap: 200, power: 80, light: 30, height: 50, insight: 10 },
      projects: { ...s.projects, coil_ledger: true },
      automation: { ...s.automation, autoRoutes: true, preferredRouteId: "sump_dive" }
    };

    s = tick(s, 1000, defaultRng(1));

    expect(s.activeRoute?.routeId).toBe("riser_echo");
  });

  it("route loop exposes mode and stop-condition decisions before dispatching", () => {
    let s = initialState();
    s = {
      ...s,
      r: { ...s.r, scrap: 500, power: 120, light: 80, height: 50, insight: 10 },
      projects: { ...s.projects, coil_ledger: true },
      automation: {
        ...s.automation,
        autoRoutes: true,
        preferredRouteId: "gear_stair"
      }
    };

    expect(getRouteLoopDecision(s).routeId).toBe("riser_echo");

    s = setRouteLoopMode(s, "preferredThenFallback");

    expect(getRouteLoopDecision(s).routeId).toBe("gear_stair");
  });

  it("route loop stop conditions hold for Major Expedition and breakpoint review", () => {
    const readyForExpedition: GameState = {
      ...initialState(),
      r: {
        ...initialState().r,
        scrap: 500,
        power: 120,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      },
      projects: { ...initialState().projects, coil_ledger: true },
      automation: { ...initialState().automation, autoRoutes: true }
    };

    expect(tick(readyForExpedition, 1000).activeRoute).toBeNull();
    expect(getRouteLoopDecision(readyForExpedition).stopReason).toContain(
      "Major Expedition is ready"
    );

    let beforeBreakpoint: GameState = {
      ...initialState(),
      r: { ...initialState().r, scrap: 120, power: 20 },
      completedRoutes: { sump_dive: 1 },
      projects: { ...initialState().projects, coil_ledger: true },
      automation: { ...initialState().automation, autoRoutes: true }
    };
    beforeBreakpoint = setRouteLoopStopCondition(beforeBreakpoint, "nextBreakpoint");

    expect(tick(beforeBreakpoint, 1000).activeRoute).toBeNull();
    expect(getRouteLoopDecision(beforeBreakpoint).stopReason).toContain(
      "Sump Light Filter"
    );

    const noStop = setRouteLoopStopCondition(beforeBreakpoint, "never");
    expect(tick(noStop, 1000).activeRoute?.routeId).toBe("sump_dive");
  });

  it("max-rate refinery preserves launch resources for route loop", () => {
    let s = initialState();
    s = {
      ...s,
      r: { ...s.r, scrap: 200, power: 18, height: 12, insight: 6 },
      projects: { ...s.projects, pumphouse_clock: true, coil_ledger: true },
      automation: {
        ...s.automation,
        autoRefinery: true,
        autoRoutes: true,
        preferredRouteId: "gear_stair"
      },
      refinery: {
        ...s.refinery,
        power_to_light: {
          ...s.refinery.power_to_light,
          enabled: true
        }
      }
    };

    s = tick(s, 1000, defaultRng(1));

    expect(s.activeRoute?.routeId).toBe("gear_stair");
  });

  it("certifies the best route return for a capped infrastructure reducer", () => {
    const sump = completeRoute(startRoute({
      ...initialState(),
      r: { ...initialState().r, scrap: 160, power: 40 }
    }, "sump_dive"));

    let gear = completeRoute(startRoute({
      ...initialState(),
      r: { ...initialState().r, scrap: 500, power: 180, height: 20 }
    }, "gear_stair"));
    const gearBest = gear.infrastructure.bestRouteReturn;

    gear = {
      ...gear,
      r: { ...gear.r, scrap: 300, power: 80 }
    };
    gear = completeRoute(startRoute(gear, "sump_dive"));

    expect(sump.infrastructure.bestRouteReturn?.routeId).toBe("sump_dive");
    expect(gearBest?.routeId).toBe("gear_stair");
    expect(routeCostReducerBreakdown(gear).current).toBeGreaterThan(
      routeCostReducerBreakdown(sump).current
    );
    expect(gear.infrastructure.bestRouteReturn?.routeId).toBe("gear_stair");

    const reset = ascend({
      ...gear,
      r: {
        ...gear.r,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      },
      projects: { ...gear.projects, route_memory: true }
    });

    expect(reset.infrastructure.bestRouteReturn?.routeId).toBe("gear_stair");
    expect(reset.lastRouteReturn?.filedAtCycle).toBe(1);
    expect(shouldSurfaceRouteReturnNotice(reset)).toBe(false);
  });

  it("makes capped infrastructure reducers change real route affordability and spend", () => {
    const s: GameState = {
      ...initialState(),
      r: { ...initialState().r, scrap: 80, power: 16, height: 20 },
      projects: { ...initialState().projects, pumphouse_clock: true, coil_ledger: true },
      infrastructure: {
        bestRouteReturn: {
          routeId: "gear_stair",
          routeLabel: "Gear Stair Survey",
          reward: { charge: 80, height: 120, insight: 12 },
          score: 120,
          completedCount: 3,
          filedAtCycle: 1
        }
      }
    };

    expect(effectiveRouteCost(s, ROUTES.gear_stair.cost)).toMatchObject({
      scrap: 80,
      power: 16
    });
    expect(canStartRoute(s, "gear_stair")).toBe(true);

    const started = startRoute(s, "gear_stair");

    expect(started.activeRoute?.routeId).toBe("gear_stair");
    expect(started.r.scrap).toBe(0);
    expect(started.r.power).toBe(0);
  });

  it("previews and runs capped Refinery batches without negative resources", () => {
    const s: GameState = {
      ...initialState(),
      r: { ...initialState().r, scrap: 200, power: 10, height: 20 },
      refinery: {
        ...initialState().refinery,
        scrap_to_power: { enabled: true, allocation: 1 }
      }
    };
    const preview = getRefineryBatchPreview(s, "scrap_to_power");

    expect(preview?.canRun).toBe(true);
    expect(preview?.inputAmount).toBe(120);
    expect(preview?.outputAmount).toBeCloseTo(27);
    expect(preview?.ratioLine).toContain("4 Scrap -> 1 Power");

    const batched = runRefineryBatch(s, "scrap_to_power");

    expect(batched.r.scrap).toBeCloseTo(s.r.scrap - (preview?.inputAmount ?? 0));
    expect(batched.r.power).toBeCloseTo(s.r.power + (preview?.outputAmount ?? 0));
    expect(batched.r.scrap).toBeGreaterThanOrEqual(0);
  });

  it("only surfaces a Refinery batch prompt when it unlocks a real route payoff", () => {
    const useful = {
      ...applyQaState("session4-infrastructure"),
      completedRoutes: { sump_dive: 1 }
    };

    expect(getNextActionTarget(useful).priority).toBe("refinery");
    expect(getNextActionTarget(useful).targetId).toBe("recipe-batch-scrap_to_power");
    const afterBatch = runRefineryBatch(useful, "scrap_to_power");
    expect(canStartRoute(afterBatch, "gear_stair")).toBe(true);
    expect(getInfrastructureForecast(afterBatch).batchPreview).toBeNull();

    const weak: GameState = {
      ...useful,
      activePanel: "works",
      r: { ...useful.r, scrap: 40, power: 0, height: 20 },
      refinery: {
        ...useful.refinery,
        scrap_to_power: { ...useful.refinery.scrap_to_power, allocation: 0.2 }
      }
    };

    expect(getInfrastructureForecast(weak).recommendation.targetId).not.toBe(
      "recipe-batch-scrap_to_power"
    );
    expect(getNextActionTarget(weak).priority).not.toBe("refinery");
    expect(getPanelReadinessCue(weak, "refinery").status).toBe("none");
  });

  it("builds a project by spending route rewards", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, power: 40, insight: 4 } };
    s = buildProject(s, "pumphouse_clock");
    expect(s.projects.pumphouse_clock).toBe(true);
    expect(s.r.power).toBeLessThan(40);
    expect(s.r.insight).toBeLessThan(4);
  });
});

describe("payoff truthfulness", () => {
  it("applies bothMult equipment to scrap, power, manual, and light yields", () => {
    const token: Equipment = {
      id: "token",
      kind: "token",
      defId: "brassCog",
      rarity: "common",
      strength: 1
    };
    let s = { ...initialState(), inventory: [token] };
    const before = effectiveModsForFixer(s, s.fixers[0]);
    s = equipItem(s, "fx_1", "token");
    const after = effectiveModsForFixer(s, s.fixers[0]);

    expect(after.scrapMult).toBeGreaterThan(before.scrapMult);
    expect(after.powerMult).toBeGreaterThan(before.powerMult);
    expect(after.manualMult).toBeGreaterThan(before.manualMult);
    expect(after.lightMult).toBeGreaterThan(before.lightMult);
  });

  it("makes Refinery Throughput change the real refinery rate", () => {
    let s = initialState();
    s = { ...s, r: { ...s.r, power: 100 } };
    const before = refineryRateMultiplier(s);
    s = buyUpgrade(s, "refinery_rate");

    expect(refineryRateMultiplier(s)).toBeGreaterThan(before);
  });

  it("lets Route Memory preserve route return counts across a Major Expedition", () => {
    let s = initialState();
    s = {
      ...s,
      r: {
        ...s.r,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      },
      projects: { route_memory: true },
      completedRoutes: { sump_dive: 3 },
      lastRouteReturn: {
        routeId: "sump_dive",
        routeLabel: "Sump Salvage Dive",
        reward: { height: 12, insight: 2 },
        completedCount: 3,
        filedAtCycle: 1,
        firstClear: false,
        foundEquipmentLabel: null,
        foundRigLabel: null,
        calibration: null,
        loadoutIntent: null,
        directive: {
          id: "survey",
          label: "Balanced survey",
          effectText: "No modifier. Preserves the current first-session route feel.",
          returnText: "Balanced survey kept the route on its standard payout table."
        },
        readiness: null,
        worksPosture: null,
        feedChains: []
      }
    };

    const next = ascend(s);

    expect(next.completedRoutes.sump_dive).toBe(3);
    expect(next.lastRouteReturn?.routeLabel).toBe("Sump Salvage Dive");
  });

  it("derives a first Major Expedition completion report from post-reset truth", () => {
    const next = ascend({
      ...initialState(),
      r: {
        ...initialState().r,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      },
      projects: { route_memory: true },
      infrastructure: {
        bestRouteReturn: {
          routeId: "sump_dive",
          routeLabel: "Sump Salvage Dive",
          reward: { height: 12, insight: 2 },
          score: 18,
          completedCount: 3,
          filedAtCycle: 1
        }
      }
    });
    const report = majorExpeditionCompletionReport(next);

    expect(report?.title).toBe("Major Expedition 1 complete");
    expect(report?.rows.map((row) => row.label)).toContain("Ledger permanence");
    expect(report?.nextStep).toContain("Next bottleneck:");
  });

  it("files a Route Memory primer choice with measurable second-run comparison", () => {
    const ready = {
      ...initialState(),
      r: {
        ...initialState().r,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      }
    };
    const baselineDuration = routeDurationMs(initialState(), ROUTES.sump_dive);
    let next = ascend(ready);
    const pendingReport = secondRunComparisonReport(next);

    expect(next.workbench.pendingMemoryChoice).toBe(true);
    expect(pendingReport?.summary).toContain("Route Memory primer choice is waiting");

    next = chooseWorkbenchMemory(next, "route_tailor");
    const report = secondRunComparisonReport(next);
    const routeCost = report?.rows.find((row) => row.label === "Starter route cost");

    expect(next.workbench.selectedMemory).toBe("route_tailor");
    expect(routeCost?.secondRun).not.toBe(routeCost?.firstRun);
    expect(routeCostReducerBreakdown(next).contributions.map((item) => item.label)).toContain(
      "Remembered Route"
    );
    expect(routeDurationMs(next, ROUTES.sump_dive)).toBeLessThan(baselineDuration);
    expect(report?.rows.find((row) => row.label === "First memory")?.secondRun).toBe(
      "Remembered Route"
    );
  });

  it("makes Turns Above a real second-cycle yield hook", () => {
    const before = initialState();
    const after = {
      ...initialState(),
      ascension: { count: 1, perks: {}, turns: 2 }
    };

    expect(effectiveModsForFixer(after, after.fixers[0]).scrapMult).toBeGreaterThan(
      effectiveModsForFixer(before, before.fixers[0]).scrapMult
    );
    expect(manualWorkPreview(after).scrap).toBeGreaterThan(
      manualWorkPreview(before).scrap
    );
  });
});

describe("workshop rigs", () => {
  it("equips rigs and saves/applies rig frames", () => {
    let s = initialState();
    s = {
      ...s,
      rigs: { ...s.rigs, inventoryIds: [...s.rigs.inventoryIds, "coilBasket"] }
    };
    s = equipRig(s, "coilBasket");
    expect(s.rigs.equipped.press).toBe("coilBasket");

    s = saveRigFrame(s, "B");
    s = equipRig(s, "salvageYoke");
    expect(s.rigs.equipped.press).toBe("salvageYoke");

    s = applyRigFrame(s, "B");
    expect(s.rigs.equipped.press).toBe("coilBasket");
  });
});

describe("loadout frames", () => {
  it("saves and reapplies a selected fixer's loadout frame without duplicating gear", () => {
    const eq: Equipment = {
      id: "test_tool",
      kind: "tool",
      defId: "wrench",
      rarity: "common",
      strength: 1
    };
    let s = { ...initialState(), inventory: [eq] };
    s = equipItem(s, "fx_1", "test_tool");
    s = saveLoadoutFrame(s, "A", "fx_1");
    s = {
      ...s,
      fixers: s.fixers.map((f) =>
        f.id === "fx_1" ? { ...f, loadout: { ...f.loadout, tool: null } } : f
      ),
      inventory: [eq]
    };

    s = applyLoadoutFrame(s, "A", "fx_1");

    expect(s.fixers[0].loadout.tool?.id).toBe("test_tool");
    expect(s.inventory.filter((item) => item.id === "test_tool")).toHaveLength(0);
  });
});

describe("save / load", () => {
  it("round-trips state via localStorage", () => {
    clearSave();
    let s = dismissTitle(initialState());
    s = { ...s, r: { ...s.r, scrap: 123, power: 45 } };
    saveState(s);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.r.scrap).toBe(123);
    expect(loaded!.r.power).toBe(45);
    expect(loaded!.hasSeenTitle).toBe(true);
    clearSave();
  });

  it("migrates the v1 combined prototype key into the current schema", () => {
    clearSave();
    const legacy = {
      ...initialState(),
      v: 1,
      r: { ...initialState().r, scrap: 77 },
      ascension: { count: 0, perks: {} },
      projects: { pumphouse_clock: true }
    };
    localStorage.setItem("wta_combined_prototype_v1", JSON.stringify(legacy));
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.v).toBe(18);
    expect(loaded!.r.scrap).toBe(77);
    expect(loaded!.settings.sound).toBe(true);
    expect(loaded!.settings.densityMode).toBe("standard");
    expect(loaded!.settings.quietMode).toBe(false);
    expect(loaded!.settings.captureMode).toBe(false);
    expect(loaded!.ascension.turns).toBe(0);
    expect(loaded!.projects.pumphouse_clock).toBe(true);
    expect(loaded!.workbench.operator.equippedGear.gloves).toBe("canvas_gloves");
    clearSave();
  });

  it("round-trips migrated density settings and builds a checksum export", () => {
    clearSave();
    const state = setDensityMode(
      {
        ...dismissTitle(initialState()),
        r: { ...initialState().r, scrap: 12 }
      },
      "compact"
    );
    saveState(state);
    const loaded = loadState();
    const bundle = buildSaveExportBundle(state);
    const parsed = JSON.parse(bundle.json) as {
      checksum: string;
      schemaVersion: number;
      storageKey: string;
      state: GameState;
    };

    expect(loaded?.settings.densityMode).toBe("compact");
    expect(parsed.schemaVersion).toBe(18);
    expect(parsed.checksum).toBe(bundle.checksum);
    expect(parsed.storageKey).toBe("wta_combined_prototype_v2");
    expect(parsed.state.settings.densityMode).toBe("compact");
    clearSave();
  });

  it("toggles Quiet Hours and capture mode as presentation-only settings", () => {
    const state = dismissTitle(initialState());
    const quiet = toggleQuietMode(state);
    const capture = toggleCaptureMode(quiet);

    expect(quiet.settings.quietMode).toBe(true);
    expect(quiet.r).toEqual(state.r);
    expect(capture.settings.captureMode).toBe(true);
    expect(capture.completedRoutes).toEqual(state.completedRoutes);
  });

  it("migrates schema v5 saves without route loadout memory into the new empty shape", () => {
    clearSave();
    const legacy = {
      ...initialState(),
      v: 5,
      r: { ...initialState().r, scrap: 88 }
    } as Record<string, unknown>;
    delete legacy.routeLoadoutMemory;

    localStorage.setItem("wta_combined_prototype_v2", JSON.stringify(legacy));
    const loaded = loadState();

    expect(loaded).not.toBeNull();
    expect(loaded!.v).toBe(18);
    expect(loaded!.r.scrap).toBe(88);
    expect(loaded!.routeLoadoutMemory).toEqual({});
    expect(loaded!.infrastructure.bestRouteReturn).toBeNull();
    clearSave();
  });

  it("round-trips preserved Route Memory compression and migrated return cycle", () => {
    clearSave();
    const post = ascend(routeMemoryAscensionReadyState());

    saveState(post);
    const loaded = loadState();

    expect(loaded).not.toBeNull();
    expect(loaded!.infrastructure.bestRouteReturn?.routeId).toBe("gear_stair");
    expect(loaded!.lastRouteReturn?.filedAtCycle).toBe(1);
    expect(loaded!.cycle).toBe(2);
    expect(shouldSurfaceRouteReturnNotice(loaded!)).toBe(false);
    clearSave();
  });

  it("simulates capped offline progress from wall-clock gaps", () => {
    let s = dismissTitle(initialState());
    s = { ...s, lastTickWall: 10_000 };
    const report = simulateOffline(s, 40_000);
    expect(report.elapsedMs).toBe(30_000);
    expect(report.simulatedMs).toBe(24_000);
    expect(report.state.lastTickWall).toBe(40_000);
    expect(report.state.lifetime.timePlayedMs).toBeGreaterThan(0);
    expect(report.diagnosis.ledger.map((line) => line.label)).toContain(
      "Productive uptime"
    );
  });

  it("offline diagnosis reports route completions and the next bottleneck", () => {
    let s = dismissTitle(initialState());
    s = { ...s, r: { ...s.r, scrap: 100, power: 20 }, lastTickWall: 10_000 };
    s = startRoute(s, "sump_dive");

    const report = simulateOffline(s, 80_000);

    expect(report.routesCompleted).toBeGreaterThan(0);
    expect(report.diagnosis.headline).toContain("Offline route work");
    expect(report.diagnosis.ledger.some((line) => line.label === "Routes")).toBe(true);
    expect(report.diagnosis.bottleneck.length).toBeGreaterThan(0);
  });
});

describe("Session 0 diagnostics", () => {
  it("previews Major Expedition rewards and reset consequences against ascend", () => {
    const s = applyQaState("ascension-ready");
    const preview = previewAscension(s);
    const next = ascend(s);

    expect(preview.canAscend).toBe(true);
    expect(next.r.cogs - s.r.cogs).toBe(preview.reward.cogs);
    expect(next.ascension.turns - s.ascension.turns).toBe(preview.reward.turns);
    expect(preview.keptRows.map((row) => row.label)).toContain("Route Memory project");
    expect(preview.resetRows.map((row) => row.label)).toContain("Cycle resources");
    expect(preview.postExpedition).toContain("Spend Cogs");
  });

  it("summarizes the current Works bottleneck for Stats", () => {
    const s = applyQaState("stats");
    const diagnostics = getWorksDiagnostics(s);

    expect(diagnostics.bottleneck.detail.length).toBeGreaterThan(0);
    expect(diagnostics.nextThreshold.length).toBeGreaterThan(0);
    expect(diagnostics.sourceLines.join(" ")).toContain("Route forecasts");
  });
});

describe("dispatching jobs", () => {
  it("returns same state if fixer is already busy", () => {
    let s = dismissTitle(initialState());
    const before = s.fixers[0].jobMsRemaining;
    s = dispatchFixer(s, "fx_1", "pick_scrap");
    // already busy from auto-dispatch, so jobMsRemaining unchanged
    expect(s.fixers[0].jobMsRemaining).toBe(before);
  });

  it("respects unlock thresholds", () => {
    const s = initialState();
    expect(s.r.scrap).toBe(0);
    const next = dispatchFixer(s, "fx_1", "deep_haul");
    // deep_haul requires 250 scrap - should not dispatch
    expect(next.fixers[0].jobMsRemaining).toBe(0);
  });

  it("longer jobs have higher yields", () => {
    const a = JOBS.pick_scrap;
    const b = JOBS.deep_haul;
    expect(b.durationMs).toBeGreaterThan(a.durationMs);
    expect(b.baseScrap).toBeGreaterThan(a.baseScrap);
  });
});

describe("next action guidance", () => {
  it("prioritizes hiring over routine idle-fixer reminders after the first crank", () => {
    let s = dismissTitle(initialState());
    s = {
      ...s,
      manual: { ...s.manual, clicks: 1 },
      r: { ...s.r, scrap: 8 },
      fixers: s.fixers.map((f) => ({
        ...f,
        jobId: null,
        jobProgress: -1,
        jobMsRemaining: 0
      }))
    };

    expect(getNextAction(s)).toBe("Hire another Fixer to parallelize The Works.");
  });

  it("keeps the early upgrade objective stable as fixers cycle", () => {
    const dismissed = dismissTitle(initialState());
    const base = { ...dismissed, manual: { ...dismissed.manual, clicks: 1 } };
    const idle = {
      ...base,
      r: { ...base.r, scrap: 20 },
      fixers: [
        {
          ...base.fixers[0],
          jobId: null,
          jobProgress: -1,
          jobMsRemaining: 0
        },
        {
          ...base.fixers[0],
          id: "fx_2",
          name: "Nix",
          jobId: null,
          jobProgress: -1,
          jobMsRemaining: 0
        }
      ]
    };
    const busy = {
      ...idle,
      fixers: idle.fixers.map((f) => ({
        ...f,
        jobId: "pick_scrap",
        jobProgress: 0.35,
        jobMsRemaining: 2600
      }))
    };

    expect(getNextAction(idle)).toBe(
      "Hire Fixer is affordable. Buy upgrades before routing more economy through systems."
    );
    expect(getNextAction(busy)).toBe(getNextAction(idle));
  });

  it("does not point fresh players at Refinery before first route proof", () => {
    const s = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 80, power: 3 }
    };
    const objective = getNextActionTarget(s);

    expect(objective.panel).toBe("works");
    expect(objective.targetId).not.toBe("recipe-scrap_to_power");
    expect(objective.targetId).toBe("manual-crank");
    expect(objective.text).toContain("Pull the Hand Crank");
  });

  it("routes a fresh return to reward review before gear inspection", () => {
    let s = initialState();
    s = { ...s, hasSeenTitle: true, r: { ...s.r, scrap: 100, power: 20 } };
    s = startRoute(s, "sump_dive");
    s = completeRoute(s);

    expect(getNextAction(s)).toContain("First-clear gear and rig proof");
    expect(getNextActionTarget(s).targetId).toBe("route-return");
  });

  it("hands off from reviewed route rewards to the recovered gear", () => {
    let s = initialState();
    s = { ...s, hasSeenTitle: true, r: { ...s.r, scrap: 100, power: 20 } };
    s = startRoute(s, "sump_dive");
    s = { ...completeRoute(s), activePanel: "routes" };

    expect(getNextAction(s)).toBe(
      "New gear recovered: Salvage Sense. Equip it before the next route."
    );
    expect(getNextActionTarget(s).panel).toBe("loadout");
  });

  it("keeps recovered gear targeted once the objective opens Loadout", () => {
    let s = initialState();
    s = { ...s, hasSeenTitle: true, r: { ...s.r, scrap: 100, power: 20 } };
    s = startRoute(s, "sump_dive");
    s = { ...completeRoute(s), activePanel: "loadout" };

    expect(getNextAction(s)).toBe(
      "New gear recovered: Salvage Sense. Equip it before the next route."
    );
    expect(getNextActionTarget(s).targetId).toBe("loadout-best");
  });

  it("promotes Major Expedition readiness above routine economy advice", () => {
    const s = applyQaState("ascension-ready");

    expect(getNextAction(s)).toContain("Major Expedition ready.");
    expect(getNextActionTarget(s).targetId).toBe("ascend-ready");
  });

  it("points first Charge guidance at Gear Stair Survey instead of passive waiting", () => {
    const s = {
      ...dismissTitle(initialState()),
      r: {
        ...initialState().r,
        scrap: 35,
        power: 10,
        height: 12,
        insight: 2,
        charge: 1
      },
      projects: { ...initialState().projects, pumphouse_clock: true }
    };
    const objective = getNextActionTarget(s);

    expect(objective.panel).toBe("routes");
    expect(objective.targetId).toBe("route-gear_stair");
    expect(objective.text).toContain("Gear Stair Survey is the next Charge route.");
    expect(objective.text).toContain("passive Light is only supplemental");
  });

  it("points later Charge guidance at the highest unlocked Charge route", () => {
    const s = {
      ...dismissTitle(initialState()),
      r: {
        ...initialState().r,
        scrap: 140,
        power: 60,
        light: 24,
        height: 46,
        insight: 7,
        charge: 20
      },
      projects: { ...initialState().projects, pumphouse_clock: true }
    };
    const objective = getNextActionTarget(s);

    expect(objective.panel).toBe("routes");
    expect(objective.targetId).toBe("route-riser_echo");
    expect(objective.text).toContain("Riser Echo Run is the higher Charge route.");
    expect(objective.text).toContain("+42 Charge");
  });

  it("does not reuse stale route-return guidance after ascension", () => {
    const s = applyQaState("post-ascension");

    expect(getNextAction(s)).toBe("Turn II remembered. Spend Cogs, then restart The Works.");
    expect(getNextActionTarget(s).panel).toBe("ascend");
  });

  it("does not surface a trivial repeat route return as a readiness cue", () => {
    let s: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 100, power: 20 },
      completedRoutes: { sump_dive: 5 },
      lifetime: { ...initialState().lifetime, routes: 5 }
    };
    s = completeRoute(startRoute(s, "sump_dive"));

    expect(s.lastRouteReturn?.completedCount).toBe(6);
    expect(shouldSurfaceRouteReturnNotice(s)).toBe(false);
    expect(getNextActionTarget(s).priority).not.toBe("route-return");
  });

  it("does not turn a capped prep stack into a route-return or tab urgency cue by itself", () => {
    let s: GameState = setRouteDirective(
      {
        ...dismissTitle(initialState()),
        r: { ...initialState().r, scrap: 220, power: 18, height: 10 },
        completedRoutes: { gear_stair: 5 },
        lifetime: { ...initialState().lifetime, routes: 5 },
        activePanel: "routes"
      },
      "gear_stair",
      "expeditionPrep"
    );
    s = completeRoute(startRoute(s, "gear_stair"));
    const objective = getNextActionTarget(s);
    const cue = getPanelReadinessCue(s, "routes", objective);

    expect(s.lastRouteReturn?.readiness?.gained).toBe(1);
    expect(shouldSurfaceRouteReturnNotice(s)).toBe(false);
    expect(objective.priority).not.toBe("route-return");
    expect(cue.status).not.toBe("reward");
  });

  it("does not turn a route feed chain into route-return or tab urgency by itself", () => {
    const s: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, height: 100, insight: 20 },
      completedRoutes: { sump_dive: 4, riser_echo: 2 },
      lifetime: { ...initialState().lifetime, routes: 6 },
      lastRouteReturn: null,
      activePanel: "works"
    };
    const objective = getNextActionTarget(s);
    const cue = getPanelReadinessCue(s, "routes", objective);

    expect(getRouteForecast(s, "gear_stair").feedChains[0].stacks).toBe(2);
    expect(getRouteForecast(s, "gear_stair").feedChains[1].stacks).toBe(2);
    expect(shouldSurfaceRouteReturnNotice(s)).toBe(false);
    expect(objective.priority).not.toBe("route-return");
    expect(cue.status).not.toBe("reward");
  });

  it("provides route-feed QA states for browser proof without adding quiet-state urgency", () => {
    const feed = applyQaState("route-feed-chain");
    expect(feed.activePanel).toBe("routes");
    expect(feed.lastRouteReturn?.feedChains[0].label).toBe("Riser pressure return");

    const quiet = applyQaState("route-feed-quiet");
    const objective = getNextActionTarget(quiet);
    expect(getRouteForecast(quiet, "gear_stair").feedChains[0].stacks).toBe(2);
    expect(quiet.lastRouteReturn).toBeNull();
    expect(objective.priority).not.toBe("route-return");
    expect(getPanelReadinessCue(quiet, "routes", objective).status).not.toBe("reward");
  });

  it("surfaces route returns when the return crosses a real breakpoint", () => {
    let s: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 100, power: 20 },
      completedRoutes: { sump_dive: 1 },
      lifetime: { ...initialState().lifetime, routes: 1 }
    };
    s = completeRoute(startRoute(s, "sump_dive"));

    expect(shouldSurfaceRouteReturnNotice(s)).toBe(true);
    expect(getNextActionTarget(s).priority).toBe("route-return");
    expect(getNextActionTarget(s).text).toContain("Sump Light Filter");
  });

  it("points saved route-kit guidance only at measurable route payoff", () => {
    let s = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 400, power: 140, height: 20 },
      rigs: {
        ...initialState().rigs,
        inventoryIds: [...initialState().rigs.inventoryIds, "coilBasket" as const]
      }
    };
    s = equipRig(s, "coilBasket");
    s = saveRouteLoadoutMemory(s, "gear_stair");
    s = equipRig(s, "salvageYoke");

    const objective = getNextActionTarget(s);

    expect(objective.priority).toBe("route-kit");
    expect(objective.targetId).toBe("route-kit-gear_stair");
    expect(objective.text).toContain("real payoff");
  });

  it("marks solved tabs quietly and prunes solved route cards only after value is exhausted", () => {
    const workshopDone = {
      ...initialState(),
      projects: { ...initialState().projects, pumphouse_clock: true }
    };
    expect(getPanelReadinessCue(workshopDone, "workshop").status).toBe("complete");

    const routeSolved = {
      ...initialState(),
      r: { ...initialState().r, power: 4, height: 20 },
      completedRoutes: { sump_dive: 6 }
    };
    expect(isRouteCardPruned(routeSolved, "sump_dive")).toBe(true);

    const routeStillTeaching = {
      ...routeSolved,
      completedRoutes: { sump_dive: 1 }
    };
    expect(isRouteCardPruned(routeStillTeaching, "sump_dive")).toBe(false);
  });
});

describe("earned automation hygiene", () => {
  it("does not let unmastered Workbench rules toggle early", () => {
    const s = initialState();
    const next = toggleWorkbenchAutomationRule(s, "high_pressure_safe_venting");

    expect(next.workbench.automation.rules[0].enabled).toBe(
      s.workbench.automation.rules[0].enabled
    );
  });

  it("records the supervised Workbench rule that fired", () => {
    let s = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 100, power: 20 },
      workbench: {
        ...initialState().workbench,
        operator: {
          ...initialState().workbench.operator,
          puzzleMastery: {
            ...initialState().workbench.operator.puzzleMastery,
            pressure_stabilizer: 2
          }
        }
      }
    };
    s = startRoute(s, "sump_dive");
    s = toggleWorkbenchAutomation(s);
    s = tick(s, 100);

    expect(s.activeRoute?.calibration.slotsUsed).toBe(1);
    expect(s.workbench.automation.lastRun).toContain("fired");
    expect(s.workbench.automation.lastRun).toContain("Preset");
  });
});

describe("reimagined QA states", () => {
  it("can boot deterministic title, route-returned, and cycle-2 surfaces", () => {
    expect(applyQaState("title").hasSeenTitle).toBe(false);
    expect(getNextActionTarget(applyQaState("charge-guidance")).targetId).toBe(
      "route-gear_stair"
    );
    expect(canStartRoute(applyQaState("route-ready"), "gear_stair")).toBe(true);
    expect(getNextActionTarget(applyQaState("route-ready")).targetId).toBe(
      "route-gear_stair"
    );
    expect(getNextActionTarget(applyQaState("hire-ready")).targetId).toBe(
      "upgrade-fixer_slot"
    );
    expect(applyQaState("route-returned").lastRouteReturn?.routeLabel).toBe(
      "Sump Salvage Dive"
    );
    expect(isRouteCardPruned(applyQaState("session3-routes-pruned"), "sump_dive")).toBe(
      true
    );
    expect(getPanelReadinessCue(applyQaState("session3-workshop-pruned"), "workshop").status).toBe(
      "complete"
    );
    expect(applyQaState("session3-workbench-automation").workbench.automation.lastRun).toContain(
      "Preset"
    );
    expect(applyQaState("session4-infrastructure").infrastructure.bestRouteReturn?.routeId).toBe(
      "gear_stair"
    );
    expect(applyQaState("cycle2").cycle).toBe(2);
    expect(applyQaState("cycle2").ascension.turns).toBeGreaterThan(0);
    expect(applyQaState("post-ascension").cycle).toBe(2);
    expect(canCompleteWatershed(applyQaState("watershed-ready"))).toBe(true);
  });
});
