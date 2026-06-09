> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V24 - Player Portrait Evaluation

**Status:** PARKED 2026-05-12.
**Spec ID:** `SLICE_V24_PLAYER_PORTRAIT_EVALUATION`
**Depends on:** `SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT` and the current avatar/dialog/profile surfaces.
**Reference docs:** `docs/INDEX.md`, `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`, `visuals/ASSET_REGISTRY.md`, `src/App.tsx`, `src/village/VillageScene.ts`.
**Execution model:** Existing-asset utilization evaluation on `main`. No code, save schema, sim math, content balance, audio manifest, or art generation changes.

---

## Objective

Evaluate whether `visuals/generated/portraits/portrait_player.jpg` should be mounted now.

Outcome: do not mount in this pass. The asset is coherent, but the current game has no player-facing identity surface that benefits enough to justify canonizing the player as a specific hooded portrait.

---

## /goal Directive

```
/goal Evaluate Slice V24 (Player Portrait Evaluation) per docs/slices/SLICE_V24_PLAYER_PORTRAIT_EVALUATION.md. Verify whether visuals/generated/portraits/portrait_player.jpg improves any existing player identity surface without over-canonizing the player. If no current surface benefits, do not mount it; document the evidence in docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md, docs/INDEX.md, and visuals/ASSET_REGISTRY.md, then commit and push the scoped docs update to main. Do not touch sim files, save schema, balance, audio manifest, or generate new art.
```

---

## Evaluation Criteria

- The portrait must support a real existing surface, not create a new top-level profile system.
- The player should remain mostly projection-friendly; no named face, biography, account profile, or loadout identity.
- The source must not be used as an avatar sprite. The current hub uses a procedural 64x96 runtime avatar contract.
- The mount must improve a repeated player-facing workflow enough to justify the extra runtime payload and visual authority.

---

## Findings

`portrait_player.jpg` is usable art, but not a good mount now:

1. The source is 1696x2528 / 2,553,734 bytes / RGB JPG. It would require a runtime derivative before import.
2. `src/App.tsx` already uses the only portrait-style dialog card for Miri via `portrait_miri_256.png`.
3. The player avatar is owned by `src/village/VillageScene.ts` as a procedural walk placeholder and contract, not a portrait sheet.
4. Settings, Credits, title, and confirmation surfaces do not currently ask "who is the player?" Adding the portrait there would create a profile/identity implication the game has not earned.
5. The portrait's faceless hood is compatible with the world, but it still visually canonizes the player as one body, outfit, and silhouette at a moment when the game benefits from keeping the player mostly implied.

---

## Decision

Park the asset. Do not mount it until one of these surfaces exists and explicitly needs it:

- a deliberate "expedition operator" identity card with no account/profile scope;
- a save-slot or run-summary surface where the portrait is clearly symbolic, not a custom player avatar;
- a future avatar-art pass that needs the portrait only as reference, not as a runtime portrait import.

No new visual-production prompt is authored by this slice.

---

## Verification

Commands run:
- `rg -n "portrait_player|player portrait|player identity|avatar|crew|hooded|profile|identity|Settings|Credits|Miri|portrait" src docs visuals/ASSET_REGISTRY.md -S`
- `view_image` on `visuals/generated/portraits/portrait_player.jpg`
- `py -3 -` image inspection for dimensions, byte size, and mode
- `rg -n "function MiriDialogPanel|miriPortrait|portrait-card|miri-dialog|portrait|SettingsPopover|CreditsModal|title-settings-layer|player" src/App.tsx src/App.css src/ui -S`
- `git status --short --branch`

Results:
- Source image inspected: 1696x2528, RGB JPG, 2,553,734 bytes.
- No code/runtime asset changes were made.
- No tests/build/browser run because this is a no-code/no-runtime-asset park decision.

Known risk:
- A future product surface may make this asset useful. That should be a new slice with a real target surface and a runtime derivative, not a passive import.

Next target:
- Existing visual/audio candidates are now either low-value reference/fallback (`village_hero_v2_runtime.jpg`, `hub_backdrop_v2_fallback_runtime.jpg`) or blocked on external production (`visuals/generated/hub/commons_plaza/plane{1-5}_*.png`, reserved reveal SFX masters). Stop utilization work until those inputs or a specific surface need appears.
