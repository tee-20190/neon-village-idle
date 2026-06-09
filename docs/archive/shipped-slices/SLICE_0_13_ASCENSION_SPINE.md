> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.13 — Ascension Spine Implementation

**Status:** /goal-ready master spec. Created 2026-05-06.
**Replaces in critical path:** Slice 0.12 (Desktop hit-testing addon, demoted to post-EA per hybrid lane pivot).
**Reference docs:** `docs/STEAM_VISION.md` (Lane lock 2026-05-06), `docs/WORLD_ASCENSION_SPINE.md` (full design context), `docs/PHASE_1_PLAN.md` (slice sequencing).
**Execution model:** Codex `/goal` bundled run. Per `reference_codex_goal_feature.md`, /goal handles multi-component work autonomously with rigorous acceptance criteria; splitting is unnecessary when the spec verifies its own work.

---

## Objective

Implement the EA-scope ascension spine: the player completes Watershed, picks one cleared route as their permanent "first route," opens a diegetic rainline-atlas object in the village hub, sees Tier 0 (Rainline Commons, completed, with first-route glyph) and Tier 1 (Greenline, locked, with the postcard illustration). All save state lives under a namespaced `state.world` object with a typed `VillageId` union and SAVE_VERSION bumped to 18. The PhaserVillage default mode flips away from `"strip"` so the app boots full-screen-primary, not companion-strip-primary. All existing tests continue to pass; new tests cover migration, first-route persistence, and atlas-panel state.

This slice does **not** ship: any Tier 1+ playable content, the Greenline postcard illustration itself (parallel deliverable via the visual pipeline), Miri's atlas-reveal dialogue lines (parallel deliverable via a Claude prompt), companion-mode shell work, per-region click-through, or store-page reframe.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.13 (Ascension Spine) per docs/slices/SLICE_0_13_ASCENSION_SPINE.md. The spec defines six sub-tasks (S1–S6), explicit acceptance criteria per sub-task, an iteration floor, an asset-path contract with a fallback rendering, forbidden stop conditions, in-scope leverage areas, and out-of-scope guardrails. At each iteration: produce a ranked candidate list of remaining work with justification for the chosen target over alternatives. Distinct leverage areas across iterations (do not extend prior work — pick the next sub-task or the next failing acceptance criterion). After each iteration: targeted test (red→green if new) + full suite + build + boot check. Stop only when every acceptance criterion in sections S1–S6 is green and the self-evaluation report is produced. Do not stop on "asset missing" — use the fallback rendering described in the asset-path contract. Do not stop on "existing tests have unrelated failures" — fix them or document why they were already broken on main. Do not stop on "player-pick UI is out of scope" — implement the minimal version specified in S6.
```

---

## Iteration floor (set deliberately at desired depth, not minimum acceptable)

The floor is the **complete acceptance criteria set across S1–S6**. /goal must continue iterating until every checkbox below passes. Do not stop short. Do not extend beyond — out-of-scope items are forbidden as both stop reasons and work targets.

---

## In-scope leverage areas (enumerated; pick one per iteration)

1. Save schema design + migration logic + tests (S1)
2. PhaserVillage mode default + full-screen layout pass (S2)
3. Diegetic atlas object in Phaser hub (S3)
4. Atlas panel React UI + Tier rendering (S4)
5. ActivePanel wiring + open/close + collision audit (S5)
6. First-route player-pick UI + persistence + reset behavior (S6)
7. Cross-cutting: type definitions (`VillageId`, `WorldState`), test infrastructure for new state, save round-trip golden tests
8. Cross-cutting: bug fixes surfaced by new tests in pre-existing code (only if they block S1–S6)

---

## Out-of-scope (forbidden work targets)

- Tier 1+ playable content. Atlas shows Tier 1 as **locked**. No new routes, projects, buildings, conditions, primers, or seals belong to Greenline yet.
- The Greenline postcard illustration itself. Codex does not generate art. Use the fallback rectangle from the asset-path contract when the file is absent.
- Miri's atlas-reveal dialogue. Use a neutral one-liner shipped by this slice (e.g. "Atlas updated."). Final dialogue ships via a separate Claude prompt and replaces the one-liner at the same code site.
- Companion-mode shell work. Slice 0.12 is demoted; do not pick up per-region click-through, native node addon, or strip-specific UI fixes.
- Store-page reframe, marketing assets, capsule updates.
- BigNumber, mobile (Capacitor), audio (Slice 0.8 territory).
- Refactors of pre-existing systems (resources, expedition, prestige, archive, conditions) **except** where required to add the namespaced `state.world` object cleanly.
- Slice numbering changes, doc reorganization beyond what S1–S6 require.

---

## Asset-path contract

**Greenline postcard illustration**
- Expected path: `visuals/generated/atlas/tier_1_greenline_postcard.jpg`
- Expected dimensions: ≥1024×768, JPEG, sRGB.
- Generated by the visual pipeline (Imagen / GPT 5.5 Pro Extended) as a parallel deliverable. The illustration may or may not be on disk when /goal runs.
- **Fallback rendering when the file is absent:** the atlas panel's Tier 1 entry renders a solid rectangle filled with the locked palette's `--ink-soft` color, with the text "Tier 1 — The Greenline" centered. This is a production-grade fallback, not a debug-only state — the fallback rectangle ships to EA in the case where the illustration has not yet been dropped at the path. When the illustration is present at the path, the panel loads it and the fallback rectangle never renders.
- The asset-load path must use the visual asset manifest pattern from `src/village/visualAssetManifest.ts`. Do not hardcode the path in components.

**No other new visual assets are required for this slice.** The atlas object itself in the Phaser hub uses an existing chrome panel frame OR a simple painted-icon affordance — if a dedicated atlas icon does not exist in the asset registry, use a neutral rectangular affordance with hover state and tooltip.

---

## Sub-tasks

### S1. Save schema v17→v18: namespaced world state

**Spec:**

Add a `world` property to `GameState`. New types:
```typescript
type VillageId = 'rainline-commons' | 'greenline' | 'lagoon-cradle' | 'glasswake';

