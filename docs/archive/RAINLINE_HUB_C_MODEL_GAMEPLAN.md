> **ARCHIVED 2026-06-09** — Superseded by the 2026-05-17 What Turns Above pivot (`docs/CREATIVE_DIRECTION_2026_05_17.md`); walkable-hub direction killed.

# Rainline Hub C-Model Gameplan

> **SUPERSEDED 2026-05-17 evening** by [`CREATIVE_DIRECTION_2026_05_17.md`](CREATIVE_DIRECTION_2026_05_17.md) v1.2. The walkable village hub direction (Hub Model C) has been KILLED. Game pivots to NGU-style menu-heavy interface; The Works (formerly "Rainline Commons") appears as ambient backdrop, not a 2D walkable scene. Shipped M1-M5 work in `slices/SLICE_HUB_M*` remains historical; future hub expansion does not happen. Retain this doc for "why we changed direction" archaeology only. See [`CREATIVE_DIRECTION_2026_05_17.md`](CREATIVE_DIRECTION_2026_05_17.md) §Six-Tier World Gradient + Hard Rules for the replacement direction.

> **Implementation/gameplay plan, not current asset-generation source.** Tool references in this older plan can predate the NB2/GPT-Image-2/Veo 3.1 cleanup. For new visual prompts, use `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`, `docs/HUB_VISUAL_DESIGN_DIRECTION.md`, and the live asset-specific package.

## 0. Decision lock
Rainline Commons should ship as **Model C: avatar walk + multiple connected sub-zones** from day one of the hub pivot. This is not a pivot into a Stardew-scale life sim. It is a presentation/navigation pivot for the existing cozy expedition-idle: the sim remains authoritative, the economy and prestige systems remain unchanged, and the core hook remains "the village visibly remembers progress."

The repo already locks the Steam EA shape as a full-screen cozy expedition-idle where the player runs the village, sends crews beyond the rainline, and sees discoveries become visible civic upgrades (`docs/STEAM_VISION.md:L5-L17`). Phase 1 is also explicit that the hook is not walking by itself, but a village surface that visibly remembers the player's progress (`docs/PHASE_1_PLAN.md:L18-L24`).

This plan therefore treats walking as **cozy embodiment and spatial pacing**, not as a new content system. The existing sim contracts in `src/sim/*`, the visual-state contract in `src/village/visualTypes.ts`, the manifest-driven reaction layer, the 4 `BuildingId` click-zone model, the Atlas, and the expedition/prestige systems stay load-bearing.

Key constraints this plan respects:
* Existing authoritative building IDs are exactly `greenhouse`, `workshop`, `expedition_gate`, and `project_board` (`src/sim/types.ts:L10-L15`).
* Existing scene coordinates are 960×540, with Miri and player anchors already defined (`src/village/sceneDimensions.ts:L1-L8`).
* Existing `PAINTED_HIT_ZONES` map those 4 building IDs to percentage-space click rectangles (`src/village/VillageScene.ts:L68-L83`).
* Current `VillageScene.createBuildings()` creates interactive Phaser zones and calls `visitBuilding(building)` on pointerdown (`src/village/VillageScene.ts:L263-L275`). **Model C changes what that pointerdown means:** plaza building clicks now transition to sub-zones instead of opening panels directly.
* Existing visual state already derives projects, routes, seals, primers, archives, conditions, ambience, active assets, transition keys, and counts from `GameState` (`src/village/visualTypes.ts:L211-L244`).
* Existing audio direction is text-led, no VO, 3 music-state MVP, state-based crossfade, and localStorage device prefs (`docs/PHASE_1_PLAN.md:L51-L83`).
* Existing world spine says EA should not promise multiple playable villages; beyond-Rainline content is a visible long-arc/preview beat, not an EA playable-world promise (`docs/WORLD_ASCENSION_SPINE.md:L8-L15`).

## 1. Sub-zone roster
### Roster decision
Ship **6 sub-zones**.

Final roster:
1. `commons-plaza`
2. `solder-nook-interior`
3. `glowhouse-interior`
4. `project-board-archive`
5. `lantern-gate-plaza`
6. `rainline-dock`

Why 6:
* It maps cleanly to the 4 existing building/click-zone contracts plus 2 connective spaces.
* It gives the hub a Spiritfarer/Stardew-style sense of place without implying a full town map.
* It creates enough spatial identity for NPC anchoring, decoration accumulation, audio beds, and Atlas reveals.
* It avoids the main risk: accidentally building a Stardew clone with calendars, houses, shops, and dozens of NPC routes.

Do not add more sub-zones before the first Model C playable. If a seventh zone is proposed before all 6 are shippable, it should fail scope review by default.

### Panel-entry lock
**Clicking a building zone in `commons-plaza` enters that building's sub-zone. It does not open the building panel directly.** Existing panels remain canonical UI containers, but they are reached from inside the corresponding room/place through an NPC, an interactable object, or an `E`-press while standing in the zone.

This is the right trade because Model C's purpose is to make the player feel they live in Rainline Commons. Direct plaza-to-panel access would preserve old static-hub speed, but it would undercut the whole architectural pivot. Speed is preserved through reduced-motion instant entry and quickbar access after zones are visited.

### Zone table

