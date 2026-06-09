> **ARCHIVED 2026-06-09** — Superseded by the 2026-05-17 What Turns Above pivot (`docs/CREATIVE_DIRECTION_2026_05_17.md`); walkable-hub direction killed.

# Hub Visual Design Direction — locked 2026-05-09

**Status:** Locked spec produced from 3-turn GPT 5.5 Pro Extended collaboration on 2026-05-09. Supersedes Rainline Plate v1's "skyline/capsule backdrop" approach for the live walkable hub. Does NOT supersede the Title Screen v1 or any panel-surface flagship; those keep their existing language.

**Trigger:** Rainline Plate v1 shipped via codex /goal V1-V15 visual-track on 2026-05-09. Static rubric scored ~14/16. In-game playtest verdict from dev: *"this one is AWFUL. you need to be able to visually identify EACH building and map/area. this does not feel like the player is 'in' the world right now, it still feels like they are behind a computer screen playing a game."* See `git log` for the V3 commit (`aaea825`) and the Phaser-cover fix (uncommitted).

**Read order before authoring any flagship brief in this lane:**
1. This doc
2. `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` — hub C model + zone vocabulary
3. `src/village/hubZones.ts` — canonical 6 zone IDs
4. `visuals/generated/claude-ai/sister_chain_anchor_scenelet_v1_raw.html` — Sister + dock canon (rainline-dock plate must compose, not contradict)
5. `docs/archive/prompts/artifacts/title_screen_v1_patched.html` — the "right feel" reference inside the project

---

## Architecture: one hub art direction, two camera grammars

The 6 hub zones split naturally into outdoor and interior. Each format is applied where the scene language calls for it. Threshold = format-shift, not house-style change.

| Zone | Type | Camera grammar |
|---|---|---|
| `commons-plaza` | outdoor arrival square | side-on parallax, 5 depth planes |
| `lantern-gate-plaza` | outdoor ceremonial | side-on parallax, 4-5 depth planes |
| `rainline-dock` | outdoor pier | side-on parallax, 4 depth planes |
| `solder-nook-interior` | workshop interior | 3/4 cutaway diorama, 2-3 planes |
| `glowhouse-interior` | greenhouse interior | 3/4 cutaway diorama, 2-3 planes |
| `project-board-archive` | study/archive interior | 3/4 cutaway diorama, 2-3 planes |

**Coherence rules — what stays continuous across the threshold:**
- Same avatar scale (raincoat unchanged inside or outside)
- Same brush/pixel texture density
- Same `reference_style_lock` palette (mint/sky/amber/violet/ink — no new hues)
- Same warm/cool light hierarchy (amber = warmth, mint = lantern, violet = distant pylon, sky = wet reflection)
- Same rain palette and treatment philosophy (see Rain Rules below)
- Same doorway silhouette grammar — doors are visually obvious "camera-change portals"
- No camera novelty inside rooms (cutaway = room with floor depth, NOT pseudo-isometric map)

---

## Per-zone canonical composition

Each zone has a hero comp reference, dominant elements, foreground prop anchors, and a one-line identity.

### commons-plaza — wet horizontal arrival street

- **Comp ref:** Spiritfarer ship deck × Hollow Knight Dirtmouth × HK City of Tears
- **Identity:** *the village is breathing, not performing*
- **Staging (5 depth planes):**
  1. Sky / rainline fog / distant pylons — slow, cool, low contrast
  2. Distant roofline silhouettes — broken shapes only, NEVER a continuous rectangle band
  3. Mid-ground buildings: Solder Nook (left third), Glowhouse far-right sliver (patched glass roof + green-gold grow light, NOT a full rectangle), Lantern Gate (right-center, tallest amber vertical)
  4. Walk plane — avatar, Miri, puddles, door thresholds, drain grate
  5. Foreground occluders — half-height rain barrel, crate stack, cable spool, lantern post, awning edge that visibly blocks rain, dangling wire
