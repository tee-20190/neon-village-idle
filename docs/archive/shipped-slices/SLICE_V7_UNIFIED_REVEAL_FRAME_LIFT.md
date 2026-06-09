> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V7 - Unified Reveal Frame Lift

**Status:** SHIPPED 2026-05-09. Spec committed first as `c7ac818`; implementation verified against this contract.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/archive/prompts/unified_reveal_frame_styleboard_v1_CLAUDE_DESIGN_PROMPT.md`, `visuals/generated/claude-ai/unified_reveal_frame_styleboard_v1_raw.html`, `src/App.tsx`, `src/ui/DispatchLockerPanel.tsx`, `src/ui/CompanionHabitatPanel.tsx`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author and commit this spec first, then implement. No save schema changes. No sim math, balance, drop/companion tables, audio manifest, or new visual assets.

---

## Objective

Lift flagship #7, `unified_reveal_frame_styleboard_v1_raw.html`, into reusable reveal chrome for the live game.

The shipped surface must provide:

1. `<RarityFrame tier>` with five cumulative tiers: `common`, `uncommon`, `rare`, `epic`, `legendary`.
2. `<DropRevealCard>` consuming the existing `DispatchLockerItem` view model.
3. `<CompanionRevealCard>` consuming the existing `CompanionHabitatItem` view model.
4. Live App reveal event card mounts for `handleDropRevealEvent` and `handleCompanionRevealEvent`, in addition to the V1 toast path.

Audio cues stay silent until `sfx_drop_reveal` and `sfx_companion_reveal` ship. Do not add placeholder cue IDs.

---

## /goal directive

```
/goal Implement Slice V7 (Unified Reveal Frame Lift) per docs/slices/SLICE_V7_UNIFIED_REVEAL_FRAME_LIFT.md. Commit the spec first. Extract the cumulative five-tier RarityFrame plus DropRevealCard and CompanionRevealCard from visuals/generated/claude-ai/unified_reveal_frame_styleboard_v1_raw.html. Wire existing drop/companion reveal events in src/App.tsx so a toast and reveal card mount both appear. Replace the text-only reveal cards inside DispatchLockerPanel and CompanionHabitatPanel with the lifted components while preserving Seen / Mark all seen / equip / select behavior. Keep the slice visual-only: no save schema bump, no sim math, no audio manifest additions, no new assets. Verification: targeted component/App tests, full npm test, npm build, and browser smoke proving the reveal frame/card DOM contracts render with no console errors or React warnings.
```

---

## In Scope

1. Add reusable reveal chrome components and CSS derived from the flagship styleboard.
2. Preserve artifact data contracts: `data-region="reveal-card"`, `data-card-type`, `data-card-rarity`, `data-region="card-icon"`, `card-name`, `card-meta`, `card-origin`, `card-flavor`, and conditional `set-badge`.
3. Replace Dispatch Locker reveal queue cards with `<DropRevealCard>`.
4. Replace Companion Habitat reveal queue cards with `<CompanionRevealCard>`.
5. Extend App reveal event handling so each new reveal mounts a card stack plus existing toast.
6. Ship reduced-motion fallback for panel fade, amber pulse, wax seal, and card entry motion.
7. Add focused tests for frame escalation, drop reveal card, companion reveal card, panel replacement, and App event mount.

## Out of Scope

- New drop icons, companion sprites, raster art, or image generation.
- V11 drop icon mounting or size pass.
- New pending-reveal save state or tap-to-reveal flow.
- Audio master generation or audio manifest additions.
- Save schema changes or changes to `src/sim/*.ts`.
- Redesigning the Dispatch Locker, Companion Habitat, or App shell around the cards.

---

## Sub-Tasks

### S1. Spec and Source Lock

**Spec:** Commit this spec before implementation and use `unified_reveal_frame_styleboard_v1_raw.html` as the visual source.

**Acceptance criteria:**
- [x] This spec is committed before code changes.
- [x] `docs/INDEX.md` lists V7 as the active visual codex slice.
- [x] The flagship raw HTML is not regenerated, simplified, or replaced with a generic card design.

### S2. RarityFrame Primitive

**Spec:** Extract the five cumulative rarity frame primitives from row 3 of the flagship.

**Acceptance criteria:**
- [x] `RarityFrame` accepts `tier="common|uncommon|rare|epic|legendary"`.
- [x] Root exposes `data-card-rarity` and preserves the exact tier names.
- [x] Common renders outer stroke only.
- [x] Uncommon adds the inner mint hairline.
- [x] Rare adds the amber pinpoint.
- [x] Epic adds the violet outer ring.
- [x] Legendary adds the strong inner border and amber wax seal.
- [x] Tests prove the escalation is cumulative and does not rename tiers.

### S3. DropRevealCard

**Spec:** Replace drop reveal placeholder cards with the lifted drop reveal card.

**Acceptance criteria:**
- [x] `DropRevealCard` renders `data-region="reveal-card"` and `data-card-type="drop"`.
- [x] Card rarity uses `DropInstance.rolledRarity`.
- [x] Card content binds name, slot, modifier, origin route, flavor, and set membership from the existing view model.
- [x] Set membership renders a `data-region="set-badge"` badge only when the drop belongs to a set.
- [x] Dispatch Locker reveal queue uses `DropRevealCard` and keeps `Seen` / `Mark all seen` handlers.
- [x] No missing drop icon asset can block the card; CSS/SVG slot silhouettes are valid fallbacks until V11.

### S4. CompanionRevealCard

**Spec:** Replace companion reveal placeholder cards with the lifted companion reveal card.

**Acceptance criteria:**
- [x] `CompanionRevealCard` renders `data-region="reveal-card"` and `data-card-type="companion"`.
- [x] Card content binds name, affinity/family tag, habitat hint, bond/modifier readout, and flavor from the existing view model.
- [x] Companion frame tier is a visual-only derived tier from existing definition data; no companion rarity field is added to sim or save state.
- [x] Companion Habitat reveal queue uses `CompanionRevealCard` and keeps `Seen` / `Mark all seen` handlers.
- [x] No missing companion sprite asset can block the card; CSS/SVG/initial fallback is valid until the sprite lane lands.

### S5. App Event Card Mount

**Spec:** Existing App reveal event callbacks mount both V1 toasts and V7 reveal cards.

**Acceptance criteria:**
- [x] `handleDropRevealEvent` still pushes the drop toast and also mounts a drop reveal card.
- [x] `handleCompanionRevealEvent` still pushes the companion toast and also mounts a companion reveal card.
- [x] Reveal cards can be dismissed/acknowledged without breaking the underlying panel queues.
- [x] The card stack is capped so repeated reveals cannot flood the shell.
- [x] Audio remains silent for absent reveal cues and no audio manifest entries are added.

### S6. Reduced Motion

**Spec:** Preserve the flagship motion vocabulary while providing explicit reduced-motion fallbacks.

**Acceptance criteria:**
- [x] Normal mode keeps amber pinpoint/wax pulse and card entry motion.
- [x] Explicit reduced-motion prop disables nonessential animation and transform motion.
- [x] `prefers-reduced-motion: reduce` also disables nonessential animation.
- [x] Tests assert reduced-motion markers/classes render for the frame/cards.

### S7. Verification and Self-Evaluation

**Spec:** Verify the component contract, app mount path, build, and live browser surface.

**Acceptance criteria:**
- [x] Targeted V7 tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Dev boot at `http://127.0.0.1:5173/` can open a live reveal-card surface and shows reveal-card/frame data contracts with no console errors or React warnings.
- [x] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

---

## Forbidden Stops

- "The styleboard is static HTML." No. Port the CSS/DOM/SVG structure into reusable React.
- "Companions do not have rarity." No. Derive a visual-only frame tier from existing definition data without touching sim/save schema.
- "Drop icons or companion sprites are missing." No. Use CSS/SVG/initial fallbacks now; V11 and the sprite lane backfill later.
- "A new pending-reveal state would be cleaner." No. V7 is visual-only and consumes existing reveal queues/events.
- "Audio cue IDs are absent." No. Keep card/toast visual paths live and audio silent.
- "Reduced motion can wait." No. Ship explicit reduced-motion fallback in this slice.

---

## Verification Rigor

Run in order:

1. Targeted V7 component/App tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser, checking live DOM contract and console logs.

Baseline before V7 edits: V6 final verification passed targeted tests, full suite, build, and live browser smoke on 2026-05-09. Unrelated working-tree dirt remained in `visuals/generated/drops/lantern_bead.png` plus an untracked `docs/research/content_density_audit/` directory; preserve both unless explicitly asked.

---

## Self-Evaluation Report Requirement

Before declaring V7 done, report:

- Files changed.
- Components lifted.
- Drop and companion reveal behavior.
- App event card mount behavior.
- Reduced-motion coverage.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.

---

## Self-Evaluation - 2026-05-09

**Files changed:** `src/ui/RarityFrame.tsx`, `src/ui/RarityFrame.css`, `src/ui/RevealCards.tsx`, `src/ui/RevealCards.css`, `src/ui/RevealCards.test.tsx`, `src/ui/DispatchLockerPanel.tsx`, `src/ui/DispatchLockerPanel.test.tsx`, `src/ui/CompanionHabitatPanel.tsx`, `src/ui/CompanionHabitatPanel.test.tsx`, `src/App.tsx`, `src/App.test.tsx`, `src/ui/qaState.ts`, `docs/slices/SLICE_V7_UNIFIED_REVEAL_FRAME_LIFT.md`, `docs/INDEX.md`.

**Components lifted:** `RarityFrame`, `DropRevealCard`, and `CompanionRevealCard` now carry the flagship reveal frame vocabulary, cumulative tier markers, card data contracts, reduced-motion markers, and CSS/SVG fallbacks for missing raster assets.

**Behavior shipped:** Dispatch Locker and Companion Habitat reveal queues now render V7 cards while preserving Seen / Mark all seen / equip / select handlers. App-level drop and companion reveal events now push the V1 toast and mount a capped V7 reveal-card stack. No save schema, sim math, balance tables, audio manifest, or new raster assets changed.

**Reduced motion:** `reducedMotion` props and `prefers-reduced-motion: reduce` disable card entry transforms and nonessential pinpoint/wax animation. Tests assert the reduced-motion marker path, and browser smoke observed the live reduced-motion card contract.

**Verification:**
- `npm.cmd run test -- src/ui/RevealCards.test.tsx src/ui/DispatchLockerPanel.test.tsx src/ui/CompanionHabitatPanel.test.tsx src/App.test.tsx` - passed, 4 files / 25 tests.
- `npm.cmd run test` - passed, 76 files / 520 tests, rerun after the TypeScript build fix.
- `npm.cmd run build` - passed. Gzip output: CSS 23.39 kB, main JS 203.22 kB, Phaser chunk 354.97 kB. Delta versus V6 build is about +2.78 kB gzip across CSS + main JS.
- Browser smoke: `http://127.0.0.1:5173/?qaState=visual-reveal-cards` rendered 2 reveal cards (1 global stack, 1 panel queue), 2 legendary drop frames, 1 drop toast, and returned no console errors or warnings. Reveal-card surface was visible after about 2.2s including navigation.

**Known risks / limitations:** Drop art and companion sprites still use CSS/SVG fallback silhouettes until V11 and the sprite lane. The App overlay auto-dismisses after the configured toast-like window while the panel reveal queue remains authoritative.

**Recommended next slice:** V8 Companion Habitat lift from flagship #5.