| Zone id | Purpose | Absorbs existing buildings / click-zones | NPC anchors | Ambient cues / reactive overlays | Default decoration density | Audio bed reference | Aspect / dimensions |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `commons-plaza` | The outdoor home spawn, social crossing, and "the village is alive" proof surface. | Absorbs current central player spawn, Miri anchor, drone dock, steam grate, and exterior building hit-zones. **Building clicks transition to sub-zones:** Glowhouse → `glowhouse-interior`; Solder Nook → `solder-nook-interior`; Project Board → `project-board-archive`; Lantern Gate → `lantern-gate-plaza`. | **Miri** is present at start. Sister appears only after first Watershed, on the next plaza-to-dock traversal. Later villagers pass through but do not schedule deeply. | `particle_miri_objective_wave`, `particle_crew_homecoming_pennant`, `lighting_change_watershed_reset_blue_sheen`, `particle_post_watershed_gold_motes`, `ambient_loop_major_expedition_homecoming_flags`, plus global lighting modes. These are already represented as manifest asset IDs and ambience surfaces (`src/village/visualTypes.ts:L36-L55`; `src/village/visualAssetManifest.ts:L73-L82`). | Medium at start: puddles, lantern strings, warm windows. Dense by late EA: homecoming flags, primer echoes, route string-lines, more villagers crossing. | `music_hub_rainline_base`; rain ambience remains always-on. Use `ambient_loop_major_expedition_homecoming_flags` when eligible. | 16:9, 960×540 for v1. Static camera. |
| `solder-nook-interior` | Crafting, conversion, supplies, salvage routines, and "learned work habits." | Absorbs `workshop` / Solder Nook click-zone as the new entry path to the existing `workshop` panel. The panel opens from the workbench inside this room, not from the plaza. | Miri visits during early tutorial and conversion objective beats. Sister can become a secondary visitor after first Watershed if she is positioned as the practical salvage/archive counterpart. One future tinkerer villager may anchor here post-content wave. | `particle_workshop_conversion_sparks`, `building_overlay_archive_plan_shelves`, `particle_archive_paper_drift`, `lighting_change_condition_active_02`, plus dry-salvage echoes from `dry_salvage_ledger`. Existing workshop-related assets are mapped in visual selectors (`src/village/visualSelectors.ts:L51-L63`; `src/village/visualSelectors.ts:L143-L160`). | Sparse at start: tarp, bench, one warm lamp. Medium later: routine racks, drone-packing hooks, dry ledger drawer, salvage labels. Do not become a full crafting minigame room. | Hub bed ducked slightly; SFX bus emphasizes conversion sparks and supply packing. No new music required for v1. | 16:9, 960×540. Static camera. |
| `glowhouse-interior` | Biomass, row memory, warmth, and "people live here under glass." | Absorbs `greenhouse` / Glowhouse click-zone as the new entry path to the existing `greenhouse` panel. The panel opens from an interior planter/grow-table object. | Miri appears for first biomass check and early objective recognition. One future grower villager may anchor here after `remembered_rows`. | `particle_greenhouse_overgrowth_glimmer`, `building_overlay_skylights_roof_glow`, `lighting_change_skylights_lane_reflections`, `particle_skylights_window_motes`, with row-memory visual echoes when primers/seals are purchased. Existing Glowhouse/skylight assets are already represented in the manifest (`src/village/visualAssetManifest.ts:L20-L34`). | Sparse → lush. Start: patched trays and rain on glass. Mid: warm skylight patches. Late: labeled remembered rows, moss glimmer, sealed old row marks. | `music_hub_rainline_base` with muffled rain-on-glass layer if audio scope allows. No VO. | 16:9, 960×540. Static camera. |
| `project-board-archive` | Civic projects, Signal Archive, Memory Primers, route records, and objective clarity. | Absorbs `project_board` click-zone as the new entry path to the existing `project_board` panel. The panel opens from the board itself inside the archive room. Archive and primer UI also live here diegetically. | Miri is frequently anchored here because `getMiriDialogue(state)` already recognizes project, route, archive, condition, and prestige state (`src/sim/core.ts:L580-L599`; `src/sim/core.ts:L622-L718`). Sister can visit after first Watershed. | `building_overlay_switchyard_map_board`, `route_marker_switchyard_stringlines`, `particle_switchyard_signal_sparks`, `building_overlay_memory_primer_glyphs`, `building_overlay_archive_pin_01` through `_08`, `particle_project_board_ready_pulse`, `particle_miri_objective_wave`. Archive and condition visual binding already exists for 8 records and 4 conditions (`docs/STEAM_EA_READINESS_SELF_EVALUATION.md:L208-L217`). | Medium → dense. This is the densest information surface, but it should still be cozy: pinned cards, route string, waterproof labels, glyph shelves. Avoid UI mockup clutter. | MVP uses hub bed. Post-MVP may add `music_board_project_focus` from the 1.0 audio target, but do not block Model C on it. | 16:9, 960×540. Static camera. |
| `lantern-gate-plaza` | Expeditions, route readiness, major expedition ceremony, Watershed marks, permanent scars. | Absorbs `expedition_gate` / Lantern Gate click-zone as the new entry path to the existing `expedition_gate` panel. The panel opens from the gate proper or dispatch lectern inside this zone. | Miri anchors here for route dispatch, major expedition, and Watershed beats. Sister can appear here after her dock reveal if tied to "beyond the rainline." Future courier villager can idle here. | `building_overlay_beacon_lit_lens`, `ambient_loop_beacon_slow_sweep`, `lighting_change_beacon_warm_pool`, `ambient_loop_gate_route_ready_flicker`, route markers `route_marker_r01_*` through `route_marker_r06_*`, seal carvings `gate_carving_seal_01_*` through `_03_*`, completed condition carvings `_01` through `_04`, `lighting_change_major_expedition_dawn_rim`, `lighting_change_watershed_reset_blue_sheen`. These assets already sit heavily at y=438 / gate-space anchors in the manifest (`src/village/visualAssetManifest.ts:L38-L82`). | Sparse → ceremonial dense. Start: gate arch and wet stone. Mid: beacon and route pins. Late: seal carvings, condition scars, blue sheen, homecoming flags. | `music_gate_route_planning` while an expedition is active or route planning is foregrounded; `music_watershed_atlas_reveal` for ceremony one-shots per audio contract (`docs/PHASE_1_PLAN.md:L59-L69`). | 16:9, 960×540. Static camera. |
| `rainline-dock` | Atlas object, route postcard reveals, destination peek, crew return staging, and long-arc promise. | New zone. It absorbs the diegetic Atlas object currently placed near the hub center after first Watershed and gives it a stronger home. The Atlas gating remains tied to first Watershed completion (`src/village/VillageScene.ts:L112-L116`). The dock path itself is locked from `lantern-gate-plaza` until first Watershed. | Sister's first appearance happens here after first Watershed completion, on the immediate next plaza-to-dock traversal. Miri appears for Greenline/Atlas lines and route-return recognition. No generic villagers until the dock has at least 3 discovered postcards. | Atlas stand, route postcard stamps, dock lanterns, `particle_crew_homecoming_pennant`, `ambient_loop_major_expedition_homecoming_flags`, route marker echoes, Greenline postcard. Existing Atlas manifest already points to `atlas_tier_1_greenline_postcard` (`src/village/visualAssetManifest.ts:L121-L134`). | Locked/sparse before first Watershed. Moderate after reveal. Dense only through postcards and route evidence, not a full playable world board. | Hub bed by default; planning bed if expedition active; Atlas reveal stinger/ceremony cue when unlocking Greenline. | 16:9, 960×540. Static camera. |

## 2. Traversal mechanics
### Avatar sprite spec
Use one player-avatar sprite atlas for v1:
* **Runtime frame size:** 64×96 px.
* **Display size in scene:** 64×96 px. No implicit scaling. The avatar is ~17.8% of the 540 px scene height, large enough to feel embodied but not so large that rooms feel tiny.
* **Source/master frame size for generation:** 128×192 px, downsampled to 64×96 px for the runtime atlas.
* **Directions:** 4 cardinal facings: down, up, left, right.
* **Idle frames:** 3 frames per direction. These are breathing/weight-shift frames, not large motion.
* **Walk frames:** 6 frames per direction.
* **Total player frames:** 36 frames: `4 directions × (3 idle + 6 walk)`.
* **Walk cadence:** 10 fps. Cozy enough to read, not arcade-fast.
* **Idle cadence:** 4 fps with 1.5–3.0 second pauses between cycles.
* **Collider:** foot ellipse / small rectangle only, approximately 28×18 px at the feet. Do not use the full body as the navigation collider.
* **Depth sorting:** sort avatar/NPC by y-position within each zone; background/overlays remain manifest-driven.

Avatar identity recommendation: **fixed raincoat silhouette, no launch customization**. The player can project onto a hooded, lightly abstracted figure. Gender, face, and outfit customization are not worth the production scope for EA unless the user explicitly chooses it later.

### Movement input model
Use **both click-to-walk and WASD/arrows**, with click-to-walk as the default taught input.

Reasons:
* Existing onboarding copy already tells the player: "Walk with WASD or arrows. Press E, click, or tap a hotspot to open it" (`src/sim/balance.ts:L57-L61`). **Note:** this copy must be updated for Model C — clicking a hotspot transitions to a sub-zone rather than opening a panel.
* Cozy-idle players should not be forced into constant manual movement. Click-to-walk lets traversal feel like pointing at the world rather than piloting a character.
* WASD/arrows preserve the existing walking feel and serve players who want more embodiment.
* Steam Deck/controller support can later map to the same movement target and interaction action, but should not enter this milestone.

Concrete behavior:
* Click/tap on walkable ground: avatar walks to target.
* Click/tap on a plaza building exterior: avatar walks to that building's exterior entry point, faces it, then transitions into the sub-zone.
* Click/tap on an in-zone panel object: avatar walks to the object, faces it, then opens the existing canonical panel.
* Press `E` near an NPC/building/door/object: interacts immediately.
* WASD/arrows: direct movement, existing style.
* Double-click on an interactable: optional fast-walk, not teleport, unless reduced motion is active.
* In reduced motion mode: clicking an interactable transitions or opens immediately without avatar travel.

### Sub-zone transitions
Use **door triggers and edge triggers**, not a global hub-map menu for primary traversal.

* `commons-plaza` → `glowhouse-interior`: building hit-zone / door trigger.
* `commons-plaza` → `solder-nook-interior`: building hit-zone / door trigger.
* `commons-plaza` → `project-board-archive`: building hit-zone / door trigger.
* `commons-plaza` → `lantern-gate-plaza`: gate hit-zone / arch trigger.
* `lantern-gate-plaza` → `rainline-dock`: edge trigger on the dock path. **Locked until first Watershed completion.**
* Interior → previous exterior: door trigger at exit.
* Accessibility quick travel: a small zone list can exist in the UI/quickbar after the player has visited zones. **Quickbar role under Model C: zone-jump only, never direct-panel.** The player still walks to the in-zone panel object after jumping.

Reasoning: the hub needs to feel connected and spatial. A global menu would undercut Model C. Full Stardew-style walking distances would overcorrect and fight idle-game pacing. Door/edge triggers give the pattern without a large map.

### Where panels live in the new model
Existing panels remain canonical UI containers. What changes is their access path:

| Existing panel / `BuildingId` | New zone | In-zone trigger | Notes |
| --- | --- | --- | --- |
| `greenhouse` | `glowhouse-interior` | Planter table / grow-bed console. `E` or click opens the existing `greenhouse` panel. | First biomass check can still be surfaced by Miri or objective cue inside the room. |
| `workshop` | `solder-nook-interior` | Workbench / press station. `E` or click opens the existing `workshop` panel. | Conversion and supply-packing affordances stay canonical in the panel. |
| `project_board` | `project-board-archive` | The board itself. `E` or click opens the existing `project_board` panel. | Project, archive, primer, and condition surfaces can visually live here while the UI remains panel-based. |
| `expedition_gate` | `lantern-gate-plaza` | Gate proper / dispatch lectern. `E` or click opens the existing `expedition_gate` panel. | Route planning, expedition launch, Major Expedition, and Watershed access remain panel-driven. |

