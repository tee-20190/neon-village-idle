> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.22 - Atlas Evidence + Postcards

**Status:** SHIPPED 2026-05-08.
**Position in critical path:** Horizon-durability slice after Drops and Companions are live, before Sister Recognition Chain.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/SLICE_HUB_M4_NPC_ANCHORS_DOCK_ATLAS_POSTCARDS.md`, `docs/slices/SLICE_0_17_DROPS_POLISH_QA.md`, `docs/slices/SLICE_0_21_COMPANION_POLISH_QA.md`.
**Execution model:** Codex `/goal` bundled run. Non-visual, save-backed Atlas Evidence and Postcard accumulation only.

---

## Objective

Ship the saved Atlas Evidence layer that turns route first-clears, first Watershed, and existing postcard derivation into persistent horizon proof. Add `SAVE_VERSION` 22, a `worldEvidence` namespace, and a `sisterScenesSeen` placeholder namespace for Slice 0.23. Extend the Atlas and Rainline Dock with text-only evidence/postcard surfaces that expose stable data contracts, click handlers, reveal state, and CSS-only fades for later visual replacement.

This slice does **not** add playable destinations, Greenline gameplay, Sister scene queue behavior, final postcard illustrations, Atlas ledger art, Sister scenelets, route vignettes, Veo loops, new visual prompts, or audio masters.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.22 (Atlas Evidence + Postcards) per docs/slices/SLICE_0_22_ATLAS_EVIDENCE_POSTCARDS.md. Author tests first where practical. Ship v21->v22 worldEvidence + sisterScenesSeen migration with deep-equality fixture, round-trip test, malformed equipped/displayed instance normalization, saved postcard/evidence accumulation, text-only Atlas Evidence Ledger and Dock postcard contract, silent evidence/postcard audio hooks or TODOs, full suite, build, balance sim, browser boot, docs/INDEX resume to Slice 0.23, and self-evaluation. Do not stop on missing postcard illustrations, Atlas art, Sister scenelets, Greenline gameplay, or audio masters.
```

---

## Iteration floor

The floor is every acceptance criterion in S1-S7 green. Floor = ceiling.

---

## In-scope leverage areas

1. v21->v22 save schema, migration, normalization, and round-trip tests (S1)
2. World evidence and postcard definitions/backfill helpers (S2)
3. Route-return and Watershed accumulation hooks with no duplicate records (S3)
4. Text-only Atlas Evidence Ledger and postcard reveal/acknowledge UI (S4)
5. Rainline Dock text-only rack/evidence summary binding (S5)
6. Audio hook/TODO and overpromise/no-visual guardrails (S6)
7. Documentation, verification, self-evaluation, commit hygiene (S7)

---

## Out-of-scope

- **Playable Greenline or other destinations.** Postcards are evidence, not travel buttons.
- **Sister Recognition Chain implementation.** 0.22 creates the save field only; 0.23 owns scenes and reactive sister lines.
- **Final art.** No postcard illustrations, Atlas ledger art, Sister scenelets, prompt authoring, image generation, sprites, or Veo loops.
- **New top-level panels.** Extend the existing Atlas and Rainline Dock surfaces.
- **New audio files or Lyria masters.** Add hookable cue keys or TODO notes only.
- **Combat, equipment expansion, companion roster expansion, or new probabilistic families.**
- **Large refactors.** Additive only unless an acceptance test cannot pass otherwise.

---

## Asset-path contract

All new 0.22 surfaces are text-only placeholders: labeled rectangles, status rows, plain lists, text initials/stamps, and CSS-only fades. Route postcard illustrations, Atlas Evidence Ledger art, Sister scenelets, and destination vignettes remain visual-lane replacement surfaces. Do not add new image asset dependencies. Existing Greenline postcard fallback behavior may remain, but 0.22 must not block on it.

---

## Sub-tasks

### S1. Save schema v21->v22 - `worldEvidence` + `sisterScenesSeen`

**Spec.** Bump `SAVE_VERSION` from 21 to 22. Add typed state for persisted evidence/postcard UI:

- `worldEvidence.discoveredEvidenceIds`
- `worldEvidence.acknowledgedEvidenceIds`
- `worldEvidence.discoveredPostcardIds`
- `worldEvidence.acknowledgedPostcardIds`
- `worldEvidence.featuredPostcardId`
- `worldEvidence.lastRevealPostcardId`
- `sisterScenesSeen`

`sisterScenesSeen` starts as an empty typed array and is not consumed until Slice 0.23. Migration from v21 backfills evidence/postcards from existing lifetime route completions and first-Watershed state. Normalization must drop unknown IDs, de-dupe arrays, normalize featured/reveal IDs to discovered postcard IDs, and preserve existing drops/companions normalization.

