# Phase 1 Audio Generation Playbook

**Created:** 2026-05-07
**Status:** Active. Phase 1 prototype masters for development use. Replace before Steam ship per Strategy Fork below.
**Source-of-truth:** `docs/workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md` (tonal lock, cue inventory, Lyria authoring template, eval framework). `docs/archive/shipped-slices/SLICE_0_15_AUDIO_ACTIVATION.md` (archived 2026-05-17; asset paths and engine contract).

---

## Strategy fork (resolved)

The workstream doc identifies two paths for shipping AI-generated audio:

- **F1 — Prototype and ship from consumer AI Studio / AI Ultra tooling.**
- **F2 — Prototype in consumer tools if convenient, but regenerate final shipping masters only through an explicitly contract-backed and indemnified service path when available.** *(Recommended.)*

This playbook is the F2 prototype phase. Tonight's outputs are **internal-exploration masters** — they make the game playable with real audio, not silent placeholders. They are NOT the files that ship on Steam.

**Pre-ship master replacement plan (parking, do not block on tonight):**
1. Cloud/Vertex Lyria via Google Cloud generative AI services with explicit Service-Specific Terms — clean commercial-use + indemnity language.
2. Royalty-cleared library (Epidemic Sound, Artlist, Pond5) curated to the locked tonal brief.
3. Commissioned composer (human, contracted) — slowest, cleanest licensing.

Pick one when EA store-page setup begins. Until then, Phase 1 prototypes carry development.

---

## Asset inventory (14 files, ~6 MB total at OGG q:a 4)

### Music (3 tracks — Lyria via consumer AI Ultra)

| Asset ID | Role | Duration | Tempo | Tonal center | Target path |
|---|---|---|---|---|---|
| `music_hub_rainline_base` | Hub baseline before atlas/ceremony | 72–84 s loop | 72 BPM | D dorian | `public/audio/music/music_hub_rainline_base.ogg` |
| `music_gate_route_planning` | Route planning / active expedition | 64–76 s loop | 82 BPM | E aeolian | `public/audio/music/music_gate_route_planning.ogg` |
| `music_watershed_atlas_reveal` | Watershed completion + atlas reveal | 38–55 s one-shot + 2–3 s tail | 64 BPM | G suspended minor | `public/audio/music/music_watershed_atlas_reveal.ogg` |

### Ambient loops (3 — Lyria via consumer AI Ultra, ambient-tuned prompts)

| Asset ID | Visual cue surface | Duration | Tonal | Target path |
|---|---|---|---|---|
| `ambient_loop_beacon_slow_sweep` | Beacon project built, sweeping | 16–24 s loop | D, granular | `public/audio/loops/ambient_loop_beacon_slow_sweep.ogg` |
| `ambient_loop_major_expedition_homecoming_flags` | Major expedition completing/returning | 16–24 s loop | A, harmonic-with-space | `public/audio/loops/ambient_loop_major_expedition_homecoming_flags.ogg` |
| `ambient_loop_gate_route_ready_flicker` | Gate ready, route trigger imminent | 16–24 s loop | E, slightly tense | `public/audio/loops/ambient_loop_gate_route_ready_flicker.ogg` |

### SFX stings (8 — royalty-free curation, NOT Lyria)

