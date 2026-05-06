# World Ascension Spine

Created 2026-05-06 as part of the hybrid lane pivot (`docs/STEAM_VISION.md` → Lane lock). Defines the long-arc worldbuilding spine: each major prestige unlocks a new village/world tier, previous villages persist (no hard reset), and the player accumulates a visible cross-world atlas. This document scopes EA *minimally* and parks the ambition list as post-EA roadmap.

## Anti-scope (read first)

- **EA does not ship multiple playable villages.** EA scope = Rainline Commons complete + one next-village *preview/tease* beat. Period.
- **Promising N playable villages at EA slips the timeline 10–16 weeks.** That promise is forbidden in store copy, trailer, capsule, and dev posts until 1.0 or paid expansion.
- **Worldbuilding is the long arc, not the EA hook.** The EA hook is the living first village + the *promise* of more worlds visible through the preview beat. Reviewers must feel "I want to see what comes next," not "where is the rest of the content I was sold."
- **No hard reset.** Ascension here means *zone unlock with permanent carryover*, not Antimatter-Dimensions-style wipe. Cozy lane requirement.

## Fiction lock (2026-05-06)

- **Off-world retcon = NO.** All future villages live on the same drowned-Earth fiction as Rainline Commons. Crews travel "beyond the rainline" by terrestrial expedition (boat, walker, drone, cable-car), not interplanetary jump. Steam reviewers in the cozy lane reward specificity; "Earth that drowned" is grokkable, "multi-planet civilization" needs setup the EA can't afford.
- **Planets in sky get reinterpreted, not honored.** 8 of the 16 reference images contain planet/multi-moon backgrounds. Those elements get re-rendered as airships, hovering installations, atmospheric phenomena, or reactor-core silhouettes when generating tier-specific assets. Future Imagen/GPT prompts must explicitly exclude planets from the brief.
- **Reversibility note.** This decision is reversible at Tier 6 / expansion content if an off-world destination becomes the *emotional* hook. For EA + first expansion, hold the line on terrestrial.

## EA scope (locked)

1. **Rainline Commons** is the complete first world. All current/Phase-1-target content lives here: 12–15 routes, 6–8 buildings, 12–15 projects, 8–10 memory primers, 6–8 watershed seals, 15–20 archive records, 6–8 conditions, 200+ Miri lines (per `docs/STEAM_VISION.md` Phase 1 targets).
2. **One next-village preview beat: The Greenline.** After the player completes Watershed (or major-expedition prestige equivalent), they unlock a *visible, locked* Greenline preview — a canopy-outpost teaser. They can read its name, see one piece of art (silhouette / weathered-postcard treatment), and read one line of flavor. They cannot enter it. The preview seeds the worldbuilding promise for review-quote bait without forcing additional content into EA.
3. **Cross-world save state.** A new save field `worldTier: number` (default 0) and `currentVillageId: string` (default `'rainline-commons'`). Migration: existing saves get `worldTier: 0`, `currentVillageId: 'rainline-commons'`. This is the only schema work EA needs for the spine.
4. **One permanent carryover rule.** When the preview beat fires, ONE existing player asset becomes permanently elevated. Locked: a chosen route gets a "memory of the rainline" tag that persists into all future villages once they unlock. This proves the carryover-not-reset promise without requiring a second village to exist.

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
6. **Carryover scar.** The permanent change locked in when this village is completed.

## Roadmap (5 tiers — populated 2026-05-06 from moodboard set)

Source: aesthetic critique pass over `visuals/moodboard/next-villages/` (12 active images, 4 archived utopia-cluster rejects in `_archived/`). Tier names invented to fit cyberpunk-rainline-adjacent fiction. Tier 1 (Greenline) is locked as the EA preview pick; Tiers 2–5 are post-EA roadmap and may revise as more reference drops land.

### Tier 0 — Rainline Commons (LOCKED, EA scope)
Flooded near-future commons. Permanent rain. Crews depart through the rainline to scavenge what the world drowned. Civic projects rebuild memory infrastructure. Signature mechanic: Memory Primers + Watershed seals + Rainline Conditions. Carryover scar: a chosen route becomes "the first route" — visible glyph in every future village's atlas.