**Acceptance criteria:**
- [x] `SAVE_VERSION === 22` and `SUPPORTED_SAVE_VERSIONS` includes 22.
- [x] `GameState` and initial state include `worldEvidence` and `sisterScenesSeen`.
- [x] A synthesized v21 fixture migrates into v22 with deep equality against an expected object, including backfilled route postcards and Greenline preview when warranted.
- [x] A v22 save round-trips serialize->deserialize unchanged for `worldEvidence` and `sisterScenesSeen`.
- [x] Migration fixture includes malformed drop equipped IDs and malformed companion displayed IDs; load normalizes them without losing valid v22 evidence state.
- [x] Unknown evidence, postcard, and sister-scene IDs are dropped during normalization.
- [x] Save/load tests cover missing namespace defaults and future/older save warnings remain accurate.

### S2. World evidence and postcard definitions

**Spec.** Add a pure content/helper layer, likely `src/content/worldEvidence.ts` and/or `src/sim/worldEvidence.ts`, that defines stable evidence IDs, stable postcard IDs, copy, source route, source event, and visual replacement metadata. Reuse the Hub-M4 postcard roster for route01-route06 plus Greenline locked preview. The helper must keep copy clear that postcards are expedition evidence, not playable destinations.

**Acceptance criteria:**
- [x] Definitions cover all six route postcards from Hub-M4 and the Greenline locked preview.
- [x] Each definition has stable ID, title, source, status copy, ledger copy, and visual replacement kind.
- [x] Helper derives eligible evidence/postcards from current `GameState` without mutating input.
- [x] Helper has no React, Phaser, DOM, asset-loading, or audio imports.
- [x] Tests cover undiscovered, discovered, remembered, locked-preview, acknowledged, and featured states.
- [x] Copy avoids destination-overpromise terms such as `enter now`, `travel now`, `playable`, `new world unlocked`, or `open Greenline`.

### S3. Accumulation hooks

**Spec.** Wire saved evidence accumulation into existing sim actions. Route first-clear should discover the matching route postcard/evidence record. First Watershed should discover the Greenline locked preview record. Re-running the same route or re-loading an old save must not duplicate IDs. Existing M4 derived postcard behavior should continue to work from saved state plus legacy fallback.

**Acceptance criteria:**
- [x] Completing a route for the first time adds the matching evidence and postcard IDs.
- [x] Completing first Watershed adds the Greenline locked preview evidence/postcard and keeps it marked as not playable in EA.
- [x] Repeated route clears and repeated migrations do not duplicate IDs.
- [x] Legacy v21 saves with lifetime completions backfill the same IDs on load.
- [x] Postcard/evidence accumulation survives Watershed reset.
- [x] Targeted tests cover route clear, first Watershed, repeated events, and legacy backfill.

### S4. Text-only Atlas Evidence Ledger UI

**Spec.** Extend `AtlasPanel` with a text-only Evidence Ledger using the saved `worldEvidence` contract. It should include evidence rows, postcard rows, acknowledge buttons, a featured-postcard selector, and CSS-only reveal fade for `lastRevealPostcardId`. Do not add a new panel. Do not add route postcard images.

**Acceptance criteria:**
- [x] Atlas renders an Evidence Ledger from `worldEvidence` plus derived legacy fallback.
- [x] Rows expose stable `data-evidence-id`, `data-evidence-status`, `data-postcard-id`, and `data-postcard-status` attributes where relevant.
- [x] Acknowledge and feature click handlers mutate only the intended saved UI fields.
- [x] Reveal state uses a CSS-only fade and respects reduced-motion settings/classes already used by the app.
- [x] Empty, locked, discovered, remembered, acknowledged, and featured copy are clear and text-only.
- [x] UI tests cover ledger rendering, acknowledge, feature, reveal fade, Greenline locked-preview copy, and no new route postcard `<img>` elements.

### S5. Rainline Dock handoff surface

**Spec.** Update the Rainline Dock placeholder/rack to summarize saved evidence and postcards. The dock should show count, featured postcard title, Greenline preview status, and horizon/evidence copy after first Watershed. It remains a Phaser text/rectangle contract for the visual lane.

**Acceptance criteria:**
- [x] Pre-Watershed dock remains sparse/locked.
- [x] Post-Watershed dock shows a text-only evidence/postcard rack.
- [x] Rack summary uses saved `worldEvidence` state and legacy derived fallback.
- [x] Featured postcard selection is reflected in dock copy.
- [x] No Phaser image/sprite dependency is added for postcards or Atlas Evidence.
- [x] Village/visual tests cover pre-Watershed, post-Watershed, featured postcard, and Greenline locked-preview states.

### S6. Guardrails, audio hook, and balance stability

