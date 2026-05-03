# Whisk Style-Lock Workflow

For Google AI Ultra → Whisk. Whisk's job is **family coherence**. Imagen and GPT Image will drift between sessions — Whisk uses a reference image to lock the look across an entire asset class.

## When to use Whisk vs. fresh prompt

| Need | Tool |
|------|------|
| First-of-class hero asset, no reference yet | Imagen (with full preamble) |
| Variant of an approved hero (same building, different tier) | Whisk with hero as ref |
| Different subject, same family (Glowhouse hero → Solder Nook) | Whisk with hero as ref + new subject prompt |
| Wholly different class (building → portrait) | Imagen fresh, then re-anchor |

## Workflow

1. Generate `glowhouse_t1` in Imagen. Iterate 4–8 variants. Pick one. Mark `approved` in `ASSET_REGISTRY.md`.
2. Open Whisk. Upload `glowhouse_t1` as the **style** anchor. Optionally add a second image as **scene** if you have a composition reference.
3. In the prompt field, describe ONLY the subject — do NOT repeat the style preamble. Whisk pulls style from the reference image.
4. Generate. If the family-look slips (anime faces, palette drift), re-upload with `glowhouse_t1` AND a second already-approved asset to double-anchor.

## Subject-only prompts (use with `glowhouse_t1` as style ref)

### Building tiers

- **`glowhouse_t2`**: "Same Glowhouse with a stack of three or four trapezoidal skylight panels added to the roof, edges sealed in copper tape, mint and amber light spilling up through them into the rain."
- **`glowhouse_t3`**: "Same Glowhouse fully developed with multi-tier skylight stack, vines climbing the frame, hanging rain catchers on a small annex, lantern strings forming a loose canopy."
- **`solder_nook_t1`**: "A tiny lean-to workshop attached to a gray-brick wall, roll-up shutter open, soldering iron, magnifier lamp, half-disassembled drone on bench, scrap shelf to the side."
- **`solder_nook_t2`**: "Same Solder Nook with extended workbench panel, drone-packing rack with three drones, more tools on the pegboard."
- **`solder_nook_t3`**: "Same Solder Nook fully developed with a wall-mounted CRT route terminal, six drones in cradles, hanging plants, lantern strings reaching the workshop."
- **`lantern_gate_t1`**: "A wood-and-steel arch gate at the edge of the village with strung lanterns forming an arc, small dispatch desk with clipboard, blurred wet street beyond."
- **`lantern_gate_t2`**: "Same Lantern Gate with a beacon relay box added on top of the arch, single mint pulse light, folded antenna, sky-blue safety lights on each post."
- **`lantern_gate_t3`**: "Same Lantern Gate fully developed with drone landing pad on the left, two thin signal pylons behind blinking violet, dispatch desk now with a small CRT and waxed envelopes."
- **`project_board_t1`**: "A large rainproof project board under a corrugated awning, dark cork inside steel frame, rain cover open, pinned sketches and a hand-drawn village map in mint marker, task lamp at the corner."
- **`project_board_t2`**: "Same Project Board with a fresh switchyard route map pinned dead-center, sticky notes around its edges."
- **`project_board_t3`**: "Same Project Board with a small archive terminal added beside it, wall-mounted CRT, laminated index card binder on a chain."

### Routes

- **`market_alley_ruins`**: "A narrow rain-soaked alley between two-story shopfronts with shuttered noodle stalls, faded vending machine glow filtering through smoke, tape flags hanging from a small courier drone mid-alley, puddles reflecting amber and mint signage."
- **`flooded_server_farm`**: "A large industrial server hall ankle-deep in dark water that reflects the lights, rows of humming server tanks with peeled labels floating, ozone-blue arcs behind glass panels, fluorescent tube flickering amber and mint."
- **`canal_relay_rooftops`**: "A slick rooftop view across a flooded canal toward another rooftop, relay boxes on poles with mint pulse lights, antennas at odd angles, laundry lines stretched between rooftops with a string of amber lanterns, distant violet pylon."
- **`neon_drain_switchyard`**: "A sprawling drain switchyard at night, concrete channels carrying mint-glowing neon runoff, signal pylons with violet warning lights overhead, breaker boxes labeled with weathered tape, steam and rain."
- **`old_arcology_door`**: "A vast three-story megastructure hatch set into a sloped concrete arcology wall, heavy bolts ringing the door, a polite amber alarm light pulsing above, sheets of rain pouring off the overhang, small silhouette figure for scale."

### Portraits — anchor differently

For portraits, use the **Miri portrait** as its own family anchor instead of `glowhouse_t1`. Generate `portrait_miri` first via Imagen, approve it, then use it as Whisk reference for `portrait_player`.

## Drift detection

After every Whisk generation, compare side-by-side with the approved hero on these axes:

- Light direction (key from below-right, rain from upper-left).
- Saturation level (the family is muted, not loud).
- Edge style (painterly soft edge, no clean vector lines, no anime cel-shading).
- Material vocabulary (same kind of pipe, rust, moss, rain — visually).

If the new image drifts on **any** axis, reject and re-Whisk with two anchor images instead of one.

## Common Whisk failure modes

- **Whisk "averaged" the style with something cleaner**: re-anchor with two same-family images.
- **Subject got pulled toward the reference subject**: in your subject prompt, lead with "an entirely different subject:" then the description.
- **Color cast went too purple**: add a second reference that's strong in the warm-amber direction (the Glowhouse hero is naturally warm, so this is rare — but if it happens, swap in `lantern_gate_t1` as the second anchor).
