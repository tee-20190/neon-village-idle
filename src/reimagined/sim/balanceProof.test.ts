import { describe, expect, it } from "vitest";

import { runWtaBalanceProof } from "./balanceProof";
import { deriveClosedBetaReadinessRows } from "./closedBetaReadiness";
import { deriveDarkPatternAuditRows } from "./darkPatternAudit";
import { deriveQaInstrumentationRows } from "./qaInstrumentation";
import { applyQaState } from "./engine";

describe("closed-beta proof harness", () => {
  it("runs deterministic balance and proof checks across QA states", () => {
    const report = runWtaBalanceProof();

    expect(report.passed).toBe(true);
    expect(report.summary).toContain("deterministic balance/proof checks passed");
    expect(report.checks.some((check) => check.id === "route-crown_intake-duration")).toBe(true);
  });

  it("separates repo-ready beta proof from external/manual blockers", () => {
    const state = applyQaState("closed-beta-ready");
    const rows = deriveClosedBetaReadinessRows(state);

    expect(rows.find((row) => row.id === "local_save_migration")?.status).toBe("ready");
    expect(rows.find((row) => row.id === "public_live_link")?.status).toBe("external");
    expect(rows.find((row) => row.id === "human_playtest")?.detail).toContain("cannot prove fun");
  });

  it("audits dark-pattern guardrails and exposes local QA capture states", () => {
    const state = applyQaState("quiet-hours");
    const auditRows = deriveDarkPatternAuditRows(state);
    const qaRows = deriveQaInstrumentationRows();

    expect(auditRows.find((row) => row.id === "no_daily_pressure")?.status).toBe("pass");
    expect(auditRows.find((row) => row.id === "local_first_save")?.detail).toContain("No backend");
    expect(auditRows.find((row) => row.id === "route_net_flow_visibility")?.status).toBe("pass");
    expect(auditRows.find((row) => row.id === "irreversible_state_warning")?.detail).toContain("Major Expedition confirmation");
    expect(auditRows.find((row) => row.id === "future_salvage_safety")?.status).toBe("pass");
    expect(qaRows.map((row) => row.id)).toContain("capture-mode");
    expect(state.settings.quietMode).toBe(true);
    expect(applyQaState("capture-mode").settings.captureMode).toBe(true);
  });
});
