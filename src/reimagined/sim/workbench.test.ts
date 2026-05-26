import { describe, expect, it } from "vitest";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD
} from "./content";
import {
  ascend,
  chooseWorkbenchMemory,
  completePressureCalibration,
  completeRoute,
  completeWorkbenchCalibration,
  initialState,
  startRoute,
  tick,
  toggleWorkbenchAutomation
} from "./engine";

function routeReadyState() {
  return {
    ...initialState(),
    hasSeenTitle: true,
    r: { ...initialState().r, scrap: 240, power: 80, light: 80 }
  };
}

describe("Workbench full calibration layer", () => {
  it("starts routes with all five playable machine signals", () => {
    const state = startRoute(routeReadyState(), "sump_dive");

    expect(state.activeRoute?.calibration.slotCapacity).toBe(5);
    expect(state.activeRoute?.calibration.signals.map((signal) => signal.signalType)).toEqual([
      "pressure",
      "charge",
      "light",
      "route",
      "kit"
    ]);
  });

  it("completes all five puzzles as optional route-local calibrations", () => {
    let state = startRoute(routeReadyState(), "sump_dive");
    const beforeResources = { ...state.r };

    state = completeWorkbenchCalibration(state, "pressure_stabilizer", { valveSetting: 62 });
    state = completeWorkbenchCalibration(state, "charge_routing", { chargePath: "safe_venting" });
    state = completeWorkbenchCalibration(state, "light_charge_balance", { balanceSetting: 42 });
    state = completeWorkbenchCalibration(state, "route_signal_decode", {
      decodedSignal: "heat_above_pressure"
    });
    state = completeWorkbenchCalibration(state, "kit_packing", {
      kitItems: ["rope", "sealant", "lamp"]
    });

    expect(state.r).toEqual(beforeResources);
    expect(state.activeRoute?.calibration.slotsUsed).toBe(5);
    expect(state.activeRoute?.calibration.speedBoost).toBeGreaterThan(0);
    expect(state.activeRoute?.calibration.speedBoost).toBeLessThanOrEqual(0.15);
    expect(state.activeRoute?.calibration.qualityBoost).toBeGreaterThan(0);
    expect(state.activeRoute?.calibration.choiceBoost).toBeGreaterThan(0);
    expect(state.activeRoute?.calibration.previewBoost).toBeGreaterThan(0);
    expect(state.activeRoute?.calibration.stabilityBoost).toBeGreaterThan(0);
    expect(state.workbench.operator.puzzleMastery.pressure_stabilizer).toBeGreaterThan(0);
    expect(state.workbench.operator.puzzleMastery.charge_routing).toBeGreaterThan(0);
    expect(state.workbench.operator.puzzleMastery.light_charge_balance).toBeGreaterThan(0);
    expect(state.workbench.operator.puzzleMastery.route_signal_decode).toBeGreaterThan(0);
    expect(state.workbench.operator.puzzleMastery.kit_packing).toBeGreaterThan(0);
    expect(state.workbench.ledgerEntries.length).toBe(5);
  });

  it("lets idle routes complete without any Workbench action", () => {
    let state = startRoute(routeReadyState(), "sump_dive");

    state = completeRoute(state);

    expect(state.activeRoute).toBeNull();
    expect(state.lastRouteReturn?.routeLabel).toBe("Sump Salvage Dive");
    expect(state.lastRouteReturn?.calibration).toBeNull();
    expect(state.r.height).toBeGreaterThan(0);
  });

  it("shows route result impact from quality, choice, preview, and stability rewards", () => {
    const idle = completeRoute(startRoute(routeReadyState(), "sump_dive"));
    let calibrated = startRoute(routeReadyState(), "sump_dive");

    calibrated = completeWorkbenchCalibration(calibrated, "charge_routing", {
      chargePath: "safe_venting"
    });
    calibrated = completeWorkbenchCalibration(calibrated, "light_charge_balance", {
      balanceSetting: 42
    });
    calibrated = completeWorkbenchCalibration(calibrated, "route_signal_decode", {
      decodedSignal: "heat_above_pressure"
    });
    calibrated = completeWorkbenchCalibration(calibrated, "kit_packing", {
      kitItems: ["rope", "sealant", "lamp"]
    });
    calibrated = completeRoute(calibrated);

    expect(calibrated.lastRouteReturn?.calibration?.qualityBoost).toBeGreaterThan(0);
    expect(calibrated.lastRouteReturn?.calibration?.choiceBoost).toBeGreaterThan(0);
    expect(calibrated.lastRouteReturn?.calibration?.stabilityBoost).toBeGreaterThan(0);
    expect(calibrated.lastRouteReturn?.calibration?.previewText).toContain("coat-pocket");
    expect(calibrated.r.height).toBeGreaterThan(idle.r.height);
    expect(calibrated.r.insight).toBeGreaterThan(idle.r.insight);
  });

  it("adds visible prestige marks and a post-expedition memory choice", () => {
    let state = {
      ...initialState(),
      r: {
        ...initialState().r,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      }
    };

    state = ascend(state);
    expect(state.workbench.pendingMemoryChoice).toBe(true);
    expect(state.workbench.operator.prestigeMarks[0]).toContain("came back changed");

    state = chooseWorkbenchMemory(state, "route_tailor");
    expect(state.workbench.pendingMemoryChoice).toBe(false);
    expect(state.workbench.selectedMemory).toBe("route_tailor");
    expect(state.workbench.persistentModifiers.qualityBonus).toBeGreaterThan(0);
    expect(state.workbench.persistentModifiers.routeCostBonus).toBeGreaterThan(0);
    expect(state.workbench.persistentModifiers.routeSpeedBonus).toBeGreaterThan(0);
  });

  it("auto-calibrates mastered low-tier signals from enabled rules", () => {
    let state = startRoute(routeReadyState(), "sump_dive");
    state = completePressureCalibration(state, 62);
    state = completeRoute(state);
    state = {
      ...state,
      r: { ...state.r, scrap: 240, power: 80, light: 80 }
    };
    state = startRoute(state, "sump_dive");
    state = toggleWorkbenchAutomation(state);

    state = tick(state, 100);

    expect(state.workbench.automation.enabled).toBe(true);
    expect(state.activeRoute?.calibration.slotsUsed).toBe(1);
    expect(state.activeRoute?.calibration.sessions[0].puzzleType).toBe("pressure_stabilizer");
  });
});
