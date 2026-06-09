# World Ascension Spine

## Official baseline update 2026-05-22

The combined **What Turns Above** prototype is now the official current game
state. This document remains the long-arc worldbuilding reference, not the active
implementation baseline. Start implementation and playtest work from
`src/reimagined/` and [`COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`](COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md)
unless the user explicitly reopens the older Rainline Commons / world-tier
surface.

Created 2026-05-06 as part of the hybrid lane pivot (`docs/STEAM_VISION.md` → Lane lock). Defines the long-arc worldbuilding spine: each major prestige unlocks a new village/world tier, previous villages persist (no hard reset), and the player accumulates a visible cross-world atlas. This document scopes EA *minimally* and parks the ambition list as post-EA roadmap. **Revised 2026-05-06 round 2** after GPT 5.5 Pro Extended adversarial audit — cut to 3 active tiers, postcard illustration locked, Miri voice direction locked, save fields namespaced, first-route mechanism = player-pick.

## Hybrid pivot 2026-05-07

Drops + Companions added as first-class families; EA-ship boundary unchanged (Rainline Commons + locked Greenline preview). Atlas Evidence Ledger / Postcard Line Accumulation / Sister Recognition Chain deepen the preview without unlocking playable Greenline. See [`docs/archive/HYBRID_ROADMAP_2026_05_07.md`](archive/HYBRID_ROADMAP_2026_05_07.md).

### Save schema bumps

- **v18** (current, shipped slice 0.13). Namespaced `state.world` object.
- **v19** — *intentionally reserved.* Slot held for any in-flight emergency migration (corruption fix, balance hotfix, telemetry recovery). Skip is intentional; do not auto-fill.
- **v20** — Drops (slice 0.14). Adds `drops` namespace (item instances: definition ID + rarity + roll seed + count + refinement level; channel modifiers; pity counter).
- **v21** — Companions (slice 0.18). Adds `companions` namespace (discovered set, bond progress, displayed slots, codex completion tier).
- **v22** — Evidence + Sister (slice 0.22). Adds `worldEvidence` namespace and extends `sisterScenesSeen` for the recognition chain (slice 0.23).

Each migration ships old-save and corrupted-inventory tests in its slice. Migrations are forward-only; downgrades are not supported.

## Anti-scope (read first)

- **EA does not ship multiple playable villages.** EA scope = Rainline Commons complete + one next-village *preview/tease* beat. Period.
- **Promising N playable villages at EA slips the timeline 10–16 weeks.** That promise is forbidden in store copy, trailer, capsule, and dev posts until 1.0 or paid expansion.
- **Worldbuilding is the long arc, not the EA hook.** The EA hook is the living first village + the *promise* of more worlds visible through the preview beat. Reviewers must feel "I want to see what comes next," not "where is the rest of the content I was sold."
- **No hard reset.** Ascension here means *zone unlock with permanent carryover*, not Antimatter-Dimensions-style wipe. Cozy lane requirement.

## Fiction lock (2026-05-06)

- **Off-world retcon = NO.** All future villages live on the same drowned-Earth fiction as Rainline Commons. Crews travel "beyond the rainline" by terrestrial expedition (boat, walker, drone, cable-car), not interplanetary jump. Steam reviewers in the cozy lane reward specificity; "Earth that drowned" is grokkable, "multi-planet civilization" needs setup the EA can't afford.
- **Planets in sky get reinterpreted, not honored.** 8 of the 16 reference images contain planet/multi-moon backgrounds. Those elements get re-rendered as airships, hovering installations, atmospheric phenomena, or reactor-core silhouettes when generating tier-specific assets. Future Imagen/GPT prompts must explicitly exclude planets from the brief.
- **The dev's planet-image attraction translates to Glasswake, not literal off-world.** Per round-2 audit: "the player wants scale, horizon, and forbidden distance." That feeling is delivered by Glasswake (unreachable horizon, visible forbidden place), not by interplanetary logistics.
- **Reversibility note.** This decision is reversible at Tier 4+ / paid expansion content if an off-world destination becomes the *emotional* hook. For EA + first expansion + the active 3-tier roadmap, hold the line on terrestrial.

## EA scope (locked)

