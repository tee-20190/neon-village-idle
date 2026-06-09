> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.21 - Companion Polish + QA

**Status:** SHIPPED 2026-05-08.
**Position in critical path:** Final Companion Collection hardening slice before Atlas Evidence + Postcards.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md`, `docs/slices/SLICE_0_19_COMPANION_ROSTER_TABLES.md`, `docs/slices/SLICE_0_20_HABITAT_CODEX_UI.md`, `docs/workstreams/FINITE_CAP_CEILING_0.9.md`.
**Execution model:** Codex `/goal` bundled run. Non-visual polish and QA only; visual lane later replaces text placeholders with art.

---

## Objective

Make the Companion Collection loop review-ready without adding visual assets or a save schema bump. Polish the text-only companion reveal/habitat/codex copy, harden reduced-motion behavior across reveal and in-scene placeholders, add final cap/QA assertions for passive and codex math, and keep the companion loop understandable from discovery through display and codex progress.

This slice does **not** add new companions, new habitat art, companion sprites, reveal illustrations, audio masters, Atlas Evidence, postcards, Sister scenes, or v22 save fields. It closes the current companion surface before 0.22 begins.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.21 (Companion Polish + QA) per docs/slices/SLICE_0_21_COMPANION_POLISH_QA.md. Ship cozy companion copy, shared presentation helpers, reduced-motion hardening, cap/balance QA assertions, no-image placeholder guardrails, full suite, build, balance sim, browser boot, docs/INDEX resume to Slice 0.22, and self-evaluation. Do not stop on missing companion sprites, habitat art, reveal-card art, or audio masters.
```

---

## Iteration floor

The floor is every acceptance criterion in S1-S6 green. Floor = ceiling.

---

## In-scope leverage areas

1. Companion presentation copy helper for reveals, selected details, codex rows, and empty/locked states (S1)
2. Text-only Companion Habitat/Codex UI polish using that helper (S2)
3. Reduced-motion and static placeholder hardening across React and Phaser companion surfaces (S3)
4. Cap/balance QA assertions for passive, displayed, codex, bond, and aggregate limits (S4)
5. Focused review-ready QA guardrails and browser smoke coverage (S5)
6. Documentation, self-evaluation, verification, and commit hygiene (S6)

---

## Out-of-scope

- **Visual assets of any kind.** No companion sprites, habitat plates, reveal art, icons, generated prompts, or image requests.
- **New companion roster/content.** 0.19 owns roster/tables.
- **New save schema.** `SAVE_VERSION` remains 21; v22 belongs to 0.22.
- **Atlas Evidence, postcards, Sister scenelets.** 0.22/0.23 territory.
- **New audio files.** Keep silent hooks only and document TODOs if needed.
- **New top-level panel IDs.** Reuse the Glowhouse panel and existing village zones.
- **Large refactors.** Additive only unless a focused acceptance test cannot pass.

---

## Asset-path contract

Every companion surface remains text-only: DOM lists, labeled rectangles, text initials, and Phaser text/rectangle primitives. The polish pass may improve copy, hierarchy, CSS, and test coverage, but must not introduce `<img>`, asset imports, sprite keys, generated image prompts, or audio file dependencies.

---

## Sub-tasks

### S1. Companion presentation copy helper

**Spec.** Add a small pure copy helper, likely `src/sim/companionPresentation.ts`, that derives companion reveal/detail/codex text from the actual `CompanionInstance`, `CompanionDefinition`, route origin, habitat, bond level, and modifier. Avoid casino/gacha/loot/pet-farm language and keep the fantasy framed as remembered visitors and village habitats.

**Acceptance criteria:**
- [x] A pure helper returns reveal title/body/detail strings for a companion instance.
- [x] Copy includes companion name, origin route, habitat, bond level, modifier, and codex/discovered state where relevant.
- [x] Copy avoids forbidden terms: `casino`, `jackpot`, `loot`, `slot machine`, `gamble`, `gacha`, `pet`, `drop rate`.
- [x] Helper returns locked and empty-state strings for the Habitat/Codex surface.
- [x] Helper has no React, Phaser, DOM, asset, or audio imports.
- [x] Tests cover at least Glowhouse and Plaza companions plus an undiscovered codex row.

### S2. Text-only habitat/codex polish

**Spec.** Update `CompanionHabitatPanel` and view models to consume the shared copy helper. The placeholder UI should read as an intentional text contract, not a missing-art apology. It should preserve the 0.20 data contract and click handlers.

**Acceptance criteria:**
- [x] Reveal cards use the shared companion presentation helper.
- [x] Selected detail shows name, flavor, origin, habitat, modifier, bond level, and display slot if applicable.
- [x] Locked, empty roster, empty slot, and codex-undiscovered text is clear and cozy.
- [x] The visible placeholder label avoids "missing art" framing and still signals text-only replacement surface.
- [x] UI still renders exactly three display slots and all 12 codex records.
- [x] UI tests verify polished copy, no `<img>`, reveal acknowledge, select, display, clear, and habitat filter paths.

### S3. Reduced-motion and static placeholder hardening

