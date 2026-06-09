> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V9 - Atlas Evidence Ledger Lift

**Status:** SHIPPED 2026-05-09. Spec committed first as `bb601b7`; implementation verified against this contract.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `visuals/generated/claude-ai/atlas_evidence_ledger_v1_raw.html`, `src/ui/AtlasEvidenceLedger.tsx`, `src/ui/AtlasPanel.tsx`, `src/sim/worldEvidence.ts`, `src/content/worldEvidence.ts`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author and commit this spec first, then implement. No save schema changes. No sim math, world-evidence content edits, postcard definitions, audio manifest changes, or new raster assets.

---

## Objective

Replace the 0.22 text-only Atlas Evidence/Postcard/Sister ledger with a React runtime lift of flagship #6, `atlas_evidence_ledger_v1_raw.html`.

The shipped panel must keep the existing `getWorldEvidenceLedgerView` and Sister Recognition view/action contracts, but render the flagship visual contract: paper-backed ledger page, frame decoration, postcard line, evidence ledger rows, checklist, and dock/sister callout. Paper palette and Fraunces/Caveat-adjacent typography must remain visually adjacent to the Atlas World Map.

The five V9 alt-state contracts are:

1. `empty` - no or undiscovered visual slot/row.
2. `discovered` - discovered but not remembered/acknowledged postcard/evidence.
3. `remembered` - acknowledged or featured route postcard/evidence.
4. `locked-future` - Greenline/post-EA reserved preview.
5. `reduced-motion` - nonessential page/slot/wax motion disabled.

---

## /goal directive

```
/goal Implement Slice V9 (Atlas Evidence Ledger Lift) per docs/slices/SLICE_V9_ATLAS_EVIDENCE_LEDGER_LIFT.md. Commit the spec first. Port visuals/generated/claude-ai/atlas_evidence_ledger_v1_raw.html into AtlasEvidenceLedger, replacing the 0.22 text-only evidence/postcard/sister ledger while preserving existing acknowledge evidence, log postcard, feature postcard, and file sister recognition behavior. Honor empty/discovered/remembered/locked-future/reduced-motion alt states via data attributes and CSS. Keep this visual-only: no save schema bump, no sim math, no worldEvidence content/table changes, no audio manifest additions, no new assets. Verification: targeted AtlasPanel/AtlasEvidenceLedger/worldEvidence guardrail tests, full npm test, npm build, and browser smoke proving root/paper/postcards/ledger/checklist/sister data-region contracts render with no console errors or React warnings.
```

---

## In Scope

1. Replace `AtlasEvidenceLedger` markup/CSS with the flagship ledger page structure.
2. Preserve existing callbacks: acknowledge evidence, acknowledge postcard, feature/unfeature postcard, acknowledge Sister scene.
3. Render `data-region="postcard-line"` with runtime postcard slots while preserving the flagship's six-slot rhythm. Runtime postcard rows bind first; empty visual slots preserve the ruled postcard cadence if fewer than six rows exist.
4. Render `data-region="evidence-ledger"` with eight ledger rows. Runtime evidence rows bind first; empty visual rows preserve the ruled-page contract.
5. Render `data-region="checklist"` from current evidence/postcard state without adding sim data.
6. Render `data-region="sister-callout"` with active pending Sister line or sealed-empty reserved variant.
7. Preserve `data-audio-cue-key` and `data-replacement-kind` attributes so the future audio/asset lanes still have stable hooks.
8. Ship explicit reduced-motion fallback for page fade, postcard hover lift, wax pulse, and reveal motion.

## Out of Scope

- V10 Sister Chain Scenelet flagship lift.
- V12 postcard raster mounting beyond current CSS/painterly fallback slots.
- New evidence definitions, new postcard definitions, content rewrites, routes, world tiers, or Greenline unlocks.
- Save schema changes, localStorage additions, sim changes, balance changes, or audio manifest changes.
- Redesigning the Atlas World Map host.

---

## Sub-Tasks

### S1. Spec and Source Lock

