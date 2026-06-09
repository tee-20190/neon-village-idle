> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V22 - Lantern Gate Beacon Art Evaluation

**Status:** PARKED 2026-05-11.
**Spec ID:** `SLICE_V22_LANTERN_GATE_BEACON_ART_EVALUATION`
**Depends on:** `SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT` and the current Lantern Gate / Expedition panel surfaces.
**Reference docs:** `docs/INDEX.md`, `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`, `visuals/ASSET_REGISTRY.md`, `src/App.tsx`, `src/village/visualAssetManifest.ts`, `src/village/VillageScene.ts`.
**Execution model:** Existing-asset utilization evaluation on `main`. No code, save schema, sim math, content balance, audio manifest, or art generation changes.

---

## Objective

Evaluate whether `visuals/generated/buildings/lantern_gate_t3_beacon_lit.png` should be mounted as a runtime visual for the completed `rig-lantern-gate-beacon` state.

Outcome: do not mount in this pass. The source needs a cleaner alpha/palette asset pass before it is safe for an in-game surface.

---

## /goal Directive

```
/goal Evaluate Slice V22 (Lantern Gate Beacon Art Evaluation) per docs/slices/SLICE_V22_LANTERN_GATE_BEACON_ART_EVALUATION.md. Verify whether visuals/generated/buildings/lantern_gate_t3_beacon_lit.png can become a runtime-safe derivative for an existing Gate/dispatch surface. If the asset fails alpha, palette, payload, or surface-fit checks, do not mount it; document the evidence in docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md and docs/INDEX.md, then commit and push the scoped docs update to main. Do not touch sim files, save schema, balance, audio manifest, or generate new art.
```

---

## Evaluation Criteria

- Source art must not expose baked checkerboard in runtime.
- Purple/violet beacon bulbs must not become the dominant read against the locked palette.
- Runtime derivative must be materially smaller than the 2.1 MB source.
- Mount must improve an existing player-facing surface without crowding the Gate panel or replacing already-working route previews.
- Current shipped Gate visuals must be considered first:
  - `src/village/VillageScene.ts` already loads `visuals/generated/buildings/sprites/lantern_gate_t3.png`.
  - `src/village/visualAssetManifest.ts` already derives beacon-state reaction assets: `building_overlay_beacon_lit_lens`, `ambient_loop_beacon_slow_sweep`, and `lighting_change_beacon_warm_pool`.
  - `src/App.tsx` already exposes a beacon timing note after `rig-lantern-gate-beacon`.

---

## Findings

`lantern_gate_t3_beacon_lit.png` is not runtime-ready:

1. The file is a 1254x1254 / 2,065,859 byte opaque RGBA source with alpha fixed at 255.
2. The checkerboard is baked into the image, including enclosed regions through the arch and behind tower cables.
3. Simple flood-fill alpha recovery leaves a visible checkerboard card.
4. More aggressive neutral-mask cleanup removes too much haze, beacon glow, roof tone, and pavement detail while still leaving artifacts in enclosed areas.
5. The purple tower bulbs remain visibly outside the preferred locked palette unless the derivative performs a targeted hue correction pass.
6. Current shipped Gate state already has a working in-village reaction path; mounting this imperfect source would be a regression in polish, not a meaningful upgrade.

---

## Decision

Park the asset. Do not mount it in-game until one of these is true:

- a clean alpha source lands with no baked checkerboard;
- a deliberate manual mask/color-correction pass is approved for this exact asset;
- a narrow crop is requested for a specific non-world surface where the remaining artifacts are not visible.

No new visual-production prompt is authored by this slice. If the Gate needs a new flagship state image later, prove the existing `lantern_gate_t3_beacon_lit.png` still cannot satisfy the target surface, then use `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`.

---

## Verification

Commands run:
- `rg -n "ExpeditionPanel|Lantern Gate|Gate|BUILDING_ART_URLS|RouteShowcase|ui_no_expedition|rig-lantern-gate-beacon|lantern_gate|beacon" src/App.tsx src/App.css src/ui src/content src/village -S`
- `py -3 -` image inspection for dimensions, byte size, and alpha extrema
- `view_image` on `visuals/generated/buildings/lantern_gate_t3_beacon_lit.png`
- `py -3 -` derivative probes for flood-fill, neutral-mask, hue-corrected, and 16:9 card variants
- `view_image` on the derivative probes
- `git status --short`

Results:
- Source image inspected: 1254x1254, opaque RGBA, alpha extrema `(255, 255)`, 2,065,859 bytes.
- Temporary derivative probes were removed and not committed.
- No tests/build/browser run because this is a no-code/no-runtime-asset park decision.

Known risk:
- The decision is visual/design judgment from local source inspection and derivative probes. A human-approved manual mask could make this source usable later.

Next target:
- Evaluate `visuals/generated/hub_marks/rainline_commons_hub_mark_4k_alpha*.png` for a runtime-safe identity mark on an existing non-diegetic surface.
