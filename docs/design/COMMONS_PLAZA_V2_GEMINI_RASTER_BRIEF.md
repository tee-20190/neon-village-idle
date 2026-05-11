# Commons Plaza v2 — Gemini Raster Brief (5 painted parallax planes)

**Status:** Authored 2026-05-09 from `docs/HUB_VISUAL_DESIGN_DIRECTION.md`. First raster brief in the new hub direction. Pairs with `COMMONS_PLAZA_V2_CLAUDE_AI_SVG_BRIEF.md` (state-reactive overlay layer).

**Read first:** `docs/HUB_VISUAL_DESIGN_DIRECTION.md` for the architectural lock, plus `reference_style_lock` palette in `src/index.css` and `visuals/STYLE_GUIDE.md`.

**Tool:** Gemini Nano Banana Pro (NB2 Pro) primary. Nano Banana acceptable only for plane 1 (sky/fog) and plane 2 (distant silhouettes) where painterly subtlety dominates over precision.

**Output:** five separate painted PNG layers, one per parallax plane. Each at **1920×1080** (16:9, matches the live `viewBox="0 0 960 540"` plate scale at 2× runtime resolution).

**Save outputs to:**
- `visuals/generated/hub/commons_plaza/plane1_sky_fog.png`
- `visuals/generated/hub/commons_plaza/plane2_far_silhouettes.png`
- `visuals/generated/hub/commons_plaza/plane3_mid_buildings.png`
- `visuals/generated/hub/commons_plaza/plane4_walk_plane.png`
- `visuals/generated/hub/commons_plaza/plane5_foreground_occluders.png`

Codex composites these in a future V16 slice as positioned `<img>` layers below the SVG overlay layer.

---

## §0 — TL;DR for the operator

You are painting five **separate parallax plane layers** for the Commons Plaza outdoor backdrop in Neon Village (cozy expedition-idle game shipping to Steam Early Access mid-2027). The five layers will composite together at runtime to produce a side-on parallax stage — Spiritfarer ship deck × Hollow Knight Dirtmouth × HK City of Tears, NOT Octopath HD-2D diorama, NOT Cyberpunk 2077, NOT pixel-art.

**Critical separation:** these five planes are NOT a single painting cut into bands. Each is a standalone painted layer with explicit alpha cutouts so it can move independently in parallax. Painted-paint quality on each plane individually; composition coherence is delivered by the per-plane composition spec in §5, NOT by treating them as one canvas.

**Where state-reactive elements live:** lantern bulbs, route pins, dispatch crate, beacon halos, Miri, drones, puddle ripples, drop reveals — those ship in the SVG overlay layer (separate brief, separate tool). DO NOT paint those into the raster planes. Paint the *world*; the state goes on top.

---

## §1 — Project context

Neon Village is a cozy expedition-idle game. Player avatar walks across Commons Plaza in side-on parallax view. The plaza is the village's **arrival square** — Lantern Gate is on the right (departure direction); Solder Nook is on the left (workshop); Glowhouse is far-right rear sliver (greenhouse-that-survived-something); Project Board is demoted to a covered civic doorway in this zone. Beyond the rainline lies a damaged world the village ventures into. Always raining. Always lantern-lit. Always cozy, never grim.

**Reference adjacencies:** Stardew Valley × Citizen Sleeper × Disco Elysium painterly damp × HK City of Tears + Dirtmouth atmosphere × Spiritfarer ship deck horizontal traversal × Eastward wet-street clutter.

**NOT:** Cyberpunk 2077, Stray, Blade Runner, anime backgrounds, pixel-art idle games, Octopath HD-2D dioramas, Kentucky Route Zero theatrical-flat, top-down map view.

---

## §2 — Locked palette (paste verbatim into every prompt)

```
--ink            #080a12   deep background, sky, deep shadow
--ink-soft       #10131f   mid-shadow, interior atmosphere, dark masses
--mint           #84f7d5   PRIMARY ACCENT — lanterns, plant glow, lantern-cable bloom, route memory, mint moss, runoff
--sky            #79d9ff   COOL NEON — water reflections, beacon trim, wet-asphalt cool tint, distant fog at horizon
--coral          #ff8c8c   FORBIDDEN on these planes (reserved for active expedition state in SVG overlay)
--amber          #ffca7a   warm windows, lanterns, attention badges — THE ONE WARMTH against a cool field
--violet         #9aa2ff   distant signal pylons, far-ridgeline rim, deep cool secondary
--text           #ecfff8   N/A on these planes (no text)
```

