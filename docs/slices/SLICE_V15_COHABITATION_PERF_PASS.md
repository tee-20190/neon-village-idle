# Slice V15 - Cohabitation + Perf Pass

**Status:** ACTIVE 2026-05-09. Spec must be committed before implementation.
**Spec ID:** `SLICE_V15_COHABITATION_PERF_PASS`
**Depends on:** `docs/slices/SLICE_V13_REDUCED_MOTION_VERIFICATION_PASS.md`, `docs/slices/SLICE_V14_VISUAL_REACTIVITY_BINDING_AUDIT.md`, and the visual codex lift slices V1-V12.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `src/village/hubZones.ts`, `src/audio/audioAssetManifest.ts`.
**Execution model:** Final visual/chrome cohabitation and performance gate on `main`. No save schema bumps, balance changes, new assets, audio masters, new panels, or sim-core rewrites.

---

## Objective

Close the visual codex track by proving the lifted visual surfaces can coexist in the live shell without clipping, layout shift, sluggish mount, or unreasonable bundle growth.

V15 is not a new art slice. It is the final compatibility gate across the already lifted hub plates, chrome, reveal cards, Atlas surfaces, Memory Primer surfaces, and QA routes. Any fixes must be additive and scoped to visual/chrome layout, source-backed performance instrumentation, or browser smoke coverage.

Required budgets:

| Surface | Budget |
|---|---|
| Zone plate SVG paint / mount at 1080p | <= 16 ms per checked plate |
| Toast emanation | no measurable layout shift |
| Reveal-card mount | <= 50 ms |
| Memory Primer animations | no CLS contribution |
| Visual lift bundle delta | <= +120 KB gzip across the visual lift |

The V14 browser smoke found a concrete cohabitation issue: the Atlas Evidence Ledger artifact can be wider than the default chrome panel in the 1280x720 in-app browser viewport, clipping lower ledger actions. V15 must fix or explicitly verify this host/surface fit.

---

## /goal directive

```
/goal Implement Slice V15 (Cohabitation + Perf Pass) per docs/slices/SLICE_V15_COHABITATION_PERF_PASS.md. Commit the spec first. Keep the slice visual/chrome-only. Verify hub zone SVG paint/mount budget, toast no-layout-shift behavior, reveal-card mount budget, Memory Primer no-CLS behavior, Atlas/ledger cohabitation at the default in-app browser viewport, and visual-lift gzip delta. Do not change save schema, sim math, audio manifest IDs, or add new assets. Run targeted cohabitation/perf tests, full npm.cmd run test, npm.cmd run build, and Codex in-app browser smoke with zero current-port console warnings/errors before committing implementation.
```

---

## In Scope

1. Layout cohabitation fixes for visual-lift surfaces inside existing chrome hosts.
2. Source-backed or browser-backed performance measurement helpers/tests for V15 budgets.
3. CSS containment, sizing, overflow, aspect-ratio, and pointer-layout fixes that prevent clipping or layout shift.
4. Browser smoke checks for default desktop viewport and reduced-motion/perf-sensitive surfaces.
5. Documentation of final bundle sizes and visual-lift delta.

## Out of Scope

- Save schema changes or migrations.
- Sim/economy changes, balance changes, drop/companion/evidence content changes, or route table changes.
- New generated visual assets, asset-regeneration prompts, or image optimization that changes source art.
- Audio asset generation, new audio IDs, or audio manifest expansion.
- New top-level panels or redesigning existing host flows.
- Broad refactors unrelated to cohabitation/perf acceptance criteria.

---

## Sub-Tasks

### S1. Spec and Baseline Reconciliation

**Acceptance criteria:**
- [ ] This spec is committed before implementation.
- [ ] `docs/INDEX.md` lists V15 as active.
- [ ] Current `main` is inspected; already shipped V1-V14 commits are not repeated.
- [ ] Unrelated working-tree dirt is preserved and not staged.
- [ ] Baseline bundle sizes and any already-broken tests are recorded before implementation changes.