### Tier 1 — The Greenline (EA PREVIEW PICK; post-EA playable)
*Source refs: 06, 07, 08, 11, 15. Cluster: retro-mead-arcology.*
- **Pitch:** Beyond the rainline, the rain stops and the forest restarts. Crews resettle a Syd-Mead silo-station the old world abandoned to the canopy.
- **Climate / hazard model:** **Bloom Cycles.** Pollen surges, sap floods, cicada-storm RF interference. Replaces Rainline Conditions with a quieter, slower hazard rhythm.
- **Aesthetic shift:** sky + violet dominant, ink night, mint becomes bioluminescent moss/lantern, amber pulled back to small windows. Signature material: lacquered teal plastic + living wood scaffolding.
- **Civic-progression flavor:** **Re-rooting projects.** Each project re-binds an abandoned silo to local flora (canopy walks, sap-tap relays, root-anchored beacons).
- **Signature mechanic:** **Canopy elevation tiers** — routes and buildings live on three vertical strata (forest floor / mid-canopy / spire); one project per tier lifts unlocks upward.
- **Carryover scar:** every future village gets a **canopy strata reading** on its atlas — a permanent vertical-axis indicator on all routes.

### Tier 2 — Lagoon Cradle (post-EA)
*Source refs: 12, with dusk treatment from 15. Cluster: coastal-terrace-resort.*
- **Pitch:** The first place the rain ever stopped. A modernist terrace town climbing out of a salt lagoon, where crews chase the slow tide.
- **Climate / hazard model:** **Tide Memory.** Slow-cycling tides expose/re-cover routes. Replaces weather with rhythmic tidal windows.
- **Aesthetic shift:** sky + amber dominant, mint as reef-glow, violet recedes. Signature material: weathered concrete + brass railing + banana-palm shade.
- **Civic-progression flavor:** **Reef-stitch projects.** Civic chains repair the reef shelf the village rests on.
- **Signature mechanic:** **Tide windows** — certain routes only run during exposed tides; routine bots learn to queue.
- **Carryover scar:** all future villages gain a **tidemark line** on their backdrop showing the village's high-water memory.

### Tier 3 — Hover-Holm (post-EA)
*Source refs: 13, 14. Cluster: retro-mead-arcology (drift sub-flavor). PLANETS STRIPPED — replace background bodies with airships.*
- **Pitch:** Hovering saucer-habitats over a savanna the rainline never reached. Crews repair the ring's anchor cables before drift becomes drift-loss.
- **Climate / hazard model:** **Drift.** Habitats slowly precess; left alone, modules separate. Replaces conditions with a positional-decay model.
- **Aesthetic shift:** sky daylight + mint accent + amber underglow. Signature material: chromed underside + verdant rooftop garden.
- **Civic-progression flavor:** **Anchor projects.** Restoring tethers, redocking modules, rerouting cable-cars between saucers.
- **Signature mechanic:** **Module reattachment** — lost modules become recoverable expedition targets.
- **Carryover scar:** routes gain a **drift-correction badge** — past route memory now resists erosion across all villages.

### Tier 4 — Glasswake (post-EA, silhouette-only)
*Source ref: 04 only. Cluster: crystal-spire-utopia (one image kept, others archived). PLANETS REINTERPRETED as refraction phenomena.*
- **Pitch:** A glass-spire capital nobody is allowed back inside. Visible from every other village's horizon. Crews trace its outer walls.
- **Climate / hazard model:** **Refraction Storms.** Light-bending weather scrambles route data.
- **Aesthetic shift:** ink + violet dominant, mint and amber reduced to thin window pinpricks; **silhouette + reflection only**, never full interior reveal. Painterly opaque, not chrome.
- **Civic-progression flavor:** **Wall-reading projects.** You don't enter; you map.
- **Signature mechanic:** **Refraction routes** — single mechanic: each run reads slightly different intel from the same wall.
- **Carryover scar:** Glasswake's silhouette appears on the horizon of all earlier villages once mapped.

