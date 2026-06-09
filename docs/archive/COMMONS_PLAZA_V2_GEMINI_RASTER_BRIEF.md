> **ARCHIVED 2026-06-09** — Commons Plaza is a killed-direction surface per the 2026-05-17 WTA pivot.

# Commons Plaza v2 - NB2 Raster Generation Package

Legacy filename retained for stable references. This is the current source of truth for producing the five external Commons Plaza raster planes.

Status: refreshed after the 2026-05-12 UTC `npm.cmd run visual:qa` pass. The QA run produced 30 captures with 0 errors, 0 warnings, 0 console errors, and 0 page errors. The generated contact sheet at `test-results/visual-qa/latest/screenshot-grid.png` confirms the current live Commons surface is layout-safe but still uses the old Rainline Plate v1 skyline fallback until these five raster planes exist.

Do not generate images in Codex. The user runs these prompts manually. Codex only consumes the approved files after they are saved at the exact paths below.

## Runtime Contract

Tool: Nano Banana 2 / Gemini 3.1 Flash Image first. Use Nano Banana Pro only if NB2 misses Plane 3 building identity or Plane 5 alpha/occlusion after one serious attempt.

Output resolution: 1920x1080 PNG, 16:9.

Save paths:

- `visuals/generated/hub/commons_plaza/plane1_sky_fog.png`
- `visuals/generated/hub/commons_plaza/plane2_far_silhouettes.png`
- `visuals/generated/hub/commons_plaza/plane3_mid_buildings.png`
- `visuals/generated/hub/commons_plaza/plane4_walk_plane.png`
- `visuals/generated/hub/commons_plaza/plane5_foreground_occluders.png`

Live stack in `src/village/CommonsPlazaV2Stack.tsx`:

- Plane 1 at z-index 0.
- Plane 2 at z-index 1.
- Plane 3 at z-index 2.
- Plane 4 at z-index 3.
- Phaser avatar/click layer sits above Plane 4.
- `CommonsPlazaV2Overlay` sits at z-index 5.
- Plane 5 sits at z-index 6.

Alpha contract:

- Plane 1 is fully opaque.
- Plane 2 has transparent sky above the roofline.
- Plane 3 has transparent regions above and around named buildings.
- Plane 4 has transparent upper half; only ground/walk lane imagery in the lower half.
- Plane 5 is mostly transparent with discrete foreground prop islands.

Raster paints only the static world. Do not paint avatar, Miri, drones, route pins, falling rain streaks, puddle ripple rings, Project Board micro labels, dispatch crate, beacon halos, or English labels. Those belong to SVG/React overlays and are currently QA-watchlisted if they read as debug geometry/text.

## Shared Side-On Hub Preamble

Paste this exact preamble at the top of each plane prompt below. This replaces the older 3/4 isometric `imagen.md` preamble for hub raster planes.

```text
Painterly hand-illustrated game backdrop for Rainline Commons, a cozy cyberpunk infrastructure village in steady rain. Side-on parallax stage, not isometric, not top-down, not a map, not a diorama viewed from above. Locked palette only: deep background #080a12, ink-soft shadows #10131f, mint #84f7d5, sky-blue #79d9ff, amber #ffca7a, violet #9aa2ff, body-text pale mint #ecfff8 only if text is explicitly allowed. Warm amber comes from windows and lantern glass, mint comes from lantern lines and moss seams, cool sky-blue comes from rain-wet surfaces, violet comes only from distant relay pylons. Patched glass, sealed seams, tape, zip ties, blue tarp repairs, steam from grates, drips, water pooling, vines on repurposed structure, glowing moss in cracks, improvised antennas, soft amber windows. Cozy damp infrastructure, lived-in and repaired, never clean corporate tech.
```

## Plane 1 Prompt - Sky / Fog / Pylons

