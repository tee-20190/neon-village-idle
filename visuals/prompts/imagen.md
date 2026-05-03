# Imagen 4 Prompt Library

For Google AI Ultra → Imagen 4. Imagen rewards specific, sentence-form prompts with material vocabulary up front. Aspect ratio is set in the UI, not the prompt — output dimensions in `ASSET_REGISTRY.md`.

**Style preamble** — paste at the top of every prompt below. This is the family-lock language; do not edit it once `glowhouse_t1` is approved.

```
Painterly hand-illustrated game art, 3/4 top-down isometric perspective with the camera 30 to 45 degrees above ground. Cozy cyberpunk village in steady rain. Soft neon lighting in mint (#84f7d5), sky blue (#79d9ff), amber window glow (#ffca7a), with violet (#9aa2ff) accents on distant signal pylons. Deep ink shadows (#080a12). Wet asphalt sheen, dripping water, steam from grates, patched glass with sealed seams, blue tarp repairs, zip ties and tape, vines climbing repurposed signage, glowing moss in cracks. No pure white, no chrome, no clinical LED, no corporate clean tech. Mood: repaired infrastructure treated as normal daily life, mildly suspicious, lightly melancholy, warm. Negative: pure white surfaces, mirror chrome, holographic beams, blood, weapons, crowds, pure cyan-magenta cyberpunk, anime faces, photoreal humans, real-language text on signs.
```

---

## Buildings

### `glowhouse_t1` — base Glowhouse (HERO ASSET, generate first)

```
[STYLE PREAMBLE]

Subject: a small standalone greenhouse called the Glowhouse, at the edge of a wet stone plaza. Patched glass panels in a steel frame, some panels cracked and sealed with translucent tape. Inside: warm grow racks lit from within by amber and mint, leafy plants pressed against the glass, condensation. A tin awning sags above the door, dripping. A handful of strung lanterns on cable run from the eaves to a nearby post. One small drainpipe spirals down to a puddle reflecting the lights. The building takes up ~60% of the 512x512 frame, full structure visible, ground shadow included, transparent background outside the building footprint. No people. No text. Tier-1: structurally simple, no skylights yet.
```

### `glowhouse_t2` — after Patch Glowhouse Skylights project

```
[STYLE PREAMBLE]

Subject: same Glowhouse as the tier-1 hero, now with a patched skylight stack added — three or four trapezoidal skylight panels added to the roof, edges sealed with bright copper-tape and silicone, rain beading on them. Mint and amber light spilling up through the new panels into the rain. Other details unchanged from tier-1. Same camera angle, same composition, same scale. Treat this as an iteration of the tier-1 image, not a new building.
```

### `glowhouse_t3` — fully developed

```
[STYLE PREAMBLE]

Subject: same Glowhouse, fully developed. The skylight stack is now multi-tiered with vines climbing the frame. An extra pane stack on the east wall adds a small annex with hanging rain catchers. More plant growth visible through every pane. Lantern strings now form a loose canopy. Slight steam rising from a vent. Same camera, same composition.
```

### `solder_nook_t1` — base workshop

```
[STYLE PREAMBLE]

Subject: a tiny lean-to workshop called the Solder Nook, attached to the side of a larger anonymous gray-brick wall. A single workbench visible through a roll-up shutter that's currently open. On the bench: a soldering iron with a curl of smoke, a magnifier lamp casting amber, a half-disassembled drone with cables splayed, a glass jar of bolts. Above the bench: a pegboard with hanging tools. To the side: a stacked shelf of scrap parts under a tarp. Standalone composition, ground shadow, transparent background outside the structure. No people, no text. Tier-1: cramped, basic.
```

### `solder_nook_t2` — after recycled tooling / drone packing upgrades

```
[STYLE PREAMBLE]

Subject: same Solder Nook, now with an extra workbench panel extended to the right and a drone-packing rack mounted above it — three small drones in cradles, blinking mint LEDs. The pegboard has more tools. A fresh tarp roll on the floor. Cables now run neatly along the wall. Same camera and scale as tier-1.
```

### `solder_nook_t3` — village routing terminal added

