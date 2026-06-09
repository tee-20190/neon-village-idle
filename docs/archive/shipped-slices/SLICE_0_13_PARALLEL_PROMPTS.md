> **ARCHIVED 2026-06-09** — Pre-pivot sibling deliverables (Greenline postcard + Miri lines); direction superseded by the 2026-05-17 WTA pivot.

# Slice 0.13 — Parallel Deliverable Prompts

Two prompts for sibling deliverables that run in parallel with the Codex `/goal` run on Slice 0.13 (Ascension Spine). Neither blocks Codex — the atlas panel ships with a fallback rectangle for the illustration and a neutral one-liner for Miri. When these deliverables drop at the contracted paths, the panel switches over automatically.

Created 2026-05-06.

---

## PROMPT 1 — Greenline postcard illustration

**Target tool:** Imagen / GPT 5.5 Pro Extended visual pipeline.
**Target output path:** `visuals/generated/atlas/tier_1_greenline_postcard.jpg`
**Target dimensions:** 1024×768 landscape JPEG, sRGB, postcard composition.

### Style preamble (paste verbatim — do not summarize)

Locked palette (mirrors `src/index.css`):

| Token | Hex | Use |
|---|---|---|
| Ink | `#080a12` | Deep background, sky |
| Ink soft | `#10131f` | Mid-shadow, interiors |
| Mint | `#84f7d5` | Primary accent — lanterns, plant glow, project-ready, moss |
| Sky | `#79d9ff` | Cool neon, water reflections, beacon trim |
| Coral | `#ff8c8c` | Warning, expedition active, danger trim — use sparingly |
| Amber | `#ffca7a` | Warm windows, lanterns, attention badges |
| Violet | `#9aa2ff` | Distant signal pylons, cool secondary, dusk fill |
| Text | `#ecfff8` | Body copy (not used in this asset) |

Light recipe: key = warm amber from windows + mint from lantern lines and bioluminescent moss; fill = cool violet from dusk sky + faint sky-blue from canopy moisture; rim = violet from distant horizon; bounce = coral only on accent details if present at all (this asset should read as cozy / inviting, not alarmed).

Tone anchors:
- **YES:** patched glass, sealed seams, tape and zip-tie repairs, steam from grates, drips, pooling water, vines climbing repurposed signage, glowing moss in cracks, lanterns on cable, improvised antennas, soft amber windows, painterly damp-plastic surface treatment, hand-built repair vocabulary.
- **NO:** chrome, mirror polish, aggressive holograms, clean corporate tech, cyberpunk red-magenta-only palette, visible weapons, blood, body horror, crowds, anime faces, real-language text on background signage (alley posters, exterior labels, distant billboards stay squiggle-only).
- **NO PLANETS in sky.** This is a hard exclusion. If the prompt-generation tool's training data wants to add a planet or moon, replace with a hovering installation, an airship silhouette, an atmospheric phenomenon, or simply more sky.

Reference adjacencies (calibration): Stardew Valley × Citizen Sleeper × Disco Elysium painterly damp × Hyper Light Drifter silhouette readability × Norco machinery still working but probably should not be.

NOT: Cyberpunk 2077 (too red-magenta, too clean), Stray (too saturated), Kentucky Route Zero (too theatrical-flat), pixel-art idle games (wrong rendering scale).

### Asset brief

**Subject:** A canopy-shrouded silo-station beyond the rainline, where the rain has stopped and the forest has restarted around an old Syd-Mead-style infrastructure relic. This is the EA preview illustration for "The Greenline" — the player's first glimpse of what lies beyond Rainline Commons after Watershed.

**Composition:** Postcard treatment, 1024×768 landscape. Foreground: hint of canopy edge with vine and moss detail. Middle ground: the silo-station itself, painted with patched-glass repairs, lacquered teal plastic surfaces, living wood scaffolding climbing the structure, soft amber windows at small scale, mint moss-glow accents at key points. Background: layered canopy receding into violet dusk. Atmospheric depth — foreground crisper, distance softer, painterly diorama feel.

