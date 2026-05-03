# Content Style Bible

Rainline Commons will live or die on content specificity. New systems should
not outrun the writing. Route names, intel entries, Miri lines, project copy,
prestige text, notifications, and upgrade names should all sound like they come
from the same wet, repaired, slightly suspicious village.

## Tone Rules

- Cozy survival infrastructure, not generic fantasy or pure comedy.
- Cute, weird, soft neon, practical, and mildly suspicious.
- The village treats broken infrastructure as normal daily life.
- Keep stakes local and concrete: rain, gates, drains, relays, supplies,
  patched glass, old machines, dry maps, signal paths.
- Let danger sit behind the wording. Do not explain everything.
- Player-facing copy should imply a larger world without stopping to lecture
  about it.

## Naming Rules

Use concrete infrastructure words:

- archive
- drain
- gate
- gutter
- lantern
- rail
- rainline
- row
- signal
- switchyard

Good names sound like a place, tool, route, or repair crew would actually use
them:

- Lantern Gate
- Neon Drain Switchyard
- Flooded Server Farm
- Patch Glowhouse Skylights
- Archive Departure Plans

Avoid player-facing names that sound like raw game systems:

- dungeon
- generator
- prestige
- quest
- upgrade shop
- zone

Internal code can use direct mechanical terms when needed. UI labels, route
names, NPC dialogue, notifications, and project names should use in-world words.

## Route Names

Route names should combine:

- A place or infrastructure object.
- A condition, material, or signal that makes it memorable.
- One concrete noun the player can picture.

Prefer:

- Market Alley Ruins
- Canal Relay Rooftops
- Old Arcology Door

Avoid:

- Route 2
- Hard Zone
- Scrap Dungeon
- Advanced Expedition

## Route Intel Format

Route intel is not flavor-only lore. It should point to future routes,
projects, archive research, or prestige preparation.

Format:

- Start with a concrete find.
- Name what it proves or connects.
- End with the next implication.

Example shape:

`First-clear intel: [found object/signal] confirms [route/project/archive link],
enough to [unlock, sketch, anchor, or explain the next step].`

Rules:

- One or two sentences maximum.
- Mention infrastructure, signal paths, route evidence, or archived records.
- Avoid encyclopedia exposition.
- Avoid explaining the entire backstory.
- Prefer "this points to the canal relays" over "the ancient civilization used
  these canals for logistics."

## Miri Voice

Miri is practical, dry, protective, and slightly evasive.

She:

- Gives useful advice without sounding like a tutorial robot.
- Makes broken infrastructure sound normal.
- Uses dry understatement when something is dangerous.
- Rarely admits sentiment directly.
- Avoids long explanations.
- Protects the player by turning fear into procedure.

She does not:

- Lore-dump.
- Monologue.
- Speak in memes.
- Become purely sarcastic.
- Explain mechanics with raw system names when an in-world phrase works.
- Say everything she knows.

Good Miri line shape:

- One concrete observation.
- One dry twist.
- Optional tiny warning.

Examples:

- `Miri: The canal relays are still talking. Half the trick is getting them to
  admit it.`
- `Miri: Keep the blueprints dry. They get opinionated when damp.`
- `Miri: If we go, we come back different. Better maps. Fewer excuses.`

## Project Copy Format

Project copy should make civic progress feel visible.

Each project needs:

- Name: verb plus infrastructure target.
- Description: what the village physically does.
- Unlock text: the evidence or previous repair that makes it possible.
- Effects: one mechanical effect and one visible village change when possible.

Example:

- Name: `Patch Glowhouse Skylights`
- Description: `Seal the warm glass seams and fit recovered skylight panels so
  the Glowhouse can work through heavier rain.`
- Effect: `Biomass production is 10% higher.`
- Visible effect: `Adds patched skylights to the Glowhouse.`

Avoid projects that are only abstract stat purchases.

## Prestige Text

Player-facing prestige copy should usually be called a major expedition,
departure, return, or route memory event.

Use "prestige" only when the UI must explain a familiar genre concept or in
developer-facing docs. The fiction is:

- The crew leaves farther than usual.
- Local progress gets disrupted or reset.
- The village returns with route memory, better records, and permanent habits.

Good prestige copy should answer:

- Why leave now?
- What is lost?
- What is remembered?
- How will the next run feel different?

## Notification Tone

Notifications should be short, specific, and slightly alive.

Prefer:

- `Canal Relay Rooftops pinged another dry relay box.`
- `Flooded Server Farm coughed up a laminated blueprint shard.`

Avoid:

- `Reward gained.`
- `You received an item.`
- `Route complete.`

Rules:

- One sentence.
- Concrete object or signal.
- No lore dumps.
- No jokes that distract from what happened.

## Upgrade Names

Upgrade names should sound like repairs, procedures, tools, or habits.

Prefer:

- `Warmer Grow Rows`
- `Beacon Timing`
- `Salvage Tags`

Avoid:

- `Production Boost 2`
- `Expedition Speed Upgrade`
- `Rare Loot Chance`

The description can explain the mechanical effect plainly, but the name should
stay in-world.

## Humor Limit

Funny is good when it sounds like people coping with damp machinery.

Allowed humor:

- Dry understatement.
- A tiny impossible detail.
- A machine with bad manners.
- A practical warning phrased like routine policy.

Too funny:

- Meme references.
- Winking at game mechanics.
- Long joke setups.
- Random absurdity with no infrastructure anchor.
- Every line trying to be a punchline.

The game should smile, not mug.

## Darkness Limit

Darkness should be atmospheric, not hopeless.

Allowed darkness:

- Old corporate systems that failed.
- Dangerous routes.
- Damp ruins.
- Half-working alarms.
- People planning carefully because leaving is scary.

Too dark:

- Cruelty as texture.
- Body horror.
- Grim survival misery.
- Explicit catastrophe lore.
- Making the village feel doomed.

The player should feel the world is strange and risky, but the village is worth
protecting.

## Words To Avoid

Avoid or replace these in player-facing copy unless there is a strong reason:

- advanced
- boss
- damage
- dungeon
- farming
- generator
- grind
- loot
- prestige
- quest
- skill tree
- tier
- unlock node
- upgrade shop
- zone

Prefer in-world replacements:

- `major expedition` instead of `prestige`
- `route` instead of `zone`
- `project board` instead of `upgrade shop`
- `archive map` or `research map` instead of `skill tree`
- `finds`, `scrap`, `blueprints`, or `route data` instead of `loot`

## Content Bottleneck Rule

Before adding a new progression system, ask what content it needs:

- Route names.
- Intel entries.
- Miri lines.
- Project descriptions.
- Major expedition text.
- Notifications.
- Upgrade names.

If those are thin, write the content bible entry or content set first. A new
mechanic with generic copy is worse than a smaller loop with memorable language.