```
[STYLE PREAMBLE]

Subject: same Solder Nook, fully developed. A small village routing terminal added on the right wall — a chunky CRT-style monitor showing a sketch route diagram in mint, with a keyboard tray below. The drone rack is full (six drones). Lantern strings now reach the workshop. Hanging plants over the bench. Same camera, same scale.
```

### `lantern_gate_t1` — base Lantern Gate

```
[STYLE PREAMBLE]

Subject: a wooden-and-steel arch-shaped gate called the Lantern Gate, at the edge of the village. Strung lanterns (amber and mint glass) form an arc across the top of the arch, swinging gently in rain. Beyond the gate: blurred suggestion of the world outside — wet street, a faint silhouette of a distant pylon, fog. A small dispatch desk on the village side with a clipboard. Wet stone underfoot reflects the lantern colors. Standalone, ground shadow, transparent BG outside structure. No people. No text. Tier-1: gate is functional but minimal.
```

### `lantern_gate_t2` — after Rig Lantern Gate Beacon project

```
[STYLE PREAMBLE]

Subject: same Lantern Gate with a beacon relay added on top of the arch — a waterproof relay box with a single mint pulse light and a small folded antenna. A new sky-blue safety light added on each gate post. Faint rain-blurred glow from the beacon. Same camera, same scale.
```

### `lantern_gate_t3` — fully developed

```
[STYLE PREAMBLE]

Subject: same Lantern Gate, fully developed. A small drone landing pad now extends to the left of the arch, slightly raised. Two thin signal pylons stand behind the gate, blinking violet at the top. The lantern arc has more lanterns. The dispatch desk now has a small CRT and a stack of waxed envelopes. Same camera, same scale.
```

### `project_board_t1` — base Project Board

```
[STYLE PREAMBLE]

Subject: a large rainproof project board, propped under a corrugated metal awning in a small plaza. A dark cork surface inside a steel frame with a flip-down rain cover currently open. Pinned to the cork: hand-drawn sketches of building repairs, route notes, schedules, and a pinned-up village map drawn in mint marker. A small task lamp on a flexible arm illuminates the bottom-left corner with amber. The board takes up ~60% of frame. Standalone, ground shadow, transparent BG. No people. Text on the pinned papers should be SUGGESTIVE squiggles only — no real words.
```

### `project_board_t2` — switchyard map pinned

```
[STYLE PREAMBLE]

Subject: same Project Board, with a fresh switchyard route map pinned dead-center — a hand-drawn diagram in mint and amber showing a path through breakers and drains, sticky notes around its edges. Other notes shifted to the perimeter. Same camera, same scale.
```

### `project_board_t3` — archive terminal added

```
[STYLE PREAMBLE]

Subject: same Project Board, with an archive terminal added beside it — a small wall-mounted CRT terminal in a steel housing showing a green-mint phosphor index of records. A laminated index card binder hangs by a chain. Same camera, same scale.
```

---

## Routes (painterly diorama, 512×320 landscape)

### `market_alley_ruins`

```
[STYLE PREAMBLE]

Subject: a narrow rain-soaked alley between two-story shopfronts. Shuttered noodle stalls with rolling steel grates pulled down, faded vending machine glow filtering through smoke and rain. Tape flags hang from a small courier drone hovering mid-alley. Puddles reflect amber and mint signage. Vines crawl over a rusted rolling sign. End of the alley fades into deeper rain. Painterly atmospheric diorama, no people. Composition slightly wide of center, leading into the alley. The first route — readable, inviting, low-stakes.
```

### `flooded_server_farm`

```
[STYLE PREAMBLE]

Subject: a large industrial server hall, ankle-deep in dark water that reflects the room's lights. Rows of server tanks humming, some with peeled labels floating in the water, ozone-blue arcs visible behind glass panels. A fluorescent tube above flickers amber and mint. Cables hang in loops, some submerged. A faint mist rises off the water. Dangerous-feeling but not hostile — "still working, mostly." No people. Painterly diorama. Composition pulled back to show the scale of the hall.
```

### `canal_relay_rooftops`