| Sting ID | Fires on | Duration | Character | Target path |
|---|---|---|---|---|
| `sfx_project_complete` | `project:*` transitions | 400–700 ms | Warm, satisfying, mid-low | `public/audio/stings/sfx_project_complete.ogg` |
| `sfx_route_unlock` | `route:*` transitions | 500–800 ms | Bright but restrained, mid-high | `public/audio/stings/sfx_route_unlock.ogg` |
| `sfx_seal_purchase` | `seal:*` transitions | 600–900 ms | Solid, ceremonial, low | `public/audio/stings/sfx_seal_purchase.ogg` |
| `sfx_primer_purchase` | `primer:*` transitions | 400–600 ms | Warm, paper-turn texture | `public/audio/stings/sfx_primer_purchase.ogg` |
| `sfx_expedition_depart` | `onExpeditionStart` controller hook | 600–1000 ms | Forward motion, gate creak | `public/audio/stings/sfx_expedition_depart.ogg` |
| `sfx_expedition_return` | `onExpeditionReturn` controller hook | 700–1100 ms | Arrival warmth, slightly major | `public/audio/stings/sfx_expedition_return.ogg` |
| `sfx_watershed_ceremony` | `prestige:firstWatershedComplete` | 1500–2500 ms | Ceremonial fall, restrained | `public/audio/stings/sfx_watershed_ceremony.ogg` |
| `sfx_major_expedition_launch` | `prestige:majorExpeditionCompleteThisWatershed` | 1200–2000 ms | Large but restrained | `public/audio/stings/sfx_major_expedition_launch.ogg` |

---

## Tonal lock (must-stay-inside, per workstream Section C)

| Parameter | Lock |
|---|---|
| **BPM** | 62–86 for loops. Ceremony cues may briefly rise to 92 if still felt as procession, not propulsion. |
| **Tonal centers** | Prefer D, E, G, A. Modes: dorian, aeolian, suspended minor, ambiguous modal mixtures. **Avoid bright V–I cadences and chirpy major lifts.** |
| **Allowed timbres** | Felt piano, muted electric piano, soft analog pads, brushed percussion, rubbery synth bass, lantern-glass bell partials, harmonium, granular rain, transformer hum, softened vibraphone, restrained guitar with tape delay. |
| **Forbidden timbres** | Supersaw leads, trap hats, dubstep wobble, heroic taikos, trailer braams, bright EDM sidechain pumping, chiptune square leads, sax-noir caricature, vinyl-crackle fetish, anime-piano sparkle, generic "lofi study beats" drum kits. |
| **LUFS target** | Loops -21 to -18 LUFS integrated, ceiling -1 dBTP. Ceremony cues -18 to -16 LUFS. SFX -14 to -12 LUFS. |
| **No-spike rule** | Loop transients ≤ 4 dB above program average. If a snare/pluck makes the UI feel quieter, reject. |
| **Vocals** | NONE. No lyric vocals, no syllabic content. Non-verbal choir-like pads OK in ceremony cues only. |
| **Forbidden tropes** | Orchestral hero swells, dubstep drops, chiptune, anime J-pop uplift, "lofi girl at cafe" loops, anything that sounds like a prompt benchmark meant to show off the model. |

---

## Music generation — paste-ready Lyria prompts

**Process:** Open Google AI Ultra → Music FX → paste each prompt verbatim → generate 4–6 candidates per cue → reject any that fail the eval checklist below → keep best, download as WAV/MP3 → post-process per Section "Post-processing flow."

**Two-pass habit (per workstream):** First pass chases texture/harmonic language. Second pass chases loop discipline. If you get a beautiful cue with a bad seam, re-prompt with the same tonal brief and explicit "simpler cadence, fewer transitional fills, loop-compatible ending."

### Music 1 — `music_hub_rainline_base`

