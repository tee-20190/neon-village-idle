> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V6 - Dispatch Locker Lift

**Status:** SHIPPED 2026-05-09.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `src/audio/audioAssetManifest.ts`, `visuals/generated/claude-ai/dispatch_locker_v1_raw.html`, `src/ui/DispatchLockerPanel.tsx`, `src/sim/dropLocker.ts`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author spec first, commit spec/index update, then implement. No save schema changes. No sim math, balance, audio manifest, route/drop tables, or new assets.

---

## Objective

Replace the 0.16 text-only Dispatch Locker UI with a React runtime lift of flagship #4, `dispatch_locker_v1_raw.html`.

The shipped panel must keep the existing drop locker view model and actions, but render the flagship visual contract: framed locker panel, slatted window, lantern bulb, three equipped pedestals, 24-cubby pegboard inventory, set progress strip, and chalkboard/pity line. Empty equipped slots must use the empty-pedestal alt-state instead of text-only cards.

---

## /goal directive

```
/goal Implement Slice V6 (Dispatch Locker Lift) per docs/slices/SLICE_V6_DISPATCH_LOCKER_LIFT.md. Implement every acceptance criterion green, keep the slice visual-only, commit the spec first, then commit implementation with V6 in the subject. Use visuals/generated/claude-ai/dispatch_locker_v1_raw.html as the flagship source. Do not stop on missing raster icons, text-only legacy tests, or empty slot art; build CSS/SVG/runtime blank-state fallbacks now. Verification: targeted DispatchLockerPanel tests, full npm test, npm build, and dev boot browser check proving the live Dispatch Locker renders artifact data-region contracts with no console errors or React warnings.
```

---

## In Scope

1. Replace `DispatchLockerPanel` markup/CSS with the flagship locker structure.
2. Preserve existing actions: select, equip, acknowledge one reveal, acknowledge all reveals, and drop reveal event emission.
3. Render three equipped pedestals with slot-specific silhouettes and empty-pedestal alt-state for unowned/unequipped slots.
4. Render a 24-cubby inventory grid; occupied cubbies bind runtime drops, empty cubbies render hooks.
5. Render set progress rows from the existing `getDispatchLockerView` set data.
6. Preserve reduced-motion fallback for reveal and locker ambient animations.
7. Update focused tests so they assert the visual contract instead of text-only placeholders.

## Out of Scope

- New drop icons or raster asset generation.
- V11 icon size pass and `<DropIcon>` component.
- V7 reveal/frame card implementation beyond preserving current reveal queue controls.
- Save schema changes, sim changes, balance changes, drop definitions, route tables, or audio manifest changes.
- Redesigning the host panel shell or active-panel routing.

---

## Sub-Tasks

### S1. Spec and Source Lock

**Spec:** Commit this spec before implementation and use `dispatch_locker_v1_raw.html` as the visual source.

**Acceptance criteria:**
- [x] `docs/slices/SLICE_V6_DISPATCH_LOCKER_LIFT.md` is committed before code changes.
- [x] `docs/INDEX.md` lists V6 as the active visual codex slice.
- [x] The flagship raw HTML is not regenerated or simplified.

### S2. Locker Frame and Pedestals

**Spec:** Render the flagship locker root/frame/interior and three equipped pedestals.

**Acceptance criteria:**
- [x] Root uses `className="locker-panel"` and `data-region="root"` with `aria-label="Dispatch Locker"`.
- [x] Decorative frame renders `data-region="frame"` and `data-region="lantern-bulb"`.
- [x] Equipped row renders `data-region="equipped-row"`.
- [x] Three `data-region="equipped-pedestal"` nodes render for `lens`, `kit`, and `charm`.
- [x] Empty/unequipped slots render a visible empty-pedestal alt-state, not a text-only placeholder card.

### S3. Inventory Pegboard

**Spec:** Bind runtime inventory to the 24-cubby pegboard contract.

**Acceptance criteria:**
- [x] `data-region="inventory-grid"` and `data-region="capacity-readout"` render.
- [x] Exactly 24 `data-region="inventory-cubby"` buttons render on desktop.
- [x] Occupied cubbies include `data-occupied="true"`, `data-instance-id`, label, slot, rarity, and set metadata.
- [x] Empty cubbies include `data-occupied="false"` and a hook-only visual fallback.
- [x] Selecting a cubby calls `onSelectDrop`.

### S4. Set Strip, Detail, and Reveal Controls

