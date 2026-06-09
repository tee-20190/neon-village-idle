> **ARCHIVED 2026-06-09** — Superseded by the 2026-05-17 What Turns Above pivot (`docs/CREATIVE_DIRECTION_2026_05_17.md`); walkable-hub direction killed.

# Megagoal — Hub Backdrop Redo + Asset Payload + Housekeeping

> **Historical directive. Do not run now.** V16-V18 have shipped. Its references to Gemini Pro and missing Commons raster-plane handling are superseded by `docs/design/COMMONS_PLAZA_V2_GEMINI_RASTER_BRIEF.md`, `docs/INDEX.md`, and the current `visual:qa` harness.

**Authored:** 2026-05-09 by Claude after a 3-turn GPT 5.5 Pro Extended design collab + Commons Plaza v2 overlay shipped from Claude.ai.

**Purpose:** This is the paste-ready `/goal` directive for Codex. The dev is going out for a few hours and wants codex to ship a multi-slice megagoal autonomously. Slice queue is V16–V18. All design work is locked; codex implements against existing specs.

**To fire:** paste the entire `## Paste this into Codex /goal (verbatim, top to bottom)` section below into Codex chat with `/goal` directive. Codex re-reads this file between iterations.

---

## Paste this into Codex /goal (verbatim, top to bottom)

