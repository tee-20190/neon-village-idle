# Visuals

This directory is the working source of truth for generated and hand-authored visual assets. Some files here are production inputs, some are prompt/source records, and some are parked references. Do not treat the whole directory as sketch-only or runtime-only; check the registry and the consuming code before moving or deleting anything.

## Read Order

1. `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md` - operating manual for visual prompt authorship, tool choice, text policy, palette, and handoff blocks.
2. `visuals/STYLE_GUIDE.md` - compact style lock for palette, light, format, and tone.
3. `visuals/ASSET_REGISTRY.md` - asset status and approval notes.
4. `docs/archive/HUB_VISUAL_DESIGN_DIRECTION.md` - hub-zone camera grammar and Commons Plaza side-on parallax rules.
5. `docs/archive/COMMONS_PLAZA_V2_GEMINI_RASTER_BRIEF.md` - current Commons Plaza raster-plane generation package. The filename is legacy; the package itself names the current tool.

## Layout

- `prompts/` - reusable prompt libraries and legacy tool templates.
- `generated/` - approved, parked, runtime, and source generated assets. Subfolders preserve provenance by class.
- `generated/runtime/` - optimized derivatives that code may import directly.
- `generated/screenshots/` - committed hub-zone review screenshots from `npm.cmd run screenshots:hub`.
- `mockups/` - HTML/SVG visual references.
- `_parking_lot/` - rejected or non-runtime assets retained for evidence.

## Current Tool Rules

- Use GPT-Image-2 for transparent building sprites, icons, signage, and precise composition work.
- Use Nano Banana 2 / Gemini 3.1 Flash Image for atmospheric routes, hub raster planes, maps, boards, and source-aware edits.
- Use Nano Banana Pro only for Steam capsule, marquee hero, or a failed high-stakes raster-plane pass where NB2 cannot hold composition.
- Use Veo 3.1 for video loops.
- Do not author new work for Imagen, Whisk, or Sora. Those names may remain in historical prompt files only.

## Workflow

1. Confirm the asset is still needed in `ASSET_REGISTRY.md`, `docs/INDEX.md`, or the current slice/design brief.
2. Read `CODEX_PROMPT_AUTHOR_BRIEF.md` before writing prompts.
3. Save approved masters under `generated/{class}/` and runtime derivatives under `generated/runtime/` only when code consumes them.
4. Update the registry and any live design brief that the next Codex/GPT/Claude pass will read.
5. Run the narrow verification path: usually `npm.cmd run visual:qa` for UI-facing changes, plus any targeted test/build named by the slice.