**No hue outside this table is admissible.** No cyan-greens, no hot pinks, no true reds, no chrome polish, no white surfaces. Tone with opacity, never with new hues. If a generation introduces an unlisted hue, reject and regenerate.

**Light recipe (apply across all 5 planes, weighted):**
- **Key:** warm amber from windows + warm amber bloom on lantern bulbs (mostly Plane 3, some Plane 4-5)
- **Fill:** cool sky-blue from rain-wet surfaces (mostly Plane 4, some Plane 5)
- **Rim:** violet from distant signal pylons (Plane 1 only)
- **Bounce:** mint shimmer on wet asphalt foreground (Plane 4 puddles + Plane 5 foreground wet props)
- **No coral. No white. No red. No magenta.**

---

## §3 — Tone anchors

**YES:** patched glass · sealed seams · tape · zip ties · blue-tarp repairs · steam from grates · drips · pooling water · vines climbing repurposed signage · glowing moss in cracks · lanterns on cable · improvised antennas · soft amber windows · scratched brass · waxed cord · canvas straps · oxidized copper · mint moss in seams · violet patina on old metal · wet stone · wet asphalt · gutter runoff · puddle reflections · awning drips · rain barrel · cable spool · cracked paint on wood · mismatched shingle patches · hand-tooled iron railings · waterproof tarp coverings · damp-warmth-against-cold-rain · architectural occlusion of rain (rain stops where roofs are, not as a uniform overlay).

**NO:** chrome · mirror polish · aggressive holograms · clean corporate tech · cyberpunk red-magenta-only palette · visible weapons · blood · body horror · crowds · NPCs · faces · anime characters · real-language text on background signage · screen-glow halos · particle bursts · loot-shower aesthetic · "MAGIC" sparkles · floor light strips · LED panels · neon sign letterforms · daytime · sunlight · clear sky · rainbow chrome · uniform rain particles falling identically across the whole frame · distant skyline as a single homogenous rectangle band (the v1 failure mode).

**Adjacency reference:** Stardew Valley × Citizen Sleeper × Disco Elysium painterly damp × Norco machinery still working × Hollow Knight City of Tears + Dirtmouth × Spiritfarer ship deck.

---

## §4 — Per-plane technical contract