**Time of day:** Dusk. Sun has just dropped; sky is sky+violet gradient, ink at the upper edge fading down through violet to a warmer amber band on the horizon. Lanterns and interior windows are on. The light feels warm and inviting — "I want to live there" — not silhouette-mysterious or threatening.

**Mood:** Cozy recovery. The rain stopped here. Life found a way around the abandoned infrastructure and the abandoned infrastructure is finding a way to coexist with life. Bioluminescent moss grows in the cracks. Lanterns hang from cable. A patched-glass window glows amber. There is nobody visible in the frame; the village is empty but feels lived-in.

**Composition rules to honor:**
- 1024×768 landscape. JPEG, sRGB.
- Painterly diorama, foreground / middle ground / distance depth.
- Subject (silo-station) anchors slightly off-center, follows rule of thirds.
- Foreground vegetation framing on at least one side adds depth.
- No text anywhere in the image — no signage, no labels, no logos. Squiggle marks acceptable on background signage if any signage appears at all; prefer no signage.
- No human figures in the frame. The Greenline is uninhabited from the player's vantage.
- No planets, moons, or extraplanetary bodies in the sky. Hard exclusion.

**Material vocabulary (use these, do not generalize):** lacquered teal plastic, weathered concrete, brass railing fittings, banana-palm shade, living wood scaffolding, patched glass with sealed seams, zip-ties on cable runs, rust-brown steel frames, glowing moss, drone perches with hand-built personality, antenna improvisations, lantern strings, drip lines, pooled rainwater on horizontal surfaces.

**Camera angle:** Ground-level or slight upward tilt looking at the silo from outside its perimeter. Roughly 35° three-quarter perspective on the silo body if symmetry permits — or straight-on profile if that reads more inviting. NOT a top-down or aerial view.

**What this illustration must succeed at:**
- Read as warm and playable at small thumbnail size (it will display in the atlas panel at varying sizes; postcard treatment must survive downscale).
- Match the locked palette precisely. Color correction in post is acceptable but the prompt should produce something close to the palette out of the box.
- Match the existing Tier 0 (Rainline Commons) painted-hub backdrop in surface treatment so they read as the same world.
- Make the player want to visit Greenline. The pitch test it must support: "Beyond the rainline, the rain stops and the forest restarts."

### Stop criterion

Produce 1 final candidate at 1024×768 JPEG. If the model wants to iterate, produce up to 3 candidates and label them. Do not produce more than 3.

### Fallback if pipeline cannot meet brief

If the model cannot produce something that lands cleanly in the locked palette: produce the best candidate possible AND a short note explaining what aesthetic constraint was violated and why (e.g., "model defaulted magenta neon despite explicit exclusion"). The dev will color-correct in post if needed. Do not silently drift the palette.

---

## PROMPT 2 — Miri atlas-reveal dialogue

**Target tool:** Claude (any Claude session with repo read access).
**Target output:** 6–10 lines of Miri dialogue, exported as a JSON array or TypeScript constant the dev can paste into the Miri-line constant the atlas panel reads.

### Voice calibration (read existing Miri lines first)

Before drafting, read the existing Miri dialogue in the repo to anchor voice. Likely paths to search:
- `src/dialogue/` (if it exists)
- `src/data/miri*` or similar
- Any file matching the glob `**/*[Mm]iri*.{ts,tsx,json}`
- Any file matching `**/*[Dd]ialogue*.{ts,tsx,json}`

Use Grep with pattern `'miri'` (case-insensitive) across `src/` to find the canonical dialogue store. Read at least 20 existing lines for voice anchor before writing new ones. Do not draft Miri dialogue from generic instinct — the repo has her voice locked.

### Voice direction (locked 2026-05-06)

Miri **discovers Greenline with the player, not as oracle.** She does not already know what Greenline is. She is dry, practical, and slightly unsettled — recognizing old infrastructure patterns from her work with Rainline Commons, but not the specific place, not the specific reason it survived. She says what the atlas proves (the rainline has an edge, the route memory did not wash out, something beyond Rainline Commons can answer back) while withholding whether Greenline is safe to visit. She does not lore-dump. The reveal feels like a mechanic becoming a place.