**Spec.** Add regression guardrails for the non-visual scope. Evidence/postcard hooks may expose cue keys for future `0.8b` audio, but missing audio files must never block. If a TODO is needed, record it in `docs/workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md` under the hybrid/event-stinger follow-up.

**Acceptance criteria:**
- [x] No new visual asset imports, image generation prompts, route postcard image dependencies, Sister scenelet dependencies, or audio file dependencies are required.
- [x] Evidence/postcard reveal events expose hookable cue keys or documented TODOs for future evidence/postcard stingers.
- [x] Balance simulator remains green and aggregate modifier ceiling remains `<= +49%`.
- [x] Source guardrail tests prove the sim evidence helper has no React/Phaser/DOM imports and Atlas UI adds no route postcard images.
- [x] Existing Dispatch Locker and Companion Habitat tests remain green.

### S7. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.22 shipped status and a `RESUME FROM` note naming Slice 0.23. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [x] `docs/INDEX.md` marks 0.22 shipped.
- [x] `docs/INDEX.md` names Slice 0.23 as the resume point.
- [x] Targeted save, world evidence, AtlasPanel, and VillageScene tests pass.
- [x] `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] `npm.cmd run balance:sim` passes.
- [x] Browser boot check passes with no console errors.
- [x] Self-evaluation covers iterations, leverage areas, forks, pattern fit, save migration proof, overpromise guardrail, pre-existing breakage, acceptance count, placeholder surfaces, and cap math.
- [x] Slice commit subject includes `SLICE_0_22`.

---

## Forbidden stops

- "Slice 0.22 spec did not exist." No. This file is the spec.
- "Postcard illustrations are missing." No. Ship text-only rows and labeled rectangles.
- "Atlas art is missing." No. Extend the existing Atlas with text-only evidence contracts.
- "Sister scenelets are missing." No. Add only the v22 save field; 0.23 owns scenes.
- "Greenline is not playable." Correct, and the copy must say so.
- "Audio masters are missing." No. Wire cue keys or TODOs only.
- "A new panel would be cleaner." No. Use existing Atlas and Rainline Dock surfaces.
- "Refactor would be cleaner." No. Additive only unless an acceptance test cannot pass.

---

## Verification rigor

1. Targeted Vitest files for save migration, world evidence, AtlasPanel, and VillageScene.
2. Full suite: `npm.cmd run test`.
3. Build: `npm.cmd run build`.
4. Balance report: `npm.cmd run balance:sim`.
5. Browser boot: in-app browser at `http://127.0.0.1:5173/`, console error count zero.

`pnpm` is preferred by project docs, but this Windows PATH currently uses `npm.cmd run ...` scripts unless the environment changes.

---

## Completion self-evaluation template

Before declaring done, produce:

1. **Iterations used.**
2. **Distinct leverage areas.**
3. **Forks encountered.**
4. **Honesty check on pattern fit.**
5. **Save migration proof.**
6. **Destination-overpromise guardrail.**
7. **Pre-existing breakage.**
8. **Final acceptance count.**
9. **Placeholder surfaces awaiting visual lane.**
10. **Cap math sanity.**

---

## Completion self-evaluation

1. **Iterations used.** One implementation iteration after the spec commit.
2. **Distinct leverage areas.** v22 save/migration, world evidence definitions/helpers, route/Watershed discovery hooks, Atlas Evidence Ledger, Dock rack summary, source guardrails, and verification docs.
3. **Forks encountered.** No product forks. Kept `sisterScenesSeen` inert for Slice 0.23 instead of inventing Sister scene behavior in 0.22.
4. **Honesty check on pattern fit.** Content stayed in `src/content`, sim helpers are pure TypeScript, React consumes a ledger view, Phaser consumes visual state, and the visual lane receives text-only replacement contracts.
5. **Save migration proof.** `src/sim/saveLoad.test.ts` covers v21->v22 deep equality, v22 round-trip, missing namespace defaults, unknown ID drops, malformed drop equipped ID normalization, and malformed companion displayed ID normalization.
6. **Destination-overpromise guardrail.** Greenline copy says it is not open in EA, route postcards are expedition evidence, and guardrail tests reject overpromise wording and route postcard images.
7. **Pre-existing breakage.** None observed. `src/App.css` had a pre-existing uncommitted change and was left untouched.
8. **Final acceptance count.** 45/45 criteria complete.
9. **Placeholder surfaces awaiting visual lane.** Atlas Evidence Ledger, route postcard rows, Dock postcard rack, Greenline locked-preview text, and future Sister scenelets.
10. **Cap math sanity.** `npm.cmd run balance:sim` reports aggregate modifier ceiling observed `+15% / +49% PASS`, companion displayed `+7% / +9%`, codex `+8% / +8%`, and bond window `120 / 120 PASS`.
