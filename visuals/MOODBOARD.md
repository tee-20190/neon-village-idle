# Moodboard — Tone Calibration

Reference adjacencies for Rainline Commons. The goal is not to copy any single look but to triangulate **between** these — Stardew's warmth × Citizen Sleeper's lonely neon × Disco Elysium's painterly damp.

## Closest tonal cousins

- **Stardew Valley** — for "small place that grows because the player works on it." Borrow: warm windows at night, building-as-character, civic visible-progress (the way a coop upgrade looks different).
- **Citizen Sleeper** — for tired-neon-after-corporate-collapse mood. Borrow: low-key palette, characters who are quietly enduring, infrastructure-vocabulary writing.
- **Disco Elysium** — for painterly-rain-and-melancholy. Borrow: ground that always reflects the lights above it, brushwork that doesn't try to hide its hand.
- **Hyper Light Drifter (early concept art)** — for top-down readable-at-thumbnail composition. Borrow: silhouette-first design — every building should be recognizable as a black silhouette.
- **Norco** — for "machinery that is still working but probably shouldn't be." Borrow: amber lights inside concrete, signage that reads as text but isn't legible.
- **Tunic** — for in-world type that's clearly language but unreadable to the player.

## What we are NOT

- **Cyberpunk 2077** / typical neon-noir — too red-and-magenta, too clean, too combat-coded. Rainline Commons is post-corporate, not glamour-corporate.
- **Stray** — close on the wet-cyberpunk-cozy axis, but the palette is too saturated and the architecture too dense. Our village is small and patched.
- **Kentucky Route Zero** — gorgeous reference for melancholy, but its theatrical-stage flatness is wrong for an isometric Phaser scene that needs walkable depth.
- **Pixel-art idle games** (Adventure Capitalist, etc.) — wrong rendering scale entirely. We are painterly-illustration, not pixel-grid.

## Color anchor exercise

When generating, prefer compositions where the eye lands on a warm point (amber window, lantern) and rests on cool surrounding (mint puddle, sky-blue beacon). Coral and violet are accents, never field colors.

A correct Glowhouse generation reads:
- **Amber**: 35% of light volume — windows, grow racks
- **Mint**: 25% — lanterns, plant glow
- **Sky**: 15% — wet surface reflections
- **Ink**: 20% — shadows, sky negative space
- **Violet**: 3% — distant pylons only, if visible
- **Coral**: 2% — warning trim only, if any

If a generation comes back red-dominant or magenta-dominant, reject and re-prompt.

## "Village treats broken infrastructure as normal" — concrete examples

When asking the generator for "details that show this is a repaired-corporate-tech village," lean on:

- A drone with mismatched cosmetic panels and tape across one rotor housing.
- A vending machine repurposed as a notice board.
- A streetlamp that's been rewired to hold a clothesline.
- A server rack with a planter on top.
- A signage panel where the corporate logo has been painted over with mint moss.
- A switchyard breaker labeled with a hand-written tape strip.

Avoid:
- Pristine corporate logos (the corporations are gone).
- Visible blood, viscera, or weapon damage.
- Riot police, military presence, security drones.
- Any character-as-villain — the village's antagonist is rain and entropy, not other people.

## Audio mood (separate workstream, included for tone calibration)

When generating videos, prompt for ambient texture only:

- Steady rain on metal awnings.
- Distant low hum from server tanks (Flooded Server Farm only).
- Single drips with 2-second cadence.
- Soft chimes only at ceremonial moments (gate dispatch, gate return) — small temple-bell timbre, never digital ping.
- A lantern's cable creaking in wind.

No music. No voice. The village is silent except for what's mechanical or weather.

## Reference search terms

If sourcing visual references manually (not generation), these search phrases turn up the right adjacencies:

- "painterly cyberpunk indie game art"
- "cozy post-corporate village concept art"
- "isometric rain-soaked cyberpunk village"
- "wet rooftop painterly game environment"
- "Norco game screenshot night infrastructure"
- "Citizen Sleeper hub art Erlin's Eye"
- "Disco Elysium rain street painting"

Save anything strong into a separate `references/` subfolder (gitignored). Do **not** train or style-transfer copyrighted reference images — only use them for human eyes during prompt-writing.

## Final calibration question

Before generating any new asset, ask: "If I showed this to someone who's only ever seen Stardew Valley, would they say this looks like a different kind of cozy game, or would they say this looks like a different genre entirely?"

The right answer is **the first** — Rainline Commons should read as a cousin of cozy games, with the cyberpunk being a flavor on the village's bones, not a replacement for them.