```
[STYLE PREAMBLE]

Subject: a slick rooftop overlooking a flooded canal, viewed from one rooftop toward another. Tile is wet and reflective. Relay boxes mounted on poles, mint pulse lights blinking, antennas tilted at odd angles. Laundry lines stretch between rooftops with weather-stained shirts and a single string of amber lanterns. A small rain-pooled gutter overflows. In the far distance, a violet pylon at the canal bend. Painterly. No people.
```

### `neon_drain_switchyard`

```
[STYLE PREAMBLE]

Subject: a sprawling drain switchyard at night. Concrete channels and metal grates carry shallow neon-stained runoff — a faint mint-green glow flowing through the drains. Above: signal pylons with violet warning lights, breaker boxes labeled with weathered tape, switching rails. Steam and rain. The whole scene is dangerous-seeming infrastructure but quietly humming, not hostile. Painterly diorama, no people. Composition emphasizes the lattice of pylons and rails.
```

### `old_arcology_door`

```
[STYLE PREAMBLE]

Subject: a vast megastructure hatch — three stories tall — set into the side of a sloped concrete arcology wall. Heavy bolts the size of basketballs ring the door. A polite single amber alarm light pulses slowly above the hatch frame. Rain pours off the door's overhang in sheets. A small human figure (silhouette only, no face) stands at the base of the door for scale, dwarfed. The door is closed. Faint mint runes are scribed along the seam — suggestive markings, not real text. Painterly, ominous but not grim, "mythic infrastructure." Composition with the door dominant left-of-center, sky filling upper portion.
```

---

## Portraits

### `portrait_miri`

```
[STYLE PREAMBLE]

Subject: Miri, a single human character portrait. Three-quarter pose, knees-up framing. Late twenties, weather-tanned skin, dark hair tied back loosely with a wire tie. Layered raincoat with copper-taped seams over a knit sweater. Tool belt with a multimeter, pliers, a small notebook in a waterproof sleeve. Boots laced unevenly. Expression: steady, slightly tired, a quiet half-smile that reads more "tested" than "warm." Holding nothing — hands in pockets or one hand resting on the tool belt. Painterly, transparent background, no environment.

Personality cues to read in the image: practical, dry, protective, mildly evasive. Not heroic posture, not glamorous. She looks like she fixes things and doesn't explain why.
```

### `portrait_player`

```
[STYLE PREAMBLE]

Subject: a generic crew member in a hooded raincoat, three-quarter pose, knees-up. Hood up, face mostly in shadow but readable as kind. Layered work gear, gloves, a small headlamp around the neck (off). Backpack strap visible. No specific gender presentation, no specific ethnicity — readable as "the player" by being slightly unfixed. Painterly, transparent background.
```

---

## Departure ceremony heroes

### `ceremony_first_launch`

```
[STYLE PREAMBLE]

Subject: a wide-angle painterly diorama of Rainline Commons at the moment of first major expedition departure. Camera pulled back to show the whole village — Glowhouse warm-lit, Solder Nook glowing through its shutter, Lantern Gate with every lantern blazing, Project Board lit by its task lamp. Beyond the gate: a small group of crew silhouettes (silhouettes only, no faces) walking outward into rain-fog. Above: low storm clouds with a single break of mint moonlight. Soft focus on the village, sharper focus near the gate, vignette on the edges. 1280×720 landscape. Mood: ceremonious, anticipatory, brave-but-cautious. No text overlay.
```

### `ceremony_return`

```
[STYLE PREAMBLE]

Subject: same village, same camera as ceremony_first_launch, but now at the moment of return. The crew silhouettes are walking IN through the gate, lanterns swinging brighter as they cross the threshold, a thin trail of route-data papers and a small drone in tow. Mint pulse from the beacon. Subtle glow of route memory (mint particles, sparse) drifting toward the Project Board. Same composition for direct visual rhyme with the launch image. No text.
```

---

## Iteration tips

- Generate **4 variants** of each prompt, even if you like the first. Side-by-side comparisons surface the best one.
- After approving `glowhouse_t1`, switch to **Whisk** (see `whisk.md`) for every subsequent building/route prompt — Imagen alone will drift across separate generations.
- If a generation introduces pure white, anime faces, or chrome: re-add the negatives; sometimes Imagen needs them stated twice.
- For the route cards, prefer "diorama" framing language — without it Imagen tends to produce a cluttered mid-distance shot.
