# Slice 0.20 - Habitat/Codex UI

**Status:** /goal-ready master spec. Created 2026-05-08.
**Position in critical path:** Companion UI surface after 0.19 companion roster/tables.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md`, `docs/slices/SLICE_0_19_COMPANION_ROSTER_TABLES.md`, `docs/workstreams/FINITE_CAP_CEILING_0.9.md`.
**Execution model:** Codex `/goal` bundled run. Non-visual UI/data-contract work only; the visual lane later replaces text boxes, initials, and labeled rectangles with pixel art.

---

## Objective

Ship the first Companion Collection UI contract without visual assets: text-only habitat/perch placeholders in Glowhouse and Commons Plaza, a React Companion Codex surface, companion reveal cards, save-backed selection/reveal state, and click handlers wired to the v21 companion engine. Keep `SAVE_VERSION` at 21 and do not add a migration version; normalize missing 0.20 UI fields for older v21 saves.

This slice does **not** ship: companion sprites, habitat art, reveal-card art, new audio masters, new companion definitions, companion polish copy/reduced-motion review (0.21), Atlas Evidence, postcards, or Sister scenes.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.20 (Habitat/Codex UI) per docs/slices/SLICE_0_20_HABITAT_CODEX_UI.md. The spec defines six sub-tasks (S1-S6), explicit acceptance criteria per sub-task, an iteration floor, out-of-scope guardrails, forbidden stop conditions, verification rigor, and a self-evaluation block. Author no visual assets. Keep SAVE_VERSION at 21. Ship text-only placeholder UI with full data contracts, save-backed selection/reveal state, CSS-only reveal fades, and silent companion-reveal/codex-tier audio hooks. Stop only when all acceptance criteria are green, targeted tests/full suite/build/balance/browser pass, and docs/INDEX.md resumes from Slice 0.21.
```

---

## Iteration floor

The floor is the **complete acceptance criteria set across S1-S6**. Floor = ceiling.

---

## In-scope leverage areas

1. Additive v21 companion UI state and normalization (S1)
2. Pure companion habitat/codex view helpers and actions (S2)
3. React text-only Companion Habitat/Codex panel surface (S3)
4. Glowhouse/Commons Plaza in-scene text placeholders for displayed companions (S4)
5. App/controller/audio/reduced-motion integration (S5)
6. Documentation, self-evaluation, verification, and commit hygiene (S6)

---

## Out-of-scope

- **Visual assets of any kind.** No sprites, habitat plates, icons, illustrations, generated prompts, or image requests.
- **New top-level progression family.** Companions already exist; this slice only surfaces them.
- **New companion roster/content.** 0.19 owns roster/tables.
- **Save version bump.** 0.20 may add optional/defaulted UI fields inside v21 but must keep `SAVE_VERSION === 21`.
- **Companion polish copy/reduced-motion final pass.** 0.21 owns final QA polish.
- **Atlas Evidence, postcards, Sister scenelets.** 0.22/0.23 territory.
- **Large refactors.** Additive only unless an acceptance criterion is blocked.

---

## Asset-path contract

Every placeholder is plain DOM/CSS or Phaser text/rectangle primitives. Companion icons are text initials in colored boxes derived from `CompanionDefinition.initials` and `paletteKey`. Reveal animations are CSS-only fades and must respect the app's reduced-motion setting. The visual lane must be able to replace placeholders using the same data fields and click handlers without save/schema changes.

---

## Sub-tasks

### S1. Additive v21 companion UI state

**Spec.** Add a small save-backed UI namespace under `state.companions` for selected companion, reveal acknowledgements, and last reveal event. Do not bump `SAVE_VERSION`; normalize missing fields for existing v21 saves and sanitize malformed instance IDs against inventory.

Suggested shape:

```typescript
interface CompanionUiState {
  selectedInstanceId: number | null;
  acknowledgedInstanceIds: number[];
  lastRevealInstanceId: number | null;
  selectedHabitat: CompanionHabitatId | "all";
}
```

**Acceptance criteria:**
- [ ] `SAVE_VERSION` remains 21.
- [ ] `CompanionsState` includes additive UI state with typed fields.
- [ ] `createInitialCompanionsState` initializes the UI namespace.
- [ ] `cloneCompanionsState` preserves the UI namespace.
- [ ] Save load normalizes missing UI state on older v21 saves.
- [ ] Save load normalizes malformed selected/acknowledged/last reveal instance IDs.
- [ ] Round-trip save/load preserves valid UI state.
- [ ] Tests cover missing-state defaulting and malformed instance normalization.

### S2. Pure habitat/codex view helpers and actions

**Spec.** Add a pure helper module, likely `src/sim/companionHabitat.ts`, that derives all UI data from `GameState` plus 0.19 companion definitions. It should own text-only view models and pure actions for selecting, displaying, removing, and acknowledging companion reveals. React and Phaser should consume this data instead of duplicating companion lookup logic.

**Acceptance criteria:**
- [ ] A view helper returns unlocked/locked state, displayed slots, habitat groups, inventory rows, codex rows, reveal queue, selected companion detail, codex progress, and active modifier summary.
- [ ] Habitat groups include `glowhouse`, `plaza`, and `all` views and preserve 0.19 definition metadata.
- [ ] Reveal queue contains newly discovered inventory entries not yet acknowledged.
- [ ] Selecting a companion validates the instance ID.
- [ ] Displaying a companion reuses `displayCompanion`; removing a display slot reuses `removeDisplayedCompanion`.
- [ ] Acknowledging one/all reveal cards updates only companion UI state.
- [ ] Helpers are pure and never mutate input state.
- [ ] Unit tests cover locked state, reveal queue, selection, display/remove actions, and codex progress rows.