Do not create duplicate mini-UIs inside the rooms. The rooms are spatial wrappers around the existing panels.

### Camera behavior
Use **static camera per zone** for v1.
* Scene remains 960×540 for all 6 zones.
* No follow-camera in the first implementation.
* No parallax required.
* No wider-than-scene scrolling until after the 6-zone shell is stable.

If later expansion requires larger zones, use a follow camera only in zones larger than 960×540:
* Damping: 0.12 lerp.
* Dead zone: 160×90 px centered on avatar.
* Max scroll bounds: zone plate size.
* Camera should never hide the objective/interact prompt.

Static camera is the safer choice because existing manifest anchors are scene-space and already assume 960×540 (`src/village/visualAssetManifest.ts:L3-L17`). It also limits performance risk.

### Reduced-motion alternative
The existing `getVillageReducedMotionPreference()` checks `prefers-reduced-motion: reduce` (`src/phaser/village/VillageVisualReactionController.ts:L55-L58`). Model C must honor both OS reduced motion and the in-game reduced-motion setting already added during EA hardening.

**Locked behavior: instant interactions only.** Avatar layer remains visible but does not animate.

Reduced-motion behavior:
* Plaza building clicks transition instantly into interiors.
* In-room object clicks open panels instantly.
* Zone transitions use a 150 ms crossfade max, or instant if the user setting is stronger.
* Avatar walk animation collapses to a static facing pose; no walk frames.
* Rain streak animation, lantern sway, ambient cue bursts, and screen flash effects are disabled.
* NPC schedules do not require watching characters cross the scene.
* No gameplay action is gated behind physically walking a distance.

The reaction controller already suppresses transient cue bursts for reduced motion and modal suppression (`src/phaser/village/VillageVisualReactionController.ts:L120-L193`). The traversal layer should mirror that pattern rather than invent a separate accessibility system.

### Interaction with `PAINTED_HIT_ZONES`
Keep `PAINTED_HIT_ZONES` as a compatibility contract, but change what they route to.

New code should wrap them into a zone definition layer:
```text
buildingId
sourceHitZone
targetZoneId
entryPoint
facing
reducedMotionTransitionsImmediately
```

Mapping:
* `greenhouse` → `targetZoneId: "glowhouse-interior"`
* `workshop` → `targetZoneId: "solder-nook-interior"`
* `project_board` → `targetZoneId: "project-board-archive"`
* `expedition_gate` → `targetZoneId: "lantern-gate-plaza"`

Do **not** set `opensPanelId` on the plaza hit-zone wrappers. Panel triggers live inside the target zones.

Existing pointer behavior should still feel responsive, but the semantic behavior changes: current code calls `visitBuilding(building)` on pointerdown (`src/village/VillageScene.ts:L263-L275`); Model C's replacement handler should call `enterZone(targetZoneId)` after movement/reduced-motion resolution.

## 3. NPC system
### NPC roster
**At start:**
1. **Miri**
   * Present from minute one.
   * Anchors primarily in `commons-plaza`, `project-board-archive`, and `lantern-gate-plaza`.
   * Uses existing dialogue contract.
   * No voice acting. No mouth-sounds. Text-led forever per audio workstream direction (`docs/PHASE_1_PLAN.md:L55-L58`).

**After first Watershed:**
2. **Sister character**
   * Timing is locked: **first appearance after first Watershed completion, anchored at `rainline-dock` on the immediate next plaza-to-dock traversal.**
   * She should not appear at game start and should not appear merely after the first Major Expedition. The reveal works best when the rainline has already become a world-facing mechanic.
   * Working role: Miri's sister, tied to dock/Atlas/"beyond the rainline" recognition.
   * Working anchor: `rainline-dock`, secondary `project-board-archive`.
   * Her final name, portrait, and silhouette remain user-owned decisions in §9.

**EA content-density wave:**
3. **Villagers, capped at 3 ambient named villagers for EA**
   * 1 grower / Glowhouse anchor.
   * 1 tinkerer / Solder Nook anchor.
   * 1 courier / Lantern Gate or dock anchor.
   * They should not ship with romance, gifts, birthdays, full schedules, relationship meters, or house interiors.

### Schedule model
Do **not** implement a Stardew-style daily schedule.

The game's time is idle/progression time, not a calendar day. `GameState` tracks `totalElapsedMs`, expedition state, discoveries, current/lifetime route completions, projects, prestige, archive, and conditions (`src/sim/types.ts:L161-L187`). NPC presence should be derived from those facts.

Recommended schedule model:
* **Anchor-based:** each NPC has 1–3 valid zones.
* **State-priority selection:** current objective, active expedition, recent transition, or unlock state decides where they appear.
* **Cosmetic rotation:** rotation slot derives from `(state.totalElapsedMs / 1200000) | 0`; the value is reproducible from save but never stored as its own field.
* **No day/night routines:** "day" is not a gameplay concept in Neon Village.
* **No missed dialogue windows:** the player should never lose content because Miri was "asleep."

### Dialogue surfacing
Miri remains canonical through `getMiriDialogue(state)` and `getMiriPanelLines(state)` (`src/sim/core.ts:L580-L599`). The walking hub should surface dialogue in 4 places:
1. **Idle speech bubble** over anchored NPC, short and state-aware.
2. **Interact panel** when pressing `E` or clicking the NPC.
3. **Panel companion line** where existing panels already use Miri lines.
4. **Notification feed** through `talkToMiri(state)`, which already prepends the current Miri dialogue to notifications (`src/sim/core.ts:L596-L599`).

Sister and villagers should follow the same pattern in a later helper, but not by modifying the sim. Recommended eventual contract:
```text
getNpcDialogue(npcId, state, recentRecognitionEvents)
```
That helper should be content-side only unless an achievement or sim state explicitly depends on it.

### Recognition mechanic
Yes: NPCs should comment on recent achievements, but through **derived recognition**, not new save data.

Recognition inputs:
* Recent `VillageTransitionKey[]` from `getVillageVisualTransitionKeys(before, after)`, which already emits project, route, seal, primer, archive, condition, prestige, ambient cue, and asset keys (`src/village/visualState.ts:L224-L273`).
* Existing achievement unlocks.
* Current `RunObjective`.
* Current/last route state.
* First Watershed / first-route pick.

Recognition output:
* Keep a transient in-memory queue of the last 5 recognition events.
* Events expire after 90 seconds of active play or after being used in 2 dialogue surfaces.
* Do not save this queue.
* Do not create a quest log.

Examples:
* After `project:skylights`: Miri in Glowhouse: "That skylight is not straight. It is, unfortunately, useful."
* After `route:route04`: Miri at Project Board: "Switchyard marks are not supposed to glow through paper. They are also not supposed to be correct."
* After `prestige:firstWatershedComplete`: sister at dock: "So the rainline has an edge. That makes this worse, not better."

## 4. Decoration and persistence: the "I live here" feeling
### Rule
Visible accumulation must remain **derived from existing sim state**. Do not add free-floating decoration arrays to `GameState`.

The existing visual state already encodes milestones for projects, routes, seals, primers, prestige, archives, conditions, ambience, active assets, and counts (`src/village/visualTypes.ts:L211-L244`). Model C should make that state spatial, not replace it.

### Persistent accumulation by zone

#### `commons-plaza`
Visible accumulation:
* More warm windows and puddle reflections as projects complete.
* Miri/objective wave when objective changes.
* Homecoming pennants after expedition return / major expedition completion.
* Blue rainline sheen after first Watershed.
* Post-Watershed gold motes if at least 1 seal has been purchased.
* Optional villager pass-through after enough buildings have been visited.

Relevant contracts:
* `particle_miri_objective_wave`
* `particle_crew_homecoming_pennant`
* `lighting_change_watershed_reset_blue_sheen`
* `particle_post_watershed_gold_motes`

#### `solder-nook-interior`
Visible accumulation:
* Workbench clutter increases with `workshopConversionReady`.
* Salvage racks and supply targets appear when routines unlock.
* Dry salvage ledger echo appears when the related Watershed seal is purchased.
* Archive plan shelves appear after `archiveDeparturePlans`.
* Paper drift appears after archive-related project completion.
* Condition lighting can temporarily dim or tint the room.

Relevant contracts:
* `particle_workshop_conversion_sparks`
* `building_overlay_archive_plan_shelves`
* `particle_archive_paper_drift`
* `lighting_change_condition_active_02`