**Spec:** Preserve existing locker behavior inside the visual shell.

**Acceptance criteria:**
- [x] Reveal queue remains visible when drops are unacknowledged.
- [x] `Seen` and `Mark all seen` still call the existing handlers.
- [x] Equip controls still call `onEquipDrop`.
- [x] Selected detail remains present for the selected item.
- [x] Set progress renders from `view.sets` with `data-region="set-row"` and `data-region="set-progress-segment"`.
- [x] Chalkboard line renders as `data-region="chalkboard-pity"`.

### S5. Verification and Self-Evaluation

**Spec:** Add focused tests, run the full suite/build, and perform browser boot smoke.

**Acceptance criteria:**
- [x] Targeted V6 tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Dev boot at `http://127.0.0.1:5173/` can open Dispatch Locker and shows root/frame/pedestals/24 cubbies/set strip/chalkboard with no console errors or React warnings.
- [x] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

---

## Forbidden Stops

- "The panel is text-only but works." No. V6 replaces the text-only placeholder.
- "Raster icons are missing." No. Use CSS/SVG slot silhouettes now; V11 backfills drop icons later.
- "Empty pedestals need art first." No. Ship the empty-pedestal alt-state now.
- "The raw HTML is static." No. Port the structure/CSS into dynamic React.
- "Reduced motion can wait." No. Ambient locker animations need an explicit disabled path.
- "A cleaner data refactor would help." No. Use the existing `getDispatchLockerView` contract.

---

## Verification Rigor

Run in order:

1. Targeted `DispatchLockerPanel` tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser, opening the live Dispatch Locker panel and checking DOM contract plus console logs.

Baseline before V6 edits: V3 final verification passed full suite/build, V4 and V5 were skipped with browser proof, and the only dirty working-tree file was unrelated `visuals/generated/drops/lantern_bead.png`.

---

## Self-Evaluation Report Requirement

Before declaring V6 done, report:

- Files changed.
- Components/artifacts lifted.
- Pedestal, cubby, set-strip, and reveal behavior.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.

---

## Self-Evaluation - 2026-05-09

**Files changed:** `src/ui/DispatchLockerPanel.tsx`, `src/ui/DispatchLockerPanel.css`, `src/ui/DispatchLockerPanel.test.tsx`, `docs/slices/SLICE_V6_DISPATCH_LOCKER_LIFT.md`, `docs/INDEX.md`.

**Components/artifacts lifted:** `DispatchLockerPanel` now ports the `dispatch_locker_v1_raw.html` visual contract into live React markup: `locker-panel`, frame, slatted window, lantern bulb, equipped-row pedestals, 24-cubby pegboard, set strip, chalkboard/pity line, reveal queue, and selected detail.

**Behavior shipped:** Existing selection, equip, acknowledge-one, acknowledge-all, and drop-reveal event handlers are preserved. Occupied cubbies expose instance, slot, rarity, and set metadata; empty cubbies and empty pedestals render CSS/SVG blank-state fallbacks. Reduced-motion disables nonessential locker and reveal animation via explicit class/attribute and media query.

**Commands run:**
- `npm.cmd run test -- src/ui/DispatchLockerPanel.test.tsx` - passed, 5 tests.
- `npm.cmd run test` - passed, 75 files / 515 tests.
- `npm.cmd run build` - passed. Current gzip output: CSS 22.22 kB, main JS 201.61 kB, Phaser chunk 354.97 kB; visual-lift delta remains about +3.36 kB gzip versus the last recorded baseline, well under the +120 kB budget.
- Browser smoke at `http://127.0.0.1:5173/?qaState=first-route-return` - passed. DOM counts: root 1, frame 1, lantern 1, pedestals 3, cubbies 24, set rows 6, chalkboard 1, legacy `TEXT PLACEHOLDER` 0. Console warning/error log count: 0.

**Known risks or limitations:** Browser smoke used the existing dev QA fixture, which opens the locker in the live Expedition panel but does not seed occupied drops. Occupied cubby/reveal/equip behavior is covered by focused component tests. V7 still owns the final rarity frame and reveal-card lift; V11 still owns real drop icon mounting and size pass.

**Recommended next slice:** V7 unified reveal/frame lift. Author `docs/slices/SLICE_V7_UNIFIED_REVEAL_FRAME_LIFT.md` first, then replace the remaining reveal-card placeholder surfaces with `RarityFrame`, `DropRevealCard`, and `CompanionRevealCard`.
