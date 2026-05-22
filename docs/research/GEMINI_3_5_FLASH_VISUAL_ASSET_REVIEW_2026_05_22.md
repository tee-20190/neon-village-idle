# Gemini 3.5 Flash Visual Asset Review - 2026-05-22

## Verdict

Gemini's set coheres as a useful Gearwell direction study, not as a runtime asset drop.

The strongest images understand the core thesis: a vertical machine-world where The Works is inhabited but dwarfed by route shafts, gears, columns, lamps, and memory marks. The weakest images drift into generic idle-game icons, fantasy brass relics, or design-board mockups with embedded text. None of the 32 files should be mounted blindly: every file is an opaque 1024x1024 PNG, including the object/rig concepts that would need alpha, tighter crop, and downscale work before runtime.

Recommendation: use the six copied reference images for the next Stage, route-return, and Major Expedition prompt/implementation work. Do not mount this batch now. Regenerate any runtime sprite, rig icon, or UI tile from stricter prompts with transparent-output requirements and the Gearwell mechanism palette enforced.

## Evidence

- Source folder: `visuals/gpt pro extended/gemini 3.5 flash collab/`
- Inventory count: 32 images.
- Pixel facts: all 32 are 1024x1024 opaque PNGs with corner alpha 255.
- Contact sheet: `test-results/visual-asset-review/gemini_3_5_flash_collab_2026_05_22/contact_sheet_all_4x8.jpg`
- Screenshot-scale contact sheet: `test-results/visual-asset-review/gemini_3_5_flash_collab_2026_05_22/contact_sheet_tiny_128.jpg`
- Metadata dump: `test-results/visual-asset-review/gemini_3_5_flash_collab_2026_05_22/inventory.json`
- Reviewed reference copies: `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/`

## Scoring Rubric

Score is a 10-point fit check against the requested criteria: vertical machine-world read, inhabited-but-dwarfed Works, mechanism dominance, palette lock, no forbidden drift, route/ascent readability, screenshot-scale silhouette, current runtime usefulness, reduced-motion/browser fit, and low risk of misleading direction.

Status meanings:
- `CANONICAL_RUNTIME_CANDIDATE`: could be mounted soon only after crop/downscale/format treatment.
- `REFERENCE_ONLY`: good current-direction evidence, not runtime-ready.
- `PROMPT_ANCHOR`: useful mainly as a prompt/reference seed for another generation.
- `REJECT`: wrong identity, risky drift, or not worth carrying forward.

## Full Inventory

