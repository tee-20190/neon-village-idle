> **ARCHIVED 2026-06-09** — Superseded by the 2026-05-17 What Turns Above pivot (`docs/CREATIVE_DIRECTION_2026_05_17.md`); walkable-hub direction killed.

# Slice Hub-M4 - NPC Recognition + Dock Atlas Postcards

**Status:** SHIPPED 2026-05-08.
**Spec ID:** `SLICE_HUB_M4_NPC_ANCHORS_DOCK_ATLAS_POSTCARDS`
**Depends on:** `docs/SLICE_HUB_M1_ZONE_REGISTRY.md`, `docs/SLICE_HUB_M2_AVATAR_WALK_INTERACTION.md`, `docs/SLICE_HUB_M3_ZONE_VISUAL_REACTIVITY_BINDING.md`.
**Reference docs:** `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` (Milestone 4), `docs/PHASE_1_PLAN.md`, `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/INDEX.md`.

---

## Objective

Ship the non-visual Model C Hub-M4 contract: Miri and Sister use zone anchors, recent NPC recognition is derived from visual transition/state rather than saved queues, and the dock/Atlas postcard loop exists with text-only placeholders. The player should understand that route first-clears and the first Watershed create visible postcard/evidence surfaces without implying playable destinations beyond Rainline Commons.

This slice does **not** ship final NPC sprites, final Atlas stand art, route postcard illustrations, Veo loops, playable destination scenes, v22 `worldEvidence`, v22 `sisterScenesSeen`, or the later 0.22/0.23 Atlas Evidence + Sister save-schema work.

---

## /goal directive

```
/goal Implement Slice Hub-M4 (NPC Recognition + Dock Atlas Postcards) per docs/SLICE_HUB_M4_NPC_ANCHORS_DOCK_ATLAS_POSTCARDS.md. Author tests first where practical, then implement every acceptance criterion. Verification per iteration: targeted test, full suite, build, balance simulator, and boot check. Do not stop on missing NPC sprites, Atlas stand art, route postcards, or audio masters; ship text-only placeholders and existing manifest fallbacks. Do not add save fields. Keep recognition derived and transient.
```

---

## Iteration floor

Floor = every acceptance criterion in S1-S8 is green. Do not extend into Hub-M5 performance/audio soak, 0.22 saved evidence ledger, 0.23 scene queue, final art production, or playable destinations.

---

## In Scope

- Text-only Sister placeholder anchored at `rainline-dock` after first Watershed.
- Miri/Sister recognition copy derived from current visual state and transition keys.
- No-save recent recognition helper contract.
- Derived destination postcard state for route01-route06 plus Greenline locked preview.
- AtlasPanel text-only postcard ledger/list using existing game state.
- Dock-side text-only postcard rack/Atlas stand summary on the Rainline Dock fallback plate.
- Tests for gating, status derivation, no save persistence, and Atlas/dock rendering contracts.

## Out Of Scope

- Final NPC sprites, sprite atlases, path animations, portrait art, or generated images.
- Final route postcard illustrations, destination vignettes, or Veo loops.
- v22 `worldEvidence`, `sisterScenesSeen`, saved scene queues, or migrations.
- Relationship meters, schedules, gifts, shops, calendars, generic villagers, or free placement.
- New top-level panels.
- New audio assets; hookable copy/state only.

---

## Sub-Tasks

### S1. Derived NPC Recognition Contract

Acceptance criteria:
- [x] Add a pure helper that maps `VillageTransitionKey[]` plus current `VillageVisualState` into at most 5 recognition events.
- [x] Events include `npcId`, `zoneId`, `priority`, `eventId`, `line`, and optional `transitionKey`.
- [x] Recognition uses derived visual state/transition keys only and does not write save data.
- [x] Tests cover project, route, archive/condition, first Watershed, and objective-change recognition.

### S2. Sister Dock Reveal Gate

Acceptance criteria:
- [x] Sister placeholder renders only in `rainline-dock` after `visualState.prestige.firstWatershedComplete`.
- [x] Sister does not render in pre-Watershed dock fixtures even if a malformed scene enters the dock.
- [x] Sister talk/click uses a Sister recognition line, not the Miri default.
- [x] Reduced-motion interactions stay instant and do not require an animation.

### S3. Miri Zone Anchors And Recognition Lines

Acceptance criteria:
- [x] Miri remains anchored in Commons, Project Board Archive, and Lantern Gate.
- [x] Miri can comment on current objective/project/route/archive/condition state through derived copy.
- [x] NPC prompt/label distinguishes Miri and Sister without adding final portraits or sprites.
- [x] Existing Miri panel still renders and no existing talk flow regresses.

### S4. Destination Postcard State Derivation

Acceptance criteria:
- [x] Add route01-route06 plus Greenline postcard definitions with stable IDs and route bindings.
- [x] Derived statuses include `undiscovered`, `discovered`, `remembered`, and `locked-preview`.
- [x] Route postcards become `remembered` after at least one lifetime route completion.
- [x] Greenline becomes `locked-preview` after first Watershed and never implies playable content.
- [x] Tests cover all four statuses from synthesized game states.

