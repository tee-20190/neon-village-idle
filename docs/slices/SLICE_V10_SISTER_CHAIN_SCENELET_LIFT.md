# Slice V10 - Sister-Chain Scenelet Lift

**Status:** ACTIVE 2026-05-09. Spec to be committed before implementation.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_0_23_SISTER_RECOGNITION_CHAIN.md`, `visuals/generated/claude-ai/sister_chain_anchor_scenelet_v1_raw.html`, `src/content/sisterRecognition.ts`, `src/sim/sisterRecognition.ts`, `src/App.tsx`, `src/ui/AtlasEvidenceLedger.tsx`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author and commit this spec first, then implement. No save schema changes. No sim math, Sister definition edits, audio manifest changes, new raster assets, new NPC systems, or Greenline gameplay.

---

## Objective

Replace the 0.23 text-only Sister recognition moment with a React runtime lift of flagship #8, `sister_chain_anchor_scenelet_v1_raw.html`.

The shipped component must preserve the existing `getSisterRecognitionView` and `acknowledgeSisterScene` contracts. The visual scenelet mounts when the current 0.23 recognition action files a pending Sister scene and `sisterScenesSeen` advances. The scenelet is not a new panel and not saved; it is an in-moment visual overlay driven by existing scene IDs.

The V10 visual contracts are:

1. `canonical` - first Watershed Seal recognition, Sister at the dock with raised lantern.
2. `postcard-in-hand` - route/evidence/Greenline recognition, Sister silhouette plus postcard cue.
3. `empty-dock` - pre-recognition dock variant for tests and future locked surfaces.
4. `reduced-motion` - rain, lantern pulses, and panel fade become static.
5. `dismissed` - overlay can be dismissed manually or auto-clears without changing save state.

---

## /goal directive

```
/goal Implement Slice V10 (Sister-Chain Scenelet Lift) per docs/slices/SLICE_V10_SISTER_CHAIN_SCENELET_LIFT.md. Commit the spec first. Port visuals/generated/claude-ai/sister_chain_anchor_scenelet_v1_raw.html into a reusable SisterChainScenelet scene component, mounted from the existing 0.23 Sister acknowledgement trigger path without changing save schema, sim math, Sister definitions, audio manifest, or Greenline scope. Preserve root/sky/rainline/dock/sister/lantern/water/plank/inset data-region contracts, support canonical/postcard-in-hand/empty-dock/reduced-motion states, keep Sister silhouette-only canon, and verify with targeted App/Atlas/Sister tests, full npm test, npm build, and live browser smoke proving the scenelet appears when File recognition is clicked with no console errors or React warnings.
```

---

## In Scope

1. Add `SisterChainScenelet` as a reusable React component under `src/ui/scenelets/`.
2. Port the flagship scenelet page structure, CSS palette, data-region anchors, Sister silhouette SVG, dock lantern, sister lantern, rainline arc, water/ripple/plank regions, and the two alternate-state insets.
3. Mount the scenelet from the existing App-level Sister acknowledgement path that currently passes `onAcknowledgeSisterScene` to `AtlasPanel`.
4. Preserve the existing save-backed `acknowledgeSisterScene(sceneId)` call and call it exactly once per click.
5. Add a sister toast using the existing chrome toast type and existing `sfx_sister_recognition` cue key contract; missing audio masters remain silent.
6. Auto-dismiss the overlay after the scenelet window and allow manual dismiss without mutating game state.
7. Add QA fixture/browser path coverage using existing `qaState=visual-evidence-ledger`.
8. Ship explicit reduced-motion fallback for page fade, rain fall, dock lantern pulse, sister lantern pulse, and hover/transition effects.

## Out of Scope

- New Sister scene definitions, dialogue rewrites, route content, relationship systems, schedules, portraits, sprites, or additional NPCs.
- Save schema changes, localStorage requirements, sim math, balance changes, world evidence content changes, or Greenline gameplay.
- Audio master generation, audio manifest additions, Lyria/ElevenLabs work, or blocking on missing `sfx_sister_recognition` audio.
- New top-level panels or replacing the V9 Atlas Evidence Ledger callout.
- New raster assets or image generation.

---

## Sub-Tasks

### S1. Spec and Source Lock

**Spec:** Commit this spec before implementation and use `sister_chain_anchor_scenelet_v1_raw.html` as the visual source.

**Acceptance criteria:**
- [ ] `docs/slices/SLICE_V10_SISTER_CHAIN_SCENELET_LIFT.md` is committed before code changes.
- [ ] `docs/INDEX.md` lists V10 as the active visual codex slice.
- [ ] The flagship raw HTML is not regenerated, simplified into a generic modal, or replaced with a new design.

### S2. Scenelet Component Lift

**Spec:** Add the reusable scenelet component with the flagship DOM contract.

**Acceptance criteria:**
- [ ] Root uses `className="scenelet-page"` with `data-region="root"` and `aria-label="Sister-Chain Anchor Scenelet - Watershed Recognition Moment"`.
- [ ] Root exposes `data-scene-id`, `data-trigger-type`, `data-scenelet-state="canonical|postcard-in-hand|empty-dock|reduced-motion"`, and `data-audio-cue-key`.
- [ ] `data-region="sky"`, `rainline-arc`, `distant-pylon`, `rain-streaks`, `rain-streak`, `water`, `water-ripple`, `lantern-reflection`, `plank-floor`, `plank-line`, `dock`, `dock-posts`, `dock-railing`, `dock-lantern`, `dock-lantern-halo`, `dock-lantern-bulb`, `sister-silhouette`, `sister-rim-light`, `sister-lantern`, `sister-lantern-halo`, and `sister-lantern-bulb` render.
- [ ] The Sister silhouette remains silhouette-only: no face, eyes, mouth, portrait detail, or skin shading.
- [ ] The component accepts `sceneId`, `triggerType`, `line`, `title`, `reducedMotion`, and `onDismiss` without importing sim or content modules.

### S3. Variant Contracts

**Spec:** Preserve flagship alternate states and map runtime scenes onto them.

**Acceptance criteria:**
- [ ] `sister.dock_first_watershed` renders `canonical`.
- [ ] `sister.first_evidence_line` and `sister.greenline_warning` render `postcard-in-hand`.
- [ ] `empty-dock` can render without a scene ID for locked/pre-recognition tests and future surfaces.
- [ ] `data-region="empty-dock-inset"` renders the pre-recognition variant.
- [ ] `data-region="postcard-in-hand-inset"` and `data-region="postcard-cue"` render the alternate trigger variant.
- [ ] Greenline warning copy stays sealed/not-playable and never implies travel.

### S4. App Mount and Actions

**Spec:** Mount the scenelet at the 0.23 action point without changing game semantics.

**Acceptance criteria:**
- [ ] Clicking `File recognition` pushes one scenelet overlay for the pending scene.
- [ ] The existing `controller.acknowledgeSisterScene(sceneId)` still fires exactly once.
- [ ] The existing Sister row transitions to seen after acknowledgement.
- [ ] A sister chrome toast fires with existing `type="sister"` and `sfx_sister_recognition` cue key context.
- [ ] Overlay dismiss, auto-dismiss, and reduced-motion timing do not write to save state.
- [ ] Multiple rapid clicks do not create duplicate overlays for the same scene ID.

### S5. Verification and Guardrails

**Spec:** Add focused tests, keep source boundaries intact, run full gates, and smoke in the browser.

**Acceptance criteria:**
- [ ] Targeted V10 tests pass.
- [ ] Source guardrail proves `SisterChainScenelet` has no sim/core/Phaser/audio imports and no raster/image imports.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] Dev boot at `http://127.0.0.1:5173/?qaState=visual-evidence-ledger` can click File recognition and shows the scenelet root/sky/rainline/dock/sister/lantern/variant contracts with no console errors or React warnings.
- [ ] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