```
STYLE PREAMBLE
Rain-soaked cozy village underscore for a full-screen idle game. Intimate, damp, slightly electrical, text-forward, never heroic, never trailer-like, never cafe-study-beats. This cue must feel like repaired infrastructure glowing softly in the rain.

ASSET BRIEF
Cue role: hub baseline loop, plays during long idle watch time before atlas unlock
Target duration: 76 seconds seamless loop
Tempo: 72 BPM
Tonal center / mode: D dorian
Emotional brief: quiet warmth under pressure; lived-in, not picturesque
Reference direction: Citizen Sleeper "Signal Haze" intimacy, Disco Elysium "Whirling-in-Rags 8 PM" damp-bar atmosphere; felt-piano and muted electric piano carry the cue, no folk swing, no orchestral swell

INSTRUMENTATION RULES
Use: felt piano, muted electric piano, low-passed analog pad, soft sub bass, filtered rain texture, distant transformer hum, sparse brushed percussion, short spring reverb
Avoid: vocals, lyric fragments, supersaws, trap hats, cinematic booms, aggressive sidechain, bright EDM drums, chiptune leads, vinyl crackle, anime sparkle, sax-noir cliche

COMPOSITION RULES
Sparse arrangement. 2-4 layers at once, maximum.
One simple motif only — felt piano carries it, electric piano echoes one octave below in places.
Leave air every 28-36 seconds with a 2-4 second thinning to one or two elements.
Low transient activity; no sharp snare spikes; brushes only.
Ending must reconnect naturally to the opening for seamless looping.
No melodic climax larger than the game's UI can tolerate.
Light tape softness only — subtle wow/flutter, slight top-end rounding. No constant vinyl crackle, no exaggerated lo-fi filtering.

STOP CRITERION
Deliver one instrumental cue only, loop-ready tail, no vocals, no spoken content, no dramatic final hit, no fade-out (loop must butt-join).
```

### Music 2 — `music_gate_route_planning`

```
STYLE PREAMBLE
Rain-soaked cozy village underscore, route-planning state. Slightly more motion than the hub baseline, but never propulsive — careful anticipation, not danger. Text-forward, never heroic, never cafe-study-beats. The crew is checking gear, the gate is open, the rain is steady.

ASSET BRIEF
Cue role: route planning / active expedition layer; plays when expedition surface is foregrounded or a crew is out
Target duration: 70 seconds seamless loop
Tempo: 82 BPM
Tonal center / mode: E aeolian
Emotional brief: careful anticipation; clocked patience without urgency
Reference direction: Citizen Sleeper "Cycles" clocked pulse, NORCO "Parish (Overworld Theme)" walking pace; one narrowband arpeggio line, no full melodic statement

INSTRUMENTATION RULES
Use: tick-tock muted pulse, rubbery synth bass, brushed snare or rim-click only, glassy bell partials, damp delay tails, one narrowband arpeggio synth line maximum, soft pad
Avoid: vocals, lyric fragments, supersaws, trap hats, cinematic booms, EDM drums, chiptune leads, vinyl crackle, prog-rock arpeggios that ascend dramatically, anime sparkle

COMPOSITION RULES
Motion without propulsion. The pulse should feel like patient mechanical breath, not driving energy.
Sparse arrangement: 2-4 layers, with the rim-click pulse always present and other layers entering/exiting.
Leave air every 24-32 seconds with a 2-3 second thinning to pulse + bass only.
Bell partials and arpeggio enter and exit gracefully; no drum builds, no risers.
Ending must reconnect naturally to the opening for seamless looping.

STOP CRITERION
One instrumental cue, loop-ready tail, no vocals, no spoken content, no climactic hit, no fade-out. Pulse must continue uninterrupted across the loop seam.
```

### Music 3 — `music_watershed_atlas_reveal`

```
STYLE PREAMBLE
Rain-soaked cozy village underscore, prestige ceremony. The Watershed is the player's chosen reset; the atlas reveals the world beyond the village for the first time. Restraint is the entire point — this is proof, not triumph. Procession, not victory. Felt warmth and one controlled emotional peak only.

ASSET BRIEF
Cue role: Watershed completion + atlas reveal one-shot (not a loop — plays once, has a clear tail)
Target duration: 48 seconds with a 2-3 second tail
Tempo: 64 BPM (or free-time intro resolving to pulse around the 12-second mark)
Tonal center / mode: G suspended minor with one resolved lift to relative major in the final 8 seconds
Emotional brief: ceremonial but restrained; weather and memory, not conquest; one controlled emotional peak
Reference direction: Disco Elysium "La Revacholiere" restraint paired with Citizen Sleeper "Possible Futures" uplift; felt piano carries the line, bowed synth pad widens the world, low choir-like texture without any syllables, lantern-glass harmonics, restrained bass swell

INSTRUMENTATION RULES
Use: felt piano (lead voice), bowed synth pad, low choir-like texture (NO syllables, NO vowel content), lantern-glass bell harmonics, restrained sub bass swell, soft tape echo
Avoid: vocals, lyric fragments, choir with syllables, supersaws, taikos, trailer braams, cinematic booms, brass swells, orchestral hero gestures, dubstep drops, EDM sidechain, chiptune

COMPOSITION RULES
Three-part shape: damp open (12s, free-time piano with held pad), mid-build (28s, pulse enters at ~64 BPM, bowed pad widens), tail resolution (8s, one controlled lift to relative major and slow decay).
Single emotional peak around the 32-second mark — no second climax, no surprise twist.
Bass swell never punches through; it lifts.
Tail decays naturally; do not cut hard.

STOP CRITERION
One instrumental cue, plays once, ends with natural decay tail. No vocals or syllabic content. No second peak. No fade-out (let the tail decay acoustically).
```

