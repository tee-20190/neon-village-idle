> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.6.5 — Strip-layout legibility & onboarding polish

This is a polish slice between 0.6 (Watershed) and the continuation of 0.7 (World reactivity). It does not add content. It fixes blockers found in a full playthrough audit on `main` at commit `9ec8df8`. The purpose is to make the village surface — which is the marketing surface per `docs/PHASE_1_PLAN.md:122` — actually readable at the shipping companion-strip aspect ratio (463×260 canvas display) before more visual reactions land on top of it.

Target effort: **0.25 AI-multiplied weeks**. One bundled PR. No new content, no new resource IDs, no new prestige layer.

---

## 0. Context the audit established

- Companion-strip layout is the locked shape (`docs/PHASE_1_PLAN.md`, fork-A pivot 2026-05-05). The shell renders the canvas at `463 × 260` CSS pixels.
- Phaser is configured at `width: 960, height: 540` with `Phaser.Scale.FIT` in `src/village/PhaserVillage.tsx:33-51`. That gives a **0.4823 display-to-buffer scale**.
- All in-canvas text in `src/village/VillageScene.ts` uses 9–14px font sizes. At 0.4823 scale, those become 4.3–6.7px on screen — **illegible**. Every diegetic label (Miri's name, the WASD prompt, the NPC bubble, the scene chrome text) is squiggle.
- The walking layer (player avatar + WASD + nearest-building prompt) exists in code but is unusable at strip scale: avatar is too small to see, and synthetic keyboard events do not reach Phaser because the React shell never focuses the canvas. The Quickbar already covers the same intent.
- Onboarding step advances when a building **panel mounts**, not when the player completes the meaningful action. Opening Glowhouse advances "Visit the Solder Nook" before any biomass is pressed.
- The Lantern Gate timer renders `1:45 / 1:50` (remaining/total) next to a progress bar that's ~4% filled, and inside the panel the same value appears as `5k / 110k` (raw ms). Two formats, both misleading.
- The 7-resource strip clips at the right edge on a 463px viewport; Blueprints and Route Memory are hidden behind the cut.
- The Project Board "1" badge does not clear when the player opens the Board panel.
- The "New" button in the top cluster reads as "New Game" to first-time players. The confirmation modal protects against the misclick, but the framing invites it.
- Slice A (`9fc0a79`, `9ec8df8`) shipped manifest PNG loading for skylight lighting and the three watershed seals. The codex completion audit noted live-flow visual confirmation was deferred. With the current canvas scale, even a successful render is unreadable. This slice unblocks that confirmation.

---

## 1. P0 — Canvas legibility

**Goal:** every diegetic label in the village scene is readable at the shipping `463 × 260` canvas display without the player zooming.

**Approach (preferred):** drop the Phaser internal resolution to match the strip aspect ratio, then let `image-rendering: pixelated` upscale on hi-DPI displays. Do not 2× the font sizes — that fixes text but leaves world geometry mid-scaled.

- Change `src/village/PhaserVillage.tsx:36-37` from `width: 960, height: 540` to `width: 480, height: 270`. This is half the current buffer in each axis, exact 1:1 with the strip's CSS pixels at the canonical 463×260 layout (the small letterbox at 463 vs 480 is acceptable under `Phaser.Scale.FIT`).
- In `src/village/VillageScene.ts`, every absolute coordinate that positions a sprite, text, or graphic in the 960×540 space must be halved. This is a mechanical pass — search for hard-coded x/y in the 100–960, 100–540 ranges and divide by 2.
  - Building positions in `BUILDING_SPRITES` placement.
  - NPC anchor `(566, 358)` → `(283, 179)`.
  - Miri label `(566, 381)` → `(283, 190)`.
  - NPC bubble `(590, 334)` → `(295, 167)`.
  - Prompt `(780, 502)` → `(390, 251)`.
  - Window decoration coords inside `createBuildingSprite`-style loops.
  - Distance thresholds (`<128`, `<76`) → halve to `<64`, `<38`.
- Halve every font size in `VillageScene.ts`: 14→8, 13→7, 12→7, 11→6, 10→6, 9→5. **Wait — that's worse, not better.** Instead, leave font sizes at current values (9–14px) and rely on the resolution drop. At 480×270 buffer rendered into 463×260 CSS, each canvas pixel ≈ one CSS pixel, so 12px in the canvas reads as 12px on screen.
- Verify by reading from `getBoundingClientRect`: after the change, `clientWidth / canvas.width` should be ≈ 0.96, not 0.48.
- Do **not** change `pixelArt: true` or the `image-rendering: pixelated` CSS — those are correct for the locked style.
- Sanity-check sprite art: building PNGs in `visuals/generated/buildings/sprites/` were authored at the 960×540 layout's intended display size. Verify they still read at the new placement; if a sprite looks oversized after halving its anchor coords, leave the sprite at native pixel size — pixel art is meant to render 1:1, not scale. The sprite's `setOrigin` and `setDisplaySize` calls (if any) need a pass; do not introduce non-integer scale factors.

**Acceptance:**
- Manual: take a `preview_screenshot` at 463×819 viewport. Crop to the canvas region. Every text label is legible without zooming. Miri's name reads "Miri", the WASD prompt is readable, scene labels (e.g. "Lantern Gate") are recognizable English.
- Automated: add a test in `src/village/VillageScene.test.ts` (create if absent) that constructs the scene against a Phaser headless harness and asserts that the player's spawn coords and NPC anchor are within the 480×270 buffer, not 960×540.
- Regression: the existing `VillageVisualReactionController` tests must still pass. The seal positions in `src/phaser/village/VillageVisualReactionController.test.ts:201` will need their expected coordinates updated to the halved values (438→219, 480→240, 522→261, 396→198) **only if those tests assert exact coords**. If they assert relative-to-scene-bounds, no change.

---

## 2. P0 — Strip mode disables the walking layer

**Goal:** the walking layer (player avatar, WASD movement, "press E to talk", nearest-building proximity prompt) does not run when the canvas is at strip dimensions. Quickbar is the only navigation surface in strip mode.

- Add a `mode` prop to `<PhaserVillage>` in `src/village/PhaserVillage.tsx`: `mode?: "strip" | "expanded"`. Default `"strip"`.
- Pass it from `src/App.tsx:153` based on whether the canvas is at strip dimensions. For now, hard-wire `mode="strip"` — the expanded mode is a future slice.
- In `src/village/VillageScene.ts`, gate the following on `mode === "expanded"`:
  - Player sprite creation (`createPlayer`).
  - WASD/cursor key registration in `create`.
  - The interaction prompt text at `(780, 502)` and its `update`.
  - Nearest-building/NPC proximity logic in `updateInteractionPrompt`.
  - The on-canvas `talkToNpc` click hit zone (in strip mode, Miri is reached only via a future Quickbar entry — out of scope for this slice).
- Do **not** delete the walking-layer code. Wrap it in `if (this.mode === "expanded")` so a future "expanded window" mode can re-enable it without restoring deleted logic.
- Strip mode still renders: building sprites, ambient rain, lighting reactions, watershed seals, NPC sprite (without proximity logic), Miri label, and the village feed/scene-decoration text.

**Acceptance:**
- Manual: in strip mode, no avatar visible, no WASD prompt, no "press E" hint. The scene reads as a still-life that reacts to game state, not a controllable level.
- Test: `VillageScene.test.ts` covers both modes, asserts `scene.player` is undefined when `mode === "strip"` and defined when `mode === "expanded"`.

---

## 3. P1 — Onboarding advances on action, not on panel mount

**Goal:** the next-step copy in the objective strip only advances when the player has performed the meaningful action the step describes, not when they tap "Open <Building>".

- Audit `src/sim/objectives.ts` (and any `runObjective` derivation) for steps that key on `building.visited` or panel-mount equivalents. Replace each with the action-driven predicate:
  - "Visit the Glowhouse" → first manual `pressBiomass` call (or first `Grow` button click that successfully ticks production).
  - "Visit the Solder Nook" → first successful `pressPart` call.
  - "Visit the Lantern Gate" → first successful `dispatchExpedition` call.
  - "Visit the Project Board" → first `completeProject` call OR remains panel-mount only if there is no prior action gating it (it is the *result* surface).
- The Quickbar entry should still light up when the building is *unlocked* (not when the step completes) — that's a separate visual state.
- Update `src/sim/objectives.test.ts` to cover: step does NOT advance on panel open; step DOES advance on the first qualifying action. Old saves where `building.visited === true` but no qualifying action was recorded should grandfather to "step complete" — do not regress players already past the step. Implement this via a one-shot migration in `normalizeGameStateForVersion` that promotes legacy `visited` flags to a new `firstActionAt` timestamp on save load.
- Bump `SAVE_VERSION` in `src/sim/saveVersion.ts` and add the migration.

**Acceptance:**
- Fresh New game → open Glowhouse → close without pressing → objective strip still says "Visit the Glowhouse." Press Grow once → strip advances.
- Old save (version N-1) with `building.greenhouse.visited === true` loads onto current step or later. No regression.

---

## 4. P1 — Expedition timer direction & format

**Goal:** one timer format, unambiguous direction, consistent between the objective strip and the building panel.

- Define a single helper `formatExpeditionProgress({ remainingMs, durationMs })` in `src/ui/format.ts` that returns:
  - `progressFraction`: number in `[0, 1]`, equal to `(durationMs - remainingMs) / durationMs`.
  - `remainingLabel`: string like `"1:24"` (MM:SS), always remaining-time-only, never `X / Y`.
  - `etaLabel`: optional, like `"returns at 03:42"` for clock-time displays.
- In `src/ui/StatusDock.tsx` (or wherever the objective-strip progress bar is rendered) use `progressFraction` for the bar and `remainingLabel` next to it. Drop the `1:45 / 1:50` style entirely.
- In `src/ui/ExpeditionPanel.tsx`, replace the raw `5k / 110k` ms render with `remainingLabel`. Show duration only as a static "Total: 1:50" label below if needed.
- Add tests in `src/ui/format.test.ts` covering: at start (`remaining === duration`) returns 0% and full remaining; at end returns 100% and `0:00`; mid-flight matches expected fraction.
- Visual regression: progress bar grows left-to-right as the timer ticks down. Currently it shrinks (or appears empty) because the source value is "remaining" being plugged into an "elapsed" bar.

**Acceptance:**
- Dispatch Market Alley Ruins, take a screenshot at ~50% through. Bar shows ~50% filled. Label reads "0:55" (or similar). No `X / Y` syntax anywhere.

---

## 5. P1 — Resource strip horizontal handling

**Goal:** all 7 resources are reachable on a 463px-wide viewport without invisible clipping.

- In `src/ui/ResourceStrip.tsx`, change the strip from a flex-no-wrap row that clips, to one of:
  - **Option A (preferred for strip mode):** horizontal scroll with snap and a right-edge fade gradient indicating overflow.
  - **Option B:** wrap to two rows when `< 600px` viewport.
- Add `aria-label` and `tabindex` so keyboard/scroll-wheel/swipe all work.
- Each resource cell shows: icon, label (truncated to 1 line, no clipping), value formatted via existing `formatResourceAmount`.
- Right-edge fade: a `linear-gradient(to left, var(--bg) 0, transparent 24px)` overlay on the rightmost 24px when content overflows (use `overflow: scroll; mask-image` or a sibling absolutely-positioned element).
- Test that all 7 resources render in DOM regardless of viewport width.

**Acceptance:**
- Manual: at 463×819, scroll the resource strip right; Route Data, Blueprints, Route Memory are reachable. A subtle right-fade communicates the overflow.
- Test: Vitest snapshot of the strip at 463px viewport contains all 7 resource labels.

---

## 6. P1 — Notification badge clears on view

**Goal:** the "1" badge on a Quickbar entry clears the moment the player opens that panel.

- Find the badge data source (likely `runObjective.targetPanel` or a `notifications` filter in `gameController.ts`).
- When `setActivePanel(panelId)` fires, dispatch a `markPanelViewed(panelId)` action that clears any badge keyed to that panel for the current run.
- Persist the cleared state on the save (so reload doesn't bring the badge back) until a new event re-triggers it.
- Add a test in `src/ui/gameController.test.ts`: spawn a state with a pending Project Board badge, call `openPanel("project_board")`, assert badge count goes to 0.

**Acceptance:**
- Manual: build Skylights → orange "1" appears on Board → click Board → badge disappears immediately. Close & reopen Board — badge stays cleared until the next project-ready event.

---

## 7. P2 — Top-cluster button cleanup ("New" footgun)

**Goal:** Save / Load are equally weighted; "New" lives behind a settings/affordance and is visually marked destructive.

- In `src/App.tsx:165-169`, replace the inline `<button onClick={() => setNewGameConfirmOpen(true)}>New</button>` with a small gear/menu button that opens a popover containing "New game (resets local save)" styled with a destructive accent (`rgba(255,140,140,0.X)` matching existing palette).
- Keep the existing modal confirmation flow (`src/ui/NewGameConfirm.tsx` or equivalent) untouched — it's already good.
- Save and Load remain top-level buttons; they're non-destructive.
- No new copy strings beyond a one-line settings label.

**Acceptance:**
- Top cluster shows: `Save | Load | ⚙` (or a labelled "Menu"). New game lives in the popover. Visual weight matches non-destructive vs destructive distinction.

---

## 8. P2 — Duplicate "Next Commons Step" callouts

**Goal:** the next-step callout appears in exactly one place per screen — the top objective strip.

- In every building panel component (`GlowhousePanel.tsx`, `SolderNookPanel.tsx`, `LanternGatePanel.tsx`, `ProjectBoardPanel.tsx`), remove the inner green `NEXT COMMONS STEP` block. The objective strip above the canvas already shows it.
- If a panel needs to highlight *which* of its sub-elements is the next-step target (e.g., the specific project on the board), keep a subtle inline pip/border on that element only — not a full repeated copy block.
- Audit `src/ui/ObjectiveStrip.tsx` to ensure it renders even when a building panel is open (it should, but double-check the `position: sticky` or layout doesn't get covered).

**Acceptance:**
- Open any building panel — green next-step callout appears only at the top, not duplicated inside.

---

## 9. P2 — Offline catchup "while you were away" report

**Goal:** when the player returns after time away, they see a one-screen summary of what changed instead of silently-clamped numbers.

- After `applyOfflineProgress` runs in `src/sim/save.ts:131`, compute a delta: `{ biomassGained, expeditionsCompleted, projectsBecameAffordable, resourcesCappedTo }`.
- Surface the delta as a dismissible toast or modal on first render after load. Use existing `notifications` queue if appropriate.
- Copy direction: `"While you were away (1h 4m): +1 expedition returned, +12k biomass (capped at 87k)."` Include the cap fact when relevant — finite-cap is the design (`PHASE_1_PLAN.md:39`) and players need to learn it.
- Out of scope: changing the cap value, changing the offline expedition completion rule (still single-shot — that's a separate balance discussion).
- Test: backdate `lastSavedAt` by 1h with an active expedition; on load, the delta object reports `expeditionsCompleted === 1` and a non-zero `biomassGained`.

**Acceptance:**
- Manual: backdate save 30+ minutes, reload, see the summary. Dismiss it. Reload again — does not re-show.

---

## 10. P3 — Cosmetic cleanups

These are small, batch them into the same PR if cheap, otherwise defer.

- The green "Next commons step" pip stacking inside Project Board cards (separate from §8) — collapse to a single pip per card.
- Map fast-access panel: it currently lists buildings already in the Quickbar. Either remove the Map entry from the Quickbar or give the Map panel something the Quickbar doesn't (route map preview, recent-completion summary). Recommend: remove the Map Quickbar entry for now; resurrect when the Map shows route geography in slice 0.11+.
- The village feed / status dock content gets cut off at viewports >= 1200px wide because the shell's `width: min(1440px, 100%)` doesn't constrain the feed column. Add an explicit `max-width` to the feed.
- `Quickbar` button labels (Map, Grow, Build, Gate, Board) — add an icon above each label so first-time players can mentally associate without reading. Use existing visual style; do not introduce new asset dependencies.

---

## 11. Tests, validation, commits

- All new and changed tests pass: `npm.cmd run test`.
- Type check clean: `node_modules\.bin\tsc.cmd -b --noEmit`.
- Build clean: `npm.cmd run build`.
- `git diff --check` passes.
- Manual smoke (real flow, not a temporary harness):
  1. Fresh New game at 463×819 viewport.
  2. Confirm canvas labels are readable.
  3. Press Grow once → objective advances.
  4. Press parts, pack supply, dispatch crew.
  5. Confirm timer reads `0:55` style, bar grows left-to-right.
  6. Build Skylights project → confirm lighting reaction visible AND identifiable in the canvas (Skylights glow over the Glowhouse roof, not just a vague yellow blob).
  7. Build remaining projects until at least one watershed seal is purchasable; confirm seal PNG renders distinctly at the new resolution.
  8. Resource strip scrolls to reveal Route Data / Blueprints / Route Memory.
  9. Reload after backdating save → "while you were away" summary appears.
- One bundled commit per major section is fine; one squashed PR is preferred. Follow existing commit style: `feat(visuals): slice 0.6.5 strip-layout legibility pass`, `fix(ui): expedition timer direction`, etc.

---

## 12. Out of scope for this slice

- New content (routes, projects, primers, archive records) — those are slice 0.11.
- New visual reactions — those are slice 0.7 continuation.
- Audio — slice 0.8.
- Number-scale overhaul — slice 0.9.
- Automation UI — slice 0.10.
- Desktop hit-testing — slice 0.12.
- Expanded-window mode — re-enabling the walking layer is a separate slice. This slice only gates it off cleanly so it can be re-enabled later without code archaeology.
- Mobile — Phase 1 keeps mobile a future bridge; do not break it but do not optimize for it here.

---

## 13. Done definition

- All canvas text in the village scene is readable at 463×260 in a manual screenshot taken from the dev server.
- Onboarding cannot be advanced by clicking Open without doing the work.
- Expedition timer reads consistently and the progress bar grows left-to-right.
- All 7 resources are reachable on the strip.
- Project Board badge clears on view.
- "New" button is no longer a top-level destructive sibling of Save/Load.
- The "while you were away" summary fires on offline-catchup return.
- All tests, types, and build pass.
- Manual smoke flow above completes without regressions, and the codex completion-audit caveat from `9ec8df8` ("live visual confirmation of seals at shipping aspect ratio") is now resolvable: take a screenshot showing the three seal PNGs distinctly readable at canvas scale and attach to the PR description.