---

## Forbidden Stops

- "The existing Atlas Sister callout is enough." No. V10 ships the full scenelet visual moment.
- "The scenelet should wait for new Sister art." No. The flagship raw HTML is the Sister + dock canon and is already present.
- "The trigger would be cleaner with a save field." No. The scenelet is cosmetic and must not change save schema.
- "Audio cue is missing." No. Use the existing `sfx_sister_recognition` cue key contract and stay silent until the audio lane ships masters.
- "The artifact is full-screen but the app has panels." No. Mount a visual overlay from the existing action path; do not create a new panel.
- "The Greenline warning needs a destination scene." No. Greenline stays sealed and non-playable.
- "A relationship system would make Sister matter." No. V10 is visual-only.

---

## Verification Rigor

Run in order:

1. Targeted App/Atlas/Sister scenelet tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser at `http://127.0.0.1:5173/?qaState=visual-evidence-ledger`, clicking File recognition and checking DOM contract plus console logs.

Baseline before V10 edits: V9 final verification passed targeted tests, full suite, build, and live Atlas Evidence Ledger browser smoke on 2026-05-09. Unrelated working-tree dirt remained in `visuals/generated/drops/lantern_bead.png` plus an untracked `docs/research/content_density_audit/` directory; preserve both unless explicitly asked.

---

## Self-Evaluation Report Requirement

Before declaring V10 done, report:

- Files changed.
- Components/artifacts lifted.
- Scenelet root, region, variant, mount, toast, and dismiss behavior.
- Reduced-motion coverage.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.