| # | Filename | Dim | Size | Class | Score | Status | Notes |
|---:|---|---:|---:|---|---:|---|---|
| 1 | `beyond_external_wall_1779419065246.png` | 1024x1024 | 624.0 KB | tier glimpse | 6/10 | PROMPT_ANCHOR | Strong scale and exterior mystery, but too wall/fantasy-adventure and not useful for first-cycle runtime. |
| 2 | `crown_sextant_1779418995603.png` | 1024x1024 | 433.5 KB | rig/object concept | 4/10 | REJECT | Reads as a polished fantasy sextant; gold/chrome risk is high and not tied to the current sim surface. |
| 3 | `expedition_manifest_1779419025659.png` | 1024x1024 | 627.7 KB | route postcard / return manifest | 4/10 | REJECT | Fake English/numerals and gray product-render background make it misleading as a diegetic manifest. |
| 4 | `gearwell_arc_lamp_cage_1779418894096.png` | 1024x1024 | 556.7 KB | rig/object concept | 6/10 | PROMPT_ANCHOR | Good lamp-cage idea and mint/amber read; opaque square object render, not a runtime sprite. |
| 5 | `gearwell_ascend_ready_1779418825983.png` | 1024x1024 | 803.0 KB | master identity frame | 8/10 | CANONICAL_RUNTIME_CANDIDATE | Strong Light/Charge machine metaphor; would need crop, tone check, and non-SVG integration plan before mounting. |
| 6 | `gearwell_clockwork_module_1779418838822.png` | 1024x1024 | 793.6 KB | rig/object concept | 6/10 | PROMPT_ANCHOR | Useful brass/pipe workbench mood; embedded fake schematic text keeps it out of runtime. |
| 7 | `gearwell_coil_basket_1779418666978.png` | 1024x1024 | 581.9 KB | rig/object concept | 4/10 | REJECT | White ceramic/chrome-like cylinder and clean isolated item framing drift away from Gearwell grime. |
| 8 | `gearwell_coil_ledger_1779418853927.png` | 1024x1024 | 933.9 KB | UI/ledger material tile | 6/10 | PROMPT_ANCHOR | Good tactile ledger-and-coil table; fake paper text and full scene make it unsuitable as UI material. |
| 9 | `gearwell_cycle2_memory_1779418625978.png` | 1024x1024 | 877.9 KB | master identity frame | 8/10 | REFERENCE_ONLY | Strong cycle-memory platform, seal, and remembered machine mood; square full scene, not direct runtime. |
| 10 | `gearwell_expedition_ceremony_1779418612687.png` | 1024x1024 | 687.2 KB | master identity frame | 8/10 | CANONICAL_RUNTIME_CANDIDATE | Best Major Expedition emotion beat; needs 16:9/Stage crop and reduced-motion fallback if mounted. |
| 11 | `gearwell_fresh_entry_1779418402694.png` | 1024x1024 | 722.6 KB | master identity frame | 8/10 | REFERENCE_ONLY | Clear first-entry cutaway with tiny inhabited Works and huge gears; useful identity reference. |
| 12 | `gearwell_gear_stair_1779418677762.png` | 1024x1024 | 679.5 KB | tier glimpse | 6/10 | PROMPT_ANCHOR | Good stair/ascent cue, but too sparse and object-like for current Stage proof. |
| 13 | `gearwell_manifest_board_1779418702228.png` | 1024x1024 | 668.0 KB | UI/ledger material tile | 6/10 | PROMPT_ANCHOR | Plausible route manifest board language, but maps/text are generator artifacts. |
| 14 | `gearwell_riser_echo_1779418691227.png` | 1024x1024 | 670.4 KB | tier glimpse | 6/10 | PROMPT_ANCHOR | Pipe/steam verticality is good; route/ascent state is not readable enough for runtime. |
| 15 | `gearwell_route_active_1779418590490.png` | 1024x1024 | 655.4 KB | master identity frame | 8/10 | REFERENCE_ONLY | Strong route-spine read and machine dominance; useful to tune SVG route spine, not to replace it. |
| 16 | `gearwell_route_needle_1779418653423.png` | 1024x1024 | 569.6 KB | rig/object concept | 5/10 | PROMPT_ANCHOR | Clean compass/needle silhouette, but too polished and generic without Gearwell context. |
| 17 | `gearwell_route_returned_1779418602789.png` | 1024x1024 | 765.2 KB | route postcard / return manifest | 9/10 | CANONICAL_RUNTIME_CANDIDATE | Best of the set: vertical return shaft, manifest card, inhabited ledges, route/ascent readability. |
| 18 | `gearwell_salvage_yoke_1779418639248.png` | 1024x1024 | 496.7 KB | rig/object concept | 5/10 | PROMPT_ANCHOR | Good claw silhouette, but it reads as a generic grapple item and lacks alpha/runtime readiness. |
| 19 | `gearwell_stair_compass_1779418880066.png` | 1024x1024 | 366.8 KB | rig/object concept | 4/10 | REJECT | Looks like a clean capsule gauge, not a stair compass or lived-in Gearwell rig. |
| 20 | `gearwell_tier1_works_1779418716828.png` | 1024x1024 | 874.9 KB | master identity frame | 8/10 | REFERENCE_ONLY | Very good inhabited Works under massive pillars; slightly too village-forward for the new machine-world lock. |
| 21 | `gearwell_tier2_gears_1779418729828.png` | 1024x1024 | 732.7 KB | tier glimpse | 7/10 | PROMPT_ANCHOR | Good Gears-tier mood and silhouette; useful for future upper-tier generation. |
| 22 | `gearwell_tier3_risers_1779418740210.png` | 1024x1024 | 713.5 KB | tier glimpse | 6/10 | PROMPT_ANCHOR | Good riser pipes/steam, but too corridor-like and not distinct enough at small scale. |
| 23 | `gearwell_window_glimpse_1779418866427.png` | 1024x1024 | 798.8 KB | tier glimpse | 7/10 | PROMPT_ANCHOR | Strong window/aperture concept for project payoff; needs less literal porthole framing next time. |
| 24 | `gearwell_works_waking_1779418811364.png` | 1024x1024 | 784.4 KB | master identity frame | 7/10 | PROMPT_ANCHOR | Good crank/conveyor awakening metaphor; close crop and jars/CRT foreground make it less canonical. |
| 25 | `lantern_governor_1779418427039.png` | 1024x1024 | 541.3 KB | rig/object concept | 7/10 | PROMPT_ANCHOR | Best rig-object concept: clear lamp governor, brass/verdigris, readable silhouette; needs transparent regen. |
| 26 | `reaches_crown_veil_1779419052281.png` | 1024x1024 | 655.4 KB | tier glimpse | 2/10 | REJECT | It is a labeled design-board mockup with literal text and pale sky; harmful as canon evidence. |
| 27 | `resource_chip_layout_1779419040164.png` | 1024x1024 | 363.7 KB | UI/ledger material tile | 3/10 | REJECT | Generic mobile/idle icon strip; current runtime should keep hand-built SVG/CSS resource grammar. |
| 28 | `rig_socket_panel_1779419008143.png` | 1024x1024 | 551.5 KB | UI/ledger material tile | 5/10 | PROMPT_ANCHOR | Three-socket idea is relevant, but gray plate and product-render feel are not current UI-ready. |
| 29 | `salvaged_ledger_panel_1779418450157.png` | 1024x1024 | 914.7 KB | UI/ledger material tile | 6/10 | PROMPT_ANCHOR | Good salvaged ledger material stack; text noise and opaque scene prevent runtime use. |
| 30 | `sump_salvage_dive_1779418413853.png` | 1024x1024 | 644.1 KB | route postcard / return manifest | 7/10 | PROMPT_ANCHOR | Solid route mood for a salvage/sump expedition; weaker vertical Gearwell identity. |
| 31 | `tier_horizon_rainline_1779418467455.png` | 1024x1024 | 712.8 KB | tier glimpse | 8/10 | PROMPT_ANCHOR | Strong horizon/rainline tier glimpse with scale and gear silhouette; useful for later route/tier prompts. |
| 32 | `veil_gyroscope_1779418982200.png` | 1024x1024 | 580.7 KB | rig/object concept | 4/10 | REJECT | Reads as fantasy/cosmic gold jewelry with purple orb; high drift risk. |