### S5. AtlasPanel Text-Only Postcard Ledger

Acceptance criteria:
- [x] AtlasPanel renders a text-only postcard ledger/list from the derived postcard state.
- [x] Ledger uses existing Atlas surface, not a new top-level panel.
- [x] Each row exposes stable `data-postcard-id` and `data-postcard-status` attributes for visual-lane replacement.
- [x] Greenline row copy clearly says locked preview, not playable destination.
- [x] Existing Greenline postcard image/fallback behavior remains intact.

### S6. Rainline Dock Placeholder Surface

Acceptance criteria:
- [x] Rainline Dock fallback plate shows a text-only Atlas stand/postcard rack after first Watershed.
- [x] Dock rack summarizes remembered route postcards and Greenline locked preview state.
- [x] Pre-Watershed dock fixtures remain sparse/locked and do not show Sister or postcard rack.
- [x] Placeholder is plain Phaser text/rectangles, not generated art.

### S7. No-Save And Scope Guardrails

Acceptance criteria:
- [x] No new save fields are added.
- [x] Serialized saves do not contain postcard ledger, recognition queue, Sister scene state, or world evidence.
- [x] The later v22 migration remains untouched.
- [x] Destination copy avoids overpromising playable worlds.

### S8. Tests And Verification

Acceptance criteria:
- [x] New unit tests cover recognition derivation and postcard status derivation.
- [x] `src/ui/AtlasPanel.test.tsx` covers the text-only postcard ledger.
- [x] `src/village/VillageScene.test.ts` covers Sister/dock placeholder gating.
- [x] Targeted tests pass.
- [x] `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] `npm.cmd run balance:sim` passes.
- [x] Dev server boot check renders the app with no console errors.

---

## Forbidden Stops

- "NPC sprites are missing." No. Use text-only/procedural placeholders.
- "Route postcard art is missing." No. Use text-only rows and labeled rectangles.
- "Sister needs a final name/design first." No. Use the label `Sister` as the placeholder contract.
- "Recognition needs a saved queue." No. M4 recognition is derived and transient; saved scene queues are 0.23.
- "Atlas Evidence requires v22." No. M4 ships the unsaved text-only postcard contract; v22 evidence is 0.22.
- "Playable destinations are not ready." No. The copy must explicitly avoid playable destination promises.

---

## Verification Rigor

Each implementation iteration runs:
1. Targeted test for the changed contract.
2. `npm.cmd run test`.
3. `npm.cmd run build`.
4. `npm.cmd run balance:sim`.
5. Boot check: open `http://127.0.0.1:5173/`, confirm the app renders and console error count is zero.

`pnpm` is preferred by project docs, but this Windows PATH currently lacks `pnpm.cmd`; use the equivalent `npm.cmd run ...` scripts unless the environment changes.

---

## Self-Evaluation Report Requirement

Before declaring this slice done, produce a markdown self-evaluation block with:
- Iterations used.
- Leverage areas covered.
- Forks encountered and decisions made.
- Honesty check on text-only NPC/postcard placeholders.
- No-save guardrail result.
- Destination-overpromise check.
- Pre-existing breakage encountered.
- Final acceptance status.
- Verification commands and boot result.

---

## Completion Self-Evaluation - 2026-05-08

- Iterations used: 2 implementation passes; the second was a narrow TypeScript tightening pass after `npm.cmd run build` caught widened fixture and anchor-facing types.
- Leverage areas covered: derived NPC recognition, Sister dock gating, Miri zone copy, route/Greenline postcard state derivation, AtlasPanel text ledger, and Rainline Dock text-only postcard rack.
- Forks encountered and decisions made: kept recognition and postcards unsaved for M4; used the canonical `flooded_server_farm` route ID from `src/content/expeditionRoutes.ts`; used `npm.cmd` scripts because `pnpm.cmd` is not present in this Windows environment.
- Honesty check on text-only NPC/postcard placeholders: shipped only labels, rectangles, rows, status text, and procedural Phaser text/graphics. No generated art, no final NPC sprites, and no playable destination scenes were added.
- No-save guardrail result: no save fields or migrations were added; tests assert serialized saves do not contain postcard, recognition, Sister scene, or world-evidence fields.
- Destination-overpromise check: Greenline copy is `locked-preview` / `not playable in EA`; route postcards are discovery/remembered records, not destination launch promises.
- Pre-existing breakage encountered: none. The only unrelated dirty file observed was `src/App.css`, left untouched and unstaged.
- Final acceptance status: all S1-S8 acceptance criteria are green.
- Verification commands and boot result: targeted M4 tests passed; `npm.cmd run test` passed; `npm.cmd run build` passed; `npm.cmd run balance:sim` passed; in-app browser booted `http://127.0.0.1:5173/`, clicked `New Village`, rendered `Rainline Commons`, and reported 0 console errors.