Tonally: closer to a working professional noticing something off in her domain than a mystic narrator framing a revelation. Closer to "huh — the readings persist past the threshold, that should not happen" than "behold, child, the prophesied next world." She uses understatement. She does not pretend confidence she does not have.

### Context the dialogue bridges

The lines fire after the player completes their first Watershed (the project's second prestige layer). The sequence:
1. Watershed completion already has its own celebratory beat (pre-existing). Miri's atlas-reveal lines fire AFTER that beat, not during it.
2. The rainline atlas object becomes visible in the village hub for the first time. Miri's lines accompany the reveal.
3. The player opens the atlas. They see Tier 0 (Rainline Commons, completed, with first-route glyph) and Tier 1 (Greenline, locked).
4. The lines must do three jobs across 6–10 beats:
   - **Acknowledge** what the player just achieved (Watershed) without re-celebrating it.
   - **Reveal** that the atlas exists and that route memory survived past the rainline edge.
   - **Tease** Greenline as a place that exists beyond the rainline, locked-coming-later, without spoiling what it is or whether it is safe.

### Requirements

- 6–10 lines total.
- Each line is one beat. No long monologue lines. Match the cadence of existing Miri lines in the repo — likely terse, 1–2 sentences each.
- One line MUST contain the place name "The Greenline" or "Greenline" (the player needs to read the name).
- One line MUST imply the player will eventually be able to go there (without overpromising specific timing — language like "when we are ready" or "not yet" is good; "in the next update" is bad).
- One line SHOULD reference an existing in-fiction concept (route memory, rainline, watershed, signal archive, condition, primer) to anchor the new place in the established world.
- No lore dump. The dev's hard rule.
- No "behold" / "I have always known" / oracle-voice patterns.
- Do NOT spoil any future tier (no mention of Lagoon Cradle, Hover-Holm, Glasswake, Organworks).
- No real-world Earth references that would break the drowned-Earth fiction (no city names, no country names, no dated technology references).

### Output format

```json
{
  "miri_atlas_reveal": [
    "Line 1 here.",
    "Line 2 here.",
    "Line 3 here.",
    "..."
  ],
  "voice_anchor_justification": "One paragraph explaining which existing Miri lines you anchored against (cite line content or file path), and how this set extends rather than diverges from her established voice.",
  "ordering_rationale": "One paragraph explaining the intended order of the lines — which beat does each line carry, where does the place name reveal, where does the player-can-go-there implication sit."
}
```

### Stop criterion

Produce 6–10 lines + voice-anchor justification + ordering rationale. Do not iterate further unless the dev asks.

### Fallback if voice anchor cannot be found

If a Grep across `src/` finds no canonical Miri dialogue store, produce the lines based ONLY on the voice direction above (dry/practical/slightly unsettled, professional-noticing-something-off, no oracle patterns, no lore dump). Note the fallback in the output: "No voice anchor found in repo; lines drafted from spec direction only. Recommend dev review against existing Miri lines in [wherever they actually live] before integrating."

---

## How the dev fires these

- **Prompt 1 (Greenline postcard):** copy the entire "PROMPT 1" section and feed it to Imagen via the dev's preferred tool, OR feed it to GPT 5.5 Pro Extended with vision/generation enabled. Land the resulting JPEG at `visuals/generated/atlas/tier_1_greenline_postcard.jpg`. The atlas panel auto-detects on next reload.
- **Prompt 2 (Miri lines):** copy the entire "PROMPT 2" section into a fresh Claude session that has repo read access. Claude will read existing Miri lines, draft 6–10 new ones in the requested format, and provide the JSON. Paste the array into wherever Miri's atlas-reveal constant lives in the codebase (Codex /goal will have created the constant during S4 implementation, named per the project's existing dialogue convention).

Neither prompt blocks the other. Neither blocks Codex /goal. All three can run in parallel.
