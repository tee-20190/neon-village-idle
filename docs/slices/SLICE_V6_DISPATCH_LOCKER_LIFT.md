# Slice V6 - Dispatch Locker Lift

**Status:** ACTIVE 2026-05-09. Spec to be committed before implementation.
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
- [ ] `docs/slices/SLICE_V6_DISPATCH_LOCKER_LIFT.md` is committed before code changes.
- [ ] `docs/INDEX.md` lists V6 as the active visual codex slice.
- [ ] The flagship raw HTML is not regenerated or simplified.

### S2. Locker Frame and Pedestals

**Spec:** Render the flagship locker root/frame/interior and three equipped pedestals.

**Acceptance criteria:**
- [ ] Root uses `className="locker-panel"` and `data-region="root"` with `aria-label="Dispatch Locker"`.
- [ ] Decorative frame renders `data-region="frame"` and `data-region="lantern-bulb"`.
- [ ] Equipped row renders `data-region="equipped-row"`.
- [ ] Three `data-region="equipped-pedestal"` nodes render for `lens`, `kit`, and `charm`.
- [ ] Empty/unequipped slots render a visible empty-pedestal alt-state, not a text-only placeholder card.

### S3. Inventory Pegboard

**Spec:** Bind runtime inventory to the 24-cubby pegboard contract.

**Acceptance criteria:**
- [ ] `data-region="inventory-grid"` and `data-region="capacity-readout"` render.
- [ ] Exactly 24 `data-region="inventory-cubby"` buttons render on desktop.
- [ ] Occupied cubbies include `data-occupied="true"`, `data-instance-id`, label, slot, rarity, and set metadata.
- [ ] Empty cubbies include `data-occupied="false"` and a hook-only visual fallback.
- [ ] Selecting a cubby calls `onSelectDrop`.

### S4. Set Strip, Detail, and Reveal Controls

**Spec:** Preserve existing locker behavior inside the visual shell.

**Acceptance criteria:**
- [ ] Reveal queue remains visible when drops are unacknowledged.
- [ ] `Seen` and `Mark all seen` still call the existing handlers.
- [ ] Equip controls still call `onEquipDrop`.
- [ ] Selected detail remains present for the selected item.
- [ ] Set progress renders from `view.sets` with `data-region="set-row"` and `data-region="set-progress-segment"`.
- [ ] Chalkboard line renders as `data-region="chalkboard-pity"`.

### S5. Verification and Self-Evaluation

**Spec:** Add focused tests, run the full suite/build, and perform browser boot smoke.

**Acceptance criteria:**
- [ ] Targeted V6 tests pass.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] Dev boot at `http://127.0.0.1:5173/` can open Dispatch Locker and shows root/frame/pedestals/24 cubbies/set strip/chalkboard with no console errors or React warnings.
- [ ] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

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

