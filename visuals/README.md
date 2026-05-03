# Visuals — Pre-Implementation Design

This directory is **design-phase only**. Codex should not import from it during the current Slice 0.3A work — assets here are specs, prompts, and mockups produced ahead of the implementation freeze on visual polish.

When the gameplay loop is locked (post-Slice 0.3C, per `NEXT_PLAN.md`), generated assets land in `src/assets/` and HTML mockups become CSS reference material. Until then, treat this folder as a sketchbook.

## Layout

- **`WALKTHROUGH.md` — start here if you've never generated AI art before.** Step-by-step, no design experience assumed.
- `STYLE_GUIDE.md` — visual rules. Palette is **locked** to match `src/index.css`. Don't drift.
- `ASSET_REGISTRY.md` — every planned asset, tracked by status, dimensions, and intended generation tool.
- `MOODBOARD.md` — reference adjacencies and tone calibration.
- `prompts/` — per-tool prompt libraries. One file per tool; same asset list across files.
  - `imagen.md` — Google AI Ultra → Imagen 4 (stills, sprite sheets)
  - `gpt-image.md` — GPT Pro → GPT Image 2 (alternative still source, stronger at typography/UI)
  - `whisk.md` — Google AI Ultra → Whisk (style-lock once a hero asset is approved)
  - `veo.md` — Google AI Ultra → Veo 3 (short loops: gate dispatch, rain)
  - `sora.md` — GPT Pro → Sora 2 (alternative video source)
- `mockups/` — HTML/SVG mockups at production scale. Hand directly to codex as visual specs.
- `generated/` — landing zone for AI outputs. Subfolders by class (`buildings/`, `routes/`, etc.). File naming convention: `{class}_{id}_{variant}.{ext}` (e.g. `routes_market_alley_v3.png`).

## Workflow

1. Pick an asset from `ASSET_REGISTRY.md`.
2. Open the prompt library for the tool you're using; copy the prompt for that asset.
3. Generate. Save into `generated/{class}/`.
4. Mark status in registry. If approved as the locked look, run a Whisk style-transfer pass on every other prompt in the same class to keep the family coherent.

## Why this exists now

Per `NEXT_PLAN.md`, Slice 0.3A explicitly defers visual polish:

> Do not make generated assets a dependency for Slice 0.3A.

But asset production has lead time. Doing the design + prompt work now means once 0.3C ships, asset drop-in is hours, not weeks.