**Spec:** Commit this spec before implementation and use `atlas_evidence_ledger_v1_raw.html` as the visual source.

**Acceptance criteria:**
- [x] `docs/slices/SLICE_V9_ATLAS_EVIDENCE_LEDGER_LIFT.md` is committed before code changes.
- [x] `docs/INDEX.md` lists V9 as the active visual codex slice.
- [x] The flagship raw HTML is not regenerated, simplified into generic cards, or replaced with a new design.

### S2. Ledger Page Frame

**Spec:** Render the flagship page shell and paper contract.

**Acceptance criteria:**
- [x] Root uses `className="ledger-page"` with `data-region="root"` and `aria-label="Atlas Evidence Ledger"`.
- [x] Root exposes `data-ledger-state="empty|discovered|remembered|locked-future|reduced-motion"`.
- [x] `data-region="paper-backing"` and `data-region="page-frame-decoration"` render.
- [x] Paper palette, deckle edge, tape, and Fraunces/Caveat typography adjacency are preserved in CSS.
- [x] The old text-only grid/list chrome is gone.

### S3. Postcard Line

**Spec:** Bind runtime postcard rows into the flagship postcard line.

**Acceptance criteria:**
- [x] `data-region="postcard-line"` and `data-region="postcard-tape"` render.
- [x] At least six `data-region="postcard-slot"` nodes render; current runtime postcard rows all remain visible.
- [x] Each runtime postcard exposes `data-postcard-id`, `data-slot-index`, `data-state`, `data-postcard-status`, and `data-replacement-kind`.
- [x] Discovered/remembered/featured postcards render title, route label, flavor, and Log/Feature controls.
- [x] Greenline locked preview renders the locked-future wax-seal variant and remains non-travel copy.
- [x] Empty slots render the dashed empty-postcard variant without inventing new postcard IDs.

### S4. Evidence Ledger Rows

**Spec:** Bind runtime evidence rows into the flagship ruled evidence ledger.

**Acceptance criteria:**
- [x] `data-region="evidence-ledger"` and `data-region="ledger-capacity"` render.
- [x] Eight `data-region="ledger-row"` nodes render.
- [x] Runtime evidence rows expose `data-evidence-id`, `data-row-index`, `data-state`, `data-evidence-status`, and `data-audio-cue-key`.
- [x] New evidence rows keep the acknowledge action.
- [x] Acknowledged/locked rows cannot be acknowledged again.
- [x] Empty rows render structural ruled lines without fake evidence content.

### S5. Checklist and Sister Callout

**Spec:** Preserve lower-block status and Sister Recognition behavior.

**Acceptance criteria:**
- [x] `data-region="checklist"` renders rainline, coast, cradle, spire, and greenline rows.
- [x] Checklist rows derive known/partial/unknown/locked-future from current evidence/postcard state without adding sim data.
- [x] `data-region="sister-callout"` renders the pending Sister scene when present, including `data-sister-scene-id`, `data-trigger-type`, `data-replacement-kind`, and `data-audio-cue-key`.
- [x] If no Sister scene is pending, the sealed-empty reserved variant renders.
- [x] File recognition still calls the existing `onAcknowledgeSisterScene` callback.

### S6. Verification and Self-Evaluation

**Spec:** Add focused tests, run the full suite/build, and perform browser boot smoke.

**Acceptance criteria:**
- [x] Targeted V9 tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Dev boot at `http://127.0.0.1:5173/` can open the live Atlas Evidence Ledger and shows root/paper/postcards/ledger/checklist/sister contracts with no console errors or React warnings.
- [x] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

---

## Forbidden Stops

- "The existing ledger works." No. V9 replaces the 0.22 text-only surface with the flagship ledger.
- "Postcard raster files are missing." No. Use CSS/painterly placeholder slots now; V12 backfills postcard raster mounting.
- "The artifact has more visual cells than runtime data." No. Bind runtime rows first and render empty visual slots/rows for the rest.
- "Checklist depth needs new sim fields." No. Derive checklist states from existing evidence/postcard counts.
- "Sister callout belongs to V10." No. V9 ships the ledger callout shell; V10 ships the full scenelet.
- "Audio cue IDs are not ready." No. Preserve existing stable attributes and keep visuals working.
- "A save field would make this cleaner." No. No save schema bump and no new persistence.