interface WorldState {
  worldTier: number;          // default 0
  currentVillageId: VillageId; // default 'rainline-commons'
  firstRouteId: RouteId | null; // default null; set by player at first Watershed
}
```

The existing `GameState` interface gains a single new property `world: WorldState`. All current `GameState` fields (resources, upgrades, buildings, onboarding, discoveries, villageProjects, expedition, automation, prestige, notifications, offlineReport, etc.) remain unchanged — this is an additive schema change, not a restructure.

Bump `SAVE_VERSION` from 17 to 18. Add `WORLD_ASCENSION_SAVE_VERSION = 18` constant if it aids clarity (optional). Update `SUPPORTED_SAVE_VERSIONS` to include 18.

Add to `SAVE_MIGRATIONS`: a v17→v18 migration that backfills `world: { worldTier: 0, currentVillageId: 'rainline-commons', firstRouteId: null }` for any save without a `world` field.

Update `createInitialGameState` to include the default `world` object.

Add input normalization: if a v18 save has `currentVillageId` outside the `VillageId` union or `worldTier` outside `[0, 3]`, coerce to defaults rather than persisting invalid state. Same for `firstRouteId` not matching any known `RouteId` → coerce to `null`.

**Acceptance criteria:**
- [ ] `SAVE_VERSION === 18` everywhere it appears (search for `SAVE_VERSION` and verify no v17 references remain other than in the migration ladder).
- [ ] `VillageId` is a typed string-literal union, not raw string. TypeScript compiles with no `any` leaks.
- [ ] A v17 save (synthesized in test fixture) loads cleanly into v18 with `state.world` populated to defaults. Test asserts the migration result deep-equals the expected v18 shape.
- [ ] A v18 save round-trips through serialize→deserialize unchanged.
- [ ] A v18 save with malformed `currentVillageId: 'nonexistent-village'` normalizes to `'rainline-commons'` on load. Test asserts.
- [ ] A v18 save with `firstRouteId: 'fake-route-id-999'` normalizes to `null` on load. Test asserts.
- [ ] `createInitialGameState()` returns a state where `state.world` exists with all three default fields.
- [ ] No save-related tests regress. `pnpm test` (or project-equivalent) full suite passes.
- [ ] TypeScript build passes with no new errors or `@ts-ignore` directives.

### S2. PhaserVillage default-mode flip + full-screen layout pass

**Spec:**

Per round-1 GPT audit, `PhaserVillage` currently defaults `mode = "strip"`. Flip the default to `"full"` (or whatever the existing non-strip mode value is — search `mode:` and `"strip"` in `src/village/PhaserVillage.tsx` and adjacent files). If only `"strip"` mode exists today, add a `"full"` mode that uses the existing Scale.FIT painted-hub backdrop without strip-mode size constraints, and make `"full"` the default.

The full-screen layout pass means the React shell wrapping PhaserVillage no longer constrains the village viewport to ~1920×150 strip dimensions. The village + side panels + route art breathe at typical desktop window sizes (≥1280×720). Specific responsibilities:
- The root app container is full-screen layout (CSS-grid or flex), not a fixed-height bottom strip.
- Main panels (route picker, project board, prestige, archive, atlas) render as proper sidebar/dialog elements, not strip-fold compressions.
- The Phaser canvas occupies the dominant visual space.
- All existing `mode === "strip"` codepaths remain *callable* (do not delete), but no longer ship as default. They can stay reachable via dev/debug toggle if useful.

**Acceptance criteria:**
- [ ] App boots in full-screen mode. Smoke test: open dev server, app renders with village taking dominant space, no compressed-strip layout, panels render normally.
- [ ] No CSS or JS hardcodes a 463×260, 1920×150, or other strip-specific dimension as the default app size.
- [ ] All existing `"strip"` codepaths remain syntactically present and reachable (no deletion of strip-mode logic — just default flip).
- [ ] All existing tests pass. New test: `PhaserVillage` default mode is not `"strip"`.
- [ ] No regression in painted-hub backdrop rendering. The hub backdrop committed in `f11b81b` (painted hub pivot) still displays correctly.
- [ ] Build passes.

### S3. Diegetic rainline-atlas object in Phaser hub

**Spec:**

Add a new visual element in the Phaser hub scene: the **rainline atlas**. This is a small interactable object positioned somewhere readable in the hub (suggestion: near hub center, foreground layer, but exact position is your call as long as it does not overlap other interactives). Visually, it uses an existing chrome panel frame OR a simple painted-icon affordance — no new generated art required for this slice.

Visibility rules:
- Hidden until first Watershed is completed (`state.prestige` shows the player has completed at least one Watershed reset).
- Visible thereafter, persistently, regardless of subsequent Major Expedition resets.
- Hover state: cursor changes, brief tooltip "Rainline Atlas" or equivalent.
- Click handler: dispatches an `ActivePanel: 'atlas'` open action (see S5).

The atlas object must derive its visibility from `GameState`, not local React state — per Phase 1 operating rule "Derived state is preferred."

**Acceptance criteria:**
- [ ] `PhaserVillage` (or appropriate hub scene file) instantiates the atlas object after first Watershed completion.
- [ ] Atlas is invisible/non-interactable until Watershed condition is met.
- [ ] Once visible, persists across save/load and across Major Expedition resets.
- [ ] Click dispatches the panel-open action with target `'atlas'`.
- [ ] No regression in hub interactivity (existing buildings, route markers, etc., still clickable).
- [ ] Test: golden-state fixture with Watershed completed renders atlas as visible and clickable; fixture without Watershed completion renders atlas as hidden.

### S4. Atlas panel React UI

**Spec:**

Build a new React panel component (suggested path: `src/components/AtlasPanel.tsx` or co-located with existing panels — match the project's panel-component convention). The panel renders when `ActivePanel === 'atlas'`.

Panel contents:

**Tier 0 — Rainline Commons (completed)**
- Header: "Tier 0 — Rainline Commons"
- Status: "Completed"
- First-route glyph: if `state.world.firstRouteId !== null`, render the route's name + glyph from the route definition. If `firstRouteId === null` (player has not picked yet despite Watershed completion), render a "Pick your first route" affordance that opens the S6 picker. (This is the lone case where the picker can be re-entered from the atlas, not just from the Watershed dialog.)

**Tier 1 — The Greenline (locked)**
- Header: "Tier 1 — The Greenline"
- Status: "Locked — coming in a future expansion" (or in-fiction equivalent; see Miri voice direction in `docs/WORLD_ASCENSION_SPINE.md`)
- Illustration: load from `visuals/generated/atlas/tier_1_greenline_postcard.jpg` via the visual asset manifest. If the file is absent, render the fallback rectangle per the asset-path contract.
- Flavor line: render a neutral one-liner shipped by this slice (e.g. "Beyond the rainline, the rain stops."). This text lives in a Miri-line constant that the atlas panel reads; the constant gets replaced with the canonical Miri lines via a separate Claude prompt without touching the panel component.

The panel uses existing chrome panel frame styling (committed in `bc03fa3` and prior chrome work). Do not invent new panel chrome.

Close affordance: standard panel-close pattern matching the rest of the app.

**Acceptance criteria:**
- [ ] Atlas panel mounts when `ActivePanel === 'atlas'` and unmounts when closed.
- [ ] Tier 0 entry renders correctly with first-route glyph when `firstRouteId` is set.
- [ ] Tier 0 entry shows "Pick your first route" affordance when `firstRouteId === null`.
- [ ] Tier 1 entry renders the postcard illustration when the file exists at the contracted path.
- [ ] Tier 1 entry renders the fallback rectangle when the file is absent (test by pointing the manifest at a non-existent path in a test fixture, or by mocking the asset loader).
- [ ] Panel uses existing chrome frame styling — no new CSS panel chrome.
- [ ] Closes cleanly via the standard close affordance.
- [ ] Smoke test in dev server: open atlas, verify both tiers render with appropriate states.
- [ ] No layout regression in other panels.

### S5. ActivePanel wiring

**Spec:**

`ActivePanel` (current values: building panels, map, prestige, Miri, null per round-1 audit) needs `'atlas'` added as a valid value.

- Update the `ActivePanel` union type.
- Add open/close logic for `'atlas'`.
- Verify no collision with building quickbar or other panel-open shortcuts.
- The atlas open action is dispatched by the hub atlas object (S3) and by the panel-close-then-reopen pattern if used elsewhere.

**Acceptance criteria:**
- [ ] `ActivePanel` type union includes `'atlas'`.
- [ ] Opening atlas closes any other open panel and vice versa (matches existing single-panel-at-a-time pattern, or matches whatever the existing convention is).
- [ ] No keyboard shortcut, click handler, or quickbar action accidentally triggers atlas open.
- [ ] Test: dispatching atlas-open action sets `ActivePanel === 'atlas'` and renders the panel.

### S6. First-route player-pick at Watershed

**Spec:**

When the player completes their first Watershed and `state.world.firstRouteId === null`, prompt them to pick one of their cleared routes as the permanent "first route."

UI flow:
1. Watershed completion dialog already exists. Add a step at the end (or a follow-up modal) that presents a sortable list of all routes the player has ever cleared (use lifetime route completions from existing route state).
2. Player picks one. Confirm. Set `state.world.firstRouteId` to that `RouteId`.
3. If the player closes the dialog without picking, `firstRouteId` stays `null` and the choice can be re-entered from the atlas panel's Tier 0 entry (per S4 spec).
4. Once `firstRouteId` is set, it persists through future Major Expedition resets, future Watershed resets, and save/load cycles. New-game resets are governed by whether the player explicitly starts a new game (in which case `world` resets to defaults).

**Acceptance criteria:**
- [ ] First Watershed completion triggers the picker UI when `firstRouteId === null`.
- [ ] Picker lists only routes the player has cleared at least once (lifetime route completions).
- [ ] Picker is sortable by route name and by clear count (or matches whatever the existing route-list sorting convention is).
- [ ] Confirming a pick sets `state.world.firstRouteId` and closes the dialog.
- [ ] Skipping the picker leaves `firstRouteId === null`; re-entry from atlas panel works.
- [ ] `firstRouteId` persists through: Major Expedition reset, second Watershed reset, save/load round-trip.
- [ ] Picker does not appear on subsequent Watersheds once `firstRouteId` is set.
- [ ] Test: golden state with Watershed completed and first route picked → reset → assert `firstRouteId` survives.
- [ ] Test: golden state with Watershed completed but no pick → second Watershed → picker does not auto-fire (player must enter from atlas).

---

## Verification rigor (every iteration)

After every iteration:
1. **Targeted test:** the test corresponding to whichever acceptance criterion you just made green. If the criterion required a new test, write it red, then make it green.
2. **Full test suite:** `pnpm test` (or project equivalent) passes with zero failures, zero new skips.
3. **Build:** `pnpm build` (or equivalent) succeeds with zero new TypeScript errors and zero new lint errors.
4. **Boot check:** dev server starts, app renders, no console errors on load. If this slice's Watershed-conditional features are testable from a dev save, verify them; otherwise verify the app still boots and existing flows still work.

---

## Forbidden stop conditions

These will be tempting but are NOT acceptable reasons to stop:

- "Save migration is complex; partial implementation is acceptable." **NO.** Migration must round-trip cleanly.
- "The Greenline illustration is not on disk, so atlas panel work is blocked." **NO.** Use the fallback rectangle from the asset-path contract. Ship the panel.
- "Player-pick UI requires more design work; auto-highest fallback is fine." **NO.** Player-pick is locked. Implement minimally per S6 spec.
- "Existing tests have unrelated failures, so partial pass is acceptable." **NO.** Fix the failures (likely a side effect of the schema change) or document why they were already broken on `main` before this slice started.
- "Slice 0.12 companion-strip work in `PHASE_1_PLAN.md` looks related." **NO.** 0.12 is demoted to post-EA. Do not pick up.
- "Tier 1 needs more content to feel real." **NO.** Tier 1 is **locked** in this slice. No new playable content for Greenline.

---

## Self-evaluation report (produced at completion)

Before declaring done, produce a markdown self-evaluation block in your final message answering:

1. **Iterations used.** How many distinct iterations did /goal run.
2. **Distinct leverage areas covered per iteration.** List which sub-task each iteration targeted.
3. **Forks encountered.** Any decision points where multiple paths were viable. State which you picked and why over alternatives.
4. **Honesty check on pattern-matching.** Did you copy patterns from existing slices that turned out to fit poorly? Did you find any cases where the spec's ideal did not match the existing codebase's reality and you had to deviate? List them.
5. **Was bundling the right call?** Defensible answer. If you hit cases where you wished you had split S1–S6 into separate slices, name them. If bundling worked cleanly, say why.
6. **Pre-existing breakage encountered.** Any tests that were already broken on `main` before this slice. Document with the failing test name and a one-line cause.
7. **Final acceptance criteria checkbox count.** Of the criteria listed in S1–S6, how many are green vs. amber vs. red.

---

## Notes for /goal operator (the dev)

- This spec assumes `/goal` will run autonomously for several hours. Do not intervene unless /goal hits a forbidden stop condition or genuinely cannot proceed (e.g., the codebase is missing a tool the spec assumes exists).
- If /goal stops early citing one of the forbidden stop conditions, dismiss that stop and re-issue: "Forbidden stop. Continue per spec."
- If /goal completes and the self-evaluation report flags pre-existing breakage, that is signal to investigate `main` separately — not a sign the slice failed.
- The Greenline postcard illustration is a parallel deliverable. /goal does NOT block on it. Generate the illustration via the Imagen / GPT pipeline on your own timeline and drop it at the contracted path; the panel switches from the fallback rectangle to the illustration automatically on next reload.
- The Miri dialogue is a parallel deliverable. /goal ships the panel with a neutral one-liner. The line lives in a Miri-line constant; replace it via a separate Claude prompt without touching the panel component.