```text
Painterly hand-illustrated game backdrop for Rainline Commons, a cozy cyberpunk infrastructure village in steady rain. Side-on parallax stage, not isometric, not top-down, not a map, not a diorama viewed from above. Locked palette only: deep background #080a12, ink-soft shadows #10131f, mint #84f7d5, sky-blue #79d9ff, amber #ffca7a, violet #9aa2ff, body-text pale mint #ecfff8 only if text is explicitly allowed. Warm amber comes from windows and lantern glass, mint comes from lantern lines and moss seams, cool sky-blue comes from rain-wet surfaces, violet comes only from distant relay pylons. Patched glass, sealed seams, tape, zip ties, blue tarp repairs, steam from grates, drips, water pooling, vines on repurposed structure, glowing moss in cracks, improvised antennas, soft amber windows. Cozy damp infrastructure, lived-in and repaired, never clean corporate tech.

SUBJECT:
Paint the deepest background layer for Commons Plaza: evening rain sky, rainline fog, and distant relay pylons. The top 60% is a deep #080a12 to #10131f rain sky with subtle painterly vertical texture, no stars, no moon, no hard cloud shapes. The lower 40% is a soft sky-blue fog band where the rainline crosses the horizon, slightly curved and low contrast. Three to five broken violet relay pylon silhouettes stand far back in the haze; they are incomplete ironwork shapes, not full modern towers, with at most one tiny violet blink point each. The layer should feel like distant weather and infrastructure breathing behind the village, not a city skyline.

COMPOSITION AND FORMAT:
Output one 1920x1080 PNG. This plane is fully opaque and fills the full frame. Keep detail low and atmospheric so Planes 2-5 can read in front of it. No building foreground, no walk lane, no props, no lantern strings crossing the frame. Make the lower fog band readable behind transparent gaps in later planes.

INHERITANCE / PRESERVE:
No source image required. Preserve the side-on hub direction from `docs/HUB_VISUAL_DESIGN_DIRECTION.md`: this is not Rainline Plate v1, not the old skyline/capsule backdrop, and not a top-down map.

NEGATIVES:
No pure white. No chrome. No hot pink. No saturated red. No saturated yellow. No coral. No readable text. No people. No faces. No falling rain streak overlay. No continuous city rectangle band. No cyberpunk 2077 red-magenta palette.

TOOL: NB2 / Gemini 3.1 Flash Image
SELF-GRADE: 14/15 predicted
PREDICTED FAILURE MODE: The model may add a moon, stars, or a generic city skyline.
NEGATIVE INSURANCE: "No stars, no moon, no modern skyscraper geometry, no continuous city rectangle band."
```

## Plane 2 Prompt - Far Roofline Silhouettes

```text
Painterly hand-illustrated game backdrop for Rainline Commons, a cozy cyberpunk infrastructure village in steady rain. Side-on parallax stage, not isometric, not top-down, not a map, not a diorama viewed from above. Locked palette only: deep background #080a12, ink-soft shadows #10131f, mint #84f7d5, sky-blue #79d9ff, amber #ffca7a, violet #9aa2ff, body-text pale mint #ecfff8 only if text is explicitly allowed. Warm amber comes from windows and lantern glass, mint comes from lantern lines and moss seams, cool sky-blue comes from rain-wet surfaces, violet comes only from distant relay pylons. Patched glass, sealed seams, tape, zip ties, blue tarp repairs, steam from grates, drips, water pooling, vines on repurposed structure, glowing moss in cracks, improvised antennas, soft amber windows. Cozy damp infrastructure, lived-in and repaired, never clean corporate tech.

SUBJECT:
Paint the far-mid village roofline silhouettes that sit in front of Plane 1. This layer is a broken sequence of outer-ring tenement clusters, not a single skyline wall. Each cluster contains 3-5 stacked damp buildings with uneven rooflines, tarped roof patches, small antennas, occasional vine shapes, and a few amber window pinpricks softened by fog. Leave visible gaps between clusters so the Plane 1 sky and rainline fog show through. The silhouette mass uses #10131f with sky-blue wet edge fill, and the window pinpricks are sparse amber at low intensity.

COMPOSITION AND FORMAT:
Output one 1920x1080 PNG with alpha. The top half above the silhouette tops must be transparent alpha=0. The bottom half contains only the broken far roofline mass, feathered by fog near its top edge. Do not paint any named Commons buildings here; Solder Nook, Lantern Gate, Glowhouse, and Project Board belong to Plane 3. Keep this layer lower contrast than Plane 3.

INHERITANCE / PRESERVE:
No source image required. Preserve the side-on parallax role: this is a depth layer behind the legibility buildings, not the hero village itself.

NEGATIVES:
No pure white. No chrome. No text. No people. No faces. No full modern skyscrapers. No continuous rectangle skyline. No old Rainline Plate v1 computer-screen backdrop. No falling rain streaks. No route pins, labels, drones, or board cards.

TOOL: NB2 / Gemini 3.1 Flash Image
SELF-GRADE: 13/15 predicted
PREDICTED FAILURE MODE: The model may collapse the silhouettes into a rectangular skyline band.
NEGATIVE INSURANCE: "Broken clusters with visible fog gaps; never a continuous rectangle skyline."
```

## Plane 3 Prompt - Mid Buildings / Legibility Layer