| Property | Spec |
|---|---|
| Generation resolution | **1920×1080** (16:9). If NB2 Pro insists on 1:1, generate 1920×1920 with the composition occupying the upper or middle 16:9 band, then `scripts/process-hub-planes.py` crops. |
| Final runtime resolution | 1920×1080 (kept full-res for 4K-class displays; codex composites and lets the layer scale via CSS) |
| Background contract per plane | See §5 — each plane has explicit alpha rules: plane 1 opaque; planes 2-5 have specific transparent regions |
| Style | Painterly damp, visible brush texture acceptable, NOT photoreal, NOT clean digital, NOT pixel-art |
| Lighting | Per-plane recipe in §5; key/fill/rim/bounce hierarchy from §2 |
| Material vocabulary | Granular at the level of §5 descriptors. NEVER summary words ("buildings", "rain", "city") — always materials ("patched corrugated tin", "amber glass behind condensation", "rain-darkened wood plank") |
| No text | No English letterforms anywhere. No street signs, no shop names, no number plates, no graffiti. Diegetic English ships in the SVG overlay (route pins, board cards) — NOT in raster |
| No NPCs | No people, no faces, no characters, no Miri, no avatar. Raster paints the world; characters mount in SVG overlay |
| Rain treatment | Rain in raster planes is **environmental rain weight** only — wet surfaces, runoff, puddles, mist sheets, lantern halos baked into surfaces. Falling-streak rain itself ships in SVG overlay as a separate animated layer (so codex can occlude rain by architecture per the design direction's rain rule) |

---

## §5 — Per-plane composition spec

### Plane 1 — Sky / fog / pylons (BACK)

**Alpha:** Fully opaque PNG. Background fill is the sky composition itself. This plane is the deepest layer and shows through every gap above the horizon.

**Composition:** Deep evening sky. Top 60% of frame is `--ink` to `--ink-soft` gradient with cool atmospheric haze. Lower 40% is a faint fog band where the rainline arc cuts the horizon. Three to five distant violet signal pylons stand vertically against the haze — broken silhouettes, NOT full towers — with one or two showing a single tiny `--violet` blink point at low alpha (0.30). Rainline arc itself is a soft horizontal band of `--sky` at 0.20 opacity, slightly curved, suggesting an immense distant weather front.

**Materials:** atmospheric depth-fade haze, distant violet pylon ironwork barely visible through fog, sky as a velvety dark cool field with subtle vertical brush texture (not noise).

**Light:** Rim only — violet at the far ridgeline, sky-blue at the haze band. No warm light on this plane.

**Anti-pattern for this plane:** stars, moon, clouds with edges, painted-circle light sources, skyscrapers, geometry that reads as a city.

### Plane 2 — Distant roofline silhouettes (FAR-MID)

**Alpha:** PNG with **transparent top half** above the silhouette tops. Bottom half is the silhouette mass; top half lets Plane 1 sky show through.

**Composition:** Broken roofline of the village's outer ring. **DO NOT paint a continuous rectangle band** — that's the v1 failure mode. Instead: clusters of 3-5 stacked tenement silhouettes, then gaps where fog dissolves the architecture, then another cluster. Each cluster has internal rooflines (peaked, slanted, tarped) suggesting different buildings within. Sparse warm-amber pinpricks of windows at low alpha (0.40-0.55) — far enough back to read as distance, not the foreground architecture.

**Materials:** Cluster-silhouettes painted in `--ink-soft` with edge softening from atmospheric haze, hint of `--sky` cool tint where surfaces face the viewer, broken antenna profiles + occasional vine-shape against sky.

**Light:** Fill cool sky-blue at low alpha; sparse amber window pinpricks at 0.40-0.55 opacity.

**Anti-pattern for this plane:** continuous rectangle skyline, modern skyscraper geometry, identifiable building names from THIS plane (named buildings live in Plane 3).

### Plane 3 — Mid-ground buildings (THE LEGIBILITY LAYER)

**Alpha:** PNG with **transparent regions above and around the buildings**. The named buildings are isolated against transparency so Plane 1-2 show through.

**This is the plane where Solder Nook, Lantern Gate, and Glowhouse become individually nameable.** The whole "in the world" feel depends on this plane reading correctly.

**Composition:**
- **Left third — Solder Nook.** Low, squat, blue-tarp-roofed silhouette. Single amber slit window at upper third. Wood-and-tin patched walls. Workshop chimney with a faint mint-tinged smoke wisp. ~30% of frame width, ~40% of frame height. Door is on the right side facing the central walk pocket; door frame is wooden with a small overhang.
- **Right-center — Lantern Gate.** Tallest silhouette in the entire scene. Tall amber stone arch with an open portal showing the path beyond. Hanging lantern cluster strung across the inside of the arch, each lantern an `--amber` warm bulb. Wet stone base with `--mint` moss in cracks. ~25% of frame width, ~70% of frame height. The arch's amber pool is the strongest warm hit on the plane.
- **Far-right rear sliver — Glowhouse.** Patched glass roof segment partially visible behind/above Lantern Gate's right side. Green-gold grow-light glow from inside. Condensation on visible panes. NOT a full building — just a patched-glass roof section + warm-green interior bleed showing it exists. ~15% of frame width, ~30% of frame height.
- **Center — Project Board.** Demoted in this zone. Renders as a covered civic doorway under a sagging tin awning with a pinned waterproof board mounted to a wall pillar. Smaller than the three named buildings, lit by a single small `--amber` lantern hung beneath the awning. ~12% of frame width, ~25% of frame height. Position: center, slightly behind the walk plane, between Solder Nook and Lantern Gate.

**Materials per building:**
- Solder Nook: weathered wood planks, blue-tarp roof tied with frayed waxed cord, one amber slit window, scattered patched-tin patches, copper-tape sealing seams, faint mint-moss line at the foundation, exterior bench with a grease-rag draped over it
- Lantern Gate: warm-toned cut-stone arch (NOT chrome or polished), iron lantern chain, multiple amber bulbs each in a small hand-blown glass cage, mint moss in stone cracks, wet stone darker at the base, faint violet rim at the top of the arch from distant pylon light
- Glowhouse: patched glass with mismatched panes, copper-tape framing, taped cracks visible, vines pressing against inside of glass, green-gold grow-light bleed
- Project Board: wood pillar, sagging tin awning, waterproof board with hand-pinned cards (cards themselves stay textureless in raster — diegetic content ships in SVG overlay), single small amber lantern under the awning

**Light:** Key warm amber on Lantern Gate + window pinpricks, fill cool blue on wet exterior surfaces, bounce mint on wet stone moss + lantern cable mint-bloom undercoat.

**Anti-pattern for this plane:** all four buildings rendered at equal weight (Lantern Gate must dominate), Solder Nook reading as a "shop", Glowhouse rendered as a full standalone building (it's a sliver), Project Board competing with the three named buildings (must be smaller).

### Plane 4 — Walk plane (THE EMBODIMENT LAYER)

**Alpha:** PNG with **transparent top region** — only the lower 50% of the frame contains imagery (the ground + immediate walk-lane prop suggestions); top 50% is transparent so Planes 1-3 show through.

**Composition:** Wet pavement / cobblestone arrival lane running horizontally across the lower 50% of frame. Warm-amber lantern-string reflection visible in the wet surface. Discrete puddles in the lower-third (NOT a uniform mirror band). Drain grate slightly right of center with a faint mint-tinted steam wisp rising. Foundation lines of buildings visible at ground level — Solder Nook's threshold, Lantern Gate's wet stone base. Minor environmental detail: a few cracked paving stones, rainwater channels along edges, a low curb between walk-lane and building foundations.

**Materials:** dark-warm wet asphalt or cobblestone, amber + mint reflections in surface wetness, drain grate iron with mint-moss in slats, steam from grate at low opacity, scattered fallen leaves (sparse, not decorative-scatter), foundation stones of mid-buildings, threshold tiles at door openings.

**Light:** Bounce mint shimmer on wet asphalt at low opacity, amber pool reflections directly under Lantern Gate, sky-blue cool reflection in deeper puddles.

**Anti-pattern for this plane:** characters, avatar, Miri, drone markers, route pins, dispatch crate (all of those ship in SVG overlay), uniform parallel rain streaks on the wet ground (rain hitting puddle ripples ships in SVG overlay).

### Plane 5 — Foreground occluders (THE "IN-WORLD" LAYER)

**Alpha:** PNG mostly transparent with **specific opaque prop islands** distributed across the bottom and edges of the frame. Each prop must be a fully painted opaque island with crisp alpha edges so the avatar (mounted at runtime in front of Planes 1-4 but BEHIND this Plane 5) can pass behind props for partial occlusion.

**Composition (this is the plane that delivers "in the world, not behind a screen" — non-negotiable):**
- **Lantern post foreground-left:** tall iron lantern post about 80% of frame height, crossing into frame from bottom-left, with an amber lantern bulb at its top and waxed cord wrapping the base. Avatar can pass behind the post.
- **Half-height rain barrel center-left:** weathered wooden rain barrel about 35% of frame height, positioned in the lower-third near the center-left walk lane. Wet wood, copper hoop bands, water level visible just below the rim with a single drip running down the outside. Avatar can pass behind the barrel.
- **Crate stack lower-right:** stack of 2-3 wooden expedition crates about 30% of frame height, with a damp canvas tarp draped over the top one and a faint mint-tinted moss line at the bottom. Avatar can pass behind the stack.
- **Cable spool lower-center-right:** large cable spool laid on its side about 25% of frame height, partially submerged in a puddle, with copper-mint cable trailing off-frame.
- **Hanging lantern string across upper-third:** thin iron cable strung across the top of the frame, bowing slightly under weight, with 4-6 amber lantern bulbs hanging at irregular intervals. Each bulb is small (~5% of frame width). The string itself is a foreground occluder — the avatar in mid-ground walks under it.
- **Awning edge upper-right:** corner of a sagging tin awning extending from the right edge into the upper-right quadrant, with rainwater dripping from the lowest point. The awning visibly *blocks rain* in the area beneath it (the SVG overlay's rain particles will respect this occluder).
- **Dangling cable wisps:** 1-2 thin trailing wires from the awning edge or off-frame, with single mint-mossed water droplets clinging.

**Materials:** wet weathered wood, oxidized copper hoops, frayed waxed cord, damp canvas tarp, painted but flaking iron, amber glass bulbs (lit, but at static painted glow — animation ships in SVG overlay), tin awning edge with patina, mint moss seams.

**Light:** Bounce mint on wet edges, amber bulb glow as a static painted highlight on each lantern (small radius, NOT a full halo — the halo bloom ships in SVG overlay), cool sky-blue on rain-darkened tarp surfaces.

**Anti-pattern for this plane:** props rendered without alpha cutouts (avatar can't pass behind them), props painted as part of a continuous foreground band (must be discrete islands), props that fully block the central walk lane (avatar must have a clear path through the center), oversized props that dominate the composition (each prop is a foreground accent, not a hero subject).

---

## §6 — Sequencing recommendation

Generate in this order so each plane informs the next:
1. **Plane 1** (sky/fog) — establishes atmospheric base. Generate first.
2. **Plane 3** (mid-buildings) — the legibility test. If Solder Nook / Lantern Gate / Glowhouse aren't individually nameable from this plane alone at 50% screen width, regenerate before moving on.
3. **Plane 2** (far silhouettes) — composes between Plane 1 and Plane 3. Reference both when prompting.
4. **Plane 4** (walk plane) — informs foreground prop placement.
5. **Plane 5** (foreground occluders) — last, since it must avoid colliding with where the named buildings sit on Plane 3.

**Composite test after Plane 5:** layer all 5 planes in PhotoShop / GIMP / Figma at 1920×1080 and verify (a) no plane fights another plane visually, (b) Lantern Gate is the strongest amber hit in the whole composite, (c) Solder Nook + Lantern Gate + Glowhouse are individually nameable, (d) Project Board does NOT compete with the three named buildings, (e) at least one foreground prop crosses the center walk lane area (avatar will pass behind it). Reject and iterate if any test fails.

---

## §7 — Self-evaluation rubric (apply before declaring each plane shipped)

Score each plane 0/1 per criterion. Reject and regenerate if any plane scores below 11/14.

| # | Criterion |
|---|---|
| 1 | Plane stays within locked palette — no unlisted hues |
| 2 | No coral, no white, no red, no magenta, no chrome anywhere |
| 3 | No real-language text, no NPCs, no faces, no avatar |
| 4 | Painterly damp brush feel — NOT clean digital, NOT photoreal, NOT pixel-art |
| 5 | Alpha contract honored per §5 (transparent regions correct for the plane's role) |
| 6 | Material vocabulary matches §5 descriptors — patched/sealed/wet/moss/etc. visible |
| 7 | Light recipe respected — key/fill/rim/bounce hierarchy correct for this plane |
| 8 | No skyline-as-rectangle-band (Plane 2 specifically) |
| 9 | All four named buildings nameable from Plane 3 alone (Plane 3 specifically) |
| 10 | Lantern Gate is the strongest amber hit on Plane 3 (Plane 3 specifically) |
| 11 | Foreground occluders are discrete prop islands with crisp alpha edges (Plane 5 specifically) |
| 12 | At least one foreground prop crosses the center walk lane area (Plane 5 specifically) |
| 13 | No falling-streak rain anywhere (rain is environmental wetness, runoff, mist only — falling-streak rain ships in SVG overlay) |
| 14 | Composite test passes when all 5 planes are layered together (no plane fights another) |

Criteria 9-12 only apply to the specific named planes. For other planes, those rows are N/A — score the plane out of 10 instead of 14, with the same ≥80% pass bar.

---

## §8 — Drop-in target (for codex slice authoring later)

Codex will compose these 5 PNGs in a future V16 hub-backdrop-redo slice. The composition layer-stack:

```
<HubZonePlate zoneId="commons-plaza">
  ├─ <img plane1_sky_fog.png>             (z-index 0, parallax slowest)
  ├─ <img plane2_far_silhouettes.png>     (z-index 1, parallax slow)
  ├─ <img plane3_mid_buildings.png>       (z-index 2, parallax base)
  ├─ <img plane4_walk_plane.png>          (z-index 3, parallax = avatar speed)
  ├─ Phaser canvas (avatar + Miri + click hitboxes)  (z-index 4)
  ├─ <SVG overlay state-reactive layer>   (z-index 5, see Claude.ai brief)
  └─ <img plane5_foreground_occluders.png> (z-index 6, parallax fastest)
```

Avatar walks BETWEEN Plane 4 and Plane 5. Plane 5's prop alpha cutouts deliver partial avatar occlusion. SVG overlay carries lantern halos, rain animation, route pins, dispatch crate, drone markers, puddle ripples, and all 5 reactive states.

Don't worry about the parallax math — codex authors that. Your job is to ship 5 PNGs that cleanly composite to the layer stack above.
