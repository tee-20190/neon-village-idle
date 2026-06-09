> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V12 - Postcard Art Mounting

**Status:** SHIPPED 2026-05-09. Spec committed before implementation in `a9f92ad`; implementation shipped after targeted tests, full suite, build, and browser smoke.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_V9_ATLAS_EVIDENCE_LEDGER_LIFT.md`, `src/ui/AtlasEvidenceLedger.tsx`, `src/village/atlasPostcards.ts`, `src/village/visualAssetManifest.ts`, `visuals/generated/atlas/tier_1_greenline_postcard.jpg`.
**Execution model:** Visual-only Codex slice on `main`. Commit this spec first, then implement. No save schema changes, sim changes, world-evidence content edits, new generated assets, or Atlas host redesign.

---

## Objective

Mount the shipped Tier 1 Greenline postcard raster inside the Atlas Evidence Ledger postcard line, replacing the CSS-only painterly placeholder for `atlas_tier_1_greenline_postcard`.

The component contract is:

- Add `<TierPostcard tier>` as a reusable visual component.
- Tier 1 uses `visuals/generated/atlas/tier_1_greenline_postcard.jpg`.
- Tiers 2-N render stable blank-state postcard slots so future postcard rasters can backfill without changing ledger markup.
- The Atlas Evidence Ledger consumes `TierPostcard` at the existing V9 postcard-slot mount point; the ledger host and sim contracts do not change.

---

## /goal directive

```
/goal Implement Slice V12 (Postcard Art Mounting) per docs/slices/SLICE_V12_POSTCARD_ART_MOUNTING.md. Commit the spec first. Add a TierPostcard component scaffolded for tiers 1-N, wire visuals/generated/atlas/tier_1_greenline_postcard.jpg for tier 1, render blank-state slots for missing tier art, and mount the component inside the Atlas Evidence Ledger Greenline postcard slot. Preserve all world-evidence/postcard callbacks, data attributes, V9 alt states, reduced-motion behavior, save schema v22, and Atlas host layout. Verify with targeted TierPostcard/Atlas tests, full npm test, npm build, and browser smoke on qaState=visual-evidence-ledger proving the Tier 1 asset mount and blank scaffold produce no console errors.
```

---

## In Scope

1. Add `TierPostcard` under `src/ui/` with `data-region="tier-postcard"`, `data-tier`, and `data-postcard-art-state="asset|blank"`.
2. Wire Tier 1 to the existing Greenline postcard raster.
3. Scaffold blank visual slots for tiers without raster files.
4. Replace the Greenline locked-preview slot's CSS-only painterly image area in `AtlasEvidenceLedger` with `TierPostcard`.
5. Preserve route postcard painterly placeholders until their raster lane exists.
6. Preserve all V9 postcard slot data attributes, controls, status labels, locked-future state, and Greenline non-travel copy.

## Out of Scope

- Generating, requesting, editing, compressing, or renaming postcard art.
- Adding postcard definitions, tiers, routes, world map interactions, or Greenline travel.
- Changing save schema, worldEvidence sim logic, feature/acknowledge behavior, audio, or localStorage.
- Redesigning the Atlas World Map or Atlas Evidence Ledger host.

---

## Sub-Tasks

### S1. Spec and Asset Lock

**Acceptance criteria:**
- [x] This spec is committed before implementation.
- [x] `docs/INDEX.md` lists V12 as active.
- [x] Implementation uses the existing `visuals/generated/atlas/tier_1_greenline_postcard.jpg` file.
- [x] No new raster files are generated or requested.

### S2. TierPostcard Component

**Acceptance criteria:**
- [x] `TierPostcard` renders Tier 1 as an image with stable alt text and `data-postcard-art-state="asset"`.
- [x] Tiers 2-N render a stable blank-state slot with `data-postcard-art-state="blank"`.
- [x] Component exposes `data-region="tier-postcard"` and `data-tier`.
- [x] Component does not import sim/core/Phaser/audio.

### S3. Ledger Mount

**Acceptance criteria:**
- [x] `atlas_tier_1_greenline_postcard` uses `TierPostcard tier={1}` inside the existing `postcard-slot`.
- [x] Route postcard slots keep their V9 painterly placeholder art.
- [x] Empty slots keep their V9 empty bracket.
- [x] Existing postcard slot attributes, controls, locked-future wax, and status copy remain intact.

### S4. Verification and Self-Eval

**Acceptance criteria:**
- [x] Targeted TierPostcard/Atlas tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes; JS/CSS gzip delta and raster payload delta are recorded.
- [x] Browser smoke opens `http://127.0.0.1:5173/?qaState=visual-evidence-ledger`, confirms the live Tier 1 asset mount, and reports zero console warnings/errors. Targeted tests confirm the Tier 2 blank scaffold.
- [x] Self-evaluation records files changed, asset wired, blank-stubbed tiers, commands, risks, and next slice.