**Spec.** 0.20 added reduced-motion hooks. Harden them so both explicit app setting and browser preference disable companion reveal motion, and so in-scene placeholders remain static in reduced-motion mode. Do not add animation to Phaser placeholders.

**Acceptance criteria:**
- [x] `CompanionHabitatPanel` explicit reduced-motion state disables reveal animation through class/data attributes.
- [x] CSS includes a `prefers-reduced-motion: reduce` fallback for companion reveals.
- [x] `PhaserVillage`/`VillageScene` placeholder rendering remains static and does not tween/animate companion placeholders.
- [x] Tests prove reduced-motion class/data contract and inspect source/diagnostics for no companion placeholder tweens.
- [x] Existing app settings tests remain green.

### S4. Cap and balance QA assertions

**Spec.** Add focused QA tests around the companion cap ladder and keep the balance simulator green. This slice should not change cap math; it should prove regressions are harder.

**Acceptance criteria:**
- [x] `SAVE_VERSION` remains 21.
- [x] Per-companion passive remains `<= +3%`.
- [x] Displayed companion total remains `<= +9%`.
- [x] Codex completion bonus remains `<= +8%`.
- [x] Bond progress idle-AFK window cap remains enforced.
- [x] Aggregate modifier ceiling remains `<= +49%`.
- [x] Focused tests cover a max displayed fixture, full codex fixture, and bond-window cap fixture.
- [x] `npm.cmd run balance:sim` reports companion caps as PASS.

### S5. Companion QA guardrails

**Spec.** Add review-ready guardrails that make the companion loop difficult to regress: no visual assets, no new panel ID, no duplicated progression math in React/Phaser, no broken existing Dispatch Locker behavior, and no save/state churn beyond 0.20's v21 UI namespace.

**Acceptance criteria:**
- [x] Focused tests cover copy contract, UI click path, reduced-motion UI, no-image placeholders, and in-scene placeholder derivation.
- [x] Source guardrail test proves `src/sim/companion*.ts` contains no React/Phaser/DOM imports.
- [x] Source guardrail test proves `CompanionHabitatPanel` does not render `<img>`.
- [x] No new `ActivePanel`/`PanelId` is introduced for companions.
- [x] Existing `DispatchLockerPanel` tests remain green.
- [x] No visual or audio asset dependency is required.

### S6. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.21 shipped status and a `RESUME FROM` note naming Slice 0.22. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [x] `docs/INDEX.md` marks 0.21 shipped.
- [x] `docs/INDEX.md` names Slice 0.22 as the resume point.
- [x] Targeted tests for companion presentation, habitat panel, companion cap QA, village placeholders, and save/load pass.
- [x] `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] `npm.cmd run balance:sim` passes.
- [x] Browser boot check passes with no console errors.
- [x] Self-evaluation covers iterations, leverage areas, forks, pattern fit, bundling, pre-existing breakage, acceptance count, placeholder surfaces, and cap math.
- [x] Slice commit subject includes `SLICE_0_21`.

---

## Forbidden stops

- "Companion sprites are missing." No. Keep initials and labeled boxes.
- "Habitat art is missing." No. This is a text-only polish/QA slice.
- "Reveal-card art is missing." No. Use copy, initials, and CSS-only fades.
- "Audio masters are missing." No. Keep silent hooks.
- "A new panel would be cleaner." No. Reuse Glowhouse and existing village zones.
- "Save v22 should start here." No. v22 belongs to 0.22.
- "Copy can wait for art." No. 0.21 is the copy/QA closure for companions.
- "Refactor would be cleaner." No. Additive only unless a focused acceptance test cannot pass.

---

## Verification rigor

1. Targeted Vitest files for the criterion changed.
2. Full suite: `npm.cmd run test`.
3. Build: `npm.cmd run build`.
4. Balance report: `npm.cmd run balance:sim`.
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

---

## Completion self-evaluation

1. **Iterations used.** One implementation iteration after the spec commit.
2. **Distinct leverage areas.** Shared companion presentation copy helper; text-only Habitat/Codex copy integration; reduced-motion CSS fallback; static placeholder guardrails; companion cap tests; full verification docs.
3. **Forks encountered.** No design or architecture forks. Kept `SAVE_VERSION` at 21 and left Atlas Evidence/v22 to Slice 0.22.
4. **Honesty check on pattern fit.** The slice stays additive: sim copy helper remains pure, React consumes view-model presentation fields, and Phaser companion placeholders remain derived/static.
5. **Bundling call.** Companion copy polish and QA were bundled because the same UI/view-model seam carried reveal, slot, codex, reduced-motion, and cap regression coverage.
6. **Pre-existing breakage.** None observed in tests. One pre-existing dirty `src/App.css` change was present before this implementation and was not touched.
7. **Final acceptance count.** 40/40 acceptance criteria complete.
8. **Placeholder surfaces awaiting visual lane.** Companion reveal cards, Companion Habitat slots/details, Companion Codex rows, and village companion placeholder markers remain text-only replacement surfaces.
9. **Cap math sanity.** Balance sim reported displayed companion caps `+7% / +9%`, codex cap `+8% / +8%`, bond window `120 / 120 PASS`, and aggregate modifier ceiling `+15% / +49% PASS`.
