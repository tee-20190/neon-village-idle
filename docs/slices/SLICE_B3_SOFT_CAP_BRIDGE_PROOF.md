# Slice B3 - Soft-Cap Bridge Proof

Status: PASS WITH FOLLOW-UP 2026-05-19 — implemented in `86e0ac6`; curve/legibility review verdict recorded at `docs/research/B3_CURVE_REVIEW_2026_05_19.md`. Three secondary-surface legibility gaps (Greenhouse rate label, storage-wall reached indicator, Memory Primer comparison labels) require a focused B3 follow-up cleanup slice before any B4 scope, BigNumber migration, Charge/Lore ResourceIds, or hero art.

`/goal` Implement Slice B3 (Soft-Cap Bridge Proof) per `docs/slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`. Start from repo truth. Preserve unrelated dirty files. Execute only after the interlock proof receives a PASS verdict. Build the narrow Option B soft-cap bridge proof: let Light cross current cap territory through explicit raw/effective/penalty math, keep Steam as the only existing B2 resource, defer Charge and Lore, add simulator assertions, and prove the curve with command-console gauges and ledger rows. Do not commission or mount new art. Run targeted tests, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, browser proof for `/?commandConsole=1`, and `git diff --check`.

## Reference Docs

Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`, `docs/slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`, `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`, `docs/research/INTERLOCK_PROOF_2026_05_18.md`, and `docs/LIVE_LINK_PLAYTEST_GATE.md`.

## Purpose

Prove or falsify Option B from the number-scale decision report before any full BigNumber migration. B3 should test whether one familiar resource can exceed current cap territory through visible raw/effective/penalty math while preserving existing save/math stability.

The exact bridge resource is `biomass`, displayed as Light. No new ResourceIds are required for this proof. Steam remains the real B2 ResourceId. Charge and Lore stay deferred and must not be added in B3 unless this draft is amended after review.

## Acceptance Criteria

### B3.1 Exact Crossing Resource

- `biomass` / Light is the only resource expected to cross current cap territory in this slice.
- The existing hard-cap territory for Light is the bridge threshold. B3 may treat values above that threshold as soft-capped/compressed for effective output.
- Do not invent new ResourceIds for the bridge. Do not add Charge or Lore.

### B3.2 ResourceId Decision

- Steam remains a real `ResourceId` from B2 and continues to appear in the Gearwell gauges and Pumphouse ledger.
- Charge is not a B3 `ResourceId`.
- Lore is not a B3 `ResourceId`.
- Any future Charge/Lore decision requires a separate slice or an explicit amendment.

### B3.3 Glance Gauge And Ledger Format

- The Light glance gauge must show raw value, effective value, and cap/threshold status in compact form.
- Required glance format examples:
  - `Light 52.4m raw`
  - `50.9m effective`
  - `-3% soft-cap`
- Required ledger rows:
  - Raw Light amount.
  - Effective Light amount.
  - Soft-cap threshold.
  - Soft-cap penalty percent.
  - Raw Light/sec.
  - Effective Light/sec.
  - Time-to-next-prestige preview or explicit deferred placeholder.

### B3.4 Prestige Escape Valve

- B3 may show a placeholder preview for the eventual prestige escape valve.
- B3 must not add a new prestige action unless the human review verdict amends this spec.
- The placeholder behavior is: show `Time-to-next-prestige: deferred` until the simulator has enough curve data to produce a meaningful preview.
- If a numerical preview is added during execution, it must be backed by simulator assertions and must not create a new reset mechanic.

### B3.5 Simulator Assertions

- Add deterministic simulator coverage for raw Light rate under the bridge curve.
- Add deterministic simulator coverage for effective Light rate after the soft-cap penalty.
- Add deterministic simulator coverage for soft-cap penalty percent above the threshold.
- Add deterministic simulator coverage for time-to-next-prestige placeholder behavior or numerical preview.
- Add at least one assertion that the curve avoids a dead zone immediately above the old cap territory.

### B3.6 Save Schema And Formatter Impact

- Save schema impact is expected to be v26 if B3 is executed.
- The v26 impact must be explicit before code changes: either persist soft-cap metadata or prove it can be derived without new save payload.
- Formatter examples belong in tests/docs and debug output first. Do not broaden formatter behavior beyond the B3 surfaces unless required by failing proof.
- Expected formatter examples:
  - `Light 52.4m raw -> 50.9m effective (-3%)`
  - `Light/sec 5.45 raw -> 5.29 effective`
  - `Soft cap at 50m Light`

### B3.7 Proof

- Targeted tests cover raw rate, effective rate, soft-cap penalty, time-to-next-prestige placeholder or preview, and save/load impact.
- `npm.cmd run test` passes.
- `npm.cmd run build` passes.
- `npm.cmd run balance:sim` passes.
- Browser proof opens `http://127.0.0.1:5173/?commandConsole=1` and verifies no console errors.
- `git diff --check` is clean.