#### `glowhouse-interior`
Visible accumulation:
* Row tags and patched trays appear as biomass production becomes meaningful.
* Skylight glow, lane reflections, and motes after `patch-glowhouse-skylights`.
* Remembered row marks after `remembered_rows`.
* Rows-under-glass seal echo as permanent old labels under rain-streaked glass.
* Near-cap glimmer when `greenhouseNearCap` is active.

Relevant contracts:
* `particle_greenhouse_overgrowth_glimmer`
* `building_overlay_skylights_roof_glow`
* `lighting_change_skylights_lane_reflections`
* `particle_skylights_window_motes`

#### `project-board-archive`
Visible accumulation:
* Project cards move from "planned" to "built."
* Switchyard map and route stringlines after `mapSwitchyard`.
* Memory primer glyphs appear on or near the board.
* Archive pins 01–08 fill the wall as Signal Archive records are purchased.
* Condition ledger surface changes as conditions unlock/complete.
* Project-ready pulse when a project can be built.

Relevant contracts:
* `building_overlay_switchyard_map_board`
* `route_marker_switchyard_stringlines`
* `particle_switchyard_signal_sparks`
* `building_overlay_memory_primer_glyphs`
* `building_overlay_archive_pin_01` through `_08`
* `particle_project_board_ready_pulse`

#### `lantern-gate-plaza`
Visible accumulation:
* Gate beacon hardware lights after `rig-lantern-gate-beacon`.
* Route markers 01–06 appear as routes unlock.
* Watershed seal carvings appear and survive resets.
* Completed condition carvings appear as permanent gate marks.
* Major Expedition homecoming flags and dawn rim appear for that generation.
* First Watershed blue sheen appears as permanent emotional proof.

Relevant contracts:
* `building_overlay_beacon_lit_lens`
* `ambient_loop_beacon_slow_sweep`
* `lighting_change_beacon_warm_pool`
* `ambient_loop_gate_route_ready_flicker`
* `route_marker_r01_rain_puddle_pin` through `route_marker_r06_signal_lantern_pin`
* `gate_carving_seal_01_leafline` through `_03_rainstar`
* `gate_carving_condition_complete_01` through `_04`
* `lighting_change_major_expedition_dawn_rim`
* `lighting_change_watershed_reset_blue_sheen`

#### `rainline-dock`
Visible accumulation:
* Empty dock before first Watershed (path locked from `lantern-gate-plaza`).
* Atlas stand appears after first Watershed, matching existing gating.
* First-route glyph appears as the player's chosen scar.
* Discovered route postcards fill a waterproof line.
* Greenline postcard appears as locked future preview.
* Dock horizon clears as route/Watershed/Archive milestones accumulate.
* Sister appears here after first Watershed completion on the next plaza-to-dock traversal.

Relevant contracts:
* Atlas gating via `shouldShowRainlineAtlas(visualState.prestige.firstWatershedComplete)` (`src/village/VillageScene.ts:L112-L116`).
* Atlas postcard manifest path `visuals/generated/atlas/tier_1_greenline_postcard.jpg` (`src/village/visualAssetManifest.ts:L121-L134`).
* World state includes `firstRouteId` for the first-route scar (`src/sim/types.ts:L63-L68`).

### `VillageVisualMilestoneSnapshot` cross-reference
`VillageVisualMilestoneSnapshot` currently includes project, route, seal, primer, and prestige keys (`src/village/visualTypes.ts:L203-L209`). Model C should use it as the compact "what has permanently changed?" summary for zone decoration.

Recommendation: add a **derived adapter**, not saved state:
```text
getHubZoneMilestoneSnapshot(visualState)
```
This adapter can include:
* `projectKeys`
* `routeKeys`
* `sealKeys`
* `primerKeys`
* `prestigeKeys`
* `archiveKeys`
* `activeConditionKeys`
* `completedConditionKeys`
* `ambientCueKeys`

Do not mutate `GameState`. If the existing `VillageVisualMilestoneSnapshot` is extended, it must remain derived from `VillageVisualState`.

### Customization scope
Recommendation: **zero freeform decoration placement for EA**.

Player-authored decoration placement would create 4 problems:
1. It adds save schema and UI scope.
2. It competes with derived visual reactivity.
3. It invites Stardew/Animal Crossing comparisons the game cannot satisfy at EA scale.
4. It slows idle pacing by making home upkeep feel manual.

Acceptable tight customization:
* Player picks the first-route scar, already locked in the world spine (`docs/WORLD_ASCENSION_SPINE.md:L26-L36`).
* Player may later choose 1 featured postcard to display on the board/dock, but not place it spatially.
* Player may toggle reduced motion/audio/device settings.

Everything else should be earned, automatic, and sim-derived.

### Seasonal/weather variation
Recommendation: **yes to reactive weather, no to seasons**.

Scope:
* Rain is always present. "It is raining, always raining" is part of the Rainline Commons visual register (`docs/archive/prompts/RAINLINE_PLATE_CLAUDE_DESIGN_PROMPT.md:L13-L20`).
* Weather variation is driven by:
  * active Rainline Condition,
  * completed condition,
  * beacon/project lighting,
  * Watershed state,
  * expedition active/return state.
* No calendar seasons.
* No day/night schedule system.
* No crop-season logic.

### Rainline horizon peek mechanic
The peek mechanic lives in **both `commons-plaza` and `rainline-dock`**, with different jobs.

#### Commons peek
Purpose: subtle emotional foreshadowing.

Opacity formula, capped at 0.58:
* Base after route01 is known: `0.08`
* `+0.06` per unlocked route after route01, max `+0.24`
* `+0.10` if beacon project complete
* `+0.14` if major expedition complete this Watershed
* `+0.18` if first Watershed complete
* `+0.02` per filed archive record, max `+0.12`

#### Dock peek
Purpose: explicit Atlas/destination surface.

Opacity formula, capped at 0.85:
* Hidden before first Watershed (the dock path is locked from `lantern-gate-plaza`).
* Base after first Watershed: `0.35`
* `+0.07` per discovered destination postcard
* `+0.04` per purchased Watershed seal
* `+0.04` if Greenline postcard revealed
* `+0.02` per completed Rainline Condition

This mechanic should not imply playable destinations at EA. The dock should say "the world is larger," not "seven worlds are finished."

## 5. Past-the-rainline destination roster
### Moodboard grounding note
The active WebP files at `visuals/moodboard/next-villages/next_village_ref_*.webp` were attempted through the connector. Direct visual inspection was not available in this environment: the connector returned binary/base64 text rather than an image preview, and direct raw/blob download attempts were rejected. Therefore, this table uses the doc-side moodboard cluster annotations in `docs/WORLD_ASCENSION_SPINE.md` as substitute grounding, rather than guessing from filenames.

The World Spine already records the active roadmap's reference clusters: Greenline uses source refs 06, 07, 08, 11, 15 and the `retro-mead-arcology` cluster (`docs/WORLD_ASCENSION_SPINE.md:L72-L84`); Lagoon Cradle uses source ref 12 and the `coastal-terrace-resort` cluster (`docs/WORLD_ASCENSION_SPINE.md:L86-L96`); Glasswake uses source ref 04 and the `crystal-spire-utopia` cluster (`docs/WORLD_ASCENSION_SPINE.md:L98-L108`). It also preserves cut concept clusters for Hover-Holm from refs 13 and 14 and Organworks from refs 05 and 16 (`docs/WORLD_ASCENSION_SPINE.md:L122-L129`).

### Count decision
Use **7 destinations**.

Reasoning:
* 6 maps perfectly to current route01–route06 but feels too closed and mechanical.
* 8 creates one extra destination beyond the current route/Atlas spine and increases asset pressure.
* 7 gives the 6 current expedition routes plus 1 capstone Greenline preview, matching the long-arc promise without promising multiple playable villages in EA.

### Destination table