## Top 5 Strongest Images

1. `gearwell_route_returned_1779418602789.png` - Best direct match for route-return visual grammar: shaft, height, manifest/stamp, tiny human layer, and machine-world scale.
2. `gearwell_fresh_entry_1779418402694.png` - Best first-entry identity frame: The Works is alive but dwarfed by gears and vertical mystery.
3. `gearwell_cycle2_memory_1779418625978.png` - Best prestige memory proof: a physical cog seal/platform that says the machine remembers.
4. `gearwell_expedition_ceremony_1779418612687.png` - Best ceremony emotion: upward charge discharge and launch energy are immediately readable.
5. `gearwell_ascend_ready_1779418825983.png` - Best physical reservoir metaphor: Light/Charge columns feel like ascent machinery rather than abstract meters.

Honorable mentions: `gearwell_route_active_1779418590490.png`, `gearwell_tier1_works_1779418716828.png`, and `tier_horizon_rainline_1779418467455.png`.

## Top 5 Rejects

1. `reaches_crown_veil_1779419052281.png` - It is a labeled concept board, not world art.
2. `resource_chip_layout_1779419040164.png` - Generic idle resource icons; pushes the game toward ordinary UI chrome.
3. `expedition_manifest_1779419025659.png` - Fake text and numbers would mislead route/manifest design.
4. `gearwell_coil_basket_1779418666978.png` - White/chrome-clean item render breaks the mechanism palette.
5. `veil_gyroscope_1779418982200.png` - Fantasy relic/cosmic jewelry drift; not Gearwell machinery.