---

## Verification Rigor

Run in order:

1. Targeted Atlas/ledger tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser, opening the live Atlas Evidence Ledger and checking DOM contract plus console logs.

Baseline before V9 edits: V8 final verification passed targeted tests, full suite, build, and live Companion Habitat browser smoke on 2026-05-09. Unrelated working-tree dirt remained in `visuals/generated/drops/lantern_bead.png` plus an untracked `docs/research/content_density_audit/` directory; preserve both unless explicitly asked.

---

## Self-Evaluation Report Requirement

Before declaring V9 done, report:

- Files changed.
- Components/artifacts lifted.
- Postcard, evidence row, checklist, sister callout, and alt-state behavior.
- Reduced-motion coverage.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.

---

## Self-Evaluation - 2026-05-09

**Files changed:** `src/ui/AtlasEvidenceLedger.tsx`, `src/ui/AtlasEvidenceLedger.css`, `src/ui/AtlasPanel.test.tsx`, `src/sim/worldEvidenceGuardrails.test.ts`, `src/ui/qaState.ts`, `docs/slices/SLICE_V9_ATLAS_EVIDENCE_LEDGER_LIFT.md`, `docs/INDEX.md`.

**Components/artifacts lifted:** `AtlasEvidenceLedger` now ports flagship #6 into live React markup: `ledger-page`, paper backing, frame decoration, postcard line, runtime postcard slots, eight ruled evidence rows, checklist, and Sister dock callout.

**Behavior shipped:** Existing evidence acknowledge, postcard log, postcard feature/unfeature, and Sister recognition filing callbacks remain wired. Runtime postcards expose `data-postcard-id`, `data-slot-index`, `data-state`, `data-postcard-status`, and `data-replacement-kind`; runtime evidence rows expose `data-evidence-id`, `data-row-index`, `data-state`, `data-evidence-status`, and `data-audio-cue-key`. Greenline renders as `locked-future` and keeps the non-travel EA copy. No save schema, sim math, world evidence content, audio manifest, or raster assets changed.

**Reduced motion:** `data-ledger-state="reduced-motion"` plus `prefers-reduced-motion: reduce` disable page fade, wax pulse, postcard hover transitions, and button lift. Browser smoke observed the reduced-motion root path live because the local setting was enabled.

**Commands run:**
- `npm.cmd run test -- src/ui/AtlasPanel.test.tsx src/sim/worldEvidenceGuardrails.test.ts` - passed, 2 files / 11 tests.
- `npm.cmd run test` - passed, 76 files / 520 tests.
- `npm.cmd run build` - passed. Gzip output: CSS 27.30 kB, main JS 208.25 kB, Phaser chunk 354.97 kB. Delta versus V8 build is about +4.92 kB gzip across CSS + main JS.
- Browser smoke at `http://127.0.0.1:5173/?qaState=visual-evidence-ledger` - passed. Scoped ledger DOM counts: root 1, paper 1, frame 1, postcard line 1, postcard slots 7, evidence ledger 1, ledger rows 8, checklist 1, sister callout 1, `TEXT-ONLY SURFACE` 0. Console warning/error log count: 0.

**Known risks / limitations:** Postcard slots use CSS painterly placeholders until V12 postcard raster mounting; no new postcard rasters were introduced. The Sister dock callout shell is lifted here, while V10 still owns the full sister-chain scenelet.

**Recommended next slice:** V10 Sister-chain scenelet lift. Author `docs/slices/SLICE_V10_SISTER_CHAIN_SCENELET_LIFT.md` first from `visuals/generated/claude-ai/sister_chain_anchor_scenelet_v1_raw.html`, then mount the scenelet at the 0.23 trigger points.