| Unlock order | Destination id | Existing route mapping | Grounded visual family | One-line vibe | Gating mechanic |
| ---: | --- | --- | --- | --- | --- |
| 1 | `market-alley-terraces` | route01: `market_alley_ruins` | Lagoon-derived `coastal-terrace-resort` treatment for terrace geometry and wet civic warmth, grounded in the Lagoon Cradle source-ref/cluster note (`docs/WORLD_ASCENSION_SPINE.md:L86-L96`). | Shuttered noodle stalls and wet planter terraces where the first safe salvage marks still glow. | Known from start because initial state already includes `market_alley_ruins` in discoveries (`src/sim/state.ts:L77-L117`). Full postcard after first clear. |
| 2 | `server-farm-dome` | route02: `flooded_server_farm` | Greenline-derived `retro-mead-arcology` infrastructure mood for abandoned civic tech reclaimed by life, grounded in Greenline's silo-station/canopy cluster (`docs/WORLD_ASCENSION_SPINE.md:L72-L84`) and the route's own memory-tank fiction (`src/content/expeditionRoutes.ts:L35-L67`). | Memory tanks under drowned glass, humming like a greenhouse that learned old names. | Unlock follows route02 availability: needs scrap from Market Alley, then first clear (`src/content/expeditionRoutes.ts:L35-L67`). |
| 3 | `canal-relay-rooftops` | route03: `canal_relay_rooftops` | Lagoon-derived `coastal-terrace-resort` plus brass railing / weathered concrete language from Lagoon Cradle's aesthetic shift (`docs/WORLD_ASCENSION_SPINE.md:L86-L96`). | Slick roofs, canal rails, relay boxes, persistent laundry lines, and rainwater carrying signal-light reflections. | Discover `flooded_server_farm`, then route03 first clear (`src/content/expeditionRoutes.ts:L68-L96`). |
| 4 | `neon-drain-switchyard` | route04: `neon_drain_switchyard` | Organworks-derived industrial concept scrap from refs 05 and 16, but palette-corrected away from the magenta conflict called out in the cut note (`docs/WORLD_ASCENSION_SPINE.md:L126-L129`). | Breaker-yard runoff, signal pylons, and neon drains that make the route map glow through the bag. | Complete `map-the-switchyard`, then route04 first clear (`src/content/expeditionRoutes.ts:L97-L130`). |
| 5 | `old-arcology-threshold` | route05: `old_arcology_door` | Glasswake-derived `crystal-spire-utopia` / forbidden-horizon silhouette discipline, grounded in Glasswake's "visible forbidden place" treatment (`docs/WORLD_ASCENSION_SPINE.md:L98-L108`). | A megastructure hatch with polite alarms and a horizon that feels too large for the village's map. | Discover `neon_drain_switchyard`, then route05 first clear; repeated Old Arcology clears also feed Major Expedition readiness (`src/content/expeditionRoutes.ts:L131-L162`; `src/content/prestige.ts:L8-L21`). |
| 6 | `signal-lantern-causeway` | route06: `signal_lantern_causeway` | Lagoon-derived tide/causeway rhythm plus Greenline's "routes can branch without losing home" forest-recovery promise, grounded in Lagoon/Greenline active roadmap clusters (`docs/WORLD_ASCENSION_SPINE.md:L72-L96`). | Rain-polished service spans where courier lanterns blink through old signal fog in six patient colors. | Discover `old_arcology_door`, then route06 first clear (`src/content/expeditionRoutes.ts:L163-L196`). |
| 7 | `greenline-canopy-silo` | `atlas-tier-1-preview`; future route07 if expanded | Greenline's locked `retro-mead-arcology` cluster, source refs 06, 07, 08, 11, 15 (`docs/WORLD_ASCENSION_SPINE.md:L72-L84`). | The rain stops and the forest restarts around a Syd-Mead-like silo station abandoned to the canopy. | First Watershed + player-picked first route. This is a locked postcard preview in EA, not a playable village (`docs/WORLD_ASCENSION_SPINE.md:L26-L36`; `docs/WORLD_ASCENSION_SPINE.md:L72-L84`). |

### Atlas presentation
Atlas states:
1. **Undiscovered**
   * Fogged card silhouette.
   * Route glyph visible if the route slot exists.
   * Name hidden except Greenline once previewed.
   * No full image.
2. **Discovered**
   * Painted postcard thumbnail.
   * Route glyph.
   * One line of route intel.
   * "Brought home" stamp after first clear.
3. **Remembered**
   * If the destination is tied to a purchased primer, seal, archive record, or first-route scar, show a small permanent glyph.
4. **Locked future preview**
   * Greenline postcard is visible after first Watershed.
   * Copy must clearly communicate future expansion / not enterable in EA, consistent with the world-spine anti-scope (`docs/WORLD_ASCENSION_SPINE.md:L8-L15`).

### 5.1 Visit-mechanic phasing
Past-the-rainline is going to be many places. The scope lock is not "postcards forever"; it is phased delivery.

#### Stage 1 — EA / Model C ship
Model C delivers **postcard reveal panels** after route first-clear.
* Static painted postcard.
* Route note / first-clear intel.
* Miri or sister recognition line.
* Sting if audio is enabled.
* Dock/Atlas postcard display persists afterward.
* No avatar walking in destination scenes.

This is the Model C deliverable.

#### Stage 2 — post-EA / first major content patch
Select **3 destinations** graduate from postcards to brief non-interactive Veo-loop "visit" vignettes:
1. `market-alley-terraces`
   * Reason: first route, highest early-session traffic, lowest conceptual risk, strongest onboarding payoff.
2. `old-arcology-threshold`
   * Reason: prestige-critical route, high emotional weight, best trailer beat for "the world is bigger."
3. `greenline-canopy-silo`
   * Reason: only locked-future-preview destination and strongest world-promise surface.

Stage 2 format:
* 6–10 second ambient Veo loop.
* Text crawl / route note overlay.
* Triggered from Atlas after first-clear or reveal.
* No avatar walking.
* No NPC schedules.
* No destination-specific UI beyond close/replay.
* Gated by reduced-motion setting with static postcard fallback.

#### Stage 3 — post-1.0 / future expansion
The highest-traffic 1–2 destinations may become playable mini-zones:
* A walkable plate.
* 1–2 NPCs.
* A single zone-specific interaction.
* No full village economy unless promoted to an expansion-tier village.

Likely candidates:
* `greenline-canopy-silo`: because it is already the Tier 1 expansion spine.
* `old-arcology-threshold`: because it anchors the prestige myth and route memory.

Stage 3 is **not promised in EA marketing**.

## 6. Asset production roster
This list includes every **new Model C pivot asset** required for the first shippable 6-zone hub. It intentionally reuses the existing 12 building tier sprites unless a later art audit proves they clash with the new plates. The 12 existing sprites are already wired as 3 tiers × 4 buildings (`src/village/VillageScene.ts:L22-L65`).

Estimated "tool-rate-limit slots" means paid generation attempts or equivalent high-cost tool uses. Codex-only procedural work counts as 0.

1. **`hub_zone_commons_plaza_backdrop`**
   * Tool: NB2 Pro raster.
   * Dimensions: 1920×1080 master; 960×540 runtime.
   * Prompt sketch: Cozy hillside Rainline Commons plaza in light rain, wet cobblestone, warm amber windows, mint lantern strings, open walkable center, clear sprite/door spaces, no characters, no readable signage, no chrome.
   * Dependency: locked palette and cleared-anchor backdrop verdict.
   * Cost: 2 slots.
2. **`hub_zone_solder_nook_interior_backdrop`**
   * Tool: NB2 Pro raster.
   * Dimensions: 1920×1080 master; 960×540 runtime.
   * Prompt sketch: Interior workshop with patched bench, blue tarp, solder glow, salvage racks, rain visible through a cracked side window, cozy not industrial, open floor lane for avatar.
   * Dependency: commons plate style.
   * Cost: 2 slots.
3. **`hub_zone_glowhouse_interior_backdrop`**
   * Tool: NB2 Pro raster.
   * Dimensions: 1920×1080 master; 960×540 runtime.
   * Prompt sketch: Warm greenhouse interior under patched glass, rain streaks above, row trays, moss glimmer, amber grow lamps, empty center path, no harvest minigame props.
   * Dependency: commons plate style.
   * Cost: 2 slots.
4. **`hub_zone_project_board_archive_backdrop`**
   * Tool: NB2 Pro raster.
   * Dimensions: 1920×1080 master; 960×540 runtime.
   * Prompt sketch: Diegetic project board and archive wall, waterproof cards, route strings, hand-drawn map marks, warm desk lamp, open floor, information-rich but not UI-mockup clutter.
   * Dependency: text-policy discipline from visual prompt brief.
   * Cost: 2 slots.
5. **`hub_zone_lantern_gate_plaza_backdrop`**
   * Tool: NB2 Pro raster.
   * Dimensions: 1920×1080 master; 960×540 runtime.
   * Prompt sketch: Lantern Gate plaza in rain, ceremonial arch, wet stone, distant rainline fog, clear gate interaction area, enough blank stone for route markers and carvings.
   * Dependency: existing Lantern Gate sprite silhouette.
   * Cost: 2 slots.
6. **`hub_zone_rainline_dock_backdrop`**
   * Tool: NB2 Pro raster.
   * Dimensions: 1920×1080 master; 960×540 runtime.
   * Prompt sketch: Small rainline dock with waterproof Atlas stand, distant fog horizon, moored courier platform, lantern reflections, quiet mystery, no visible playable destination details before overlays.
   * Dependency: Atlas object design and horizon opacity plan.
   * Cost: 2 slots.