---

## Ambient loop generation — paste-ready Lyria prompts

These are textural backgrounds that fade in/out over the music bed when specific village states activate. They are NOT music — they are environmental. Think distant atmospheric texture, not arrangement.

### Ambient 1 — `ambient_loop_beacon_slow_sweep`

```
STYLE PREAMBLE
Rain-soaked cozy village ambient texture. The Lantern Gate beacon has been built and slowly sweeps light across the rain. This is NOT music — it is environmental texture under the score. Granular, low-spike, breath-paced.

ASSET BRIEF
Cue role: ambient texture loop, plays when beacon project is built and beacon visual is sweeping
Target duration: 20 seconds seamless loop
Tempo: free-time / breath-paced (no clocked pulse)
Tonal center: D, very minimal
Emotional brief: slow industrial breath, beacon pulse felt rather than heard; lived-in machinery, not menace

INSTRUMENTATION RULES
Use: low-passed analog pad held one note, transformer hum, soft sine sweep that rises and falls every 8-10 seconds, distant rain layer, granular high-frequency shimmer
Avoid: melody, percussion of any kind, drums, vocals, bell tones, plucked instruments, anything with attack transients

COMPOSITION RULES
No melody. No percussion. No transients above 3 dB over program average.
The sine sweep is the only "movement" — it should feel like a beacon's slow turn.
Pad and hum are constant; rain is constant.
Loop must butt-join cleanly with no audible seam.

STOP CRITERION
One textural ambient cue, loop-ready, no melody, no percussion, no vocals, no fade-out.
```

### Ambient 2 — `ambient_loop_major_expedition_homecoming_flags`

```
STYLE PREAMBLE
Rain-soaked cozy village ambient texture. A major expedition is completing — banners and pennants flap in distant wind, voices echo softly off wet asphalt, a sense of arrival without spectacle. This is NOT music — it is environmental texture under the score.

ASSET BRIEF
Cue role: ambient texture loop, plays during major expedition completion / return state
Target duration: 22 seconds seamless loop
Tempo: free-time / breath-paced
Tonal center: A, harmonic with space
Emotional brief: arrival, banners, soft return; pride without celebration

INSTRUMENTATION RULES
Use: distant cloth flap field-recording-style texture (banner in wind), soft brass-like synth held in low register, low room reverb, distant rain layer, occasional very-distant footstep texture
Avoid: melody, drums, vocals with words, bright brass attacks, fanfare, percussion, any chiptune or EDM elements

COMPOSITION RULES
No melody. No drums. No fanfare. The "warmth" comes from low brass-like synth held below the pad, not from harmonic motion.
Cloth flap texture varies in intensity organically — never rhythmic, never patterned.
Loop must butt-join cleanly.

STOP CRITERION
One textural ambient cue, loop-ready, no melody, no fanfare, no vocals, no fade-out.
```

### Ambient 3 — `ambient_loop_gate_route_ready_flicker`