- **Project Board demoted in Commons:** ships its full identity in `project-board-archive` only; in Commons it's a covered civic doorway / pinned waterproof board
- **Non-negotiable:** avatar must be partially occluded by foreground props somewhere

### lantern-gate-plaza — permanent marks + departure ritual

- **Comp ref:** Spiritfarer Everdoor × HK City of Tears / King's Station
- **Identity:** *carved seals, route pins, beacon lens, wet stone threshold*
- **Dominant elements:** huge amber Lantern Gate arch (tallest silhouette in entire hub), dispatch lectern slightly right of center, route-marker posts along ground, Miri anchor near lectern, seal-carving stones, hanging lantern chain, low plinth that occludes avatar legs
- **Back plane:** faint rainline arc + distant violet pylon

### rainline-dock — arrival from beyond, evidence-led

- **Comp ref:** Spiritfarer island docks + existing Sister-Chain Anchor Scenelet (must compose, NOT contradict)
- **Identity:** *foggy, sparse, wet rope, postcard line, water-as-mass*
- **Hard constraint:** the existing `sister_chain_anchor_scenelet_v1_raw.html` already locks Sister + dock canon — water mass to the left, rainline arc across horizon, dock/plank structure to the right, dock lantern around right-side threshold, Sister silhouette + lantern reserved in the right-side composition. The dock plate must be the wider playable version of that scenelet.
- **Dominant elements:** left two-thirds water and horizon, right third dock planks and rail, dock lantern at main vertical, Atlas stand / postcard rack just left of Sister's eventual position, mooring post / rope foreground occluder

### solder-nook-interior — wet salvage being made useful

- **Comp ref:** Stardew Valley Clint's Blacksmith × Eastward maintenance/apartment-backroom interiors
- **Identity:** *blue tarp, amber task lamp, mint solder sparks, labeled parts drawers*
- **Dominant elements:** back-left wall of salvage shelves and waterproof bins; central workbench / press as panel anchor; right-side solder lamp + small furnace glow; ceiling tarp or patched leak line; rear exit door with rain visible outside
- **Foreground anchors:** rolling tool cart, cable spool, stool, bucket under a roof leak, foreground bench edge that cuts across avatar's feet
- **Anti-trap:** NOT a generic "crafting room" — must show drone-packing hooks, improvised insulation, dry-ledger drawers protected from rain

### glowhouse-interior — greenhouse that survived something

- **Comp ref:** Stardew Valley repaired Greenhouse × Spiritfarer garden buildings × Stray Antvillage plant-life-in-salvage
- **Identity:** *patched panes, taped cracks, plants growing through damage rather than around it*
- **Dominant elements:** patched glass roof occupying upper third (rain visible on outside surface); diagonal planter rows leading from foreground to back wall; central planter table as panel anchor; right-side gutter / bucket / tube water-recovery system; rear "remembered rows" wall with old tags + flood marks
- **Foreground anchors:** broad leaf clusters, broken pane frame, hanging vine, tray stack, condensation-streaked glass edge that partially occludes avatar
- **What reads as "survived something":** mismatched replacement panes, taped cracks, bent metal ribs, old waterline stains, reused server-rack planters, gutter-fed irrigation, labels written over older labels

### project-board-archive — civic memory, not library

- **Comp ref:** Stardew Valley Community Center bulletin board × Eastward notice-wall interiors × Hades House Contractor desk
- **Identity:** *damp-proof sleeves, route stringlines, planned→built card movement*
- **Dominant elements:** full back-wall project board with route stringlines; central map table with waterproof cards; left-side archive shelves + stamp boxes; right-side primer / glyph alcove; exit door with thin rainy blue edge
- **Foreground anchors:** chair back, hanging lamp, stacked card boxes, stringline crossing close to camera, low table corner that occludes avatar

---

## Toolchain split — hybrid per plane

