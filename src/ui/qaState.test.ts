import { afterEach, describe, expect, it } from "vitest";

import {
  getDevHubScreenshotParamsFromLocation,
  getDevQaStateFromLocation
} from "./qaState";
import { getExpeditionSignalStatus, getRates } from "../sim/core";
import { LIGHT_SOFT_STORAGE_LIMIT } from "../sim/lightSoftCap";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("dev QA screenshot params", () => {
  it("provides a whole-app initial village visual QA fixture", () => {
    window.history.pushState(null, "", "/?qaState=visual-initial-village");

    const fixture = getDevQaStateFromLocation();
    expect(fixture?.activePanel).toBeNull();
    expect(fixture?.state.onboarding.viewedPanelIds).toContain("greenhouse");
    expect(fixture?.state.buildings.greenhouse.quickbarAvailable).toBe(true);
  });

  it("provides command-console dispatch-ready and route-active fixtures", () => {
    window.history.pushState(null, "", "/?qaState=command-fresh-grow");

    const freshGrow = getDevQaStateFromLocation();
    expect(freshGrow?.activePanel).toBe("greenhouse");
    expect(freshGrow?.state.onboarding.firstActionAt.greenhouse).toBeNull();

    window.history.pushState(null, "", "/?qaState=command-convert-ready");

    const convertReady = getDevQaStateFromLocation();
    expect(convertReady?.activePanel).toBe("workshop");
    expect(convertReady?.state.resources.biomass).toBeGreaterThanOrEqual(120);
    expect(convertReady?.state.resources.parts).toBe(0);

    window.history.pushState(null, "", "/?qaState=command-pack-ready");

    const packReady = getDevQaStateFromLocation();
    expect(packReady?.activePanel).toBe("workshop");
    expect(packReady?.state.resources.parts).toBeGreaterThanOrEqual(3);
    expect(packReady?.state.resources.supplies).toBe(0);

    window.history.pushState(null, "", "/?qaState=command-dispatch-ready");

    const dispatchReady = getDevQaStateFromLocation();
    expect(dispatchReady?.activePanel).toBe("expedition_gate");
    expect(dispatchReady?.selectedRoute).toBe("market_alley_ruins");
    expect(dispatchReady?.state.expedition.active).toBe(false);
    expect(dispatchReady?.state.resources.supplies).toBeGreaterThan(0);

    window.history.pushState(null, "", "/?qaState=command-route-in-progress");

    const inProgress = getDevQaStateFromLocation();
    expect(inProgress?.activePanel).toBe("expedition_gate");
    expect(inProgress?.selectedRoute).toBe("market_alley_ruins");
    expect(inProgress?.state.expedition.active).toBe(true);
    expect(inProgress?.state.expedition.routeId).toBe("market_alley_ruins");
    expect(inProgress?.state.expedition.remainingMs).toBeLessThan(
      inProgress?.state.expedition.durationMs ?? 0
    );

    window.history.pushState(null, "", "/?qaState=command-signal-ready");

    const signalReady = getDevQaStateFromLocation();
    expect(signalReady?.activePanel).toBe("expedition_gate");
    expect(signalReady?.selectedRoute).toBe("market_alley_ruins");
    expect(signalReady?.state.expedition.active).toBe(true);
    expect(
      signalReady ? getExpeditionSignalStatus(signalReady.state).ready : false
    ).toBe(true);
  });

  it("provides a first project built fixture with save-backed patch state", () => {
    window.history.pushState(null, "", "/?qaState=first-project-ready-board");

    const ready = getDevQaStateFromLocation();
    expect(ready?.activePanel).toBe("project_board");
    expect(ready?.state.villageProjects.completedProjectIds).not.toContain(
      "patch-glowhouse-skylights"
    );
    expect(ready?.state.notifications.join("\n")).not.toContain(
      "Crew returned from"
    );

    window.history.pushState(null, "", "/?qaState=first-project-built");

    const fixture = getDevQaStateFromLocation();
    expect(fixture?.activePanel).toBe("project_board");
    expect(fixture?.state.villageProjects.completedProjectIds).toContain(
      "patch-glowhouse-skylights"
    );
    expect(fixture?.state.notifications.join("\n")).toContain(
      "Glowhouse skylights patched"
    );
  });

  it("provides B3 follow-up soft-cap fixtures for browser proof", () => {
    window.history.pushState(
      null,
      "",
      "/?qaState=interlock-soft-cap-bridge&qaLight=480000000"
    );

    const bridge = getDevQaStateFromLocation();
    expect(bridge?.activePanel).toBe("workshop");
    expect(bridge?.state.resources.biomass).toBe(480_000_000);

    window.history.pushState(null, "", "/?qaState=interlock-soft-cap-wall");

    const wall = getDevQaStateFromLocation();
    expect(wall?.activePanel).toBe("workshop");
    expect(wall?.state.resources.biomass).toBe(LIGHT_SOFT_STORAGE_LIMIT);
    expect(wall ? getRates(wall.state).lightSoftCap.rawAmount : 0).toBe(
      LIGHT_SOFT_STORAGE_LIMIT
    );

    window.history.pushState(
      null,
      "",
      "/?qaState=interlock-soft-cap-bridge&qaLight=200000000&qaRig=6&qaPumphouse=valve"
    );

    const maxRigValve = getDevQaStateFromLocation();
    expect(
      maxRigValve?.state.gearwellEquipment.equipped.workshop_rig
    ).toBe(6);
    expect(maxRigValve?.state.works.pumphouse.pressureValveLevel).toBe(1);

    window.history.pushState(
      null,
      "",
      "/?qaState=interlock-soft-cap-bridge&qaLight=200000000&qaRig=none&qaPumphouse=press"
    );

    const noRigPress = getDevQaStateFromLocation();
    expect(noRigPress?.state.gearwellEquipment.equipped.workshop_rig).toBeNull();
    expect(noRigPress?.state.resources.steam).toBe(4);
    expect(noRigPress?.state.works.pumphouse.lastPressureSource).toBe(
      "Pressure-Assisted Press"
    );

    window.history.pushState(
      null,
      "",
      "/?qaState=b3-followup-greenhouse-softcap"
    );

    const greenhouse = getDevQaStateFromLocation();
    expect(greenhouse?.activePanel).toBe("greenhouse");
    expect(
      greenhouse ? getRates(greenhouse.state).lightSoftCap.status : null
    ).toBe("soft-capped");

    window.history.pushState(
      null,
      "",
      "/?qaState=b3-followup-memory-primer-softcap"
    );

    const primer = getDevQaStateFromLocation();
    expect(primer?.activePanel).toBe("prestige");
    expect(primer?.state.resources.routeMemory).toBeGreaterThan(0);
    expect(primer ? getRates(primer.state).lightSoftCap.status : null).toBe(
      "soft-capped"
    );
  });

  it("accepts valid hub zone and plate state params without persisting UI panels", () => {
    window.history.pushState(
      null,
      "",
      "/?qaHubZone=rainline-dock&qaHubState=event-trigger"
    );

    expect(getDevHubScreenshotParamsFromLocation()).toEqual({
      zoneId: "rainline-dock",
      plateState: "event-trigger",
      reducedMotion: false
    });
    const fixture = getDevQaStateFromLocation();
    expect(fixture?.activePanel).toBeNull();
    expect(fixture?.state.currentZoneId).toBe("rainline-dock");
  });

  it("maps reduced-motion plate state to reduced motion rendering", () => {
    window.history.pushState(
      null,
      "",
      "/?qaHubZone=commons-plaza&qaHubState=reduced-motion"
    );

    expect(getDevHubScreenshotParamsFromLocation()).toEqual({
      zoneId: "commons-plaza",
      plateState: "reduced-motion",
      reducedMotion: true
    });
  });

  it("ignores invalid screenshot params", () => {
    window.history.pushState(
      null,
      "",
      "/?qaHubZone=unknown&qaHubState=event-trigger"
    );

    expect(getDevHubScreenshotParamsFromLocation()).toBeNull();
    expect(getDevQaStateFromLocation()).toBeNull();
  });
});
