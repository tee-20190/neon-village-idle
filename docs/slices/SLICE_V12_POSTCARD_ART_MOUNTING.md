# Slice V12 - Postcard Art Mounting

**Status:** ACTIVE 2026-05-09. Spec to be committed before implementation.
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
- [ ] This spec is committed before implementation.
- [ ] `docs/INDEX.md` lists V12 as active.
- [ ] Implementation uses the existing `visuals/generated/atlas/tier_1_greenline_postcard.jpg` file.
- [ ] No new raster files are generated or requested.

### S2. TierPostcard Component

**Acceptance criteria:**
- [ ] `TierPostcard` renders Tier 1 as an image with stable alt text and `data-postcard-art-state="asset"`.
- [ ] Tiers 2-N render a stable blank-state slot with `data-postcard-art-state="blank"`.
- [ ] Component exposes `data-region="tier-postcard"` and `data-tier`.
- [ ] Component does not import sim/core/Phaser/audio.

### S3. Ledger Mount

**Acceptance criteria:**
- [ ] `atlas_tier_1_greenline_postcard` uses `TierPostcard tier={1}` inside the existing `postcard-slot`.
- [ ] Route postcard slots keep their V9 painterly placeholder art.
- [ ] Empty slots keep their V9 empty bracket.
- [ ] Existing postcard slot attributes, controls, locked-future wax, and status copy remain intact.

### S4. Verification and Self-Eval

**Acceptance criteria:**
- [ ] Targeted TierPostcard/Atlas tests pass.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes; JS/CSS gzip delta and raster payload delta are recorded.
- [ ] Browser smoke opens `http://127.0.0.1:5173/?qaState=visual-evidence-ledger`, confirms Tier 1 asset and Tier 2 blank scaffold states, and reports zero console warnings/errors.
- [ ] Self-evaluation records files changed, asset wired, blank-stubbed tiers, commands, risks, and next slice.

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
