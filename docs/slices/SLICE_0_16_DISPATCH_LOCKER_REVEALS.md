# Slice 0.16 - Dispatch Locker + Reveals

**Status:** /goal-ready master spec. Created 2026-05-08.
**Position in critical path:** Hybrid slice after 0.15 Drop Roster + Tables.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_0_15_DROP_ROSTER_TABLES.md`, `docs/archive/prompts/unified_reveal_frame_styleboard_v1_CLAUDE_DESIGN_PROMPT.md`.
**Execution model:** Codex `/goal` bundled run. Text-only implementation first; visual lane swaps chrome later.

---

## Objective

Ship the first playable Dispatch Locker and drop reveal surface over the 0.15 drop data contract. The locker must be text-only but functionally complete: visible equipped slots, inventory list, selected item detail, set progress, active modifier summary, equip/swap click handlers, unacknowledged drop reveal queue, CSS-only reveal fades, save-backed locker panel state, and safe save/load normalization.

This slice does **not** generate or request drop icons, card art, reveal illustrations, pixel effects, or audio masters. Missing visual/audio assets are not blockers. The visual lane should be able to replace labeled boxes and list rows without changing the data contract.

---

## /goal directive

```
/goal Implement Slice 0.16 (Dispatch Locker + Reveals) per docs/slices/SLICE_0_16_DISPATCH_LOCKER_REVEALS.md. Ship the text-only Dispatch Locker and reveal surface over the 0.15 drop roster. Add save-backed locker state, pure selection/equip/reveal helpers, focused tests, CSS-only fade placeholders, audio TODO hook documentation, full suite, build, balance sim, browser boot, and self-evaluation. Do not stop on missing pixel art, missing drop icons, or missing Lyria audio masters.
```

---

## Iteration floor

The floor is every acceptance criterion in S1-S7 green. Floor = ceiling.

---

## In-scope leverage areas

1. `DropsState` locker UI state and save normalization.
2. Pure dispatch-locker helpers for select/equip/acknowledge/view-model derivation.
3. Text-only React locker surface inside the existing Lantern Gate/Expedition panel.
4. CSS-only reveal fade placeholders and reduced-motion fallback.
5. Audio event hook contract with silent placeholder behavior and workstream TODO.
6. Focused sim/UI/save tests plus full verification.

---

## Out-of-scope

- Pixel art, PNG generation, SVG icon libraries, reveal illustrations, or final Dispatch Locker chrome.
- Companion Habitat or companion reveal cards.
- Atlas Evidence Ledger, postcards, or sister scenelets.
- New top-level app shell, backend, cloud save, account state, or route economy tuning.
- Save schema v21. `SAVE_VERSION` remains 20; new locker fields normalize additively.
- Refactors outside drop locker, save normalization, and the focused UI surface.

---

## Sub-tasks

### S1. Save-backed locker state

**Spec.** Extend `DropsState` with a `locker` namespace:

```ts
interface DropLockerState {
  selectedInstanceId: number | null;
  acknowledgedInstanceIds: number[];
  lastRevealInstanceId: number | null;
}
```

`createInitialDropsState()` initializes empty locker state. `cloneDropsState()` clones it. Save/load normalization keeps only inventory-backed instance IDs, dedupes acknowledged IDs, clears malformed selected/reveal IDs, and defaults missing legacy locker state without bumping `SAVE_VERSION`.

**Acceptance criteria:**
- [ ] `SAVE_VERSION` remains 20.
- [ ] Initial drops state includes `locker`.
- [ ] Save/load round-trips locker state.
- [ ] Missing locker state in v20 saves defaults safely.
- [ ] Malformed selected/reveal IDs normalize to `null`.
- [ ] Acknowledged IDs are deduped and filtered to existing inventory IDs.
- [ ] Existing equipped-instance normalization still passes.

### S2. Pure locker helpers

**Spec.** Add a pure sim module, likely `src/sim/dropLocker.ts`, that derives view data and applies locker actions without mutating input state.

Required helpers:

- `getDispatchLockerView(state)`
- `selectDropInstance(state, instanceId)`
- `equipDropInstance(state, instanceId)`
- `acknowledgeDropReveal(state, instanceId)`
- `acknowledgeAllDropReveals(state)`

`getDispatchLockerView` resolves definitions, equipped slots, set progress, active modifiers, selected item, and reveal queue. Reveal queue is inventory entries whose instance IDs are not acknowledged.

**Acceptance criteria:**
- [ ] Helpers are pure and covered by tests.
- [ ] Selecting a missing instance is a no-op or clears to `null`.
- [ ] Equipping uses the drop definition slot and swaps only that slot.
- [ ] Equipped item remains selected after equip.
- [ ] Reveal acknowledgment persists through locker state.
- [ ] View model exposes all data the text UI needs without React duplicating sim logic.

### S3. Text-only Dispatch Locker UI

**Spec.** Add a React surface inside the existing Expedition/Lantern Gate panel. It must be visibly text-only: labeled rectangles, text initials, HTML lists, and button stacks. It must not render real icon assets or require image files.

Surface requirements:

- Equipped slots: Lens, Kit, Charm.
- Inventory rows grouped or labeled by slot/rarity/set.
- Selected item detail with modifier, origin route, flavor, set membership, and equip button.
- Set progress list for all six sets.
- Active modifier summary from `getActiveDropModifiers`.
- Empty/locked state before drops unlock or before inventory exists.

**Acceptance criteria:**
- [ ] UI renders before drops unlock without crashing.
- [ ] UI renders empty unlocked locker.
- [ ] UI renders inventory/equipped state from live `GameState`.
- [ ] Equip buttons call sim actions through controller click handlers.
- [ ] No `<img>` dependency is introduced for drop icons.
- [ ] Text initials or labels provide the visual placeholder contract for later art replacement.

### S4. Drop reveal placeholder contract

**Spec.** Render an unacknowledged reveal queue in the locker. Each reveal row/card uses text-only markup, includes a CSS-only fade-in class, and has a dismiss/acknowledge button. Acknowledge all is allowed when multiple unseen drops exist.

**Acceptance criteria:**
- [ ] New inventory entries appear in reveal queue until acknowledged.
- [ ] Reveal cards include item name, rarity, slot, modifier, origin route, and set badge.
- [ ] Acknowledge one removes only that reveal.
- [ ] Acknowledge all clears the queue.
- [ ] CSS animation is fade/translate only and has reduced-motion fallback.
- [ ] No pixel art or audio asset is required to see the reveal state.

### S5. Audio hook and TODO

**Spec.** Wire the reveal surface through an event hook that can later play `sfx_drop_reveal`, but keep runtime silent until a real asset exists. Add a TODO line to `docs/workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md` naming the missing drop reveal sting.

**Acceptance criteria:**
- [ ] UI action path exposes a named drop reveal event/hook.
- [ ] Current runtime does not request a missing audio file.
- [ ] Audio workstream doc includes `sfx_drop_reveal` TODO.
- [ ] Tests prove the hook can be called without requiring audio assets.

### S6. Tests and balance guardrails

**Spec.** Add focused sim/save/UI tests and keep existing drop/balance assertions green.

**Acceptance criteria:**
- [ ] Sim tests cover select, equip, view model, and reveal acknowledgment.
- [ ] Save tests cover locker state round-trip and malformed normalization.
- [ ] UI tests cover empty, populated, reveal, and equip-click states.
- [ ] Existing 0.15 drop roster/table tests stay green.
- [ ] Balance sim aggregate ceiling remains <= +49%.

### S7. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.16 shipped status and a `RESUME FROM` note naming Slice 0.17. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [ ] `docs/INDEX.md` includes 0.16 status.
- [ ] After implementation, `docs/INDEX.md` names Slice 0.17 as the resume point.
- [ ] Self-evaluation covers iterations, forks, pattern fit, bundling, pre-existing breakage, acceptance count, and cap math.
- [ ] Slice commit subject includes `SLICE_0_16`.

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

- "Visual assets are missing." **NO.** Use text initials and labeled rectangles.
- "Drop icons do not exist." **NO.** Do not render images in 0.16.
- "Audio masters are not ready." **NO.** Wire the hook, keep it silent, document the TODO.
- "Dispatch Locker needs a new top-level shell." **NO.** Add it inside the existing Lantern Gate panel unless code reality proves impossible.
- "Save version must bump." **NO.** This is additive locker UI state under v20.
- "Refactor would be cleaner." **NO.** Additive only unless a focused test cannot pass.

---

## Self-evaluation report

Before declaring done, produce:

1. **Iterations used.** Count distinct work passes.
2. **Distinct leverage areas.** Map each iteration to S1-S7.
3. **Forks encountered.** Note viable alternatives and why the chosen path won.
4. **Honesty check on pattern fit.** State where 0.14/0.15 patterns fit or needed adjustment.
5. **Bundling call.** Say whether save state, helpers, and UI belonged together.
6. **Pre-existing breakage.** List tests already broken on `main`, if any.
7. **Final acceptance count.** Green/amber/red count across criteria.
8. **Cap math sanity.** Report max observed aggregate modifier and confirm +49% ceiling pass.

