# Slice V11 - Drop Icon Mounting + Size Pass

**Status:** ACTIVE 2026-05-09. Spec to be committed before implementation.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/archive/prompts/drop_icons_v1_GEMINI_DESIGN_PROMPT.md`, `src/content/dropDefinitions.ts`, `src/ui/DispatchLockerPanel.tsx`, `src/ui/RevealCards.tsx`, `src/ui/chrome/Chrome.tsx`, `src/ui/chrome/chrome.css`.
**Execution model:** Visual-only Codex slice on `main`. Commit this spec first, then implement. No save schema changes, sim math changes, drop roster edits, new generated assets, or audio work.

---

## Objective

Mount runtime drop icons where the drop UI still uses generic silhouettes, and make route-find icons large enough to read as visual rewards.

The V11 source reconciliation is:

- The prompt references `visuals/generated/drops/lantern_*.png`, but the shipped Lantern Watch assets in the repo are canonical slug files: `amber_loupe.png`, `wick_trimmer.png`, `match_tin.png`, and `lantern_bead.png`.
- Canal Silt assets are also already present: `silt_glass.png`, `canal_spool.png`, `drain_hook.png`, and `pebble_knot.png`.
- Missing drop-set icons must render stable blank-state slots keyed by `DropDefId` so the icon lane can backfill files later without UI rewrites.

---

## /goal directive

```
/goal Implement Slice V11 (Drop Icon Mounting + Size Pass) per docs/slices/SLICE_V11_DROP_ICON_MOUNTING_SIZE_PASS.md. Commit the spec first. Add a DropIcon component that maps canonical DropDefIds to shipped raster assets when present and blank-state slots when missing. Wire it into Dispatch Locker cubbies/pedestals/detail and DropRevealCard hero art. Preserve all drop/sim/save contracts, do not create assets, and apply the size pass: top-bar resource glyphs 18px, quickbar tiles/icons 28px, locker grid drop icons 96px, reveal-card hero drop icons 160px. Verify with targeted drop UI tests, full npm test, npm build, and browser smoke on the visual locker/reveal path with no console errors.
```

---

## In Scope

1. Add `DropIcon` under `src/ui/` with explicit `data-drop-id`, `data-drop-slot`, `data-drop-icon-state="asset|blank"`, and size variants.
2. Wire existing Canal Silt and Lantern Watch rasters by canonical `DropDefId`.
3. Scaffold blank icon slots for all missing current canonical drops in the remaining sets.
4. Replace generic drop silhouettes in Dispatch Locker inventory cubbies, equipped pedestals, selected detail, and drop reveal cards where a concrete drop item exists.
5. Preserve empty-pedestal states for genuinely empty equipped slots.
6. Apply or verify size contracts: top-bar resource glyphs 18px, quickbar icons 28px, locker grid drop icons 96px, reveal-card hero icons 160px.

## Out of Scope

- Generating, requesting, renaming, or editing raster assets.
- Changing drop IDs, set IDs, drop definitions, save schema, balance, rarity math, reveal timing, or audio.
- Replacing companion reveal art, non-drop icons, or hub zone plates.
- Redesigning Dispatch Locker or Reveal Cards beyond the icon mount and size pass.

---

## Sub-Tasks

### S1. Spec and Asset Lock

**Acceptance criteria:**
- [ ] This spec is committed before implementation.
- [ ] `docs/INDEX.md` lists V11 as active.
- [ ] Implementation wires real existing slug-named assets instead of blocking on absent `lantern_*.png`.
- [ ] No new raster files are generated or requested.

### S2. DropIcon Component

**Acceptance criteria:**
- [ ] `DropIcon` maps `drop.silt_glass`, `drop.canal_spool`, `drop.drain_hook`, `drop.pebble_knot`, `drop.amber_loupe`, `drop.wick_trimmer`, `drop.match_tin`, and `drop.lantern_bead` to existing files.
- [ ] Every other current canonical `DropDefId` renders a blank-state slot with stable `data-drop-id`.
- [ ] Component exposes `data-drop-icon-state="asset|blank"` and never imports sim/core/Phaser/audio.
- [ ] Missing icons do not break layout or emit console errors.

### S3. Runtime Mounts

**Acceptance criteria:**
- [ ] Dispatch Locker inventory cubbies render `DropIcon` for occupied drops.
- [ ] Equipped pedestals render `DropIcon` for equipped drops and preserve empty-pedestal visuals when empty.
- [ ] Selected drop detail renders `DropIcon`.
- [ ] `DropRevealCard` hero art renders `DropIcon` instead of slot-only SVG silhouettes.
- [ ] Tests prove an available icon renders as an image and a missing icon renders as a blank slot.

### S4. Size Pass

**Acceptance criteria:**
- [ ] Top-bar resource glyph CSS is 18px.
- [ ] Quickbar icon CSS is 28px.
- [ ] Locker grid drop icons render at 96px with responsive max-width/max-height constraints.
- [ ] Drop reveal card hero icon renders at 160px.
- [ ] Text remains readable and does not overlap icon mounts on desktop/mobile responsive rules.

### S5. Verification and Self-Eval

**Acceptance criteria:**
- [ ] Targeted V11 component tests pass.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes and bundle delta remains within the visual-lift budget.
- [ ] Browser smoke opens the visual locker/reveal QA path, confirms asset and blank icon states, and reports zero console warnings/errors.
- [ ] Self-evaluation records files changed, assets wired, blank-stubbed assets, commands, risks, and next slice.

---

## Forbidden Stops

- "The file names do not match `lantern_*.png`." No. Wire the slug-named files that actually shipped.
- "The remaining icon files do not exist." No. Scaffold blank-state slots.
- "Generic silhouettes are already good enough." No. Existing rasters must be mounted.
- "The icon sizes will crowd the locker." No. Use responsive constraints; the 96px/160px targets are required.
- "This needs save schema or drop definition changes." No. Use UI mapping only.

---

## Verification Rigor

Run in order:

1. Targeted DropIcon/DispatchLocker/RevealCards tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser at a drop/locker QA state, checking `[data-region="drop-icon"]` asset/blank states and console logs.

Baseline before V11 edits: V10 shipped in `2b73a58` with full test/build/browser proof. Unrelated working-tree dirt remains in `visuals/generated/drops/lantern_bead.png`; do not stage or revert unless explicitly asked.

---

## Self-Evaluation Report Requirement

Before declaring V11 done, report:

- Files changed.
- Drop icons wired by ID and blank-stubbed by ID.
- Size contracts verified.
- Commands run and pass/fail status.
- Browser smoke result.
- Known risks or limitations.
- Recommended next slice.