### Tier 5 — Organworks (post-EA, palette-recolor required before any production work)
*Source refs: 05, 16. Cluster: chromatic-organ-city. CONFLICT until magenta neon → tarnished amber-bronze recolor; harvest massing only.*
- **Pitch:** The reactor-stack district that powered the old world, climbed pipe-by-pipe.
- **Climate / hazard model:** **Pressure Cycles.** Steam vents and pipe-resonance hazards.
- **Aesthetic shift:** ink + amber dominant, mint as coolant glow, violet rim. Copper organ-pipes recolored to tarnished amber-bronze. **NO magenta neon. NO mirror chrome.**
- **Civic-progression flavor:** **Pipe-tap projects.** Civic chains reclaim coolant, pressure, and steam.
- **Signature mechanic:** **Pressure dispatch** — crews depart on resonance windows, not lantern timers.
- **Carryover scar:** **steam plume** appears in all villages' skylines as ambient parallax.

**Cap: 5 tiers.** Beyond that, content cost exceeds carryover meaning — the atlas stops feeling personal and starts feeling grindy. If more is wanted, ship as paid expansion DLCs, not as base-game prestige tiers.

## EA preview beat — what the player actually sees

After Watershed completes, the village hub gains a new diegetic surface (recommended: a "rainline atlas" object near the hub center, visible at all times). Clicking it opens a panel showing:

- **Tier 0: Rainline Commons** — completed, with the player's chosen "first route" highlighted as the permanent scar.
- **Tier 1: The Greenline** — locked. One painterly silhouette (canopy-shrouded silo at dusk, dominant sky+violet, mint moss-glow accents). One flavor line. Lock state explanation: in-fiction equivalent of "Coming in a future expansion."

That is the entire preview beat. It costs: one painted illustration, one flavor line, ~2 days of UI work for the atlas panel + the locked-tier visual treatment, the save-field migration. Total under a week of Codex implementation time.

## Implementation order (post-doc-lock)

1. Doc lock (this file + STEAM_VISION.md banner) — committed 2026-05-06.
2. Codex slice: `worldTier` + `currentVillageId` save fields, default values, migration. Save schema bump.
3. Codex slice: rainline atlas object in village hub, atlas panel UI, Tier 0 + Tier 1 (Greenline, locked) entries.
4. Codex slice: permanent-carryover rule for chosen route ("first route" flag, glyph rendering).
5. Visual asset: one **Greenline** silhouette/postcard illustration. Generate via GPT 5.5 Pro Extended prompt + Imagen 4, per `reference_tool_strategy.md`. Brief must include: canopy-shrouded silo at dusk, sky+violet dominant, mint moss-glow accents, NO planets in background, painterly damp-plastic surface treatment matching Tier 0 palette.
6. Miri dialogue: 6–10 lines bridging Watershed completion to atlas reveal.

That is the full EA-scoped spine work. Everything else (filling in Tier 1+ playable content) is post-EA expansion territory.

## Open questions (resolved + remaining)

- ~~Does the carryover scar belong to a *route* or to something else?~~ **Resolved 2026-05-06: route.** Glyph rendering + atlas visibility justify the choice.
- ~~Is the atlas panel diegetic (an in-world object) or HUD/menu?~~ **Resolved 2026-05-06: diegetic** — an in-world rainline atlas object near hub center, on-brand for cozy and reinforces "village remembers."
- ~~What gets shown in the Tier 1 preview — a place name, or just a vibe-image with "?????"?~~ **Resolved 2026-05-06: place name (Greenline).** Commits the dev to that village in expansion, but the commitment is cheap and the review-quote bait is stronger with a name attached.
- ~~Reference image set: where stored?~~ **Resolved 2026-05-06:** `visuals/moodboard/next-villages/` (12 active) + `_archived/` subfolder (4 utopia-cluster rejects). Future drops follow the same convention.
- **Remaining: silhouette-vs-postcard treatment for the Greenline preview illustration.** Silhouette is cheaper and more mysterious; postcard is warmer and lands cozy harder. Decide before Imagen prompt.
- **Remaining: Miri's voice for the atlas reveal.** Six lines worth of bridging dialogue need to land between Watershed completion and the locked-Greenline tease without spoiling.
