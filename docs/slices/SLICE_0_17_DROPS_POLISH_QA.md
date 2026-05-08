# Slice 0.17 - Drops Polish + QA

**Status:** /goal-ready master spec. Created 2026-05-08.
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
- [ ] A pure helper returns reveal title/body/detail strings for a drop instance.
- [ ] Copy includes item name, rarity, slot, origin route, modifier, and set membership when present.
- [ ] Copy avoids forbidden terms: `casino`, `jackpot`, `loot`, `slot machine`, `gamble`, `gacha`, `drop rate`.
- [ ] Existing drop definition flavor remains diegetic.
- [ ] Tests cover the helper for at least common/uncommon/rare finds.

### S2. Route-return integration

**Spec.** When an expedition generates a new drop, add a concise route-return note immediately adjacent to the return summary. `getLatestRouteReturnSummary` must include that note so the player sees the new find before opening the Dispatch Locker. The note must be generated from the same copy helper rather than hand-duplicated in React.

**Acceptance criteria:**
- [ ] `finishExpedition` adds a cozy drop-found notification only when `newDrop` exists.
- [ ] The route-return summary includes the drop-found note.
- [ ] First-clear notes still appear and departure notifications remain excluded.
- [ ] The notification does not mention missing visual/audio assets.
- [ ] Focused tests prove a deterministic drop-return path surfaces the note.

### S3. Text-only locker polish

**Spec.** Polish the text-only Dispatch Locker surface without adding real art. Use the copy helper for reveal cards and selected detail where practical. Improve empty/locked text and labels so the placeholder reads as intentional UI, not an implementation apology.

**Acceptance criteria:**
- [ ] Reveal cards use the shared copy helper.
- [ ] Selected detail keeps modifier, origin route, set, rarity, and flavor visible.
- [ ] Locked and empty states are clear and cozy without tutorial prose.
- [ ] Placeholder glyphs remain text initials in colored boxes; no `<img>` is introduced.
- [ ] UI tests verify the polished labels/copy and the equip/acknowledge click path.

### S4. Reduced-motion variants

**Spec.** The reveal placeholder already respects `prefers-reduced-motion`; extend it to respect the app's explicit reduced-motion user setting as well. The app setting should disable reveal animation and translate motion without relying on browser media preferences alone.

**Acceptance criteria:**
- [ ] `DispatchLockerPanel` accepts reduced-motion state from the app.
- [ ] App user setting passes through to the locker surface.
- [ ] Reduced-motion mode disables reveal fade/translate animation through class or data attribute.
- [ ] CSS keeps the existing `prefers-reduced-motion` fallback.
- [ ] Tests cover both normal and reduced-motion rendering contracts.

### S5. Drops QA guardrails

**Spec.** Add focused QA tests around the review-ready Drops loop and keep existing balance/cap tests green. This slice should not change cap math; it should make regressions harder.

**Acceptance criteria:**
- [ ] Focused tests cover return-summary integration, copy contract, reduced-motion UI, and no-image placeholders.
- [ ] Save tests remain green with `SAVE_VERSION` 20.
- [ ] Existing 0.15 roster/table tests remain green.
- [ ] Existing 0.16 locker tests remain green.
- [ ] Balance sim reports aggregate modifier ceiling <= +49%.
- [ ] No new visual or audio asset dependency is required.

### S6. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.17 shipped status and a `RESUME FROM` note naming Slice 0.18. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [ ] `docs/INDEX.md` includes 0.17 status.
- [ ] After implementation, `docs/INDEX.md` names Slice 0.18 as the resume point.
- [ ] Self-evaluation covers iterations, leverage areas, forks, pattern fit, bundling, pre-existing breakage, acceptance count, and cap math.
- [ ] Slice commit subject includes `SLICE_0_17`.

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
