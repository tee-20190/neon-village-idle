# GPT Image 2 Prompt Library

For GPT Pro → image generation. GPT Image 2 is stronger than atmospheric generators at:
- Sprite-sheet output (asks honor "transparent background" reliably)
- Typography that should appear in art (signage, labels)
- Iterating on a fixed compositional grid
- Resource icons and HUD illustrations

Use NB2/Gemini for environments and atmosphere; use GPT Image for **icons, signage, and any asset where shape clarity matters more than painterly mood**.

**Style preamble** — same family as the locked painterly palette but tightened for the icon/sprite use case:

```
Cozy cyberpunk infrastructure illustration, hand-painted game asset style. Palette: deep ink (#080a12), mint #84f7d5, sky blue #79d9ff, amber #ffca7a, violet #9aa2ff, coral #ff8c8c, off-white text #ecfff8. Painterly textures, soft neon glow, wet rainy materials, repaired-and-taped vibe. Strict negatives: pure white, chrome, clinical LED, photoreal human faces, real legible language text. Output transparent background unless otherwise specified.
```

---

## Resource icons (HUD, 64×64)

Each icon should read clearly at 32×32 thumbnail size. Single subject, mint primary glow, dark ink outline. Generate as a 4-variant grid for easy selection.

### `icon_biomass`

```
[STYLE PREAMBLE]

Subject: a small cluster of three to five glowing leaves, mint-green tinted, with one drop of dew at the tip. Soft amber undercast as if backlit by warm grow lights. Centered, transparent background, 1:1 frame, slight ground glow. Iconographic, recognizable at thumbnail. No stem detail noise — silhouette must read clearly.
```

### `icon_parts`

```
[STYLE PREAMBLE]

Subject: a square pressed-metal sheet with four corner rivets, slightly weathered, a single bolt threaded through one rivet hole. Held at a slight three-quarter angle. Mint highlight along one edge, amber on the rivets. Transparent BG, 1:1 frame.
```

### `icon_supplies`

```
[STYLE PREAMBLE]

Subject: a small wooden crate with mint cable-tie around it, a folded slip of paper tucked under the tie. Three-quarter view, slight pile shadow underneath. Amber undertone on wood, mint on the tie. Transparent BG, 1:1 frame.
```

### `icon_scrap`

```
[STYLE PREAMBLE]

Subject: a tangled small bundle of bent rebar pieces and one large bolt, tied with a strip of red-coral tape. Three-quarter angle. Slightly rusty and wet. Transparent BG, 1:1 frame.
```

### `icon_route_data`

```
[STYLE PREAMBLE]

Subject: a folded paper map quartered, with a single mint pushpin through it and a hand-drawn route line in mint marker visible on a partially-folded edge. Slight curl on the corner of the paper. Three-quarter angle. Transparent BG, 1:1 frame.
```

### `icon_blueprints`

```
[STYLE PREAMBLE]

Subject: a tightly rolled blueprint with a sky-blue rubber band around it, the visible end of the roll showing faint sky-blue technical lines and a rainproof wax seal at the tip. Three-quarter angle. Transparent BG, 1:1 frame.
```

### `icon_route_memory`

```
[STYLE PREAMBLE]

Subject: a small loose knot of cable that glows faintly mint from inside the loops, like a memory-shape. Three-quarter angle. The cable is matte black with mint light bleeding through the gaps. Transparent BG, 1:1 frame. Slight diffuse glow into the alpha.
```

---

## Project state icons (in-village, 128×128)

These are the small detail icons that overlay onto the building tier art when a project is complete. They double as Project Board panel icons.

### `proj_skylights`

```
[STYLE PREAMBLE]

Subject: a stack of three trapezoidal skylight panels, edges sealed with copper tape, water beading on the glass. Mint backlight glowing up through the panels, amber edge highlights. Three-quarter angle. Transparent BG, 1:1 frame.
```

### `proj_beacon`

```
[STYLE PREAMBLE]

Subject: a small waterproof relay box with a single mint pulse-light at the top, a short folded antenna spike, and a sky-blue cable looping out the side. Slight rain on the box surface. Three-quarter angle. Transparent BG, 1:1 frame.
```

### `proj_switchyard_map`

```
[STYLE PREAMBLE]

Subject: a hand-drawn switchyard route map on water-warped paper, with mint and amber lines tracing a path through suggested breaker and drain symbols (no real text), a sticky note in the corner. Pinned to a piece of cork visible at the edges. Slight rain damage on one corner. Transparent BG, 1:1 frame, paper-mostly-flat composition.
```

### `proj_archive_terminal`

```
[STYLE PREAMBLE]

Subject: a small wall-mounted CRT terminal in a riveted steel housing, screen showing a green-mint phosphor index pattern (suggestive squiggles, not real letters). A small chain hangs from below the housing with a laminated card. Three-quarter angle. Transparent BG, 1:1 frame.
```

---

## UI illustrations

### `ui_no_expedition`

```
[STYLE PREAMBLE]

Subject: a small empty Lantern Gate scene at rest, used as a "gate idle" thumbnail in the status dock. Composition tighter than the building tier art — just the arch, two lanterns, and a faint pre-dawn sky behind. Mint lanterns at low intensity. 256×128 landscape thumbnail. Transparent background.
```

### `ui_route_lock_seal` (also available as hand-built SVG)

```
[STYLE PREAMBLE]

Subject: a small wax-seal style padlock icon. Round amber wax seal pressed onto a dark surface, with a stylized padlock impression in the wax. Slight rim highlight. 64×64, transparent BG.
```

---

## Signage / in-world type

When art needs visible "writing" (drone tape flags, switchyard placards, vending machine fronts), use this preamble *addition*:

```
[ADDITIONAL]: Any visible writing must be SUGGESTIVE squiggle marks only. No real-language words, no real fonts. Imply hand-lettering. The viewer should be able to tell "there is text here" but not read it. Numbers are also suggestive — like "two strokes and a slash."
```

This prevents Imagen/GPT from inserting invented English brand names that break the in-world feel.

---

## When GPT Image fails

GPT Image's known weaknesses:
- It fights the negative palette occasionally — re-prompting with the palette named in hex twice usually fixes it.
- It will produce illegible text by default, which is what we want here. Lean in.
- It struggles with painterly atmospheric environments — use NB2/Gemini for those.
