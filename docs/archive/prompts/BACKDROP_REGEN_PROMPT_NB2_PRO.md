> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Backdrop Regen Prompt — NB2 Pro (Google AI Studio)

Target: replace `village_hero_v2.jpg` with a foreground-cleared variant suitable for Phaser sprite overlay. Output: `village_hero_v2_cleared.jpg` at 5504×3072 (NB2 Pro 4K master default).

Reference image to upload: `visuals/generated/heroes/village_hero_v2.jpg`.

## Prompt (paste verbatim into NB2 Pro)

```
Edit the reference image. Keep its painted style, palette, and atmosphere identical — wet cobblestone, mint and amber lantern reflections, distant rooftops, twin signal pylons with purple top-lights, lantern strings strung between pylons, gentle painterly rain, dark teal sky with luminous cloud breaks, no white surfaces, no real-language text on signs.

The change: clear the lower-left and lower-right foreground building positions. Replace the wood-and-tin building with awnings in the lower-left corner with open wet cobblestone — same surface treatment as the central plaza, with subtle puddle reflections that pick up mint and amber lantern color from the strings overhead. Replace the green-roof greenhouse-style structure in the lower-right corner with the same open wet cobblestone treatment.

Keep all of these:
- The lantern strings and signal pylons in their current positions.
- The distant village houses receding into rain-fog at mid-depth (around the center horizon line).
- The wooden crate prop in the lower-left corner — that's a foreground prop, not a building, keep it.
- The hose loop in the lower-left corner — keep it.
- The painted billboard structure on the mid-right — keep it (this anchors the Project Board area).
- The tone and density of the rain.
- Cobblestone tile pattern, including its subtle warping and broken edges.

Camera angle: identical 3/4 isometric, looking slightly down at the plaza. Do not re-frame.

Output the full canvas at the same dimensions as the reference. Do not introduce any new building, sign, or character. Do not add legible text anywhere.
```

## Why each constraint

- **Palette and atmosphere identical** — these were locked at `glowhouse_t1` reference and pass the 14-point checklist. Any drift requires another full evaluation pass.
- **Lower-left / lower-right cleared** — the corresponding `BUILDING_RENDER_DEFS` anchors place the Glowhouse and Solder Nook sprites at exactly those positions. The painted house and greenhouse would clash with those sprites.
- **Crate + hose stay** — these props sit *outside* the sprite anchor bboxes (corner-of-frame, not in the building footprint) and add lived-in detail without conflicting.
- **Billboard mid-right stays** — Project Board sprite is smaller and sits center-mid; a painted billboard at mid-right adds depth without overlap.
- **Distant rooftops stay** — they read as the rest of Rainline Commons receding into fog; they're behind the playable depth and don't conflict with sprite anchors.
- **No new buildings** — every new building is another anchor conflict to resolve.
- **No legible text** — locked rule per `reference_style_lock`. Diegetic English allowed only on info surfaces (maps/boards), never in painted backdrops.

## Acceptance check

After NB2 Pro returns the result, manually verify in the editor:

1. Crop a 172×116 rectangle centered at (246, 214) in the 960×540 buffer space → upscale to 5504×3072 master space → crop region is roughly x:1410→2400, y:1216→1875. That region must be primarily wet cobblestone with reflections, not building masonry.
2. Same check at center (714, 214) → master crop region x:4093→5083, y:1216→1875. Same requirement: cobblestone, not building.
3. Lantern strings, signal pylons, crate, hose, billboard, distant rooftops, sky — all unchanged or near-unchanged from `village_hero_v2.jpg`.
4. No real-language text introduced.
5. No pure white surface introduced (palette violation).

If the result fails any of (1) or (2), reroll. If it fails (3), the NB2 Pro edit was too aggressive; reroll with stronger preserve-clauses.

## Post-generation

1. Save accepted master to `visuals/generated/heroes/village_hero_v2_cleared.jpg`.
2. Pre-process runtime version to 960×540:
   ```python
   from PIL import Image
   img = Image.open('visuals/generated/heroes/village_hero_v2_cleared.jpg').convert('RGB')
   img.resize((960, 540), Image.LANCZOS).save(
       'visuals/generated/runtime/village_hero_v2_runtime.jpg',
       'JPEG', quality=88, optimize=True
   )
   ```
3. Update `visuals/ASSET_REGISTRY.md` — promote `village_hero_v2` row's status note to point at `_cleared.jpg`; demote the un-cleared `village_hero_v2.jpg` to **archived (pre-regen reference)**.
4. Hand off to codex for wire-in per `BACKDROP_PIVOT_DESIGN_VERDICT.md` integration spec.

## Out of scope

- New backdrops for non-Rainline-Commons hubs. Only the first hub uses this asset; future hubs get their own.
- Animation, parallax, or video version. Static plate ships first.
- Variants for time-of-day / weather / season. The locked aesthetic is "perpetual gentle rain at dusk."