7. **`avatar_player_raincoat_walk_atlas`**
   * Tool: GPT Image.
   * Dimensions: 36 frames; 128×192 source frames; downsampled and packed to runtime atlas with 64×96 frames.
   * Prompt sketch: Abstract hooded player in patched raincoat, warm hip lantern, mint/violet rim, no visible face, clear readable silhouette, 4-direction idle/walk sprite-sheet consistency.
   * Dependency: final avatar identity decision.
   * Cost: 4 slots.
8. **`npc_miri_walk_idle_atlas`**
   * Tool: GPT Image.
   * Dimensions: 24 frames minimum; 128×192 source; runtime 64×96.
   * Prompt sketch: Miri as practical repair-minded village anchor, dry expression implied through posture, raincoat/tools, no glamour pose, readable from top-down-ish 3/4 game angle.
   * Dependency: existing Miri portrait/voice direction.
   * Cost: 3 slots.
9. **`npc_sister_walk_idle_atlas`**
   * Tool: GPT Image.
   * Dimensions: 24 frames minimum; 128×192 source; runtime 64×96.
   * Prompt sketch: Sister character with silhouette distinct from Miri, dock/archive association, slightly more horizon-facing, still grounded in Rainline palette and patched-material vocabulary.
   * Dependency: final sister name/design.
   * Cost: 3 slots.

### 6.1 Sprite-atlas consistency contingency
GPT Image may fail cross-frame character consistency across 24–36 walk frames. Trigger condition: **if after 2 GPT Image attempts cross-frame consistency fails QA, fall back to (a). If (a) also fails, fall back to (b).** Priority order: (a) hand-drawn 4-frame keyposes per direction, then use Veo image-to-video tweening or a controlled interpolation pass to fill walk frames; (b) reduce frame counts to 4-frame walks / 2-frame idles per direction; (c) use a pixel-art-specialized model or workflow such as Pixellab or sprite-LoRA Stable Diffusion for sheet consistency. Do not keep spending general-image slots on full sheets after 2 failed attempts.

10. **`hub_transition_marker_set`**
* Tool: Claude.ai SVG.
* Dimensions: SVG symbols; 64×64 icons plus 960×540 overlay positions.
* Prompt sketch: Small mint/amber door arrows, edge glows, talk marker, interact marker, all palette-locked and subtle enough not to feel like mobile quest arrows.
* Dependency: zone registry.
* Cost: 1 slot.

11. **`hub_accessibility_zone_menu_svg`**
* Tool: Claude.ai SVG / codex-only procedural.
* Dimensions: 512×512 scalable UI panel assets.
* Prompt sketch: Diegetic compact list of visited hub zones styled as waterproof route tabs; no new gameplay map.
* Dependency: zone registry.
* Cost: 1 slot.

12. **`hub_walk_collision_masks`**
* Tool: codex-only procedural.
* Dimensions: JSON polygon masks per 960×540 zone.
* Prompt sketch: Not an art prompt. Codex defines walkable polygons, entry points, NPC anchors, object triggers, and transition rectangles from the zone registry.
* Dependency: final zone plates.
* Cost: 0 slots.

13. **`hub_commons_horizon_peek_overlay`**
* Tool: Claude.ai SVG (locked, for CSS-driven opacity ramping per §4 formula).
* Dimensions: transparent 960×540 overlay.
* Prompt sketch: Foggy rainline horizon slit behind plaza rooftops, designed to opacity-ramp from barely visible to softly legible, no destination detail.
* Dependency: commons backdrop.
* Cost: 1 slot.

14. **`hub_dock_horizon_peek_overlay`**
* Tool: NB2 Pro raster.
* Dimensions: transparent 960×540 overlay.
* Prompt sketch: Dock-facing fog horizon with layered silhouettes that can brighten as Atlas discoveries accumulate; no planets, no off-world reading.
* Dependency: dock backdrop.
* Cost: 1 slot.

15. **`hub_atlas_stand_sprite`**
* Tool: GPT Image.
* Dimensions: 512×512 transparent PNG; runtime 128×128 or 192×192.
* Prompt sketch: Waterproof folding Atlas stand, brass/mint pins, amber lamp, route-card slots, coherent with the dock and existing Atlas panel.
* Dependency: dock backdrop.
* Cost: 1 slot.

16. **`building_overlay_archive_pin_01` through `building_overlay_archive_pin_08` final pack**
* Tool: Claude.ai SVG.
* Dimensions: 8 small transparent overlays, 64×64 each.
* Prompt sketch: Eight distinct waterproof archive pins/cards, hand-drawn marks, no readable small English unless intentionally used as diegetic archive labels.
* Dependency: project-board archive backdrop.
* Cost: 1 slot (contingency: up to 2 if first pass yields fewer than 8 distinct readable pins).

17. **`gate_carving_condition_complete_01` through `_04` final pack**
* Tool: Claude.ai SVG.
* Dimensions: 4 transparent carving overlays, 96×96 each.
* Prompt sketch: Four permanent gate carvings for mastered Rainline Conditions, readable as scars cut into wet stone, violet/mint/amber accent only.
* Dependency: lantern-gate backdrop.
* Cost: 1 slot.

18. **`gate_carving_seal_01_leafline`, `_02_circuit`, `_03_rainstar` final pack**
* Tool: Claude.ai SVG.
* Dimensions: 3 transparent carving overlays, 96×96 each.
* Prompt sketch: Leafline, circuit, and rainstar seal carvings that survive Watershed resets, warm but not ornate, no gold.
* Dependency: lantern-gate backdrop.
* Cost: 1 slot.

19. **`hub_ambient_cue_overlay_pack`**
* Tool: codex-only procedural + Claude.ai SVG polish.
* Dimensions: 6 cue overlays, 64–128 px.
* Prompt sketch: Final subtle versions of greenhouse near-cap glimmer, workshop sparks, gate flicker, crew pennant, Miri wave, and board-ready pulse, matching existing cue IDs.
* Dependency: all zone plates.
* Cost: 1 slot.

20. **`destination_postcard_market_alley_terraces`**
* Tool: NB2 Pro raster.
* Dimensions: 1024×640 postcard; 512×320 thumbnail.
* Prompt sketch: Wet market alley terraces, shuttered stalls, planter salvage, warm window slivers, first-route intimacy. **Stage-2 Veo-loop-ready:** clear foreground foliage/edge zone for camera-side parallax, no static figures in frame, motion-suggestive rain/reflection composition.
* Dependency: Atlas postcard frame template.
* Cost: 1 slot.

21. **`destination_postcard_server_farm_dome`**
* Tool: NB2 Pro raster.
* Dimensions: 1024×640 postcard; 512×320 thumbnail.
* Prompt sketch: Flooded server farm under biosphere-like glass, coolant glow, memory tanks, rainwater, eerie but cozy. **Stage-2 Veo-loop-ready:** clear foreground foliage/edge zone for camera-side parallax, no static figures in frame, motion-suggestive tank lights and rain ripples.
* Dependency: postcard frame.
* Cost: 1 slot.

22. **`destination_postcard_canal_relay_rooftops`**
* Tool: NB2 Pro raster.
* Dimensions: 1024×640 postcard; 512×320 thumbnail.
* Prompt sketch: Rooftop canal route with relay boxes, laundry lines, brass railings, wet skyline, small amber safety lights. **Stage-2 Veo-loop-ready:** clear foreground parapet zone for camera-side parallax, no static figures in frame, motion-suggestive laundry/rain reflections.
* Dependency: postcard frame.
* Cost: 1 slot.

23. **`destination_postcard_neon_drain_switchyard`**
* Tool: NB2 Pro raster.
* Dimensions: 1024×640 postcard; 512×320 thumbnail.
* Prompt sketch: Switchyard pylons, neon runoff, breaker labels as illegible glyphs, damp twilight, route-map glow. **Stage-2 Veo-loop-ready:** clear foreground cable/edge zone for camera-side parallax, no static figures in frame, motion-suggestive pylon flicker and runoff ripples.
* Dependency: postcard frame.
* Cost: 1 slot.

24. **`destination_postcard_old_arcology_threshold`**
* Tool: NB2 Pro raster.
* Dimensions: 1024×640 postcard; 512×320 thumbnail.
* Prompt sketch: Monumental old arcology door, polite alarm lights, giant scale, rain haze, no off-world implication. **Stage-2 Veo-loop-ready:** clear foreground stone/water zone for camera-side parallax, no static figures in frame, motion-suggestive alarm pulse and rain drift.
* Dependency: postcard frame.
* Cost: 1 slot.