```text
Painterly hand-illustrated game backdrop for Rainline Commons, a cozy cyberpunk infrastructure village in steady rain. Side-on parallax stage, not isometric, not top-down, not a map, not a diorama viewed from above. Locked palette only: deep background #080a12, ink-soft shadows #10131f, mint #84f7d5, sky-blue #79d9ff, amber #ffca7a, violet #9aa2ff, body-text pale mint #ecfff8 only if text is explicitly allowed. Warm amber comes from windows and lantern glass, mint comes from lantern lines and moss seams, cool sky-blue comes from rain-wet surfaces, violet comes only from distant relay pylons. Patched glass, sealed seams, tape, zip ties, blue tarp repairs, steam from grates, drips, water pooling, vines on repurposed structure, glowing moss in cracks, improvised antennas, soft amber windows. Cozy damp infrastructure, lived-in and repaired, never clean corporate tech.

SUBJECT:
Paint the named Commons buildings as the legibility layer. Left third: Solder Nook is a low, squat wet workshop with a blue-tarp roof tied down by frayed waxed cord, weathered wood planks, patched tin, a right-facing door, one amber slit window, copper-tape seams, a grease rag on a small exterior bench, and a faint mint-tinged smoke wisp from a small chimney. Right-center: Lantern Gate is the tallest silhouette in the whole scene, a warm wet stone arch with an open portal, clustered amber hand-blown lanterns on iron chain inside the arch, mint moss in stone cracks, darker wet base stones, and a faint violet rim on the upper edge. Far-right rear: Glowhouse is only a partial patched-glass roof sliver behind Lantern Gate, with mismatched panes, copper tape, taped cracks, condensation, vines pressing against glass, and a green-gold grow-light bleed. Center: Project Board is demoted to a covered civic doorway under a sagging tin awning, with a waterproof board shape and textureless pinned cards under one small amber lantern; it must not compete with the other buildings.

COMPOSITION AND FORMAT:
Output one 1920x1080 PNG with alpha. Transparent regions above and around the buildings must reveal Planes 1-2. Lantern Gate occupies roughly the right-center 25% of frame width and about 70% frame height; it is the strongest amber hit. Solder Nook occupies roughly the left third and about 40% frame height. Glowhouse is a far-right rear sliver, roughly 15% frame width and 30% frame height, not a full standalone building. Project Board is center and smaller, roughly 12% frame width and 25% frame height. Keep the lower building foundations aligned with the future walk lane on Plane 4.

INHERITANCE / PRESERVE:
No source image required. Preserve the current hub canon: Commons is a side-on arrival street; Project Board's full identity lives in `project-board-archive`; Lantern Gate dominates this zone.

NEGATIVES:
No pure white. No chrome. No hot pink. No saturated red. No coral warning bounce. No readable text or symbols on the board cards. No people. No faces. No avatar. No drones. No route pins. No falling rain streaks. No four equal-weight buildings. No full Glowhouse building. No shopfront reading for Solder Nook.

TOOL: NB2 / Gemini 3.1 Flash Image; escalate to Nano Banana Pro only if NB2 cannot keep all four building roles distinct
SELF-GRADE: 12/15 predicted
PREDICTED FAILURE MODE: The model may make all buildings equal weight or render Glowhouse as a full building.
NEGATIVE INSURANCE: "Lantern Gate tallest and strongest amber; Glowhouse is only a far-right rear glass-roof sliver; Project Board is small."
```

## Plane 4 Prompt - Walk Plane / Ground

```text
Painterly hand-illustrated game backdrop for Rainline Commons, a cozy cyberpunk infrastructure village in steady rain. Side-on parallax stage, not isometric, not top-down, not a map, not a diorama viewed from above. Locked palette only: deep background #080a12, ink-soft shadows #10131f, mint #84f7d5, sky-blue #79d9ff, amber #ffca7a, violet #9aa2ff, body-text pale mint #ecfff8 only if text is explicitly allowed. Warm amber comes from windows and lantern glass, mint comes from lantern lines and moss seams, cool sky-blue comes from rain-wet surfaces, violet comes only from distant relay pylons. Patched glass, sealed seams, tape, zip ties, blue tarp repairs, steam from grates, drips, water pooling, vines on repurposed structure, glowing moss in cracks, improvised antennas, soft amber windows. Cozy damp infrastructure, lived-in and repaired, never clean corporate tech.

SUBJECT:
Paint the wet horizontal walk plane where the avatar will move. The lower half of the frame is rain-dark pavement and cobblestone arrival lane with discrete puddles, amber reflections from Lantern Gate, mint reflections from moss and lantern cable glow, and cool sky-blue reflection in deeper water. Add a drain grate slightly right of center with a low mint-tinted steam wisp, cracked paving stones, rainwater channels along edges, a low curb, and foundation threshold suggestions for Solder Nook and Lantern Gate. The ground should make the player feel physically in the village, not looking at a flat UI backdrop.

COMPOSITION AND FORMAT:
Output one 1920x1080 PNG with alpha. The upper 50% of the frame must be transparent alpha=0. Imagery exists only in the lower 50%, with the clearest horizontal walking lane through the middle-lower band. Puddles must be irregular and material, not UI rings. Keep the central lane open for avatar traversal.

INHERITANCE / PRESERVE:
No source image required. Preserve room for Plane 5 occluders and for the Phaser avatar between Plane 4 and Plane 5. This layer should visually connect to the building foundations in Plane 3.

NEGATIVES:
No pure white. No chrome. No people. No avatar. No Miri. No drones. No route pins. No dispatch crate. No puddle ripple rings. No falling rain streak overlay. No uniform mirror band. No grid, debug circles, labels, or text.

TOOL: NB2 / Gemini 3.1 Flash Image
SELF-GRADE: 14/15 predicted
PREDICTED FAILURE MODE: The model may paint a full opaque street scene that blocks deeper layers.
NEGATIVE INSURANCE: "Upper 50% transparent alpha=0; lower half only ground and immediate walk-lane materials."
```

