# World Ascension Spine

Created 2026-05-06 as part of the hybrid lane pivot (`docs/STEAM_VISION.md` → Lane lock). Defines the long-arc worldbuilding spine: each major prestige unlocks a new village/world tier, previous villages persist (no hard reset), and the player accumulates a visible cross-world atlas. This document scopes EA *minimally* and parks the ambition list as post-EA roadmap.

## Anti-scope (read first)

- **EA does not ship multiple playable villages.** EA scope = Rainline Commons complete + one next-village *preview/tease* beat. Period.
- **Promising N playable villages at EA slips the timeline 10–16 weeks.** That promise is forbidden in store copy, trailer, capsule, and dev posts until 1.0 or paid expansion.
- **Worldbuilding is the long arc, not the EA hook.** The EA hook is the living first village + the *promise* of more worlds visible through the preview beat. Reviewers must feel "I want to see what comes next," not "where is the rest of the content I was sold."
- **No hard reset.** Ascension here means *zone unlock with permanent carryover*, not Antimatter-Dimensions-style wipe. Cozy lane requirement.

## EA scope (locked)

1. **Rainline Commons** is the complete first world. All current/Phase-1-target content lives here: 12–15 routes, 6–8 buildings, 12–15 projects, 8–10 memory primers, 6–8 watershed seals, 15–20 archive records, 6–8 conditions, 200+ Miri lines (per `docs/STEAM_VISION.md` Phase 1 targets).
2. **One next-village preview beat.** After the player completes Watershed (or major-expedition prestige equivalent), they unlock a *visible, locked* next-village card/portal/atlas page. They can read its name, see one piece of art, and read one line of flavor text. They cannot enter it. The preview seeds the worldbuilding promise for review-quote bait without forcing additional content into EA.
3. **Cross-world save state.** A new save field `worldTier: number` (default 0) and `currentVillageId: string` (default `'rainline-commons'`). Migration: existing saves get `worldTier: 0`, `currentVillageId: 'rainline-commons'`. This is the only schema work EA needs for the spine.
4. **One permanent carryover rule.** When the preview beat fires, ONE existing player asset becomes permanently elevated. Recommended: a chosen route gets a "memory of the rainline" tag that persists into all future villages once they unlock. This proves the carryover-not-reset promise without requiring a second village to exist.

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

## Roadmap (DRAFT — populate from reference images)

The user has 15 reference images downloaded as influence for next villages. Each placeholder slot below should be populated by referencing those images and answering the six framework questions above. Names are working titles only. Do not lock these until the dev has reviewed reference images and aesthetic direction.

### Tier 0 — Rainline Commons (LOCKED, EA scope)
Flooded near-future commons. Permanent rain. Crews depart through the rainline to scavenge what the world drowned. Civic projects rebuild memory infrastructure. Signature mechanic: Memory Primers + Watershed seals + Rainline Conditions. Carryover scar: a chosen route becomes "the first route" — visible glyph in every future village's atlas.

### Tier 1 — [PLACEHOLDER, post-EA, populate from reference image set]
- Working title: TBD
- Climate/hazard model: TBD
- Aesthetic shift: TBD (warmer? drier? higher altitude? subterranean?)
- Civic-progression flavor: TBD
- Signature mechanic: TBD (one only)
- Carryover scar: TBD

### Tier 2 — [PLACEHOLDER]
(Same template.)

### Tier 3 — [PLACEHOLDER]
(Same template.)

### Tier 4 — [PLACEHOLDER]
(Same template.)

### Tier 5 — [PLACEHOLDER]
(Same template.)

### Tier 6 — [PLACEHOLDER]
(Same template.)

**Cap recommendation: 5–7 total tiers.** Beyond that, content cost exceeds carryover meaning — the atlas stops feeling personal and starts feeling grindy. If the dev wants more, ship them as paid expansion DLCs, not as base-game prestige tiers.

## EA preview beat — what the player actually sees

After Watershed completes, the village hub gains a new diegetic surface (recommended: a "rainline atlas" object near the hub center, visible at all times). Clicking it opens a panel showing:

- **Tier 0: Rainline Commons** — completed, with the player's chosen "first route" highlighted as the permanent scar.
- **Tier 1: ?????** — locked. One piece of art (silhouette or weathered postcard treatment is fine). One flavor line. Lock state explanation: "Coming in a future expansion" or in-fiction equivalent.

That is the entire preview beat. It costs: one painted illustration, one flavor line, ~2 days of UI work for the atlas panel + the locked-tier visual treatment, the save-field migration. Total under a week of Codex implementation time.

## Implementation order (post-doc-lock)

1. Doc lock (this file + STEAM_VISION.md banner) — committed 2026-05-06.
2. Codex slice: `worldTier` + `currentVillageId` save fields, default values, migration. Save schema bump.
3. Codex slice: rainline atlas object in village hub, atlas panel UI, Tier 0 + Tier 1 (locked) entries.
4. Codex slice: permanent-carryover rule for chosen route ("first route" flag, glyph rendering).
5. Visual asset: one Tier 1 preview illustration. Generated via GPT 5.5 Pro Extended prompt + Imagen 4, per `reference_tool_strategy.md`.
6. Miri dialogue: 6–10 lines bridging Watershed completion to atlas reveal.

That is the full EA-scoped spine work. Everything else (filling in Tier 1+ playable content) is post-EA expansion territory.

## Open questions (for the dev to resolve)

- Does the carryover scar belong to a *route* or to something else (a building? a memory primer? Miri dialogue line?). Route is recommended for visibility, but flag if a different anchor reads better with the reference images.
- Is the atlas panel diegetic (an in-world object) or HUD/menu? Diegetic is on-brand for cozy and reinforces "village remembers"; HUD is cheaper.
- What gets shown in the Tier 1 preview — a place name, or just a vibe-image with "?????"? Place name commits the dev to that village in expansion; vibe-only stays flexible.
- Reference image set: where are the 15 images stored? They should land in `visuals/moodboard/next-villages/` so future Codex/Claude sessions can pick them up when populating Tier 1+.