## In Scope

- One-resource soft-cap bridge using existing `biomass` / Light.
- Command-console gauge and ledger proof for raw/effective/penalty math.
- Simulator assertions for the new curve.
- Save-schema planning and, if executed later, an expected v26 bump.
- Debug or test formatter examples limited to B3 proof surfaces.

## Out of Scope

- Executing this spec from the interlock packet goal.
- New hero art, generated assets, audio, or final visual treatment.
- New ResourceIds for Charge or Lore.
- New Steam mechanics beyond preserving B2 behavior.
- BigNumber or Decimal migration.
- Broad formatter rewrites outside the B3 proof surface.
- Save schema changes in the interlock packet goal.
- Additional equipment slots, automation scripting, challenge layers, combat, weapons, backend, accounts, cloud saves, or live-link deployment.

## Stop Rules

- Do not start B3 until `docs/research/INTERLOCK_PROOF_2026_05_18.md` receives a human PASS verdict.
- Stop if the soft-cap bridge cannot name a single crossing resource and a single old-cap threshold.
- Stop if raw/effective math cannot be explained in the glance gauge and ledger without hiding the penalty.
- Stop if the curve creates an immediate dead zone above old cap territory.
- Stop if v26 save impact is unclear before code changes.
- Stop if the proof requires BigNumber migration to be meaningful.

## Implementation Notes

- `src/sim/lightSoftCap.ts` owns the B3 constants and derived math: Light soft-cap threshold at 50m, bounded raw storage above the old cap territory, effective Light amount, penalty percent, effective Light/sec, and the `Time-to-next-prestige: deferred` placeholder.
- `src/sim/finiteCap.ts` keeps non-bridge resources on existing hard caps while allowing `biomass` / Light to cross the old threshold up to the B3 storage limit.
- `src/sim/production.ts` now exposes raw Light/sec plus effective Light/sec; simulation growth uses the effective value so the bridge has real pacing impact instead of being display-only.
- Save schema is v26 with no new soft-cap payload. `src/sim/save.ts` records the no-op v25-to-v26 migration and tests prove 52.4m raw Light survives while serialized saves do not persist a `softCap` object.
- `src/ui/CommandConsole.tsx` shows the B3 proof in the Workshop: the Light gauge reports raw/effective/penalty, the magnitude strip shows effective rate plus raw rate, and the ledger rows include raw/effective Light amount, threshold, penalty, raw/effective Light/sec, and `Time-to-next-prestige deferred`.
- `scripts/capture-interlock-screenshots.ts` adds `interlock-07-soft-cap-bridge` desktop and mobile captures. Desktop proof asserts the full B3 panel is visibly staged; mobile proof asserts the compact effective/raw rate survives without forcing the dense ledger into the narrow viewport.
- Verification run: targeted B3 tests, full `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, `npm.cmd run screenshots:interlock`, and `git diff --check`.