1. **Rainline Commons** is the complete first world. All current/Phase-1-target content lives here: 12–15 routes, 6–8 buildings, 12–15 projects, 8–10 memory primers, 6–8 watershed seals, 15–20 archive records, 6–8 conditions, 200+ Miri lines (per `docs/STEAM_VISION.md` Phase 1 targets).
2. **One next-village preview beat: The Greenline.** After the player completes Watershed (or major-expedition prestige equivalent), they unlock a *visible, locked* Greenline preview — a canopy-outpost teaser. They can read its name, see one **painted postcard illustration** (locked 2026-05-06: postcard, not silhouette — cozy lane rewards "I want to live there" warmth over "what is that shape?" mystery), and read one line of flavor. They cannot enter it. The preview seeds the worldbuilding promise for review-quote bait without forcing additional content into EA.
3. **Cross-world save state, namespaced.** New save fields live under `state.world: { worldTier: number, currentVillageId: VillageId, firstRouteId: RouteId | null }`. `worldTier` defaults to 0; `currentVillageId` defaults to `'rainline-commons'`; `firstRouteId` defaults to `null` and is set by player choice at Watershed completion. `VillageId` is a typed string-literal union, not raw string. Migration v17→v18 backfills the world object. This is the only schema work EA needs for the spine.
4. **One permanent carryover rule, player-picked.** When the preview beat fires (Watershed completion), the player picks one of their cleared routes to become "the first route." That route gets a permanent glyph rendered in every future village's atlas. Player-pick wins over auto-highest or auto-first-cleared because the carryover-as-meaning pitch lands harder when the player chose the mark; the UI cost is one route-list screen + confirm. If the player skips/exits without choosing, the choice deferral persists and re-prompts on next Watershed dialog (no auto-pick fallback).

That is the entire EA spine commitment. Everything below is post-EA roadmap.

## Carryover rules (long-arc)

These are the rules that make ascension feel like worldbuilding instead of grinding:

- **Route memory persists.** Every route the player ever ran retains its name, glyph, and best-run telemetry across all worlds. The atlas is cumulative.
- **Blueprint library persists.** Buildings unlocked in one village stay buildable in all future villages (with art reskinned to that village's aesthetic).
- **Signal Archive persists.** Every record discovered in any village stays discovered. The archive is the player's portfolio across worlds.
- **Memory Primers persist.** Permanent. They are the explicit carryover currency.
- **Civic projects do NOT persist.** Each village rebuilds its own civic chains. Projects are the per-village content engine.
- **Routines/automations persist as learned behavior.** Carry over rule-sets, but the targets re-bind to the new village's routes/buildings.
- **Conditions reset per village.** Rainline Conditions are local weather; new village = new weather model.
- **One scar persists per village completed.** When the player finishes a village (Watershed-equivalent), one permanent change to *all* future villages is locked in. Drives the "each reset leaves scars on the world" pitch beat.

## World-tier framework (per-village template)

Every future village entry in this doc must answer:

1. **Name + one-sentence pitch.** What this village is and why a returning player wants to see it.
2. **Climate / hazard model.** What replaces Rainline Conditions for this tier.
3. **Aesthetic shift.** Palette, light, signature material, signature creature/NPC archetype.
4. **Civic-progression flavor.** What the projects-equivalent is in this village.
5. **One signature mechanic.** The ONE new system or twist (and only one — anti-scope).
6. **Carryover scar.** The permanent change locked in when this village is completed. Must compound legibly with prior scars (vertical-axis indicator + waterline + horizon silhouette = readable atlas grammar; decorative-only scars get rejected).

## Active roadmap (3 tiers — locked 2026-05-06 round 2)

Source: aesthetic critique pass over `visuals/moodboard/next-villages/` (12 active images, 4 archived utopia-cluster rejects in `_archived/`), then GPT 5.5 Pro Extended round-2 audit. Original 5-tier proposal cut to 3 because each tier carries full expansion-template cost (climate, palette, mechanic, civic flavor, signature material) — five tiers is a lore bible pretending to be a production plan.

Arc: **recovery → rhythm → forbidden memory.** Atlas scars compound into readable world grammar (vertical strata + waterline + horizon silhouette) instead of sticker soup.

### Tier 0 — Rainline Commons (LOCKED, EA scope)
Flooded near-future commons. Permanent rain. Crews depart through the rainline to scavenge what the world drowned. Civic projects rebuild memory infrastructure. Signature mechanic: Memory Primers + Watershed seals + Rainline Conditions. Carryover scar: a player-picked route becomes "the first route" — visible glyph in every future village's atlas.

### Tier 1 — The Greenline (EA PREVIEW PICK; first paid/free expansion after 1.0)
*Source refs: 06, 07, 08, 11, 15. Cluster: retro-mead-arcology.*
- **Pitch:** Beyond the rainline, the rain stops and the forest restarts. Crews resettle a Syd-Mead silo-station the old world abandoned to the canopy.
- **Climate / hazard model:** **Bloom Cycles.** Pollen surges, sap floods, cicada-storm RF interference. Replaces Rainline Conditions with a quieter, slower hazard rhythm.
- **Aesthetic shift:** sky + violet dominant, ink night, mint becomes bioluminescent moss/lantern, amber pulled back to small windows. Signature material: lacquered teal plastic + living wood scaffolding.
- **Civic-progression flavor:** **Re-rooting projects.** Each project re-binds an abandoned silo to local flora (canopy walks, sap-tap relays, root-anchored beacons).
- **Signature mechanic:** **Canopy elevation tiers** — routes and buildings live on three vertical strata (forest floor / mid-canopy / spire); one project per tier lifts unlocks upward.
- **Carryover scar:** every future village gets a **canopy strata reading** on its atlas — a permanent vertical-axis indicator on all routes.

### Tier 2 — Lagoon Cradle (post-Greenline expansion if Greenline sells)
*Source refs: 12, with dusk treatment from 15. Cluster: coastal-terrace-resort.*
- **Pitch:** The first place the rain ever stopped. A modernist terrace town climbing out of a salt lagoon, where crews chase the slow tide.
- **Climate / hazard model:** **Tide Memory.** Slow-cycling tides expose/re-cover routes. Replaces weather with rhythmic tidal windows.
- **Aesthetic shift:** sky + amber dominant, mint as reef-glow, violet recedes. Signature material: weathered concrete + brass railing + banana-palm shade.
- **Civic-progression flavor:** **Reef-stitch projects.** Civic chains repair the reef shelf the village rests on.
- **Signature mechanic:** **Tide windows** — certain routes only run during exposed tides; routine bots learn to queue. Distinct from Rainline Conditions because it changes scheduling, automation, and route availability — not just flavor.
- **Carryover scar:** all future villages gain a **tidemark line** on their backdrop showing the village's high-water memory.

### Tier 3 — Glasswake (long-arc climax; "big myth" expansion)
*Source ref: 04 only. Cluster: crystal-spire-utopia (one image kept, others archived). PLANETS REINTERPRETED as refraction phenomena. Silhouette-only treatment, never interior reveal.*
- **Pitch:** A glass-spire capital nobody is allowed back inside. Visible from every other village's horizon. Crews trace its outer walls.
- **Climate / hazard model:** **Refraction Storms.** Light-bending weather scrambles route data.
- **Aesthetic shift:** ink + violet dominant, mint and amber reduced to thin window pinpricks; **silhouette + reflection only**, never full interior reveal. Painterly opaque, not chrome.
- **Civic-progression flavor:** **Wall-reading projects.** You don't enter; you map.
- **Signature mechanic:** **Refraction routes** — single mechanic: each run reads slightly different intel from the same wall. Must affect archive knowledge and route planning, not just flavor text — otherwise it's fake depth.
- **Carryover scar:** Glasswake's silhouette appears on the horizon of all earlier villages once mapped.

**Cap: 3 active tiers.** This is a roadmap, not a lore bible. Realistic shipping cadence: one playable tier every 9–12 months after base game stabilizes. Greenline first paid/free expansion after 1.0. Lagoon if Greenline sells. Glasswake as the late "big myth" expansion. If the game becomes a breakout and sustains additional content, the cut tiers below revisit.

## Cut from active roadmap (DLC concept scrap)

Per round-2 audit, two tiers from the original 5 are cut from the production plan but retained as concept scrap in case the game becomes a breakout requiring additional content.

### Hover-Holm (CUT — too expensive)
*Source refs: 13, 14.* Module reattachment implies drifting map state, recoverable modules, tether visuals, cable-car routing, and failure state — that's a second game board, not "one signature mechanic." Pitch and palette work; mechanic kills it.

### Organworks (CUT — duplicates Lagoon, weak emotional stakes)
*Source refs: 05, 16.* "Pressure dispatch" is tide windows with steam. Reactor-stack district is mechanically a downgrade after Glasswake (industrial late-game biome, not narrative climax). Magenta-neon palette conflict was the visual flag; the design conflict is deeper. Cut.

## EA preview beat — what the player actually sees

After Watershed completes, the village hub gains a new diegetic surface: a "rainline atlas" object near the hub center, visible at all times after first Watershed. Clicking it opens a panel showing:

- **Tier 0: Rainline Commons** — completed, with the player's picked "first route" highlighted as the permanent scar. The first-route pick UI fires once at first Watershed; the choice persists through future resets.
- **Tier 1: The Greenline** — locked. One **painted postcard illustration** (canopy-shrouded silo at dusk, sky+violet dominant, mint moss-glow accents, NO planets, painterly damp-plastic surface). One flavor line of Miri dialogue (placeholder until Miri prompt lands). Lock state explanation: in-fiction equivalent of "Coming in a future expansion."

That is the entire preview beat. Codex implementation cost: ~1 week bundled via /goal (see `docs/archive/shipped-slices/SLICE_0_13_ASCENSION_SPINE.md`). Visual asset cost: one painted plate + Imagen/GPT pipeline. Dialogue cost: 6–10 lines via Claude prompt.

## Implementation: Slice 0.13 (Codex /goal bundled)

The full implementation is specified in `docs/archive/shipped-slices/SLICE_0_13_ASCENSION_SPINE.md`. That doc is /goal-ready: rigorous acceptance criteria per sub-task, explicit out-of-scope, asset-path contract with placeholder fallback, forbidden stop conditions, self-evaluation report requirement.

Sub-task summary (see slice doc for full spec):
- **S1.** Save schema v17→v18 with namespaced `state.world` object + typed `VillageId` union + migration tests.
- **S2.** PhaserVillage default-mode flip away from `"strip"` + full-screen layout pass.
- **S3.** Diegetic rainline-atlas object in Phaser hub, gated on Watershed completion.
- **S4.** Atlas panel React UI: Tier 0 (with first-route glyph) + Tier 1 (Greenline, locked, with postcard placeholder).
- **S5.** `ActivePanel: 'atlas'` wiring, no collision with building quickbar.
- **S6.** Player-pick first-route UI at first Watershed completion, persistence through resets.

Sibling deliverables (separate prompts, parallel timeline):
- **Visual asset:** Greenline painted postcard via Imagen / GPT 5.5 Pro Extended. Lands at `visuals/generated/atlas/tier_1_greenline_postcard.jpg`. Brief: canopy-shrouded silo at dusk, sky+violet dominant, mint moss-glow accents, NO planets in background, painterly damp-plastic surface treatment matching Tier 0 palette, postcard composition (warm + inviting, not silhouette-mysterious).
- **Miri dialogue:** 6–10 lines bridging Watershed completion → atlas reveal → Greenline tease. Voice direction LOCKED 2026-05-06: Miri **discovers Greenline with the player, not as oracle.** Tone is dry, practical, slightly unsettled. She recognizes old infrastructure patterns but not the place itself. She says what the atlas proves (the rainline has an edge, route memory didn't wash out, something beyond Rainline Commons can answer back) while withholding whether Greenline is safe. She does not lore-dump. The reveal feels like a mechanic becoming a place.

## Open questions (all resolved 2026-05-06)

- ~~Carryover scar belongs to a route?~~ **YES.** Glyph rendering + atlas visibility justify.
- ~~Atlas panel diegetic or HUD?~~ **DIEGETIC.** In-world rainline atlas object near hub center.
- ~~Tier 1 preview shows place name or vibe-image?~~ **PLACE NAME (Greenline).** Cheap commitment, stronger review-quote bait.
- ~~Reference image storage?~~ `visuals/moodboard/next-villages/` (active) + `_archived/` (rejects). Future drops follow same convention.
- ~~Silhouette vs. postcard for Greenline preview illustration?~~ **POSTCARD.** Cozy lane rewards warmth + "I want to live there" over silhouette mystery.
- ~~Miri's voice for atlas reveal?~~ **Discovers with player, dry/practical/slightly unsettled.** Recognizes patterns, not places. Withholds safety. No lore dump.
- ~~First-route mechanism — auto or player-pick?~~ **PLAYER-PICK at Watershed.** Best emotional payoff. UI cost is one route-list screen + confirm. No auto fallback if player skips — choice persists, re-prompts next Watershed.
- ~~Save schema field shape?~~ **Namespaced `state.world: { worldTier, currentVillageId, firstRouteId }`** with typed `VillageId` union. SAVE_VERSION bumps to v18.
- ~~Is the post-EA roadmap actually achievable?~~ **3 tiers active, 2 cut to DLC concept scrap.** Realistic cadence: one tier every 9–12 months post-1.0.
- ~~Should Codex /goal bundle or split the implementation?~~ **BUNDLE via /goal.** Per `reference_codex_goal_feature.md`, /goal handles long autonomous bundled work fine when acceptance criteria are rigorous; splitting is the right call for single-shot Codex, not /goal-driven Codex.
