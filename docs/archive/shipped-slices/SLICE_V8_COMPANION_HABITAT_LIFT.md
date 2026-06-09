> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V8 - Companion Habitat Lift

**Status:** SHIPPED 2026-05-09. Spec committed first as `79ad157`; implementation verified against this contract.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `visuals/generated/claude-ai/companion_habitat_v1_raw.html`, `src/ui/CompanionHabitatPanel.tsx`, `src/sim/companionHabitat.ts`, `src/sim/companionPresentation.ts`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author and commit this spec first, then implement. No save schema changes. No sim math, balance, companion definitions, discovery tables, audio manifest, or new raster assets.

---

## Objective

Replace the 0.20 text-only Companion Habitat/Codex surface with a React runtime lift of flagship #5, `companion_habitat_v1_raw.html`.

The shipped panel must keep the existing companion habitat view model and actions, but render the flagship visual contract: framed habitat panel, interior glow, vine/glass/lantern chrome, three perch slots, codex grid, completion strip, slate bond line, and visual fallback silhouettes. The five alt-state contracts are required: `idle`, `feed`, `equip`, `new-arrival`, and `reduced-motion`.

---

## /goal directive

```
/goal Implement Slice V8 (Companion Habitat Lift) per docs/slices/SLICE_V8_COMPANION_HABITAT_LIFT.md. Commit the spec first. Port visuals/generated/claude-ai/companion_habitat_v1_raw.html into the live CompanionHabitatPanel, replacing the 0.20 text-only habitat/codex surface while preserving existing selection, displayed slot, clear slot, habitat filter, reveal acknowledge, and App reveal event behavior. Honor alt states idle/feed/equip/new-arrival/reduced-motion via explicit data attributes and CSS fallbacks. Keep this visual-only: no save schema bump, no sim math, no companion table changes, no audio manifest additions, no new assets. Verification: targeted CompanionHabitatPanel/App tests, full npm test, npm build, and browser smoke proving root/frame/perches/codex/completion/slate data-region contracts render with no console errors or React warnings.
```

---

## In Scope

1. Replace `CompanionHabitatPanel` markup/CSS with the flagship habitat structure.
2. Preserve existing actions: select companion, display selected/roster companion in a slot, clear slot, habitat filter, acknowledge one reveal, acknowledge all reveals, and companion reveal event emission.
3. Render three `data-region="perch"` slots with occupied and empty-perch visual states.
4. Render a flagship-style codex grid. Current 12 companion definitions bind to discovered/undiscovered cells; future cells may be visual-only unrevealed cells so the grid keeps the flagship rhythm without touching sim data.
5. Render completion tiers from the existing `view.codexTiers`.
6. Render slate bond/status copy from the existing selected/displayed/reveal state.
7. Preserve V7 `CompanionRevealCard` for new arrivals inside the habitat surface.
8. Ship explicit reduced-motion fallback for perch warmth, lantern pulse, rain drops, codex transitions, and card/reveal motion.

## Out of Scope

- New companion sprites, icons, raster art, image generation, or external asset requests.
- Companion feed/equip gameplay systems beyond visual alt-state mapping to existing selected/displayed state.
- Save schema changes, localStorage additions, sim changes, balance changes, companion definitions, discovery weights, or audio manifest changes.
- Redesigning the Greenhouse host panel, hub routing, or App shell.
- V10 sister-chain scenelet, V11 drop icon mounting, or V12 postcards.

---

## Sub-Tasks

### S1. Spec and Source Lock

**Spec:** Commit this spec before implementation and use `companion_habitat_v1_raw.html` as the visual source.

**Acceptance criteria:**
- [x] `docs/slices/SLICE_V8_COMPANION_HABITAT_LIFT.md` is committed before code changes.
- [x] `docs/INDEX.md` lists V8 as the active visual codex slice.
- [x] The flagship raw HTML is not regenerated, simplified into generic cards, or replaced with a new design.

### S2. Habitat Frame and Alt-State Contract

**Spec:** Render the flagship habitat shell and expose the five alt states.

**Acceptance criteria:**
- [x] Root uses `className="habitat-panel"` with `data-region="root"` and `aria-label="Companion Habitat"`.
- [x] Root exposes `data-habitat-state="idle|feed|equip|new-arrival|reduced-motion"`.
- [x] `data-region="frame"` renders decorative vine/glass/lantern chrome.
- [x] Locked state still renders the visual habitat shell and no longer shows `TEXT-ONLY SURFACE`.
- [x] Reduced-motion mode disables nonessential animation through explicit class/attribute and media query fallback.

### S3. Perch Row

**Spec:** Bind the three displayed companion slots into the flagship perch row.

**Acceptance criteria:**
- [x] `data-region="perch-row"` renders exactly three `data-region="perch"` nodes.
- [x] Each perch exposes one-based `data-slot` and `data-occupied`.
- [x] Occupied perches bind companion name, modifier, bond level, selected/displayed state, and a CSS/SVG silhouette fallback.
- [x] Empty perches render the empty-perch alt-state with no-resident copy and a valid Display selected action when a selected companion exists.
- [x] Clear slot behavior remains wired for occupied perches.

### S4. Codex Grid and Selection

**Spec:** Replace text-only codex cards with the flagship codex grid.

**Acceptance criteria:**
- [x] `data-region="codex-grid"` and `data-region="capacity-readout"` render.
- [x] Desktop grid renders 30 `data-region="codex-cell"` buttons/cells to preserve flagship rhythm.
- [x] Runtime companion definitions occupy the first current-definition cells and expose `data-def-id`, `data-discovered`, and `data-cell-index`.
- [x] Discovered cells bind name, habitat, bond/detail copy, and select the companion when clicked.
- [x] Undiscovered/future cells render generic silhouette/question-mark visual fallback and do not invent new companion definitions.
- [x] Habitat filter controls still work and do not rewrite sim state beyond the existing UI selection helper.