### S2. Host Cohabitation

**Acceptance criteria:**
- [ ] Atlas map and Atlas Evidence Ledger fit inside the live chrome panel at the default in-app browser viewport without hiding actionable buttons.
- [ ] Existing chrome, quickbar, objective strip, status dock, and reveal stack remain usable while the Atlas panel is open.
- [ ] No new top-level panel is introduced; the existing `PanelFrame` host is extended only as needed.
- [ ] CSS sizing uses stable dimensions, aspect ratios, containment, or overflow rules rather than ad hoc visual clipping.
- [ ] Reduced-motion and default-motion layouts use the same spatial contract.

### S3. Perf Budgets

**Acceptance criteria:**
- [ ] V15 verifies zone plate SVG mount/paint budget for representative plates at a 1080p-class viewport, with each checked plate <= 16 ms.
- [ ] V15 verifies reveal-card mount <= 50 ms.
- [ ] V15 verifies toast emanation does not create layout shift.
- [ ] V15 verifies Memory Primer animations do not create layout shift.
- [ ] V15 records final build gzip sizes and visual-lift delta; delta is <= +120 KB gzip.

### S4. Tests and Browser Smoke

**Acceptance criteria:**
- [ ] A targeted V15 test covers the cohabitation/perf contracts that can be checked inside Vitest/jsdom or static CSS/source analysis.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] Browser smoke in the Codex in-app browser verifies default desktop Atlas/ledger cohabitation, zone plate boot paint under 1s, current-port console warnings/errors are empty, and no React hydration warnings appear.
- [ ] If a budget can only be credibly measured in browser smoke, the measurement script/result is recorded in this doc's self-eval.

### S5. Final Visual Codex Audit

**Acceptance criteria:**
- [ ] `docs/INDEX.md` marks V15 shipped and no longer points at a visual-codex resume slice.
- [ ] Self-evaluation records files changed, measurements, commands, browser result, bundle delta, residual risks, and final visual-codex readiness state.
- [ ] Any remaining blank-stubbed raster lanes are listed as external art-lane backfills, not code blockers.
- [ ] No text-only placeholder surface remains from the requested V1-V12 lift queue unless it is intentionally a blank asset slot awaiting raster backfill.

---

## Forbidden Stops

- "Perf cannot be measured perfectly in Vitest." No. Use source-backed tests where appropriate and browser smoke for real runtime measurements.
- "The Atlas panel needs a redesign." No. Extend the existing host and sizing contract; do not introduce a new panel architecture.
- "The action buttons are only clipped in one viewport." No. The default in-app browser viewport is part of the required smoke path.
- "Bundle grew because assets are visual." No. Measure and report gzip delta; if the budget is exceeded, reduce code/CSS payload before shipping V15.
- "Memory Primer CLS is unlikely." No. Verify with a concrete layout-shift observer or source-backed containment rule.
- "Existing image assets are huge." No. Do not regenerate or optimize source art in this slice unless a V15 acceptance criterion cannot be met otherwise; report payload risk separately.

---

## Verification Rigor

Run in order:

1. Targeted V15 cohabitation/perf tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser against a clean dev server, checking:
   - Default desktop Atlas/ledger fit.
   - Zone plate paint under 1s cold boot.
   - Current-port console warnings/errors are empty.
   - Toast/reveal/Memory Primer layout-shift and mount measurements meet budgets.

Use `npm.cmd` on this Windows checkout unless `pnpm.cmd` is confirmed available and wired to the same scripts.

---

## Self-Evaluation Report Requirement

Before declaring V15 done, report:

- Files changed.
- Cohabitation fixes shipped.
- Zone plate, toast, reveal-card, Memory Primer, and bundle measurements.
- Commands run and pass/fail status.
- Browser smoke result.
- Remaining blank-stubbed raster assets.
- Text-only placeholder surfaces still awaiting lift, if any.
- Known risks or limitations.
- Final visual-codex readiness verdict.