## Plane 5 Prompt - Foreground Occluders

```text
Painterly hand-illustrated game backdrop for Rainline Commons, a cozy cyberpunk infrastructure village in steady rain. Side-on parallax stage, not isometric, not top-down, not a map, not a diorama viewed from above. Locked palette only: deep background #080a12, ink-soft shadows #10131f, mint #84f7d5, sky-blue #79d9ff, amber #ffca7a, violet #9aa2ff, body-text pale mint #ecfff8 only if text is explicitly allowed. Warm amber comes from windows and lantern glass, mint comes from lantern lines and moss seams, cool sky-blue comes from rain-wet surfaces, violet comes only from distant relay pylons. Patched glass, sealed seams, tape, zip ties, blue tarp repairs, steam from grates, drips, water pooling, vines on repurposed structure, glowing moss in cracks, improvised antennas, soft amber windows. Cozy damp infrastructure, lived-in and repaired, never clean corporate tech.

SUBJECT:
Paint the foreground prop islands that make the avatar pass behind the world. Foreground-left: a tall wet iron lantern post enters from the bottom-left, about 80% frame height, with a small amber glass lantern at the top and waxed cord around the base. Center-left lower third: a half-height wooden rain barrel about 35% frame height, wet staves, oxidized copper hoop bands, water just below the rim, and one drip down the outside. Lower-right: a stack of 2-3 wooden expedition crates about 30% frame height with a damp canvas tarp over the top and mint moss along the bottom edge. Lower-center-right: a cable spool on its side, about 25% frame height, partly in a puddle, with copper-mint cable trailing off-frame. Upper third: a thin iron lantern cable bows across the frame with 4-6 small amber bulbs at irregular intervals. Upper-right: a sagging tin awning edge extends in from the right with visible drip points and dangling cable wisps.

COMPOSITION AND FORMAT:
Output one 1920x1080 PNG with alpha. The frame is mostly transparent alpha=0 except for discrete opaque prop islands. Props must have crisp alpha edges so the avatar can pass behind them. At least one prop must cross the central walk-lane area without blocking the lane completely. Avoid any continuous foreground band; the player needs transparent gaps between prop islands.

INHERITANCE / PRESERVE:
No source image required. Preserve the Plane 5 role from `src/village/CommonsPlazaV2Stack.tsx`: it sits above the Phaser avatar layer at z-index 6 and creates partial avatar occlusion.

NEGATIVES:
No pure white. No chrome. No text. No people. No faces. No avatar. No drones. No route pins. No dispatch crate. No full opaque background. No continuous foreground wall. No oversized prop that blocks the whole lane. No falling rain streaks; only static wetness and small drip points.

TOOL: NB2 / Gemini 3.1 Flash Image; escalate to Nano Banana Pro only if alpha edges or prop separation fail
SELF-GRADE: 12/15 predicted
PREDICTED FAILURE MODE: The model may render a single opaque foreground strip instead of transparent prop islands.
NEGATIVE INSURANCE: "Mostly transparent alpha=0, discrete prop islands, transparent gaps, no continuous foreground band."
```

## Acceptance Check Before Landing

Reject and reroll or edit before saving into the repo if any of these fail:

- Plane paths and filenames match the runtime contract exactly.
- Plane 1 is opaque; Planes 2-5 have the required transparent regions.
- All five files are 1920x1080 PNGs.
- Plane 3 makes Solder Nook, Lantern Gate, Glowhouse sliver, and Project Board doorway individually nameable.
- Lantern Gate is the strongest amber hit.
- Plane 5 has at least one center-lane occluder and remains mostly transparent.
- No raster plane contains avatar, Miri, drones, route pins, falling rain streaks, puddle rings, debug circles, Project Board micro labels, or readable text.
- Composite all five planes over the current app before declaring the set done, then run `npm.cmd run visual:qa`.