25. **`destination_postcard_signal_lantern_causeway`**
* Tool: NB2 Pro raster.
* Dimensions: 1024×640 postcard; 512×320 thumbnail.
* Prompt sketch: Rain-polished service spans, six patient lantern colors constrained to palette families, courier traces, soft fog. **Stage-2 Veo-loop-ready:** clear foreground rail/edge zone for camera-side parallax, no static figures in frame, motion-suggestive lantern blink and fog flow.
* Dependency: postcard frame.
* Cost: 1 slot.

26. **`atlas_tier_1_greenline_postcard`**
* Tool: NB2 Pro raster.
* Dimensions: 1024×640 postcard; 512×320 thumbnail.
* Prompt sketch: Canopy-shrouded silo at dusk, sky/violet dominant, mint moss-glow, restrained amber windows, no planets, inviting but locked. **Stage-2 Veo-loop-ready:** clear foreground foliage zone for camera-side parallax, no static figures in frame, motion-suggestive canopy sway and moss glow.
* Dependency: World Spine Greenline lock.
* Cost: 2 slots. Greenline gets a second pass because it is the only locked-future-preview destination visible at first Watershed and bears the strongest world-promise weight.

27. **`hub_zone_loading_fallback_plate_set`**
* Tool: codex-only procedural.
* Dimensions: 6 vector fallback plates at 960×540.
* Prompt sketch: Not an art prompt. Simple palette-locked fallback backgrounds per zone so code can ship before all final plates are approved.
* Dependency: zone IDs.
* Cost: 0 slots.

28. **`hub_sprite_shadow_blob_set`**
* Tool: codex-only procedural.
* Dimensions: scalable ellipses.
* Prompt sketch: Soft grounding shadows for player/NPC sprites, tuned per zone lighting, no generated art needed.
* Dependency: sprite atlas.
* Cost: 0 slots.

## 7. Implementation phasing
### Milestone 1 — Zone router and static multi-zone shell
* **Shippable outcome:** The player can enter 6 named hub zones, see procedural fallback or final plates, and return to the plaza. Existing building panel access still works, but from in-zone triggers.
* **Codex `/goal` brief title:** `Rainline Hub Model C M1 — Zone Registry + Static Sub-Zone Shell` (see `docs/SLICE_HUB_M1_ZONE_REGISTRY.md`)
* **Asset prerequisites:** `hub_zone_loading_fallback_plate_set`; final zone plates optional.
* **Estimated wall clock:** 1.5–2.0 weeks.
* **Acceptance criteria:**
  * `HubZoneId` union includes the 6 canonical IDs.
  * Zone registry defines entry points, exits, default NPC anchors, in-zone panel triggers, and interactables.
  * Clicking a building in `commons-plaza` enters the corresponding interior/sub-zone.
  * The existing building panel opens from the in-room object: planter, workbench, board, or gate/dispatch lectern.
  * Plaza `PAINTED_HIT_ZONES` wrappers have `targetZoneId`, not `opensPanelId`.
  * `rainline-dock` Atlas object remains gated by first Watershed; the path from `lantern-gate-plaza` is also locked until first Watershed.
  * Save schema gains `currentZoneId` field; old saves migrate to `commons-plaza`.
  * Existing tests/build/balance sim still pass.
  * Reduced-motion users can use instant zone transitions and instant in-zone panel opening.
  * Onboarding copy at `src/sim/balance.ts:L57-L61` updated to reflect Model C semantics.

### Milestone 2 — Avatar walk and interaction feel
* **Shippable outcome:** The player has a real avatar, can click-to-walk, use WASD/arrows, press `E`, and move between zones without the hub feeling like a menu.
* **Codex `/goal` brief title:** `Rainline Hub Model C M2 — Avatar Walk + Interaction Contract`
* **Asset prerequisites:** `avatar_player_raincoat_walk_atlas`, `hub_transition_marker_set`, `hub_walk_collision_masks`.
* **Estimated wall clock:** 1.5–2.5 weeks.
* **Acceptance criteria:**
  * Click-to-walk and WASD/arrows both work.
  * Clicking a plaza building walks to entry point, faces target, then transitions.
  * Clicking an in-zone panel object walks to object, faces target, then opens the canonical panel.
  * Reduced-motion mode skips travel and opens/transitions instantly.
  * Avatar cannot walk through major blockers.
  * Movement does not block idle progression ticks.
  * Keyboard focus and dialogs remain contained.
  * No regressions in existing quickbar/panel access.
  * First-entry tooltip system shows a one-shot per-zone label on first arrival.

### Milestone 3 — Zone-split visual reactivity
* **Shippable outcome:** Existing visual reactivity is spatially distributed across the 6 zones. The player can see progress in the room/place where it belongs.
* **Codex `/goal` brief title:** `Rainline Hub Model C M3 — Zone Visual Reactivity Binding`
* **Asset prerequisites:** final or fallback reactive overlay packs; final zone plates strongly preferred for gate/board/glowhouse.
* **Estimated wall clock:** 3.0–4.0 weeks.
* **Acceptance criteria:**
  * Every `VillageAssetId` in `activeAssetIds` maps to at least 1 visible zone or an intentional hidden/global rule.
  * No active visual asset is orphaned.
  * Existing visual hash behavior remains deterministic.
  * Archives and conditions remain visible through pins, lighting, and carvings.
  * Ambient cue suppression still works for modals and reduced motion.
  * Balance sim visible reaction density remains above target.
  * Static screenshots of all 6 zones at early/mid/late states show visible differences.
  * Overlay-vs-plate composition is validated for all high-risk surfaces: gate carvings, board pins, glowhouse motes, workshop sparks, dock postcards.

### Milestone 4 — NPC anchors, recognition, and dock/Atlas postcards
* **Shippable outcome:** Miri is spatially anchored, the sister reveal is staged, NPCs comment on recent player milestones, and the dock/Atlas postcard loop exists.
* **Codex `/goal` brief title:** `Rainline Hub Model C M4 — NPC Recognition + Dock Atlas Postcards`
* **Asset prerequisites:** `npc_miri_walk_idle_atlas`, `npc_sister_walk_idle_atlas`, `hub_atlas_stand_sprite`, Stage 1 postcards for route01–route06 plus Greenline. Stage 2 Veo loops are not required.
* **Estimated wall clock:** 2.0 weeks.
* **Acceptance criteria:**
  * Miri appears in state-appropriate zones.
  * `getMiriDialogue(state)` remains canonical for Miri's primary line.
  * Sister appears only after first Watershed completion, on the next plaza-to-dock traversal.
  * Recent recognition queue uses derived transition keys and does not write save data.
  * Atlas distinguishes undiscovered, discovered, remembered, and locked-preview states.
  * Greenline is clearly a locked preview, not playable EA content.

### Milestone 5 — Polish, performance, audio cohabitation
* **Shippable outcome:** Model C feels like the new hub, not a prototype. Audio, reduced motion, scene transitions, asset loading, and performance are stable.
* **Codex `/goal` brief title:** `Rainline Hub Model C M5 — Polish, Performance, Audio Cohabitation`
* **Asset prerequisites:** all 6 final zone plates, player/Miri sprites, Atlas stand, critical overlay packs.
* **Estimated wall clock:** 1.5–2.0 weeks.
* **Acceptance criteria:**
  * No Phaser scene leaks when changing zones repeatedly for 10 minutes.
  * No console errors on boot, zone change, Atlas open, NPC talk, or reduced-motion toggle.
  * Audio remains state-based and uses existing 0.15 surfaces; no Phaser audio and no VO.
  * Zone × music-state regression suite covers hub, planning, ceremony, modal suppression, and reduced-motion states.
  * Average frame time remains stable on a mid-range laptop target; static camera zones should not require heavy optimization.
  * Old saves load into the plaza with equivalent panel access (migration path: `currentZoneId` defaults to `commons-plaza` if missing).
  * Store-screenshot candidates exist for plaza, gate, board, dock.

Total estimated wall clock: **9–12.5 weeks** for a solo dev using Codex + art-generation assistance, assuming assets are generated in parallel and the 12 existing building sprites are reused. **M3 is the most likely milestone to slip** because it binds roughly 50 reactive overlays across 6 zones while preserving visual-hash determinism and composition readability.

### 7.1 Motion-overlay polish lane
After M5 ships, evaluate whether the static plates still feel too still. If yes, open an optional polish milestone:
* Generate **1 Veo 3 image-to-video ambient loop per zone**: 6 loops total.
* Use final zone plates as frame-1 reference images.
* Motion is gentle atmosphere only: rain drift, lamp shimmer, fog breathing, water ripple.
* No character motion.
* No camera parallax in v1 of this lane.
* Gated by reduced-motion preference, with static plate fallback.
* Codex composites loops as low-alpha ambient overlays above backdrops and below sprites/UI.
* Estimated wall clock: **~2 weeks**.
* This optional lane is **not** included in the 9–12.5 week M1–M5 estimate.

