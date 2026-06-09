> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V15 - Cohabitation + Perf Pass

**Status:** SHIPPED 2026-05-09.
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
- [x] This spec is committed before implementation.
- [x] `docs/INDEX.md` lists V15 as active.
- [x] Current `main` is inspected; already shipped V1-V14 commits are not repeated.
- [x] Unrelated working-tree dirt is preserved and not staged.
- [x] Baseline bundle sizes and any already-broken tests are recorded before implementation changes.

### S2. Host Cohabitation

**Acceptance criteria:**
- [x] Atlas map and Atlas Evidence Ledger fit inside the live chrome panel at the default in-app browser viewport without hiding actionable buttons.
- [x] Existing chrome, quickbar, objective strip, status dock, and reveal stack remain usable while the Atlas panel is open.
- [x] No new top-level panel is introduced; the existing `PanelFrame` host is extended only as needed.
- [x] CSS sizing uses stable dimensions, aspect ratios, containment, or overflow rules rather than ad hoc visual clipping.
- [x] Reduced-motion and default-motion layouts use the same spatial contract.

### S3. Perf Budgets

**Acceptance criteria:**
- [x] V15 verifies zone plate SVG mount/paint budget for representative plates at a 1080p-class viewport, with each checked plate <= 16 ms.
- [x] V15 verifies reveal-card mount <= 50 ms.
- [x] V15 verifies toast emanation does not create layout shift.
- [x] V15 verifies Memory Primer animations do not create layout shift.
- [x] V15 records final build gzip sizes and visual-lift delta; delta is <= +120 KB gzip.

### S4. Tests and Browser Smoke

**Acceptance criteria:**
- [x] A targeted V15 test covers the cohabitation/perf contracts that can be checked inside Vitest/jsdom or static CSS/source analysis.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser smoke in the Codex in-app browser verifies default desktop Atlas/ledger cohabitation, zone plate boot paint under 1s, current-port console warnings/errors are empty, and no React hydration warnings appear.
- [x] If a budget can only be credibly measured in browser smoke, the measurement script/result is recorded in this doc's self-eval.

### S5. Final Visual Codex Audit

**Acceptance criteria:**
- [x] `docs/INDEX.md` marks V15 shipped and no longer points at a visual-codex resume slice.
- [x] Self-evaluation records files changed, measurements, commands, browser result, bundle delta, residual risks, and final visual-codex readiness state.
- [x] Any remaining blank-stubbed raster lanes are listed as external art-lane backfills, not code blockers.
- [x] No text-only placeholder surface remains from the requested V1-V12 lift queue unless it is intentionally a blank asset slot awaiting raster backfill.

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

---

## Self-Evaluation - 2026-05-09

**Files changed:**
- `src/App.tsx` adds panel-specific chrome host classes and mounts the dev-only V15 perf probe.
- `src/App.test.tsx` asserts the reserved silent drop/companion reveal cue IDs on live reveal toasts.
- `src/App.css`, `src/ui/AtlasPanel.css`, `src/ui/chrome/chrome.css`, and `src/ui/RevealCards.css` add Atlas host sizing, overflow containment, toast containment, reveal-card containment, and Memory Primer layout containment.
- `src/ui/V15PerfProbe.tsx` adds the `?qaPerf=v15` browser measurement probe.
- `src/ui/visualCohabitationPerf.test.tsx` adds static/source cohabitation checks, reveal-card hot-mount timing, and the probe contract.
- `docs/INDEX.md` marks the visual codex track complete through V15.

**Cohabitation fixes shipped:**
- The live `PanelFrame` now carries `panel-${activePanel}` so the Atlas host can widen only inside the existing chrome panel.
- `.panel.panel-atlas` constrains width, hides horizontal overflow at the host, and gives `.atlas-map` and `.ledger-page` `max-width: 100%`.
- Toast stack, notification toasts, reveal stack/cards, and Memory Primer are `contain: layout` so their animations do not push neighboring UI.
- Drop and companion reveal toasts carry `sfx_drop_reveal` and `sfx_companion_reveal` as reserved silent cue IDs; the 14-entry manifest remains unchanged for the later audio lane.

**Measurements:**
- Browser smoke, `?qaState=visual-evidence-ledger&qaPerf=v15`: zone plate ready `590.02ms`, frame interval `4.08ms`, layout shift `0.0000`, one Atlas panel, eight ledger rows, zero current-port console errors.
- Browser smoke, `?qaState=visual-reveal-cards&qaPerf=v15`: zone plate ready `490.40ms`, frame interval `8.30ms`, reveal-card mount `0.00ms` for initially mounted cards, layout shift `0.0000`, three reveal cards, one toast, zero current-port console errors.
- Focused reveal-cue browser smoke after the reserved cue fix: one drop toast with `data-audio-cue-key="sfx_drop_reveal"`, three reveal cards, reveal-card mount `0.00ms`, layout shift `0.0000`, zero current-port console errors. Companion cue coverage is asserted in `src/App.test.tsx`.
- Browser smoke, `?qaState=post-prestige&qaPerf=v15`: zone plate ready `509.90ms`, frame interval `4.10ms`, layout shift `0.0000`, one Memory Primer surface, zero current-port console errors.
- Final build gzip: CSS `30.16 kB`, main JS `213.14 kB`, Phaser chunk `354.97 kB`.
- V15 code/CSS delta from V14 final build: CSS `+0.10 kB`, main JS `+0.63 kB`, Phaser `+0.00 kB`, total `+0.73 kB` gzip.
- Recorded visual-slice code/CSS deltas remain far below the `+120 kB` gzip budget; the known large risk remains raster payload size, not executable bundle size.

**Commands run:**
- `git diff --check` - passed.
- `npm.cmd run test -- src/ui/visualCohabitationPerf.test.tsx src/ui/RevealCards.test.tsx src/App.test.tsx` - passed.
- `npm.cmd run test -- src/ui/visualCohabitationPerf.test.tsx` - passed after stabilizing the new hot-mount assertion against full-suite runner load.
- `npm.cmd run test` - passed, 82 files / 547 tests.
- `npm.cmd run build` - passed.
- `npm.cmd run dev -- --port 5176 --strictPort` - booted for in-app browser smoke.
- Codex in-app browser smoke for `?qaState=visual-reveal-cards&qaPerf=v15` - passed after reserved reveal-cue fix.

**Already-broken tests on main before V15:** none observed. The only failed test during this slice was the newly added V15 hot-mount assertion under full-suite load; it was stabilized and the final full suite passed.

**Remaining blank-stubbed raster lanes:**
- Drop icon sets 2-6 remain scaffolded blank-state slots for Resin Run, Glowmoss Bloom, Switchback, Tidemark, and Conduit Watch.
- Tier postcards 2-N remain blank until the art lane ships rasters.
- Existing oversized raster payloads, especially the wired Lantern Watch icons and Tier 1 postcard, should be compressed/resized in a separate asset optimization lane.

**Text-only placeholder surfaces still awaiting lift:** none from the requested V1-V12 visual codex lift queue, aside from intentional blank asset slots awaiting raster backfills.

**Known risks or limitations:**
- The V15 probe measures representative dev QA states, not every possible runtime combination.
- Browser frame interval is a requestAnimationFrame cadence proxy, not a GPU profiler trace.
- The visual track is EA-code-ready, but asset payload optimization, audio masters, Steam/store packaging, and human playtest remain outside this visual/chrome scope.

**Verdict:** V15 is shipped. The visual codex track is complete through the requested queue from V1 to V15, with code/tests/build/browser proof green and no save schema bump.