### S5. Completion Strip, Slate Line, and Reveals

**Spec:** Preserve companion progression and reveal behavior inside the visual shell.

**Acceptance criteria:**
- [x] `data-region="completion-strip"` renders `view.codexTiers` as `data-region="completion-tier"` rows.
- [x] Each tier exposes `data-tier`, `data-reached`, wax seal, fill line, label, and flavor copy.
- [x] `data-region="slate-bond"` renders a current state line for selected/displayed/new-arrival/empty states.
- [x] V7 `CompanionRevealCard` remains mounted for reveal queue items.
- [x] `Seen` and `Mark all seen` still call the existing handlers.
- [x] `onCompanionRevealEvent` still fires once for the first unacknowledged companion.

### S6. Verification and Self-Evaluation

**Spec:** Add focused tests, run the full suite/build, and perform browser boot smoke.

**Acceptance criteria:**
- [x] Targeted V8 tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Dev boot at `http://127.0.0.1:5173/` can open the live habitat and shows root/frame/perches/codex/completion/slate with no console errors or React warnings.
- [x] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

---

## Forbidden Stops

- "The panel was already functional." No. V8 replaces the text-only surface with the flagship visual habitat.
- "Feed/equip systems do not exist." No. Honor those as visual alt states mapped from existing selected/displayed state; do not add gameplay.
- "Companion sprites are missing." No. Use CSS/SVG/initial fallback silhouettes now; the sprite lane backfills later.
- "The codex only has 12 definitions." No. Bind the 12 real definitions and use visual-only unrevealed future cells to preserve the flagship grid without sim changes.
- "The raw HTML is static." No. Port the structure/CSS into dynamic React.
- "Reduced motion can wait." No. Ship explicit fallbacks in this slice.
- "A save field would make this cleaner." No. No save schema bump and no new persistence.

---

## Verification Rigor

Run in order:

1. Targeted `CompanionHabitatPanel` and App reveal tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser, opening the live Companion Habitat and checking DOM contract plus console logs.

Baseline before V8 edits: V7 final verification passed targeted tests, full suite, build, and live reveal-card browser smoke on 2026-05-09. Unrelated working-tree dirt remained in `visuals/generated/drops/lantern_bead.png` plus an untracked `docs/research/content_density_audit/` directory; preserve both unless explicitly asked.

---

## Self-Evaluation Report Requirement

Before declaring V8 done, report:

- Files changed.
- Components/artifacts lifted.
- Perch, codex, completion strip, slate, reveal, and alt-state behavior.
- Reduced-motion coverage.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.

---

## Self-Evaluation - 2026-05-09

**Files changed:** `src/ui/CompanionHabitatPanel.tsx`, `src/ui/CompanionHabitatPanel.css`, `src/ui/CompanionHabitatPanel.test.tsx`, `src/sim/companionPolishGuardrails.test.ts`, `src/ui/qaState.ts`, `docs/slices/SLICE_V8_COMPANION_HABITAT_LIFT.md`, `docs/INDEX.md`.

**Components/artifacts lifted:** `CompanionHabitatPanel` now ports the flagship habitat contract into live React markup: `habitat-panel`, interior glow, decorative frame, vine/glass/lantern chrome, three perches, 30-cell codex grid, completion strip, slate bond line, selected detail drawer, and V7 reveal cards for new arrivals.

**Behavior shipped:** Existing companion selection, display selected, clear slot, habitat filter, acknowledge-one, acknowledge-all, and reveal-event callbacks remain wired. The root exposes `data-habitat-state="idle|feed|equip|new-arrival|reduced-motion"` from existing view state only. Locked state renders the visual shell and no longer shows `TEXT-ONLY SURFACE`. No save schema, sim math, companion tables, audio manifest, or raster assets changed.

**Reduced motion:** Explicit `.reduced-motion` plus `prefers-reduced-motion: reduce` disable perch warmth drift, bulb pulse, rain drop animation, transitions, and reveal motion. Browser smoke observed the reduced-motion root path live because the local setting was enabled.

**Commands run:**
- `npm.cmd run test -- src/ui/CompanionHabitatPanel.test.tsx src/sim/companionPolishGuardrails.test.ts src/App.test.tsx` - passed, 3 files / 21 tests.
- `npm.cmd run build` - passed. Gzip output: CSS 25.10 kB, main JS 205.53 kB, Phaser chunk 354.97 kB. Delta versus V7 build is about +4.02 kB gzip across CSS + main JS.
- `npm.cmd run test` - passed, 76 files / 520 tests.
- Browser smoke at `http://127.0.0.1:5173/?qaState=visual-companion-habitat` - passed. DOM counts: root 1, frame 1, perches 3, occupied perches 1, codex cells 30, completion tiers 4, slate 1, companion reveal cards 2, `TEXT-ONLY SURFACE` 0. Console warning/error log count: 0.

**Known risks / limitations:** Companion sprites remain CSS/SVG/initial fallback silhouettes until the sprite lane lands. The 30-cell codex preserves flagship rhythm with 12 real runtime definitions and 18 visual-only future cells; no new companion definitions were introduced.

**Recommended next slice:** V9 Atlas Evidence Ledger lift. Author `docs/slices/SLICE_V9_ATLAS_EVIDENCE_LEDGER_LIFT.md` first from `visuals/generated/claude-ai/atlas_evidence_ledger_v1_raw.html`.
