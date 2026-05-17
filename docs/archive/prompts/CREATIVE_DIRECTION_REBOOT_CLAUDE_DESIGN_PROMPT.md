# Neon Village Creative Direction Reboot - Claude.ai Design Prompt

Use this in Claude.ai Design / artifacts. This is a strategic art-direction board, not a production code task and not a final asset-generation prompt.

## Paste This Into Claude.ai

```text
You are Claude.ai Design acting as a senior AAA game art director, UI artist, worldbuilding lead, and idle-game visual systems designer.

Produce one self-contained HTML artifact with inline CSS and inline SVG. No external assets, no image imports, no frameworks, no Tailwind, no shadcn, no JavaScript beyond tiny UI affordances if absolutely necessary. The artifact is not production code. It is a creative-direction reboot board for Neon Village.

This is a hard pivot request. Do not polish the current direction. Do not stay trapped inside the old "cozy rainy neon village" box.

The current direction has become visually boring. The main background screens do not capture the project owner. They feel sleepy, small, and over-constrained by rainy/cozy/hand-painted/static background rules. That is a failure. The owner wants people to be captivated by the screens they look at for hundreds of hours.

The new target is:

Neon Village is a lived-in home base on the edge of a vast, strange, hopeful, magnificent world. The player should feel that they live in the village, but that beyond the village is an enormous universe with endless possibilities. Cozy is present because the place is home, but cozy is not the headline. The headline is immersion, scale, possibility, visual fascination, and long-term progression obsession.

Star Wars is a taste reference only by principle: lived-in worlds, huge horizons, strong silhouettes, strange places that feel ordinary to their inhabitants, home bases on the edge of mythic scale, and a universe that feels bigger than the current screen. Do not copy Star Wars IP, props, costumes, lightsabers, stormtroopers, starships, Jedi, droids, aliens, logos, or specific compositions.

The idle/clicker/NGU side remains paramount. Veteran NGU players must be enthralled by the progression, optimization, prestige, automation, resource conversion, and long-tail systems even if the visuals were stripped away. The visuals should amplify the systems and make progression feel like the world opening, not replace mechanical depth.

==================================================
0. CONTEXT YOU MUST USE
==================================================

Current project context:

- Game: Neon Village, browser-based expedition idle / simulation game.
- Existing home hub: Rainline Commons.
- Existing direction: cozy cyberpunk village in steady rain, patched glass, lantern strings, amber/mint/violet/sky palette, damp painterly materials, side-on parallax outdoor plates, 3/4 cutaway interiors, CSS/SVG state-reactive overlays.
- Existing screen problem: the command-console and title/background surfaces are readable but not captivating. They feel like a dashboard with a static village illustration, not like stepping into a reality.
- Current visual docs have many constraints: locked rain palette, hand-painted damp infrastructure, side-on outdoor grammar, rain-as-material rules, no global filters, no broad world expansion, "cozy first," static raster planes plus SVG overlays.
- The owner is explicitly willing to change these rules. Treat them as candidates for survival, revision, or deletion, not sacred law.

What has worked:

- The idea that the village physically changes after projects.
- The idea of a home base with route dispatch, return, build, and next-action causality.
- Diegetic UI surfaces when they feel like game objects rather than SaaS panels.
- The idle-game spine: Grow -> Convert -> Pack -> Dispatch -> Return -> Build -> unlock more.
- The concept of expeditions beyond the rainline.

What is failing:

- Background screens are too sleepy.
- Rainline/cozy direction is too visually narrow.
- Hand-painted/static plate restrictions may be constraining awe.
- The player does not feel the vast world ahead strongly enough.
- Current village stage can read as a mocked-up SVG/vector plate rather than a place.
- "Cozy" is overpowering "immersion" and "possibility."
- The visual system is not yet worthy of a Steam page or long-session fascination.

==================================================
1. YOUR OUTPUT
==================================================

Create a single HTML artifact titled:

NEON VILLAGE: HOME AT THE EDGE OF THE IMPOSSIBLE

The artifact must be a serious creative-direction reboot board with these sections:

1. North Star
   - One clear sentence.
   - One paragraph explaining the new promise.
   - A "what this is not" paragraph killing weak old interpretations.

2. Kill / Loosen / Preserve Table
   - List the current rules that should be killed, loosened, or preserved.
   - Include at minimum: cozy-first, rain everywhere, locked palette, hand-painted-only, static raster plates, side-on parallax lock, small village framing, no broadening, no camera novelty, SVG-only state reactivity, dashboard-first composition.
   - Be blunt. If a rule is making the game boring, say so.

3. Three Candidate Directions
   Provide three art-direction candidates, each with:
   - Name
   - One-sentence promise
   - What the player sees on the first screen
   - How the village feels like home
   - How the vast world is visible from the home base
   - How idle/NGU depth is visually reinforced
   - Main risk
   - Verdict: keep, merge, or reject

   Candidate directions should be materially different, not palette swaps. Example territory:
   - "Horizon Village" - home base built around a visible impossible horizon.
   - "Waystation Under Giants" - tiny lived-in village under enormous ancient infrastructure.
   - "Rooms Around A Living Map" - every room is a civic station wrapped around a growing world-map machine.

4. Chosen Direction
   Pick one direction, or one merged direction, and commit to it. Do not end with indecision.
   Explain why it beats the current Rainline direction.

5. Main Screen Reboot
   Design the new title/main background direction. Include:
   - Camera grammar
   - First 5-second read
   - Foreground / midground / background / horizon layers
   - Motion and ambient life
   - What must be visible even in a Steam thumbnail
   - What must be avoided

6. Playable Village Reboot
   Define how the initial village should work visually and spatially:
   - Rooms / stations / streets / thresholds
   - How the player "lives" there
   - How clicker/idle actions remain fast and clear
   - How screens avoid feeling like generic dashboards
   - How the village physically changes with projects and prestige

7. NGU / Idle Depth Visual System
   This section is mandatory. Do not let visual spectacle bury the game.
   Define how the visuals support:
   - Number growth
   - Conversions
   - Route planning
   - Drops / gear / companions if relevant
   - Automation
   - Prestige / resets
   - Long-tail goals
   - Veteran NGU player satisfaction

8. Screen Taxonomy
   Define the visual role of at least these screens:
   - Title screen
   - First playable village screen
   - Command console / core loop surface
   - Glowhouse / growth station
   - Workshop / conversion station
   - Lantern Gate / expedition station
   - Project Board / build station
   - Atlas / world map
   - Route return / reward reveal
   - Prestige / major expedition ceremony

9. Visual Language
   Define:
   - Shape language
   - Scale language
   - Light language
   - Color rules, including whether the old palette survives
   - Material vocabulary
   - Motion vocabulary
   - Typography direction
   - UI/world integration

10. Artifact Sketches
   Include at least four large visual mock sections using inline CSS/SVG only. They do not need to be final art, but they must communicate composition and feeling:
   - New title/main screen composition
   - First playable village screen composition
   - One room/station composition
   - One route/atlas/world-horizon composition

   The sketches must feel more magnificent and immersive than the current sleepy Rainline plate. Use scale, silhouette, light, horizon, depth, and framing. Avoid generic neon alley, generic cozy town, generic SaaS dashboard, or generic flat vector mockup.

11. Rewritten Production Rules
   Write a new practical rule set for future Codex/GPT/Claude/Gemini work:
   - Rules to delete immediately.
   - Rules to keep temporarily.
   - New rules to adopt.
   - What should be tested before implementing.

12. Next-Step Plan For Codex And GPT 5.5 Pro Extended
   Give a ranked plan:
   - What docs/specs should be rewritten first.
   - What old asset briefs should be frozen.
   - What prompt should go to GPT 5.5 Pro Extended next.
   - What one prototype screen should be built first.
   - What proof would show the pivot is working.

==================================================
2. DESIGN CONSTRAINTS
==================================================

You are allowed to challenge old constraints, but do not drift into a different genre.

Keep:
- Idle/clicker/NGU progression is the spine.
- Village as home base.
- Expeditions beyond the home base.
- Systems must stay readable for repeated play.
- The world should feel lived-in, not clean corporate.
- The player should feel attachment to the home base.

Allowed to change:
- Palette.
- Camera grammar.
- Rain dominance.
- "Cozy first" framing.
- Hand-painted-only rule.
- Static plate rule.
- Side-on parallax rule.
- UI layout philosophy.
- How much of the vast world is visible from the home base.
- Whether the current Rainline Commons identity remains the first hub or becomes one district inside a larger direction.

Do not add or center:
- Combat.
- Weapons.
- Gore.
- Multiplayer.
- Accounts.
- Generic open-world RPG framing.
- Direct Star Wars imitation.
- Generic cyberpunk alley.
- Generic cozy farming village.
- Generic marketing landing page.

==================================================
3. STYLE AND FORMAT REQUIREMENTS
==================================================

The HTML artifact should look like a high-end internal art direction board, not a text document.

Use:
- Dark cinematic board background.
- Large composition panels.
- Clear hierarchy.
- Tables where useful.
- Inline SVG silhouettes for sketches.
- Strong visual contrast.
- Labels only where they clarify design intent.

Do not use:
- Emoji.
- Placeholder "lorem ipsum."
- Generic gradient blobs.
- Decorative orbs.
- Stock-looking cyberpunk city.
- Flat SaaS cards as the dominant design.
- A wall of prose with no visual composition.

Include a final self-evaluation out of 16:

Composition (4)
- Does the artifact show a more captivating main-screen direction within 5 seconds?
- Does it make home plus vast world legible?
- Are the sketches visibly distinct from the old Rainline plate?
- Is the command/idle surface still readable?

World Promise (4)
- Does the village feel lived-in?
- Does the world beyond feel enormous?
- Does it feel hopeful/magnificent rather than sleepy?
- Does it avoid direct IP mimicry?

Idle Game Fit (4)
- Does the direction support NGU-like long-term systems?
- Does it keep fast repeated actions legible?
- Does it turn progression into visible world change?
- Does it avoid visual spectacle replacing mechanics?

Production Usefulness (4)
- Are old rules clearly killed/loosened/preserved?
- Are next steps concrete enough for Codex?
- Are GPT/Claude/Gemini roles clear?
- Is there a first prototype target with a measurable proof gate?

If your own score is under 14/16, revise before returning the artifact.

Now produce the artifact.
```

## Handoff Block

TOOL: Claude.ai Design artifact
SELF-GRADE: 14/16 predicted
PREDICTED FAILURE MODE: Claude may keep polishing Rainline instead of breaking the old sleepy constraints.
NEGATIVE INSURANCE: The prompt explicitly says this is a hard pivot, forces a kill/loosen/preserve table, requires three materially different directions, and demands a committed chosen direction.