## 8. Risk register

| Risk | What could go wrong | Why | Mitigation | Kill criterion |
| --- | --- | --- | --- | --- |
| Scope creep into a Stardew clone | The hub grows calendars, shops, housing, friendship meters, gifts, free placement, and dozens of NPC routines. | Avatar walking invites life-sim expectations. | Lock 6 zones. No calendar. No relationship meters. No free placement. NPCs are anchored/state-derived. | If a proposed feature needs a new save field unrelated to zone, NPC recognition, or visual state, cut or defer. |
| Performance regression from multi-zone Phaser rewrites | Scene transitions leak objects, load too many textures, or tank frame time. | 6 plates, sprites, overlays, rain, and reaction layers increase GPU/memory pressure. | Static 960×540 zones, lazy-load only current/adjacent zone assets, unload old scene objects, keep fallback plates, object-pool cue bursts. | If repeated zone switching for 10 minutes grows memory continuously or p95 frame time exceeds target on a mid-range laptop, freeze content and optimize before adding assets. |
| Avatar-walk input fights idle-game expectations | Players feel walking slows down resource actions and panel access. | Cozy idles often minimize physical navigation. | Click-to-walk default, quickbar remains, reduced-motion instant transitions, double-click/fast-walk optional. | If playtesters consistently use only quickbar or complain navigation delays core actions in first 10 minutes, make instant panel access primary and walking purely decorative. |
| NPC schedule complexity | NPCs become unavailable, confusing, or require calendar logic. | Stardew-like schedules are expensive and mismatched to abstract idle time. | Anchor-based presence derived from objective/expedition/recent state. No missed dialogue. No day/night. | If schedule logic needs save persistence or time-of-day reasoning, replace with static anchors. |
| Asset volume vs solo-dev pace | 6 plates + sprites + postcards consume more time than code. | Model C is asset-hungry. | Ship with procedural plates first. Finalize plaza/gate/board before interiors. Postpone generic villagers. Reuse 12 building sprites. | If final art blocks playable navigation for more than 3 weeks, ship the code shell with fallbacks and continue art later. |
| Visual reactivity fragmentation | Progress marks become hidden in zones the player is not currently viewing. | Splitting one hub into 6 zones can reduce "glanceable village" value. | Commons and gate keep key global scars. Dock/board summarize route/archive progress. Add asset-to-zone coverage test. | If a milestone does not create a visible change in either current zone or a high-traffic zone, reassign/echo it. |
| Atlas/destination overpromise | Seven postcards read like seven playable worlds at EA. | Destination art is emotionally strong and Steam viewers may infer scope. | Label postcards as expedition discoveries. Greenline is the only named future village preview. Store copy follows World Spine anti-scope. | If store screenshots/trailer imply multiple playable villages, remove extra destination cards from marketing. |
| Backdrop/sprite anchor conflicts | New plates visually collide with existing building sprites and overlays. | The backdrop verdict already found foreground conflicts in an uncleared plate (`docs/research/BACKDROP_PIVOT_DESIGN_VERDICT.md:L43-L71`). | Follow Architecture A: clear foreground anchors and keep sprites on top (`docs/research/BACKDROP_PIVOT_DESIGN_VERDICT.md:L63-L71`). | If sprites cannot read over a plate after 2 art passes, use simpler procedural plate for that zone until assets are redesigned. |
| Save schema regression | The newly-added `currentZoneId` field could mis-handle very old saves or cause unexpected respawns in zones the player hasn't visited yet. | Multi-zone hub adds persistent "where am I?" state that did not exist before. | Migration: missing `currentZoneId` → `commons-plaza`. Defensive: if `currentZoneId` references a zone the player hasn't unlocked (e.g., dock pre-Watershed), reset to `commons-plaza`. Migration tested in M1 acceptance. | If M1–M3 acceptance reveals an untestable save migration, freeze and re-architect before proceeding. |
| Audio cohabitation per-zone | Per-zone audio-bed assignments multiply against existing 3-state music + cue layering and cause bad mixes. | Six zones × hub/planning/ceremony states × ambient loops can create combinatorial audio bugs. | M5 includes a zone × music-state regression suite. Zone beds are advisory; global 3-state music remains authoritative. | If combinatorial cue layering causes audible glitches in 3+ zones, collapse zone-specific beds back to global with cue mix only. |
| Y-depth-sort visual jank | Avatar/NPC walking behind/in-front-of overlay sprites flickers on band collisions. | Manifest overlays, sprite layers, and y-sort bands can disagree in Phaser. | Depth bands tested per zone with both avatar and Miri walking the full traversable area. High-risk overlays get pinned to explicit layer bands. | If ≥2 zones show consistent flicker after band tuning, switch to layer-pinned NPC anchors with no walk paths in those zones. |
| Cluster compression on past-the-rainline | Multiple destinations share visual clusters (e.g., Lagoon-derived for both market-alley-terraces and canal-relay-rooftops; Greenline-derived for both server-farm-dome and greenline-canopy-silo); destinations could feel visually samey. | The active roadmap clusters are limited (3 main + cut concepts), and 7 destinations on 3 main clusters causes overlap. | Differentiate via lighting/time-of-day/composition discipline within shared clusters. Optional: salvage cut Hover-Holm refs 13/14 for one of the overlapping routes. | If 2+ destination postcards read as visually indistinguishable in playtest, commission a new cluster or rework one postcard's composition. |

## 9. Open questions for the user
1. Should the player avatar remain a fixed hooded raincoat silhouette, or should any gender/body/outfit customization enter post-EA?
2. What is the sister character's final name, silhouette, and relationship temperature with Miri: protective, estranged, funny, technical, or quietly ominous?
3. Is zero freeform decoration placement acceptable for EA, with only earned automatic decorations and the first-route scar as player choice?
4. Should the Atlas reskin include all 7 destination postcards in the first Model C pass, or only route01–route03 plus Greenline while later routes use silhouettes?
5. Should zone-specific music beyond the existing 3-track audio MVP be deferred to 1.0, or should `music_board_project_focus` enter the next audio batch?
6. Should all zones stay 960×540 forever for EA, or may `commons-plaza` / `rainline-dock` become wider scrolling zones after the first playable?
7. Which Stage 2 Veo vignette should be generated first after Model C ships: `market-alley-terraces`, `old-arcology-threshold`, or `greenline-canopy-silo`?
8. For Stage 3, should Greenline graduate into a playable expansion village first, or should Old Arcology become the first destination mini-zone?
9. Should the cluster compression risk be addressed by salvaging cut Hover-Holm refs (13/14) for `signal-lantern-causeway` to break up the Lagoon/Greenline overlap, or accepted as a within-cluster differentiation problem?
10. What is the minimum first-entry tooltip language? Diegetic ("the workbench is here") vs functional ("press E to open Workshop")?

## Locked decisions (user-confirmed 2026-05-07)

* **Save-zone-on-load:** spawn at last-visited zone. Adds `currentZoneId` to save schema; old saves migrate to `commons-plaza`.
* **Pre-Watershed dock access:** the path from `lantern-gate-plaza` → `rainline-dock` is locked until first Watershed completion. The horizon peek mechanic from `commons-plaza` is the player's only pre-Watershed glimpse.
* **Reduced-motion fallback:** instant interactions only. Avatar layer stays visible but does not animate; walk frames collapse to facing pose.

## 10. Recommendations the user did not ask for
1. Write a `HubZoneRegistry` spec before Codex touches code. It should list zone IDs, entry points, exit triggers, NPC anchors, in-zone panel triggers, interactables, and asset coverage. This prevents Model C from becoming six unrelated Phaser scenes.
2. Add an automated "visual asset zone coverage" test: every `VillageAssetId` in the union must map to exactly one primary zone and zero or more echo zones. Orphaned assets should fail tests.
3. Keep the current single-screen hub behind a dev-only fallback flag for at least 2 milestones. It gives Codex a regression escape hatch while the multi-zone scene stabilizes.
4. In internal language, call this "walkable hub" rather than "exploration." Exploration implies content density the EA build does not have. Walkable hub implies place, pacing, and return-home feeling.
5. For the first Steam trailer after Model C lands, lead with a 15-second plaza → gate → dock flow: avatar crosses wet commons, gate lights react to route state, dock opens the Atlas postcard. After one Stage 2 loop exists, the trailer can briefly hint at a Veo-graduated postcard vignette, but it should still avoid implying playable destination worlds at EA.
