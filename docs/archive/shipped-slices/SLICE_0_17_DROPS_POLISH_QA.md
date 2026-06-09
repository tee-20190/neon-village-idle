> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.17 - Drops Polish + QA

**Status:** SHIPPED 2026-05-08. Created 2026-05-08.
**Position in critical path:** Final Expedition Drops hardening slice before Companion Sim Foundation.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`, `docs/slices/SLICE_0_15_DROP_ROSTER_TABLES.md`, `docs/slices/SLICE_0_16_DISPATCH_LOCKER_REVEALS.md`, `docs/workstreams/FINITE_CAP_CEILING_0.9.md`.
**Execution model:** Codex `/goal` bundled run. Non-visual polish only; visual lane replaces placeholder chrome later.

---

## Objective

Make the Expedition Drops loop review-ready without adding visual assets or save schema. Polish the text-only reveal/locker presentation, route-return awareness, reduced-motion behavior, and QA coverage so the player can understand a new route find, inspect it, equip it, and trust that caps/saves remain stable.

This slice does **not** add new drop items, new sets, refinement, pixel icons, reveal art, audio masters, companions, Atlas Evidence, or Sister content. It closes the current Drops surface before 0.18 begins.

---

## /goal directive

```
/goal Implement Slice 0.17 (Drops Polish + QA) per docs/slices/SLICE_0_17_DROPS_POLISH_QA.md. Ship cozy route-find copy, drop-found return-summary integration, user-setting reduced-motion behavior for reveal placeholders, focused QA tests, full suite, build, balance sim, browser boot, docs/INDEX resume to Slice 0.18, and self-evaluation. Do not stop on missing pixel art, missing audio masters, or the existence of the pre-visual text-only placeholder UI.
```

---

## Iteration floor

The floor is every acceptance criterion in S1-S6 green. Floor = ceiling.

---

## In-scope leverage areas

1. Cozy text copy for new route finds, selected details, and empty/locked states.
2. Route-return summary integration when a drop is generated.
3. User-setting reduced-motion behavior in addition to `prefers-reduced-motion`.
4. QA tests for copy contract, return summaries, UI click path, caps, and save stability.
5. Documentation and resume point for 0.18.

---

## Out-of-scope

- New drop roster entries, new sets, new modifier channels, or tuning beyond proven cap assertions.
- Drop refinement, rerolling, upgrading, sorting systems, filters, or bulk equip tools.
- Pixel art, icon requests, reveal illustrations, rarity frame art, particle effects, or audio files.
- Companion code, Companion Habitat, Atlas Evidence Ledger, postcards, or Sister scenelets.
- Save schema v21. `SAVE_VERSION` remains 20.
- Refactors outside the drop polish, return-summary, reduced-motion, and focused QA surfaces.

---

## Sub-tasks

### S1. Route-find copy helper

**Spec.** Add a small pure copy surface for drop presentation, likely alongside the Dispatch Locker helper or content definitions. It should derive text from the actual `DropInstance`, `DropDefinition`, route, set, slot, rarity, and modifier value. It must avoid casino/gacha/loot language and keep the loop framed as crew salvage and route evidence.

**Acceptance criteria:**
- [x] A pure helper returns reveal title/body/detail strings for a drop instance.
- [x] Copy includes item name, rarity, slot, origin route, modifier, and set membership when present.
- [x] Copy avoids forbidden terms: `casino`, `jackpot`, `loot`, `slot machine`, `gamble`, `gacha`, `drop rate`.
- [x] Existing drop definition flavor remains diegetic.
- [x] Tests cover the helper for at least common/uncommon/rare finds.

### S2. Route-return integration

**Spec.** When an expedition generates a new drop, add a concise route-return note immediately adjacent to the return summary. `getLatestRouteReturnSummary` must include that note so the player sees the new find before opening the Dispatch Locker. The note must be generated from the same copy helper rather than hand-duplicated in React.

**Acceptance criteria:**
- [x] `finishExpedition` adds a cozy drop-found notification only when `newDrop` exists.
- [x] The route-return summary includes the drop-found note.
- [x] First-clear notes still appear and departure notifications remain excluded.
- [x] The notification does not mention missing visual/audio assets.
- [x] Focused tests prove a deterministic drop-return path surfaces the note.

### S3. Text-only locker polish

**Spec.** Polish the text-only Dispatch Locker surface without adding real art. Use the copy helper for reveal cards and selected detail where practical. Improve empty/locked text and labels so the placeholder reads as intentional UI, not an implementation apology.

**Acceptance criteria:**
- [x] Reveal cards use the shared copy helper.
- [x] Selected detail keeps modifier, origin route, set, rarity, and flavor visible.
- [x] Locked and empty states are clear and cozy without tutorial prose.
- [x] Placeholder glyphs remain text initials in colored boxes; no `<img>` is introduced.
- [x] UI tests verify the polished labels/copy and the equip/acknowledge click path.

### S4. Reduced-motion variants

**Spec.** The reveal placeholder already respects `prefers-reduced-motion`; extend it to respect the app's explicit reduced-motion user setting as well. The app setting should disable reveal animation and translate motion without relying on browser media preferences alone.

**Acceptance criteria:**
- [x] `DispatchLockerPanel` accepts reduced-motion state from the app.
- [x] App user setting passes through to the locker surface.
- [x] Reduced-motion mode disables reveal fade/translate animation through class or data attribute.
- [x] CSS keeps the existing `prefers-reduced-motion` fallback.
- [x] Tests cover both normal and reduced-motion rendering contracts.

### S5. Drops QA guardrails

**Spec.** Add focused QA tests around the review-ready Drops loop and keep existing balance/cap tests green. This slice should not change cap math; it should make regressions harder.

**Acceptance criteria:**
- [x] Focused tests cover return-summary integration, copy contract, reduced-motion UI, and no-image placeholders.
- [x] Save tests remain green with `SAVE_VERSION` 20.
- [x] Existing 0.15 roster/table tests remain green.
- [x] Existing 0.16 locker tests remain green.
- [x] Balance sim reports aggregate modifier ceiling <= +49%.
- [x] No new visual or audio asset dependency is required.

### S6. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.17 shipped status and a `RESUME FROM` note naming Slice 0.18. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [x] `docs/INDEX.md` includes 0.17 status.
- [x] After implementation, `docs/INDEX.md` names Slice 0.18 as the resume point.
- [x] Self-evaluation covers iterations, leverage areas, forks, pattern fit, bundling, pre-existing breakage, acceptance count, and cap math.
- [x] Slice commit subject includes `SLICE_0_17`.

---

## Verification rigor

Every implementation iteration must run:

1. Targeted Vitest file(s) for the criterion just changed.
2. Full suite: `npm.cmd run test`.
3. Build: `npm.cmd run build`.
4. Balance report: `npm.cmd run balance:sim`.
5. Boot check: dev server starts, app renders, and browser console has no load errors.

---

## Forbidden stops

- "Visual assets are missing." **NO.** Keep text initials and labeled boxes.
- "Audio masters are not ready." **NO.** Do not request audio; keep hooks silent.
- "Drop polish should wait for final art." **NO.** This is a non-visual copy/QA hardening slice.
- "Save version must bump." **NO.** This slice adds no new save schema.
- "Return summaries are already good enough." **NO.** New finds must be visible without panel archaeology.
- "Refactor would be cleaner." **NO.** Additive only unless a focused acceptance test cannot pass.

---

## Self-evaluation report

Before declaring done, produce:

1. **Iterations used.** Count distinct work passes.
2. **Distinct leverage areas.** Map each iteration to S1-S6.
3. **Forks encountered.** Note viable alternatives and why the chosen path won.
4. **Honesty check on pattern fit.** State where 0.14/0.15/0.16 patterns fit or needed adjustment.
5. **Bundling call.** Say whether return-summary, copy, reduced-motion, and QA belonged together.
6. **Pre-existing breakage.** List tests already broken on `main`, if any.
7. **Final acceptance count.** Green/amber/red count across criteria.
8. **Cap math sanity.** Report max observed aggregate modifier and confirm +49% ceiling pass.

## Completion self-evaluation (2026-05-08)

1. **Iterations used.** Three distinct passes: spec authoring, implementation/test hardening, and full verification/docs.
2. **Distinct leverage areas.** Pass 1 defined S1-S6. Pass 2 implemented S1-S4 and focused S5 tests. Pass 3 completed S5-S6 with full suite, build, balance sim, browser boot, index update, and this self-evaluation.
3. **Forks encountered.** Chose a pure `dropPresentation` helper instead of duplicating strings in React and sim. Kept the return-summary parser at four notes so first-clear context and the new route-find note can coexist. Used a `reducedMotion` class/data contract rather than trying to inspect media preferences in tests.
4. **Honesty check on pattern fit.** The 0.14/0.15 data and cap patterns needed no tuning. The 0.16 locker pattern fit, but polish required lifting copy out of the component so route returns and reveal cards match.
5. **Bundling call.** Return-summary copy, reveal copy, reduced-motion, and QA belonged together because they are the player-facing review gate for the Drops loop before 0.18 starts.
6. **Pre-existing breakage.** No tests were broken on `main` during this slice. `src/App.css` was already dirty and was left untouched.
7. **Final acceptance count.** 30 green, 0 amber, 0 red.
8. **Cap math sanity.** `npm.cmd run balance:sim` observed aggregate modifier `+0% / +49% PASS`.