Close reject: `crown_sextant_1779418995603.png` for similar fantasy-polished drift.

## Safe Uses For Current Work

Safe as references now:
- Stage composition: `gearwell_fresh_entry`, `gearwell_tier1_works`, `gearwell_route_active`.
- Route return/postcard grammar: `gearwell_route_returned`, `sump_salvage_dive`.
- Major Expedition/cycle memory: `gearwell_expedition_ceremony`, `gearwell_ascend_ready`, `gearwell_cycle2_memory`.
- Future tier prompt anchors: `tier_horizon_rainline`, `gearwell_tier2_gears`, `gearwell_tier3_risers`, `gearwell_window_glimpse`.
- Future rig prompt anchors: `lantern_governor`, `gearwell_arc_lamp_cage`, `gearwell_salvage_yoke`.

Not safe for current runtime:
- Any object/rig concept as a sprite. They are opaque, square, and not alpha-cut.
- Any UI/ledger tile as actual interface material. Fake generated text and map marks would undermine the ledger surface.
- Any rejected fantasy/gold/chrome relic image.

## Copied Reference Set

Copied to `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/`:

- `gearwell_route_return_postcard_reference.png`
- `gearwell_major_expedition_ceremony_reference.png`
- `gearwell_ascend_ready_machine_reference.png`
- `gearwell_cycle2_memory_reference.png`
- `gearwell_fresh_entry_cutaway_reference.png`
- `gearwell_route_spine_active_reference.png`

No optimized WebP derivatives were created because no asset is being mounted in runtime in this pass.

## Required Treatment Before Runtime

For route-return postcard or ceremony frame:
- Crop to the runtime surface instead of stretching the square source.
- Downscale to the actual target size, likely 720-960 px wide for postcard use or 1280x720 for ceremony use.
- Export WebP/JPG derivative under `visuals/generated/runtime/...`.
- Add dark/ink gradient overlays so UI text remains readable.
- Keep generated text out of the player-facing frame, or crop it away.
- Verify reduced-motion fallback if used in a ceremony.

For rig/project sprites:
- Regenerate rather than extract.
- Require transparent PNG with corner alpha 0.
- Center one object, no background scene, no fake text.
- Downscale to 128-256 px after alpha check.
- Favor `lantern_governor` as the style anchor for rig material quality.

For UI/ledger materials:
- Do not use fake generated text in runtime.
- Use CSS/SVG for functional UI, with generated art only as low-opacity material texture if heavily cropped and text-free.

## Exact Next Implementation Recommendation

Do not mount now. The current `Stage.tsx` already implements the correct durable direction: state-derived SVG machinery, route spine, reservoirs, rig sockets, project plates, route return stamp, and cycle memory. Mounting this square opaque batch would weaken that by turning the Stage back into a background image.

Next narrow move: create a route-return postcard overlay prototype using `gearwell_route_returned` only as a reference, not as the final art. Either regenerate a 1024x640 route-return postcard with no readable text and a clear empty overlay area, or hand-build a CSS/SVG manifest card over the existing Stage route-return state. If a raster is mounted, mount one optimized derivative behind the existing gameplay return stamp, not instead of it.