```
Ship the Hub Backdrop Redo + Asset Payload + Housekeeping megagoal autonomously.
Sources of truth, read in this order:

1. docs/MEGAGOAL_HUB_REDO_DIRECTIVE.md — this directive (re-read between iterations)
2. docs/HUB_VISUAL_DESIGN_DIRECTION.md — locked 2026-05-09 hub redesign spec; the constraint set for V16
3. docs/design/COMMONS_PLAZA_V2_GEMINI_RASTER_BRIEF.md — 5 raster plane briefs (rasters NOT yet generated; codex scaffolds slots)
4. docs/design/COMMONS_PLAZA_V2_CLAUDE_AI_SVG_BRIEF.md — SVG overlay brief
5. visuals/generated/claude-ai/commons_plaza_v2_overlay_raw.html — SVG overlay artifact, scored 16/16 on rubric, ready to lift
6. docs/INDEX.md — live status; updates land here on slice ship
7. src/village/HubZonePlate.tsx — current commons branch lines 61-90 (RAINLINE_PLATE_BODY_HTML); legacy fallback path
8. src/village/VillageScene.ts — UNCOMMITTED Phaser-cover fix on working tree at lines 287-294, 437-450 (gates createRain/renderFallbackPlate/createProps on !domBackdropActive); codex commits this in S0
9. src/village/PhaserVillage.tsx — already wires HubZonePlate at z-index 0 / Phaser canvas at z-index 1; no changes needed
10. src/App.tsx — Suspense fallback at lines 835-872; mirrors PhaserVillage's HubZonePlate mount

# Working-tree state codex inherits (NOT in git yet)

When you start, the working tree has these uncommitted changes from the design + fix session that just preceded:

  M  src/village/VillageScene.ts                                       (Phaser-cover fix — 9 lines, 3 gated calls)
  M  docs/INDEX.md                                                     (registers docs/design/ folder + new RESUME FROM)
  M  visuals/generated/drops/lantern_bead.png                          (modified May 8; verify whether this is a real asset update from set-2 ship or stale leftover)
  ?? docs/HUB_VISUAL_DESIGN_DIRECTION.md                               (the locked spec)
  ?? docs/design/                                                      (new folder containing the 2 Commons v2 briefs)
  ?? docs/MEGAGOAL_HUB_REDO_DIRECTIVE.md                               (this file)
  ?? visuals/generated/claude-ai/commons_plaza_v2_overlay_raw.html     (Claude.ai overlay artifact, 16/16 rubric, 48.6 KB)

S0 of V16 (your first action) is to commit these as logical groups before starting V16 implementation. The rest of the directive assumes a clean tree post-S0.

# Slice queue

Three slices, in this order. Skip any whose acceptance criteria are already met (verify per git log + smoke).

  V16  Commons Plaza Backdrop Redo
  V17  Asset Payload Optimization
  V18  Final Housekeeping + INDEX reconciliation + Screenshot capture script

## Slice V16 — Commons Plaza Backdrop Redo

Author the spec at docs/slices/SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO.md mirroring the V1-V15 / 0.13 / 0.14 structure (objective, sub-tasks S1..Sn each with explicit acceptance criteria, iteration floor, in/out scope, forbidden stops, verification rigor, self-evaluation block); commit the spec; then implement against it.

Sub-tasks:

  S0 — Working tree commits (PRE-implementation, in this order):
       (a) git commit src/village/VillageScene.ts standalone with subject "Fix V2/V3 painted plates hidden by Phaser draw layer"
           Body: explains gating createRain/renderFallbackPlate/createProps on !domBackdropActive; cite that V2 + V3 wiring shipped earlier (commits ab8f4a4, aaea825) but the painted plate was invisible at runtime because Phaser drew its own backdrop on top.
       (b) git commit docs/HUB_VISUAL_DESIGN_DIRECTION.md + docs/design/* + visuals/generated/claude-ai/commons_plaza_v2_overlay_raw.html + docs/MEGAGOAL_HUB_REDO_DIRECTIVE.md as one commit "Add Hub Visual Design Direction + Commons v2 briefs + V2 overlay artifact"
       (c) git commit docs/INDEX.md as a separate commit "Reconcile INDEX with docs/design/ folder + hub redo lane"
       (d) For visuals/generated/drops/lantern_bead.png: compare its raster content to the version at commit 0e84944. If meaningfully different (file size differs by >5% OR perceptual hash differs), commit it as "Land lantern_bead.png raster refinement". If it appears stale/unintended, run `git checkout HEAD -- visuals/generated/drops/lantern_bead.png` to revert. Whichever you do, working tree must be clean before S1.

  S1 — Component scaffolding for the V2 raster + overlay stack:
       Create src/village/CommonsPlazaV2Stack.tsx exporting <CommonsPlazaV2Stack state reducedMotion>. The component renders, in z-order:
         (i)   <img> for plane1_sky_fog.png at z-index 0
         (ii)  <img> for plane2_far_silhouettes.png at z-index 1
         (iii) <img> for plane3_mid_buildings.png at z-index 2
         (iv)  <img> for plane4_walk_plane.png at z-index 3
         (v)   The lifted SVG overlay (extracted from visuals/generated/claude-ai/commons_plaza_v2_overlay_raw.html — only the <div data-region="overlay-root">...</div> content, NOT the test harness wrapper / state switcher / plate-stand-in CSS) at z-index 5
         (vi)  <img> for plane5_foreground_occluders.png at z-index 6
       Phaser canvas continues to mount at z-index 4 (avatar + Miri + click hitboxes).
       Asset path resolution: each <img> uses src="/visuals/generated/hub/commons_plaza/plane{N}_*.png". The PNGs do not yet exist. Implement graceful fallback: missing-asset state renders a transparent or dark-fill div at the layer's z-index so the layer stack still composites correctly.
       Acceptance criterion: when no PNGs exist, the SVG overlay still mounts cleanly on top of the existing Rainline Plate v1 painted SVG (load v1 RAINLINE_PLATE_BODY_HTML as a fallback at z-index 2 ONLY when at least one plane PNG is missing). When all 5 PNGs exist, the v1 painted SVG fallback is hidden and the 5 raster planes drive the visual.

  S2 — Lift the SVG overlay HTML into a React component:
       Extract the overlay's <div data-region="overlay-root"> content (lines 84-810 of commons_plaza_v2_overlay_raw.html, excluding the test harness wrapper at lines 7-79 and the state-switcher script at lines 815-843) into src/village/CommonsPlazaV2Overlay.tsx as a React component. Use dangerouslySetInnerHTML for the SVG body (consistent with HubZonePlate.tsx:84 RAINLINE_PLATE_BODY_HTML pattern). Component prop: <CommonsPlazaV2Overlay state reducedMotion>. The component sets data-state on the root <div> and on the inner <svg>.
       Preserve all data-region / data-overlay-id / data-anchor-x / data-anchor-y attributes verbatim — codex will introspect these later.
       Preserve the <style> block inside the SVG verbatim (palette tokens, animation keyframes, state CSS).
       Test: targeted Vitest test asserting (a) component renders with all 16 expected data-overlay-id values present, (b) state cycle through idle/active/event-trigger/condition-applied/reduced-motion correctly toggles data-state, (c) reduced-motion freezes animations (snapshot DOM before and after, no transform changes).

  S3 — Feature flag + integration:
       Add `enableCommonsPlazaV2: true` to src/config/featureFlags.ts.
       In src/village/HubZonePlate.tsx commons-plaza branch (currently lines 61-90), gate the new V2 stack on the flag:
         - When `enableCommonsPlazaV2 && currentZoneId === "commons-plaza"` → render <CommonsPlazaV2Stack state reducedMotion> wrapped in the existing hub-zone-plate-shell container, preserving data-region/data-zone-id/data-state attributes
         - Else → render the existing RAINLINE_PLATE_BODY_HTML branch (legacy fallback)
       Mirror the same gate in src/App.tsx Suspense fallback (lines 835-872) so the v2 stack also renders during lazy-load gaps.
       Mirror in src/village/PhaserVillage.tsx where the plate mounts (line 149).

  S4 — State binding:
       getHubZonePlateState already derives 5 states (idle/active/event-trigger/condition-applied/reduced-motion) from VillageVisualState. Verify the state passed to <CommonsPlazaV2Stack> reflects the live derivation. Add a smoke test asserting state transitions fire on visual reactivity events for the commons-plaza zone (drop reveal → event-trigger; route active → active; reduced-motion preference → reduced-motion).

  S5 — Tests:
       (a) src/village/CommonsPlazaV2Stack.test.tsx — graceful raster fallback when PNGs missing, all 6 layers mount in correct z-order, feature flag gating
       (b) src/village/CommonsPlazaV2Overlay.test.tsx — 16 anchor zones present, state attribute toggles, reduced-motion freezes animations
       (c) Stabilize any pre-existing test that breaks because of the new commons branch wiring
       (d) Full pnpm test suite green
       (e) pnpm build green; capture bundle-size delta vs main; report in self-eval

  S6 — Browser smoke:
       pnpm dev boot. Navigate to commons-plaza in the hub. Verify in browser:
         - V2 overlay state-reactive elements render (lantern bulbs pulse, beacon pulses, project board cards visible, rain falls clipped by awning + arch, puddle ripples cycle)
         - Painted plate fallback (v1 RAINLINE_PLATE_BODY_HTML) renders behind the overlay because rasters don't exist yet
         - Phaser canvas at z-index 4 still draws Miri + click hitboxes correctly
         - No console errors; no React hydration warnings
         - Feature flag toggled false → falls back cleanly to v1-only commons branch
       Capture a screenshot to visuals/generated/screenshots/v16_commons_plaza_v2_idle.png (and the 4 other states) for the dev's review on return.

  S7 — Self-eval block in the spec doc + final commit:
       Score against §10-style 16-point rubric covering raster fallback, state cycle, anchor preservation, build/test green, browser smoke, no schema bumps, feature flag toggleability. Reject and iterate if <14/16.
       Final V16 commit subject: "SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO implement v2 stack"

In-scope: only commons-plaza zone. No other zone touched.
Out-of-scope: do NOT generate the 5 raster PNGs (those go through Gemini Pro by the dev), do NOT author briefs for the other 5 zones (stop-gated until commons playtests green).

Iteration floor: 1 minimum.

## Slice V17 — Asset Payload Optimization

Author the spec at docs/slices/SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION.md mirroring the standard structure; commit the spec; implement.

Context: V15 audit flagged ~85.9 MB uncompressed raster payload (8 drop icons + 1 postcard) as an EA optimization follow-up. The Lantern Watch drop icons in particular are 5+ MB each at 1024×1024 — way oversized for runtime use at 96px display.

Sub-tasks:

  S1 — Inventory current raster payload:
       Walk visuals/generated/{drops,atlas,capsule,hub_marks,runtime,buildings} and produce a payload report at docs/research/ASSET_PAYLOAD_AUDIT_2026_05_09.md (file paths, dimensions, file size, runtime display size). Identify oversized files (display-size << source-size).

  S2 — Compress drop icons:
       The 8 Lantern Watch drop icons display at 96px in locker grid, 160px hero. Source is 1024×1024 PNG @ ~5 MB each. Compress to a 256×256 webp + 192×192 webp pair (hero + grid sizes) using vite-friendly toolchain (sharp via vite-node, OR Node's built-in image processing if sharp not installed). Keep originals at visuals/generated/drops/_originals/ for reference.
       Update src/ui/DropIcon.tsx to consume the new optimized paths. Asserted runtime asset weight: ≤200 KB total for all 8 drop icons.

  S3 — Compress postcard:
       visuals/generated/atlas/tier_1_greenline_postcard.jpg displays in atlas evidence ledger as a small inline postcard (~96×128 in CSS). Compress source to a 384×512 webp. Update TierPostcard.tsx asset path. Asserted runtime weight: ≤80 KB.

  S4 — Bundle delta verification:
       pnpm build. Compare gzip bundle delta vs main. Acceptance: total runtime asset weight (rasters + bundle) drops by ≥40 MB vs main.

  S5 — Tests + smoke:
       Existing DropIcon.test.tsx and AtlasEvidenceLedger.test.tsx must still pass. Update assertions to expect new paths. Browser smoke: drop icons + postcard still render at all 5 reveal states.

  S6 — Self-eval block + commit.

In-scope: optimization of the 9 raster files only (8 drop icons + 1 postcard).
Out-of-scope: do NOT touch the new commons_plaza/plane*.png paths (those don't exist yet); do NOT regenerate any raster art (compression only).

Iteration floor: 1.

## Slice V18 — Final Housekeeping + INDEX Reconciliation + Screenshot Capture

Author the spec at docs/slices/SLICE_V18_FINAL_HOUSEKEEPING.md; commit; implement.

Sub-tasks:

  S1 — Reconcile docs/INDEX.md:
       Add SHIPPED rows for V16 and V17. Update RESUME FROM to reflect: "V16 commons backdrop redo shipped (raster planes pending Gemini fire); V17 asset payload optimization shipped; remaining hub zones (dock, lantern-gate-plaza, glowhouse-interior, solder-nook-interior, project-board-archive) gated on Commons playtest verdict from dev." List the screenshot paths from V16 S6.

  S2 — Screenshot capture script:
       Add scripts/capture-hub-screenshots.ts. Boots a headless Vite dev server, navigates to each hub zone, cycles through all 5 visual states per zone via QA state injection, captures screenshots to visuals/generated/screenshots/{zoneId}_{state}.png. Add npm script "screenshots:hub" to package.json. Run it. Commit the captured screenshots.

  S3 — Test stabilization sweep:
       Run pnpm test --run 3 times. If any test is flaky (passes some runs, fails others), document at docs/research/FLAKY_TESTS_2026_05_09.md and stabilize. Do NOT skip flaky tests.

  S4 — Working tree must be clean at end of slice:
       git status returns nothing. All changes committed.

  S5 — Self-eval block + final commit.

Iteration floor: 1.

# Per-slice protocol

Same as the V1-V15 megagoal protocol:

  (1) If no spec exists at docs/slices/SLICE_VN_NAME.md, AUTHOR ONE FIRST mirroring the 0.13 / 0.14 spec structure (objective, sub-tasks S1..Sn each with explicit acceptance criteria, iteration floor, in/out scope, forbidden stops, verification rigor, self-evaluation block); commit the spec; then implement against it.
  (2) Implement to every acceptance criterion green.
  (3) Verification per iteration: targeted Vitest test (component renders, state transitions, ARIA contracts), pnpm test full suite, pnpm build, pnpm dev boot check (no console errors, no React hydration warnings, zone-plate paints in <1s on cold load).
  (4) Self-eval block before declaring slice done.
  (5) Commit per slice with the spec ID in the commit subject.

# Non-visual-scope contract (preserved from V1-V15 megagoal)

This /goal ships ONLY visual + chrome surfaces + asset payload optimization + housekeeping. Save schema bumps are FORBIDDEN. Save schema stays at v22. Cosmetic-only persistence (last-visited zone, panel-position memory, reduced-motion-preference if user-toggleable in-game) goes through localStorage with a neonvillage-cosmetic-v1 namespace, NOT the save schema. Sim code is untouched. No changes to src/sim/*.ts. Balance numbers untouched. Existing tests untouched unless flaky-stabilization unblocks an acceptance criterion.

# Audio contract

Wire reveal toasts to existing 14-cue manifest. The 3 reserved cues (sfx_drop_reveal, sfx_companion_reveal, sfx_sister_recognition) stay silent until the audio lane fires. Do NOT generate, request, or block on Lyria/ElevenLabs masters. No changes to src/audio/audioAssetManifest.ts.

# Forbidden stops

  "Slice spec does not exist." NO. Author it from the megagoal directive + design direction doc, then implement.
  "The 5 raster PNGs at visuals/generated/hub/commons_plaza/plane{1-5}_*.png don't exist." NO. Scaffold graceful-fallback <img> slots with onerror handlers; the v1 RAINLINE_PLATE_BODY_HTML serves as the backdrop fallback when planes are missing. Codex does NOT generate raster art.
  "The Commons Plaza v2 overlay HTML at visuals/generated/claude-ai/commons_plaza_v2_overlay_raw.html includes a test harness wrapper." NO. Extract the <div data-region="overlay-root"> content (lines 84-810); strip the .frame / .plate-stand-in / .switcher / .overlay-host wrappers and the state-switcher <script>. The test harness was Claude.ai going above the brief; it's NOT part of the deliverable.
  "TypeScript types don't accept these data-overlay-id attributes." NO. Extend the React component prop types or use spread-attribute typing; never any-cast.
  "Reduced-motion fallback would be cleaner without preserving the data-state vocabulary." NO. State vocabulary is the codex-extraction contract. Don't rename idle|active|event-trigger|condition-applied|reduced-motion.
  "Hub plate SVG viewBox 960×540 won't fit the actual game viewport." NO. Wrap in aspect-ratio container; CSS scales the SVG. ViewBox stays.
  "Save schema needs a cosmetic field." NO. Use localStorage with the neonvillage-cosmetic-v1 namespace. Save schema stays at v22.
  "Existing UI surface must be redesigned to host this component." NO. Additive lift only — replace text-only surfaces with components, don't redesign hosts. The new commons-plaza-v2 branch is feature-flagged on top of the existing v1 branch; v1 stays as fallback.
  "Refactor would make this lift cleaner." NO. Additive only. Refactors are out of scope unless they unblock an acceptance criterion.
  "Existing background looks fine — let's skip the v1 fallback." NO. The v1 backdrop is the graceful-degradation path while rasters are pending. Keep it.
  "The lantern_bead.png modification is too small to bother with." NO. Decide commit-or-revert per S0(d) and act. Working tree must be clean before S1.
  "Existing tests are flaky." NO. Stabilize them as part of V18 S3.
  "Compressing rasters might lose visual quality." NO. WebP at 80% quality + sharp downsampling preserves quality at the runtime display size. The originals are kept at _originals/ for reference. No quality regression at runtime display sizes (96px / 160px / 384px).
  "I should generate the 5 raster planes myself by writing SVG." NO. The raster planes are explicitly scoped to Gemini Pro generation. Codex scaffolds slots only.
  "I should author the briefs for the other 5 zones now." NO. Stop-gated on Commons playtest verdict from dev. Out of scope for this megagoal.
  "This task is too large." NO. /goal runs autonomously across as many slices as practical limits allow; on hitting limits, complete the in-flight slice cleanly, commit, and stop. Subsequent fires resume from git log.

# Stop when

Every queue slice has shipped with spec authored, code merged, tests green, build green, browser smoke verified, self-eval block produced; OR practical autonomous-execution limits hit and the in-flight slice has been completed cleanly, committed, and a "RESUME FROM" note added to docs/INDEX.md naming the next slice to pick up.

# Final report (produced once before stopping)

  - Slices shipped this run, with commit SHAs
  - Slices remaining
  - Components lifted with file paths
  - Bundle size delta from pnpm build (gzip total)
  - Raster payload weight delta (MB)
  - Reduced-motion coverage matrix (animation-id × verified-fallback) for the new V2 overlay
  - List of any tests that were already broken or flaky on main when this run started
  - List of screenshots captured for dev review
  - The five raster plane paths still awaiting Gemini Pro generation
  - The five remaining hub zone briefs still awaiting authoring after Commons playtest verdict
```

---

## Notes for the dev (read before firing)

- This megagoal is **stop-gated at Commons playtest** — the remaining 5 zones are explicitly out of scope. When you return, playtest the V16 result before deciding whether to author Dock / Lantern Gate / 3 interior briefs.
- The 5 Commons raster PNGs from Gemini Pro are NOT generated by codex. They go through `docs/design/COMMONS_PLAZA_V2_GEMINI_RASTER_BRIEF.md` whenever you have time. Until they land, the Commons backdrop falls back to the existing Rainline Plate v1 painted SVG (graceful degradation).
- Codex commits the Phaser-cover fix as the first commit of S0. That fix makes the v1 fallback visible (without the fix, the Phaser canvas covers everything).
- V17 (asset payload) is genuinely useful work — the 8 drop icons at 5MB each is a real EA blocker that V15 audit flagged.
- V18 captures playtest screenshots so you can review the hub zone states without booting the game yourself.

If codex hits its autonomous-execution limit mid-V17 or mid-V18, that's fine — V16 is the load-bearing slice and ships first. V17 + V18 can resume in a later fire.