| Layer kind | Tool | Where it shines |
|---|---|---|
| Sky / fog / distant silhouettes / wet ground / water / glass / wood / organic plant mass / atmospheric room lighting | **Nano Banana 2 / Gemini 3.1 Flash Image raster (PNG)** | brush feel, weather, wetness, organic irregularity |
| Lantern bulbs + halos / rain masks / route pins / board cards / diegetic English labels / seal carvings / state-reactive props / interactable glows / window highlights / puddle rings / reduced-motion static replacements | **Claude.ai HTML/SVG** | precision, labels, animation, masks, state toggles |

**Decision rule:** if it needs brush, weather, fog, wetness, or organic irregularity → raster. If it needs precision, labels, animation, masks, or state toggles → SVG.

**Per-format depth budget:**
- **Outdoor side-on parallax:** 4-5 raster planes (sky/fog → far silhouette → mid-buildings → walk-plane → foreground occluders) + SVG overlay layer carrying state-reactive props
- **Interior 3/4 diorama:** 2-3 raster planes (room shell → furniture/organic mass → optional foreground occluder) + SVG layer for labels, lamps, pins, sparks, motes, state objects

**Why this avoids the 30-variant raster trap:** 6 plates × 5 alt-states would mean 30 painted variants if everything were raster. Hybrid keeps state-reactivity in the SVG layer, where it costs single-digit edits per state. Raster bases stay static.

---

## Reactive state expression — the world responds, the camera doesn't filter

Each plate ships 5 cumulative-escalation states (current contract from V2 spec, preserved): `idle | active | event-trigger | condition-applied | reduced-motion`. State transitions are expressed by **diegetic objects appearing, moving, or changing material** — never by global filters/tints/glows applied across the whole image.

**Walked-through canon for `commons-plaza` (worked example, codex applies the rule to other 5 zones):**

| State | Expression |
|---|---|
| `idle` | Village breathing. Low rain, warm windows, Lantern Gate visible but not fully awake, Solder Nook quiet, Glowhouse softly green-gold, puddles reflecting lantern strings, Miri present. Five planes balanced; nothing pulls harder than the player's walk lane. |
| `active` | A route is mid-run. Lantern Gate beacon steady, route cord/pinline taut, dispatch crate closed and tagged, one drone/crew marker missing from rack, foreground puddles show fresh boot tracks toward gate, faint pylon blink in sky plane. |
| `event-trigger` | Brief and localized. Homecoming pennant at gate, wet crate placed in walk plane, Solder Nook spark answers if drop is craft-adjacent, Miri turns toward return point, puddles ripple near crate. De-escalates into a persistent object: crate closed, tag pinned, one new board card mark elsewhere. |
| `condition-applied` | Persistent environmental change. Heavy Rainline Condition: wider puddles, sagging tarps, hooded lanterns, gutter overflow, blue-violet sheen on stone, fewer warm reflections. Architecture changes how rain behaves. Reads as "the village is under a condition," not "the camera has a tint." |
| `reduced-motion` | No rain fall animation, no lantern sway, no pulsing. Static rain streaks only where light catches them, still puddle reflections, fixed lantern halos, placed props, state objects. Legibility from composition, not motion. |

**Walked-through canon for `glowhouse-interior` (interior pattern):**

| State | Expression |
|---|---|
| `idle` | Warm humid survival. Patched glass roof, rain beads outside, steady grow lamps, condensation on panes, planter rows quiet, foreground leaves partly occluding avatar. |
| `active` | A specific row lit, irrigation tubes filled, labels turned outward, tray pulled to planter table, condensation gathers above active bed. Geometry points to work surface, NOT a global glow. |
| `event-trigger` | Bell jar / tray on table is open, small motes rise from one specimen, fresh tag clipped to a row, foreground leaf catches brief warm highlight. Settles into a normal labeled object afterward. |
| `condition-applied` | Cold: glass bluer, condensation thicker, some panes fogged, plants lean inward, gutter reservoir fuller. Warm/growth: roof beads glow amber-green, irrigation tubes brighten, leaves press against glass. Persistent, material, localized. |
| `reduced-motion` | Stop leaf sway, mote drift, droplet motion, lamp flicker. Keep still droplets, static condensation, lit row, visible tags, foreground occlusion. Damp and alive, just not animated. |