```
STYLE PREAMBLE
Rain-soaked cozy village ambient texture. The Lantern Gate is ready to dispatch a route — its lanterns flicker with anticipation, but the village is not in danger. Slight tension without urgency. This is NOT music — it is environmental texture under the score.

ASSET BRIEF
Cue role: ambient texture loop, plays when gate is ready and a route is queued or about to dispatch
Target duration: 18 seconds seamless loop
Tempo: free-time
Tonal center: E, slightly tense
Emotional brief: anticipation, not danger; the moment before a small important action

INSTRUMENTATION RULES
Use: lantern-glass bell partials (very soft, no clear pitch — partial harmonics only), soft buzz texture, intermittent click texture (irregular, like a lantern timer), low-passed pad
Avoid: melody, drums, vocals, fanfare, alarm-like tones, bright bell tones with clear pitch, anything that suggests danger or warning

COMPOSITION RULES
No melody. No drums.
The clicks must feel organic and irregular — never on a grid, never rhythmic.
Bell partials should sound like glass touching glass, not bells ringing.
Loop must butt-join cleanly with no audible seam.

STOP CRITERION
One textural ambient cue, loop-ready, no melody, no rhythm, no vocals, no alarm-like tones, no fade-out.
```

---

## SFX sourcing (8 stings — royalty-free curation, NOT Lyria)

**Why not Lyria for these:** SFX are 200ms–2.5s earcons. Lyria is optimized for music; short transient earcons are not its strength and burn rate-limit budget. Faster path: curate from royalty-free SFX libraries that have CC0 or CC-BY licenses.

**Recommended sources, in order of utility for this game:**

