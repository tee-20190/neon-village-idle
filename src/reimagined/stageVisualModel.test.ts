import { describe, expect, it } from "vitest";

import { deriveStageVisualModel } from "./stageVisualModel";
import {
  applyQaState,
  completeRoute,
  dismissTitle,
  initialState,
  manualWork,
  startRoute
} from "./sim/engine";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  PROJECT_ORDER,
  ROUTE_ORDER
} from "./sim/content";

describe("stage visual model", () => {
  it("keeps a fresh entry dim with starter rig sockets but no false progress", () => {
    const model = deriveStageVisualModel(dismissTitle(initialState()));

    expect(model.phase).toBe("fresh");
    expect(model.lightFill).toBe(0);
    expect(model.chargeFill).toBe(0);
    expect(model.heightFill).toBe(0);
    expect(model.rigSockets).toEqual({
      lamp: "lanternGovernor",
      press: "salvageYoke",
      compass: "routeNeedle"
    });
  });

  it("promotes first crank, fixer work, and refinery into distinct machine states", () => {
    const cranked = manualWork({
      ...dismissTitle(initialState()),
      t: 1_000
    });
    expect(deriveStageVisualModel(cranked).phase).toBe("waking");
    expect(deriveStageVisualModel(cranked).crankIntensity).toBeGreaterThan(0);

    const working = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 12 },
      lifetime: { ...initialState().lifetime, scrap: 12 },
      fixers: dismissTitle(initialState()).fixers.map((fixer) => ({
        ...fixer,
        jobId: "pick_scrap",
        jobProgress: 0.5,
        jobMsRemaining: 2_000
      }))
    };
    expect(deriveStageVisualModel(working).phase).toBe("working");

    const refining = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 80 },
      rates: { ...initialState().rates, power: 0.6 },
      refinery: {
        scrap_to_power: { enabled: true, allocation: 1 },
        power_to_light: { enabled: false, allocation: 0.5 }
      }
    };
    expect(deriveStageVisualModel(refining).phase).toBe("refining");
  });

  it("makes route readiness, progress, returns, and memory marks visible", () => {
    const ready = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 80, power: 8 }
    };
    expect(deriveStageVisualModel(ready).phase).toBe("routeReady");
    expect(deriveStageVisualModel(ready).readyRouteLabel).toBe("Sump Salvage Dive");

    const active = applyQaState("route-active");
    expect(deriveStageVisualModel(active).phase).toBe("routeActive");
    expect(deriveStageVisualModel(active).routeProgress).toBeGreaterThan(0.6);

    const returned = completeRoute(startRoute(ready, "sump_dive"));
    const returnedModel = deriveStageVisualModel(returned);
    expect(returnedModel.phase).toBe("routeReturned");
    expect(returnedModel.lastReturnLabel).toBe("Sump Salvage Dive");
    expect(returnedModel.routeMemoryMarks).toBeGreaterThan(0);
    expect(returnedModel.museumMilestones).toBeGreaterThan(0);
    expect(returnedModel.gearwellChecklistComplete).toBe(true);
    expect(returnedModel.gearwellMarks.filter((mark) => mark.kind === "route")).toHaveLength(
      ROUTE_ORDER.length
    );
    expect(returnedModel.returnMemoryMarkIndex).toBe(
      returnedModel.routeMemoryMarks - 1
    );
    expect(returnedModel.returnCompletedCount).toBe(1);
    expect(returnedModel.returnFirstClear).toBe(true);
    expect(returnedModel.returnHandoffItems.map((item) => item.kind)).toEqual(
      expect.arrayContaining(["height", "insight", "equipment", "rig"])
    );
  });

  it("derives rig, project, ascend-ready, and cycle-memory visual consequences", () => {
    const workshop = applyQaState("workshop");
    const workshopModel = deriveStageVisualModel(workshop);
    expect(workshopModel.projectMarks).toContain("pumphouse_clock");
    expect(workshopModel.gearwellMarks.filter((mark) => mark.kind === "project")).toHaveLength(
      PROJECT_ORDER.length
    );
    expect(workshopModel.rigSockets.press).toBe("coilBasket");

    const ready = {
      ...dismissTitle(initialState()),
      r: {
        ...initialState().r,
        charge: ASCEND_CHARGE_THRESHOLD,
        height: ASCEND_HEIGHT_THRESHOLD,
        insight: ASCEND_INSIGHT_THRESHOLD
      }
    };
    expect(deriveStageVisualModel(ready).phase).toBe("ascendReady");
    expect(deriveStageVisualModel(ready).insightMarks).toBe(8);

    const cycleMemory = deriveStageVisualModel(applyQaState("post-ascension"));
    expect(cycleMemory.phase).toBe("cycleMemory");
    expect(cycleMemory.cogSeals).toBeGreaterThan(0);
    expect(cycleMemory.turnsAbove).toBeGreaterThan(0);
  });
});