### S3. React text-only Companion Habitat/Codex surface

**Spec.** Create a React component, likely `src/ui/CompanionHabitatPanel.tsx`, rendered inside the existing Glowhouse panel surface. It must not create a new top-level `ActivePanel`. The component should expose three areas: displayed companions, habitat/inventory roster, and codex progress. Use labeled rectangles, plain lists, buttons, and initials-only colored boxes.

**Acceptance criteria:**
- [ ] Locked state appears before companions unlock and names the gameplay unlock source without implying missing art.
- [ ] Displayed slots render exactly three slots and show empty-slot affordances.
- [ ] Inventory rows can select a companion, display it in a chosen slot, and remove it from a displayed slot.
- [ ] Codex grid lists all 12 companion definitions with discovered/undiscovered state.
- [ ] Codex progress shows 25/50/75/100 tier state and capped bonus.
- [ ] Reveal cards render newly discovered companions, use CSS-only fades, and can be acknowledged one-by-one or all at once.
- [ ] Reduced-motion mode disables nonessential reveal motion via class/data attribute.
- [ ] Tests cover locked state, displayed-slot handlers, codex rows, reveal queue, and reduced-motion marking.

### S4. Glowhouse/Commons Plaza in-scene placeholders

**Spec.** Render the three displayed companions as text-only in-scene placeholders in the village layer. Glowhouse-habitat companions should appear in the Glowhouse interior; Plaza-habitat companions should appear in Commons Plaza. Use Phaser rectangles/text or existing DOM overlay patterns only; no sprites. The scene must derive directly from `game.companions.displayed` and 0.19 definitions.

**Acceptance criteria:**
- [ ] `PhaserVillage` receives a companion placeholder view derived from `GameState`.
- [ ] `VillageScene` renders at most three companion placeholders.
- [ ] Placeholders are labeled with initials/name/habitat and use deterministic anchor positions.
- [ ] Glowhouse companions only render in `glowhouse-interior`.
- [ ] Plaza companions only render in `commons-plaza`.
- [ ] Empty displayed slots render nothing in-scene.
- [ ] Reduced-motion mode keeps placeholders static.
- [ ] Tests cover derived placeholder data and scene rendering/update behavior without brittle image assertions.

### S5. App/controller/audio integration

**Spec.** Wire the pure actions into `useGameController` and `App`. Companion reveal and codex-tier hooks should exist but remain silent placeholders until the audio lane ships masters. The UI must reuse existing panel and settings conventions.

**Acceptance criteria:**
- [ ] Controller exposes select/display/remove/acknowledge companion UI actions.
- [ ] Glowhouse panel renders the companion surface without hiding existing Glowhouse progression controls.
- [ ] App passes reduced-motion setting through to the companion surface.
- [ ] App fires a silent `handleCompanionRevealEvent` hook when a new reveal card appears.
- [ ] No new localStorage keys are introduced.
- [ ] No new top-level panel ID is introduced.
- [ ] Existing Dispatch Locker behavior is unchanged.
- [ ] Build stays free of React/Phaser imports in sim modules.

### S6. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.20 shipped status and a `RESUME FROM` note naming Slice 0.21. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [ ] `docs/INDEX.md` marks 0.20 shipped.
- [ ] `docs/INDEX.md` names Slice 0.21 as the resume point.
- [ ] `npm.cmd run test -- src/sim/companionHabitat.test.ts src/ui/CompanionHabitatPanel.test.tsx src/village/companionPlaceholders.test.ts src/sim/saveLoad.test.ts` passes, adjusted to actual file names if implementation chooses narrower names.
- [ ] `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] `npm.cmd run balance:sim` still reports companion caps and aggregate ceiling as PASS.
- [ ] Browser boot check passes with no console errors.
- [ ] Self-evaluation covers iterations, leverage areas, forks, pattern fit, bundling, pre-existing breakage, acceptance count, placeholder surfaces, and cap math.
- [ ] Slice commit subject includes `SLICE_0_20`.

---

## Forbidden stops

- "Companion sprites are missing." No. Ship text-only placeholders.
- "Habitat art is missing." No. Use labeled rectangles and plain lists.
- "Reveal-card art is missing." No. Use text initials and CSS-only fades.
- "Audio masters are missing." No. Wire silent hooks and document the audio-lane TODO if needed.
- "A new panel would be cleaner." No. Reuse the Glowhouse panel and existing village/zone surfaces.
- "A save bump would be cleaner." No. Keep v21 and normalize missing optional UI fields.
- "Refactor would be cleaner." No. Additive only unless tests prove otherwise.

---

## Verification rigor

1. Targeted tests for companion UI save normalization, pure habitat/codex helpers, React UI, village placeholder derivation/rendering, and unchanged save version.
2. Full suite: `npm.cmd run test`.
3. Production build: `npm.cmd run build`.
4. Balance sim: `npm.cmd run balance:sim`.
5. Browser boot: in-app browser at `http://127.0.0.1:5173/`, console error count zero.

---

## Completion self-evaluation template

Before declaring done, produce:

1. **Iterations used.**
2. **Distinct leverage areas.**
3. **Forks encountered.**
4. **Honesty check on pattern fit.**
5. **Bundling call.**
6. **Pre-existing breakage.**
7. **Final acceptance count.**
8. **Placeholder surfaces awaiting visual lane.**
9. **Cap math sanity.**