1. **ElevenLabs Sound Effects** ([elevenlabs.io/sound-effects](https://elevenlabs.io/sound-effects)) — purpose-built for short SFX prompts ("warm felt-piano A3 single note, slight tape softness"). Free tier 200 credits/month. Premium $5+/mo for commercial use. **Best for matching the locked tonal brief.**
2. **Freesound.org** — CC0 + CC-BY library, huge selection. Filter on `license:"Creative Commons 0"` for shippable assets. Search: "felt piano", "soft chord", "wax seal", "page turn", "wooden gate".
3. **Zapsplat** ([zapsplat.com](https://zapsplat.com)) — free with attribution required, professional library. Check license per file before commit.
4. **BBC Sound Effects** — free for personal use, paid commercial. Phase 1 prototype OK; replace pre-ship.

**Per-sting sourcing brief — paste these into ElevenLabs SFX or use as Freesound search terms:**

### `sfx_project_complete` (400–700 ms)

> Soft mallet hitting a wooden block, slightly warm, single hit, no tail. Mid-low register, around C3. Slight tape softness on the attack. Not bright, not bell-like — wooden and grounded.

Search alternatives: "wooden mallet single hit", "soft kalimba note C3", "felt piano single note low", "wood tap warm".

### `sfx_route_unlock` (500–800 ms)

> Single celesta or bell-partial note, mid-high register around G5, with a soft 400ms tail decay. Restrained, not sparkly. Slight tape echo, single hit only — no arpeggio, no glissando.

Search alternatives: "celesta single note", "soft bell partial mid", "music box single note", "glass tone restrained".

### `sfx_seal_purchase` (600–900 ms)

> Wax seal stamp pressing onto paper — soft thud followed by slight settling. Low register, ceremonial weight, not loud. Optional: faint pad chord underneath at -18 dB, fades over 600ms.

Search alternatives: "wax seal stamp soft", "leather pouch close", "low felt thud ceremonial", "stamp on paper soft".

### `sfx_primer_purchase` (400–600 ms)

> Single page turn, paper texture, soft and warm. No squeak, no flap. Single page, slow, intentional. Optional: very faint single felt-piano note A4 at -22 dB underneath.

Search alternatives: "page turn soft", "book page slow", "paper turn intentional", "manuscript page".

### `sfx_expedition_depart` (600–1000 ms)

> Wooden gate or door opening, slight creak (not horror-loud), then a soft low-frequency whoosh as something departs. Forward motion, anticipation. No mechanical hiss, no sci-fi air-lock — wooden and lived-in.

Search alternatives: "wooden gate opening slow", "warehouse door slide soft", "soft whoosh low departure".

### `sfx_expedition_return` (700–1100 ms)

> Single warm chord (A minor or D minor in soft pad timbre), 600ms duration, with a single soft footstep texture in the first 200ms. Arrival warmth. Major-leaning resolution, restrained — pride without celebration.

Search alternatives: "warm chord soft pad return", "arrival chord restrained", "felt piano two-note resolution".

### `sfx_watershed_ceremony` (1500–2500 ms)

> Single low felt-piano note (around D2), held with a slow bowed-pad swell rising underneath, then both decay together over 1.8 seconds. Ceremonial fall, not victorious. No drum, no impact, no climax — just descent and weight.

Search alternatives: "low piano note bowed pad swell ceremony", "ritual fall pad", "watershed bell pad low".

### `sfx_major_expedition_launch` (1200–2000 ms)

> Sub bass swell with soft brass-like synth on top, restrained — large but controlled. Rises over 600ms, holds 600ms, decays 800ms. No fanfare, no drum hit, no taiko. Procession, not propulsion.

Search alternatives: "sub bass swell restrained brass synth", "low procession swell", "horn pad rise gentle".

---

## Post-processing flow

Tools needed: **Audacity** (free, [audacityteam.org](https://www.audacityteam.org/)) and **ffmpeg** (free, in PATH on Windows after install). Reaper or any DAW substitutes for Audacity.

### Step 1 — Trim and loop-prep (Audacity)

For loops:
1. Import WAV/MP3 from Lyria.
2. Find the cleanest loop region (use the spectrogram view to spot transient cleanliness).
3. Cut to ~76s for hub baseline, ~70s for route planning, 16–24s for ambient loops.
4. **Critical: loop seam test.** Select the entire region, Effect → Repeat (1 time), play across the seam. If you hear a click, jump, or texture mismatch, apply a 50–150ms cross-fade across the seam: select 100ms at the end + 100ms at the start, Effect → Cross Fade Tracks. Re-test.
5. Normalize to **-18 LUFS integrated** for music loops, **-21 LUFS** for ambient loops. Plugin: Audacity has built-in Loudness Normalization (Effect → Loudness Normalization → LUFS mode).
6. Set ceiling to **-1 dBTP** via Effect → Limiter at -1.0 dB output.
7. Export as WAV 44.1kHz stereo 16-bit (intermediate, not final).

For ceremony one-shot (`music_watershed_atlas_reveal`):
- No loop seam — let the tail decay naturally.
- Trim to 38–55s including the 2–3s tail.
- Normalize to **-16 LUFS integrated** (ceremony cues sit slightly louder per workstream Section C).

For SFX:
- Trim hard to spec duration ranges.
- Normalize to **-14 to -12 LUFS** (SFX must read clearly over the music bed).
- Apply 5ms fade-in and 30–50ms fade-out to prevent clicks.

### Step 2 — OGG conversion (ffmpeg)

Run from project root in a regular terminal (cmd or git-bash, not PowerShell since the user has PS Bash blocked):

```
ffmpeg -i "path\to\input.wav" -c:a libvorbis -q:a 4 "public\audio\loops\ambient_loop_beacon_slow_sweep.ogg"
```

`-q:a 4` is good quality (~128 kbps VBR), small file size. Use `-q:a 6` if quality matters more than size for the music tracks. Loops at q:a 4 should land 1.5–2 MB per 76-second track.

### Step 3 — Drop to spec paths

| Asset type | Target dir |
|---|---|
| Music | `public/audio/music/` |
| Ambient loops | `public/audio/loops/` |
| SFX stings | `public/audio/stings/` |

These directories must exist before files drop in (Slice 0.15 codex run will create them, OR create manually in advance).

### Step 4 — Sanity check

Boot dev server (`npm run dev`), open the village, listen for:
- Music: hub baseline plays, fades to route-planning when expedition active, watershed cue plays once on prestige.
- Ambient: beacon loop fades in when beacon project is complete; gate ready loop fades in when route queued.
- SFX: stings fire on each transition.

If anything doesn't play, check console for `[AudioEngine]` warnings — most likely a path mismatch or a bad OGG header.

---

## Eval checklist (per-asset, per workstream Section G)

Apply binary fail-any-reject philosophy. If an asset fails any check, regenerate or recurate. Do not patch.

| Check | Pass rule | Reject if… |
|---|---|---|
| **Tonal lock** | BPM, mode, instrumentation inside the lock above. | Bright major uplift, pop-vocal residue, heroic swell, chiptune, cafe-lofi cliche, EDM drums. |
| **Loop seam** | Start/end reconnect cleanly across 3 consecutive loop listens. | You hear the bar line, feel a suction drop, or need a fade to hide the seam. |
| **Mix headroom** | UI taps, project-complete chime, expedition cues, prestige stingers all read clearly over the bed. | Any cue forces UI louder, masks return/depart feedback, makes the feed feel less legible. |
| **Diorama fit** | Cue reinforces the damp painted-hub look: warm windows, mint/amber micro-glow, rain, repair, distance. | Cue sounds cleaner, bigger, or more genre-performative than the world looks. |
| **State fit** | Cue matches the sim state attached to it. Planning feels like planning, Watershed feels ceremonial-not-victorious. | Emotional read is even one state off. |
| **Memory over novelty** | One motif/texture survives recall after ten minutes. Place-bound, not playlist-bound. | Cue is pleasant but anonymous. |
| **No-demo-reel check** | Sounds like a game cue, not like a model showing range. | Arrangement changes, genre pivots, or production flourishes call attention to the tool. |
| **Asset utility** | Trimmed, normalized, named to contract, ready for manifest insertion without extra heroics. | Human cleanup cost exceeds value of regenerating from a better prompt. |

---

## Phase 2 / ship-master replacement plan

When EA store-page setup begins, replace consumer-Lyria prototypes with one of:

1. **Cloud/Vertex Lyria contract path.** Open Google Cloud account, request Lyria API access, regenerate the same 6 music+ambient cues against the locked prompts via Vertex. Service-Specific Terms grant clean commercial-use language. SFX stays royalty-cleared.
2. **Royalty-cleared library curation.** Subscribe to Epidemic Sound or Artlist for music + ambient, curate to the locked tonal brief. SFX stays royalty-cleared. Cheapest by far if curation discipline holds.
3. **Commissioned composer.** Hire a human composer working from this playbook's specs as the brief. Slowest, cleanest licensing, highest quality ceiling.

The 0.15 audio engine ships file-path-stable: master files drop into the same paths with zero code change. No UI re-wiring, no manifest updates, no schema bump.

**Steam disclosure:** Per workstream Section F, Valve's Jan 2024 "AI Content on Steam" announcement requires disclosure in the Steamworks AI questionnaire. If shipping AI-generated audio, disclose. Re-check the current questionnaire wording immediately before store-page setup — Valve has updated it since 2024 and the exact wording matters.

---

## Quick start (if you want to skip the docs and just generate)

1. Open Google AI Ultra → Music FX
2. Paste **Music 1** prompt, generate 4 candidates, keep best, download WAV
3. Repeat for Music 2, Music 3
4. Repeat for Ambient 1, 2, 3 (these are shorter, faster)
5. Open ElevenLabs Sound Effects (or Freesound) → curate 8 SFX from the per-sting briefs above
6. Audacity: trim, loop-test, normalize per Section "Post-processing flow"
7. ffmpeg: convert each to OGG q:a 4
8. Drop to `public/audio/music/`, `public/audio/loops/`, `public/audio/stings/`
9. Boot dev server, listen, eval each against the 8-point checklist
10. Reject + regenerate any that fail any check

Realistic time: 1.5–3 hours end-to-end depending on how strict you are with eval. Don't go below 2 candidates per cue. Don't accept a "close enough" loop seam.
