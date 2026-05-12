# Visual Style Guide — Rainline Commons

Extends `DESIGN.md` and `DESIGN_CONTENT_STYLE.md` with visual specifics. Where this guide and the design docs disagree, the design docs win.

## Identity (one-line)

Cozy cyberpunk infrastructure village in steady rain. Soft neon, repaired-corporate-tech, warm windows, polite alarms. Cute, weird, mildly suspicious. Not parody, not grim.

## Locked Palette

Mirror `src/index.css` exactly. **Do not** introduce new hues; tone with opacity instead.

| Token | Hex | Use |
|-------|-----|-----|
| Ink | `#080a12` | Deepest background, sky away from light sources |
| Ink Soft | `#10131f` | Mid-shadow, building interiors |
| Panel | `#091118` (90% opacity) | UI panel base |
| Panel Soft | `#13202d` (82% opacity) | UI panel hover/secondary |
| Mint | `#84f7d5` | Primary accent. Lantern light, mint moss, project-ready glow, eyebrow text |
| Sky | `#79d9ff` | Cool neon, water reflections, beacon trim |
| Coral | `#ff8c8c` | Warning, expedition active, danger trim |
| Amber | `#ffca7a` | Locked/awaiting state, warm windows, attention badges |
| Violet | `#9aa2ff` | Distant signal lights, archive UI, cool secondary |
| Text | `#ecfff8` | Body copy, primary readout |
| Text Mute | `rgba(236,255,248,0.68)` | Body copy secondary |

### Light recipe

- **Key**: warm amber from windows + mint from lantern lines.
- **Fill**: cool sky-blue from rain-wet surfaces.
- **Rim**: violet from distant relay pylons.
- **Bounce**: coral only on active expedition states or warning trim.

Avoid pure white. Avoid saturated red, saturated yellow, or hot pink. Avoid blacker-than-ink shadows — the ink is the floor.

## Typography

- UI font: Inter (already in CSS). Generated assets should not embed type unless they're specifically labeled signage.
- Background signage, drone tape flags, distant billboards, exterior labels, sticky notes in dioramas, and switchyard placards: squiggle-only marks. No readable English.
- Diegetic information surfaces whose job is to communicate, such as maps, route lists, posted schedules, and the Project Board chalk surface: English is allowed, but it must read hand-drawn or chalk-rendered. Never use clean Helvetica-style UI text inside generated art.
- Numerals on art assets: avoid. Numbers belong in UI overlays.

## Composition Rules

- **Camera angle**: 3/4 top-down isometric for buildings and routes (feel: Stardew Valley × Citizen Sleeper × early Hyper Light Drifter). The Phaser scene is roughly top-down, so all building art should compose with viewer 30-45° above ground.
- **Format**:
  - Buildings: 512×512 PNG, transparent background, 1 building filling ~60% of frame, ground shadow included.
  - Route cards: 512×320 PNG, opaque, painterly diorama (no transparent BG, route cards are full-bleed in UI).
  - Project state icons: 128×128 PNG, transparent, single object on neutral mint glow.
  - Resource icons: 64×64 SVG (preferred) or PNG, monochrome+single accent, transparent.
  - Portraits: 256×384 PNG, transparent, ¾ pose.
  - Hub raster planes: 1920×1080 PNG, 16:9, side-on parallax. Plane 1 can be opaque; foreground/mid planes must honor their alpha contract.
  - Video loops: 1280×720 source by default, 6-10s, seamlessly looping where used as ambience.
- **Negative space**: leave ~15% breathing room around the subject. UI overlays sit on top.
- **Detail density**: enough texture to feel hand-crafted, not so busy that thumbnails turn into mush. Test by squinting at 50% scale.

## Tone Anchors

Yes:
- Patched glass. Sealed seams. Tape, zip ties, cable runs, blue-tarp repairs.
- Steam from grates. Drips. Water pooling. Wet asphalt sheen.
- Plant life: vines climbing repurposed signage, glowing moss in cracks.
- Lanterns strung on cable. Improvised antennas. Drones with personality (asymmetric, taped, tagged).
- Soft window lights — amber, never white-LED clinical.

No:
- Chrome, mirror-polish surfaces.
- Aggressive holograms with thick beams.
- Clean corporate tech (the corporations failed; their stuff is what got repurposed).
- Cyberpunk red-teal-only palette. Mint and amber are the leads here.
- Visible weapons, blood, body horror.
- Crowds. The village is small, four buildings, one Miri.

## Consistency Locks

Once a hero asset is approved (the **first** Glowhouse tier-1 image, typically), every other asset in that class must inherit:

1. Light direction (rain comes from ~upper left, key light from windows below-right of subject).
2. Color cast (overall warm in foreground, violet-cool in background).
3. Line weight / paint density.
4. Material vocabulary (the same kind of pipe, the same kind of rust, the same kind of moss).

For tier variants or edits, use source-image-aware editing and explicit preserve clauses. Whisk is deprecated for new work.

## Generation Strategy by Tool

| Tool | Strength | Use for |
|------|----------|---------|
| GPT-Image-2 | Precise composition, transparent backgrounds, clean silhouettes | Buildings, project icons, signage, UI illustrations, specific portraits |
| Nano Banana 2 / Gemini 3.1 Flash Image | Atmospheric water/fog, painterly depth, source-aware edits | Routes, hub raster planes, maps, boards, tier variants |
| Nano Banana Pro | Higher-cost hero stills | Steam capsule and marquee hero shots only, or a failed high-stakes raster-plane pass |
| Veo 3.1 | Short video loops with native audio | Rain ambience, gate dispatch/return ceremony loops |

Deprecated for new work: Imagen, Whisk, and Sora. Historical prompt files may still mention them for provenance.

## What Belongs in Final Implementation

- Static PNG/WebP for buildings, routes, projects, portraits, icons.
- WebM (VP9) for video loops, fallback MP4. Loops should be ≤500KB.
- SVG for HUD icons whenever possible — palette-locked, recolorable via CSS variables.

## What Does NOT Belong

- 3D models. Phaser is 2D-only by design.
- Spritesheet animations beyond simple 2-4 frame breathing/glow loops on buildings (heavier animation goes to video panes).
- Audio — separate workstream, not in this directory.
