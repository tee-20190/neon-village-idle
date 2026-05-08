# Slice Hub-M4 - NPC Recognition + Dock Atlas Postcards

**Status:** /goal-ready master spec. Created 2026-05-08.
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
- [ ] Add a pure helper that maps `VillageTransitionKey[]` plus current `VillageVisualState` into at most 5 recognition events.
- [ ] Events include `npcId`, `zoneId`, `priority`, `eventId`, `line`, and optional `transitionKey`.
- [ ] Recognition uses derived visual state/transition keys only and does not write save data.
- [ ] Tests cover project, route, archive/condition, first Watershed, and objective-change recognition.

### S2. Sister Dock Reveal Gate

Acceptance criteria:
- [ ] Sister placeholder renders only in `rainline-dock` after `visualState.prestige.firstWatershedComplete`.
- [ ] Sister does not render in pre-Watershed dock fixtures even if a malformed scene enters the dock.
- [ ] Sister talk/click uses a Sister recognition line, not the Miri default.
- [ ] Reduced-motion interactions stay instant and do not require an animation.

### S3. Miri Zone Anchors And Recognition Lines

Acceptance criteria:
- [ ] Miri remains anchored in Commons, Project Board Archive, and Lantern Gate.
- [ ] Miri can comment on current objective/project/route/archive/condition state through derived copy.
- [ ] NPC prompt/label distinguishes Miri and Sister without adding final portraits or sprites.
- [ ] Existing Miri panel still renders and no existing talk flow regresses.

### S4. Destination Postcard State Derivation

Acceptance criteria:
- [ ] Add route01-route06 plus Greenline postcard definitions with stable IDs and route bindings.
- [ ] Derived statuses include `undiscovered`, `discovered`, `remembered`, and `locked-preview`.
- [ ] Route postcards become `remembered` after at least one lifetime route completion.
- [ ] Greenline becomes `locked-preview` after first Watershed and never implies playable content.
- [ ] Tests cover all four statuses from synthesized game states.

### S5. AtlasPanel Text-Only Postcard Ledger

Acceptance criteria:
- [ ] AtlasPanel renders a text-only postcard ledger/list from the derived postcard state.
- [ ] Ledger uses existing Atlas surface, not a new top-level panel.
- [ ] Each row exposes stable `data-postcard-id` and `data-postcard-status` attributes for visual-lane replacement.
- [ ] Greenline row copy clearly says locked preview, not playable destination.
- [ ] Existing Greenline postcard image/fallback behavior remains intact.

### S6. Rainline Dock Placeholder Surface

Acceptance criteria:
- [ ] Rainline Dock fallback plate shows a text-only Atlas stand/postcard rack after first Watershed.
- [ ] Dock rack summarizes remembered route postcards and Greenline locked preview state.
- [ ] Pre-Watershed dock fixtures remain sparse/locked and do not show Sister or postcard rack.
- [ ] Placeholder is plain Phaser text/rectangles, not generated art.

### S7. No-Save And Scope Guardrails

Acceptance criteria:
- [ ] No new save fields are added.
- [ ] Serialized saves do not contain postcard ledger, recognition queue, Sister scene state, or world evidence.
- [ ] The later v22 migration remains untouched.
- [ ] Destination copy avoids overpromising playable worlds.

### S8. Tests And Verification

Acceptance criteria:
- [ ] New unit tests cover recognition derivation and postcard status derivation.
- [ ] `src/ui/AtlasPanel.test.tsx` covers the text-only postcard ledger.
- [ ] `src/village/VillageScene.test.ts` covers Sister/dock placeholder gating.
- [ ] Targeted tests pass.
- [ ] `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] `npm.cmd run balance:sim` passes.
- [ ] Dev server boot check renders the app with no console errors.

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
