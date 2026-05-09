# Slice V8 - Companion Habitat Lift

**Status:** ACTIVE 2026-05-09. Spec to be committed before implementation.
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
- [ ] `docs/slices/SLICE_V8_COMPANION_HABITAT_LIFT.md` is committed before code changes.
- [ ] `docs/INDEX.md` lists V8 as the active visual codex slice.
- [ ] The flagship raw HTML is not regenerated, simplified into generic cards, or replaced with a new design.

### S2. Habitat Frame and Alt-State Contract

**Spec:** Render the flagship habitat shell and expose the five alt states.

**Acceptance criteria:**
- [ ] Root uses `className="habitat-panel"` with `data-region="root"` and `aria-label="Companion Habitat"`.
- [ ] Root exposes `data-habitat-state="idle|feed|equip|new-arrival|reduced-motion"`.
- [ ] `data-region="frame"` renders decorative vine/glass/lantern chrome.
- [ ] Locked state still renders the visual habitat shell and no longer shows `TEXT-ONLY SURFACE`.
- [ ] Reduced-motion mode disables nonessential animation through explicit class/attribute and media query fallback.

### S3. Perch Row

**Spec:** Bind the three displayed companion slots into the flagship perch row.

**Acceptance criteria:**
- [ ] `data-region="perch-row"` renders exactly three `data-region="perch"` nodes.
- [ ] Each perch exposes one-based `data-slot` and `data-occupied`.
- [ ] Occupied perches bind companion name, modifier, bond level, selected/displayed state, and a CSS/SVG silhouette fallback.
- [ ] Empty perches render the empty-perch alt-state with no-resident copy and a valid Display selected action when a selected companion exists.
- [ ] Clear slot behavior remains wired for occupied perches.

### S4. Codex Grid and Selection

**Spec:** Replace text-only codex cards with the flagship codex grid.

**Acceptance criteria:**
- [ ] `data-region="codex-grid"` and `data-region="capacity-readout"` render.
- [ ] Desktop grid renders 30 `data-region="codex-cell"` buttons/cells to preserve flagship rhythm.
- [ ] Runtime companion definitions occupy the first current-definition cells and expose `data-def-id`, `data-discovered`, and `data-cell-index`.
- [ ] Discovered cells bind name, habitat, bond/detail copy, and select the companion when clicked.
- [ ] Undiscovered/future cells render generic silhouette/question-mark visual fallback and do not invent new companion definitions.
- [ ] Habitat filter controls still work and do not rewrite sim state beyond the existing UI selection helper.

### S5. Completion Strip, Slate Line, and Reveals

**Spec:** Preserve companion progression and reveal behavior inside the visual shell.

**Acceptance criteria:**
- [ ] `data-region="completion-strip"` renders `view.codexTiers` as `data-region="completion-tier"` rows.
- [ ] Each tier exposes `data-tier`, `data-reached`, wax seal, fill line, label, and flavor copy.
- [ ] `data-region="slate-bond"` renders a current state line for selected/displayed/new-arrival/empty states.
- [ ] V7 `CompanionRevealCard` remains mounted for reveal queue items.
- [ ] `Seen` and `Mark all seen` still call the existing handlers.
- [ ] `onCompanionRevealEvent` still fires once for the first unacknowledged companion.

### S6. Verification and Self-Evaluation

**Spec:** Add focused tests, run the full suite/build, and perform browser boot smoke.

**Acceptance criteria:**
- [ ] Targeted V8 tests pass.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] Dev boot at `http://127.0.0.1:5173/` can open the live habitat and shows root/frame/perches/codex/completion/slate with no console errors or React warnings.
- [ ] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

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