**Codex applies the same rule to the remaining 4 zones** (`lantern-gate-plaza`, `rainline-dock`, `solder-nook-interior`, `project-board-archive`) without us pre-spelling each state. Rule: *world responds, camera doesn't filter.*

---

## Rain treatment — material system, not screensaver

**Side-on outdoor zones** ship rain in 3 differentiated layers:
- **Back rain:** soft mist sheets behind buildings, low contrast, slow
- **Mid rain:** visible streaks in lantern halos, roof-edge runoff, gutter lines, water crawling down glass
- **Front rain:** sparse larger streaks, puddle splashes, foreground drips from awnings and wires

**Hard rule:** rain MUST be occluded by architecture. No rain under tarps. No rain through stone. No uniform diagonal strokes across foreground props. Rain reveals depth by disappearing behind roofs, glowing in lantern cones, and hitting puddles.

**Interior 3/4 zones:** rain is mostly outside or on boundary surfaces.
- **Glowhouse:** rain on glass roof + window panes; droplets streak; interior has humidity, leaf motion, motes, condensation — NOT falling rain everywhere
- **Solder Nook:** rain in open doorway, roof leaks, bucket drips, wet coats, window streaks; workbench stays dry and spark-lit
- **Project Board Archive:** rain heard/seen through small window or door crack; water stains on waterproof labels, curled paper edges, drip tray near entrance

---

## Hard anti-patterns

- **No "town plan / elevated plate" angle.** That's the failure mode of Rainline Plate v1.
- **No Octopath HD-2D "viewed diorama" feel for outdoor zones.** Diorama language is for interiors only.
- **No full-screen rain particle overlay.** Rain is material, not a screensaver layer.
- **No global glow / tint filters for state.** State changes must be diegetic objects.
- **No camera novelty inside rooms.** Cutaway = room with floor depth. NOT pseudo-isometric.
- **No homogenous distant rectangle band for skyline.** Distant roofline silhouettes are BROKEN shapes only.
- **No avatar fully un-occluded.** Avatar must be partially occluded by foreground props somewhere.
- **No format mixing within a single zone.** A zone is side-on OR cutaway, never both.

---

## Production sequencing

1. **`commons-plaza`** — ships first; it's the live failure surface and the dev's complaint trigger. Outdoor-format proof.
2. **`rainline-dock`** — ships second; Sister + dock canon already locked, lowest design risk. Outdoor-format application.
3. **`lantern-gate-plaza`** — ships third; completes outdoor block. Outdoor-format final.
4. **`glowhouse-interior`** — ships fourth; interior-format proof. State expression already specced.
5. **`solder-nook-interior`** — ships fifth.
6. **`project-board-archive`** — ships sixth.

**Stop-after-Commons gate:** before authoring briefs 2-6, ship Commons and verify in playtest that the side-on parallax + raster-base + SVG-overlay pattern actually solves the in-world problem. If it does not, revise the format before continuing.

---

## Briefing pipeline

Per zone:
1. **NB2 raster package** at `docs/design/{ZONE}_GEMINI_RASTER_BRIEF.md` — produces 4-5 painted PNG plane layers. Filename may stay legacy for stable references; the live brief must name the current tool.
2. **Claude.ai SVG overlay brief** at `docs/design/{ZONE}_CLAUDE_AI_SVG_BRIEF.md` — produces single self-contained HTML artifact carrying state-reactive overlay layer
3. **Codex /goal slice** to lift both into the existing `<HubZonePlate zoneId>` component, replacing the current commons-plaza branch (`HubZonePlate.tsx:61-90`) and the V2 SVG artifact entry for the zone

Commons now has the current external generation package at `docs/design/COMMONS_PLAZA_V2_GEMINI_RASTER_BRIEF.md`; do not continue from older screenshot pain or the deprecated isometric prompt family.