---

## Forbidden Stops

- "The world map already shows the postcard." No. V12 mounts it in the Atlas Evidence Ledger V9 postcard line.
- "Only Tier 1 exists." No. Ship blank-state scaffolding for missing tiers.
- "The raster is large." No. Mount it and record the payload risk; optimization is a follow-up.
- "The Greenline slot is locked, so it can stay painterly." No. The locked-preview slot is the exact V12 mount target.
- "A save field would help remember viewed art." No. No save schema changes.

---

## Verification Rigor

Run in order:

1. Targeted `TierPostcard` and Atlas ledger tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser at `http://127.0.0.1:5173/?qaState=visual-evidence-ledger`, checking `[data-region="tier-postcard"]` asset/blank states and console logs.

Baseline before V12 edits: V11 shipped in `7a3e068` with targeted tests, full suite, build, and live reveal/locker browser smoke. Unrelated working-tree dirt remains in `visuals/generated/drops/lantern_bead.png`; do not stage or revert unless explicitly asked.

---

## Self-Evaluation Report Requirement

Before declaring V12 done, report:

- Files changed.
- Postcard art wired and blank tiers scaffolded.
- Ledger mount behavior.
- Commands run and pass/fail status.
- Browser smoke result.
- Bundle/payload result.
- Known risks or limitations.
- Recommended next slice.

## Self-Evaluation - 2026-05-09

- Files changed: `src/ui/TierPostcard.tsx`, `src/ui/TierPostcard.css`, `src/ui/TierPostcard.test.tsx`, `src/ui/AtlasEvidenceLedger.tsx`, `src/ui/AtlasEvidenceLedger.css`, `src/ui/AtlasPanel.test.tsx`, `docs/INDEX.md`, and this spec.
- Postcard art wired: Tier 1 uses `visuals/generated/atlas/tier_1_greenline_postcard.jpg` through `TierPostcard`, mounted inside the existing `atlas_tier_1_greenline_postcard` Atlas Evidence Ledger slot.
- Blank tiers scaffolded: `TierPostcard tier={2}` and all other missing tiers render `data-postcard-art-state="blank"` with stable `data-tier`; targeted tests cover the Tier 2 blank contract.
- Ledger behavior: the Greenline slot preserves `data-state="locked-future"`, `data-postcard-status="locked-preview"`, locked wax, route/status copy, and non-travel Greenline wording. Route postcard slots keep V9 painterly placeholders; empty-slot bracket code remains intact for states that produce null slots.
- Verification: targeted V12 suite passed (`src/ui/TierPostcard.test.tsx`, `src/ui/AtlasPanel.test.tsx`, `src/sim/worldEvidenceGuardrails.test.ts`; 3 files, 13 tests); full `npm.cmd run test` passed (79 files, 529 tests); `npm.cmd run build` passed.
- Browser smoke: `http://127.0.0.1:5173/?qaState=visual-evidence-ledger` reported 1 Tier 1 asset postcard, 1 Tier 1 image, 1 Greenline locked-future slot, 1 route painterly placeholder, and zero console warnings/errors.
- Bundle result: CSS gzip moved from the V11 baseline 29.73 kB to 29.96 kB (+0.23 kB); main JS gzip moved from 211.10 kB to 211.55 kB (+0.45 kB). The Tier 1 postcard adds an 8,806,989 byte production raster asset, bringing the known visual raster payload from V11+V12 to 85,862,682 bytes before optimization.
- Known risks: the Tier 1 postcard is correctly bundled now, but it is still too large for EA without compression/resizing. Tiers 2-N intentionally remain blank until the art lane ships files.
- Recommended next slice: V13 Reduced-motion verification pass.
