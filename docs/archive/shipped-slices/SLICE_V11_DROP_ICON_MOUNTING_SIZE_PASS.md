> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V11 - Drop Icon Mounting + Size Pass

**Status:** SHIPPED 2026-05-09. Spec committed before implementation in `9404321`; implementation shipped after targeted tests, full suite, build, and browser smoke.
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
- [x] This spec is committed before implementation.
- [x] `docs/INDEX.md` lists V11 as active.
- [x] Implementation wires real existing slug-named assets instead of blocking on absent `lantern_*.png`.
- [x] No new raster files are generated or requested.

### S2. DropIcon Component

**Acceptance criteria:**
- [x] `DropIcon` maps `drop.silt_glass`, `drop.canal_spool`, `drop.drain_hook`, `drop.pebble_knot`, `drop.amber_loupe`, `drop.wick_trimmer`, `drop.match_tin`, and `drop.lantern_bead` to existing files.
- [x] Every other current canonical `DropDefId` renders a blank-state slot with stable `data-drop-id`.
- [x] Component exposes `data-drop-icon-state="asset|blank"` and never imports sim/core/Phaser/audio.
- [x] Missing icons do not break layout or emit console errors.

### S3. Runtime Mounts

**Acceptance criteria:**
- [x] Dispatch Locker inventory cubbies render `DropIcon` for occupied drops.
- [x] Equipped pedestals render `DropIcon` for equipped drops and preserve empty-pedestal visuals when empty.
- [x] Selected drop detail renders `DropIcon`.
- [x] `DropRevealCard` hero art renders `DropIcon` instead of slot-only SVG silhouettes.
- [x] Tests prove an available icon renders as an image and a missing icon renders as a blank slot.

### S4. Size Pass

**Acceptance criteria:**
- [x] Top-bar resource glyph CSS is 18px.
- [x] Quickbar icon CSS is 28px.
- [x] Locker grid drop icons render at 96px with responsive max-width/max-height constraints.
- [x] Drop reveal card hero icon renders at 160px.
- [x] Text remains readable and does not overlap icon mounts on desktop/mobile responsive rules.

### S5. Verification and Self-Eval

**Acceptance criteria:**
- [x] Targeted V11 component tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes; JS/CSS gzip delta remains within the visual-lift budget, while the existing raster payload is documented below as a risk.
- [x] Browser smoke opens the visual locker/reveal QA path, confirms asset and blank icon states, and reports zero console warnings/errors.
- [x] Self-evaluation records files changed, assets wired, blank-stubbed assets, commands, risks, and next slice.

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

## Self-Evaluation - 2026-05-09

- Files changed: `src/ui/DropIcon.tsx`, `src/ui/DropIcon.css`, `src/ui/DropIcon.test.tsx`, `src/ui/DispatchLockerPanel.tsx`, `src/ui/DispatchLockerPanel.css`, `src/ui/DispatchLockerPanel.test.tsx`, `src/ui/RevealCards.tsx`, `src/ui/RevealCards.css`, `src/ui/RevealCards.test.tsx`, `src/ui/qaState.ts`, `docs/INDEX.md`, and this spec.
- Drop icons wired by ID: `drop.silt_glass`, `drop.canal_spool`, `drop.drain_hook`, `drop.pebble_knot`, `drop.amber_loupe`, `drop.wick_trimmer`, `drop.match_tin`, and `drop.lantern_bead`.
- Blank-stubbed current canonical IDs: `drop.mossglass`, `drop.fern_tube`, `drop.graft_tube`, `drop.seed_pod`, `drop.pylon_mirror`, `drop.antenna_glass`, `drop.relay_coil`, `drop.signal_pip`, `drop.wrench_lens`, `drop.pipe_strap`, `drop.oil_cloth`, `drop.bolt_lanyard`, `drop.etched_glass`, `drop.hatch_wrench`, `drop.patina_coin`, and `drop.dust_vial`.
- Runtime mounts shipped: Dispatch Locker inventory cubbies, equipped pedestals, selected detail, and DropRevealCard hero art now use `DropIcon` for concrete drops. Empty equipped pedestal visuals remain in place for empty slots.
- Size contracts verified: top-bar resource glyphs are 18px, quickbar icons are 28px, locker/detail/pedestal drop icons are 96px, and reveal-card hero drop icons are 160px.
- Verification: targeted V11 suite passed (`src/ui/DropIcon.test.tsx`, `src/ui/DispatchLockerPanel.test.tsx`, `src/ui/RevealCards.test.tsx`, `src/App.test.tsx`; 4 files, 26 tests); full `npm.cmd run test` passed (78 files, 527 tests); `npm.cmd run build` passed.
- Browser smoke: `http://127.0.0.1:5173/?qaState=visual-reveal-cards` reported 4 `drop.lantern_bead` asset icon mounts, 2 `drop.mossglass` blank icon mounts, 3 hero drop icons, 2 locker-grid drop icons, 1 selected-detail drop icon, 1 notification toast, and zero console warnings/errors.
- Bundle result: CSS gzip moved from the V10 baseline 29.42 kB to 29.73 kB (+0.31 kB); main JS gzip moved from 210.73 kB to 211.10 kB (+0.37 kB). The existing eight raster PNGs add 77,055,693 bytes of uncompressed production assets in `dist/assets`, which is not code-bundle risk but is a real payload risk for the visual/perf lane.
- Known risks: the shipped raster icons are visually mounted but not web-optimized; V15 or a dedicated asset optimization pass should compress or resize them before EA. Missing route-set icons intentionally show blank-state slots until the icon lane backfills files.
- Recommended next slice: V12 Postcard art mounting.
