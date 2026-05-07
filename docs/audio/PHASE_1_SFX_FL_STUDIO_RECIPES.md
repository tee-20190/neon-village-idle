# Phase 1 SFX — FL Studio Recipes

**Created:** 2026-05-07
**Tool:** FL Studio 20 (installed at `C:\Program Files\Image-Line\FL Studio 20\`)
**Goal:** 8 short SFX stings, total ~10 seconds of audio across all files, exported as OGG at the spec paths.

---

## General workflow (applies to all 8)

1. **New empty project** (File → New from template → Minimal).
2. **Set BPM to 120** for consistent sub-second timing reference. Tempo doesn't affect rendered output for one-shot SFX, but a fixed grid helps you see envelope durations.
3. **Add the named instrument(s) to a Channel Rack slot.** Right-click empty channel rack → Insert → pick instrument.
4. **Place a single short note** in the Piano Roll at the pitch the recipe specifies. F2 to open Piano Roll; click at the pitch row, drag to set duration.
5. **Apply effects on the master mixer track** (Insert track 0). F9 → Master → drop in Fruity Reverb 2 or Fruity Limiter as recipe specifies.
6. **Render to file:** File → Export → Vorbis (.ogg). In the dialog: Mode = `Full song`, Resampling = `64-point sinc`, Tail = `Leave remainder` (so reverb decays naturally), Quality = `0.5` (≈ q:a 4 equivalent), Stereo = on, 44.1 kHz. Save to the target path listed in each recipe.
7. **Drop file into spec path** under `public/audio/stings/<asset_id>.ogg`.

If your render comes out too loud/quiet for the locked LUFS targets, batch through ffmpeg loudnorm afterward (same script as music conversion).

---

## SFX 1 — `sfx_project_complete`

**Target path:** `public/audio/stings/sfx_project_complete.ogg`
**Duration:** 400–700 ms
**Character:** Warm, satisfying, mid-low. Single hit, wooden, grounded. Not bell-like.

**Recipe:**
- **Channel 1:** FL Keys
  - Preset: `Felt Piano` (FL Keys → Browse presets → look under FL Keys factory presets) OR set MAIN tab → Hardness = `25`, Stiffness = `15`, Type = `Grand Piano`, Muffler = `40` for a felt-like dampened tone.
  - Pitch: **C3** (middle-C area, slightly low).
- **Piano Roll:** single note at C3, length = `1 beat` (≈500 ms at 120 BPM).
- **Velocity:** `60` (soft mallet feel — not the default 100).
- **Master mixer:** Fruity Reverb 2 → Preset `Studio A` → Decay = `1.5s`, Wet = `25%`. Trim Mix to taste so reverb doesn't overpower the body.
- **Volume:** Master fader to `-3 dB` to leave headroom.

**Render:** Export full bar (~500ms) plus 800ms tail. Total file ~1.3s. Trim if needed in the export dialog.

---

## SFX 2 — `sfx_route_unlock`

**Target path:** `public/audio/stings/sfx_route_unlock.ogg`
**Duration:** 500–800 ms
**Character:** Bright but restrained, mid-high. Bell-partial, single hit, soft tail. Not sparkly, not music-box-cute.

**Recipe:**
- **Channel 1:** Sytrus
  - Preset: Browse presets → `Glass / Bells / Bell Partial` category. Try `Glass Tone` or `Crystal Bell` or `Soft Bell`. If unsure, load default and: OP1 = sine wave, OP2 = sine ×3 harmonic, OP3 = sine ×5 harmonic. Set OP volumes 0 dB / -8 dB / -14 dB so higher partials are quieter. Decay = 600 ms on each.
  - Pitch: **G5** (mid-high).
- **Piano Roll:** single note at G5, length = `1 beat` (≈500 ms).
- **Velocity:** `75`.
- **Master mixer:** Fruity Reverb 2 → Decay = `1.0s`, Wet = `15%` (less reverb than project_complete — bell partials carry their own tail).
- **Volume:** Master fader to `-3 dB`.

**Render:** Export with 800 ms tail. Bell decay is the character.

---

## SFX 3 — `sfx_seal_purchase`

**Target path:** `public/audio/stings/sfx_seal_purchase.ogg`
**Duration:** 600–900 ms
**Character:** Solid, ceremonial, low. Wax-seal stamp + soft pad chord underneath at low level.

**Recipe (two-channel):**
- **Channel 1:** Stock kick or low thump
  - Right-click channel rack → Insert → Sampler. In Sampler, click the file path icon → browse FL Studio's stock samples at `C:\Program Files\Image-Line\FL Studio 20\Data\Patches\Packs\Drums\Drumaxx\Hits` or similar low-thump folder. Pick a soft, low-impact thump (not a snare, not a 808).
  - Alternatively: 3xOSC → OSC1 sine wave at C2, very short envelope (50 ms attack, 200 ms decay), low-pass filter cutoff at 200 Hz.
- **Channel 2:** FL Keys (or Sytrus pad)
  - FL Keys preset `Soft Pad` if available, else default + Hardness = `15`, Muffler = `60`.
  - Pitch: **A2 minor chord** (A2 + C3 + E3, all held simultaneously).
- **Piano Roll:**
  - Channel 1 thump: single hit at bar 1, beat 1.
  - Channel 2 chord: A2 + C3 + E3 starting bar 1 beat 1, length = 2 beats. Velocity = `40` (very soft — pad sits underneath at -18 dB feel).
- **Master mixer:** Fruity Reverb 2 → Decay = `2.0s`, Wet = `20%`.
- **Channel 2 mixer fader:** `-15 dB` (chord underneath).

**Render:** Total ~1.0s including pad decay.

---

## SFX 4 — `sfx_primer_purchase`

**Target path:** `public/audio/stings/sfx_primer_purchase.ogg`
**Duration:** 400–600 ms
**Character:** Warm, paper-turn texture. Single page, slow, intentional. Optional faint piano note.

**Recipe (sample-based, fastest):**
- **Channel 1:** Sampler → load a stock paper turn sample.
  - FL Studio stock samples at `C:\Program Files\Image-Line\FL Studio 20\Data\Patches\Packs\` — browse the `Foley` or `FX` folders. Look for `paper`, `book`, `page`. If FL 20 doesn't have a paper-turn stock sample, grab one from Freesound (search `page turn cc0`, e.g. `Page Turn 01.wav` by user `mafon2` is CC0).
  - Drop the sample into the channel.
- **Optional Channel 2:** FL Keys
  - Single very-soft note at A4, velocity `25`. Felt piano preset.
- **Master mixer:** Fruity Reverb 2 → Decay = `0.8s`, Wet = `10%` (tight, dry — paper feel needs to stay close).
- **Volume:** Master fader at `-3 dB`.

**Render:** ~500ms total.

---

## SFX 5 — `sfx_expedition_depart`

**Target path:** `public/audio/stings/sfx_expedition_depart.ogg`
**Duration:** 600–1000 ms
**Character:** Forward motion, gate creak, anticipation. Wooden, lived-in, low-frequency departure whoosh.

**Recipe (two-channel):**
- **Channel 1:** Sampler → wooden gate or door creak.
  - Stock FL samples: browse `Foley/Wood` or `FX/Doors`. If absent, Freesound search `wooden gate creak slow cc0` (e.g. `Wooden Door Creak.wav` by user `BMacZero`).
  - Trim the creak to ~500ms — the *opening* sound, not the bang.
- **Channel 2:** 3xOSC sub-bass swell
  - OSC1 sine wave at C1 (very low). OSC2/3 disabled.
  - INS tab: Volume envelope: Attack = `300ms`, Sustain = `0`, Release = `400ms`. (Slow swell up + fade.)
  - LFO: filter cutoff slowly opens from 80 Hz to 400 Hz over the note duration. (CUT envelope: Attack = `400ms`.)
- **Piano Roll:**
  - Channel 1 creak: bar 1 beat 1, single trigger.
  - Channel 2 sub: bar 1 beat 1, length = `2 beats`. Velocity = `80`.
- **Master mixer:** Fruity Reverb 2 → Decay = `1.5s`, Wet = `15%`.

**Render:** ~900ms.

---

## SFX 6 — `sfx_expedition_return`

**Target path:** `public/audio/stings/sfx_expedition_return.ogg`
**Duration:** 700–1100 ms
**Character:** Arrival warmth, slightly major-leaning resolution. Pride without celebration. Soft chord + faint footstep.

**Recipe (two-channel):**
- **Channel 1:** FL Keys
  - Felt piano preset (Hardness = 25, Muffler = 40).
  - Chord: **D minor 7** (D3 + F3 + A3 + C4) held for `2 beats`. Velocity = `60`.
- **Channel 2:** Sampler → soft footstep (optional — adds the "arrival" feel).
  - Freesound `footstep wood single cc0` or use FL stock Foley.
  - Trim to ~150ms, place at bar 1 beat 1 (just before the chord, ~100ms ahead).
- **Master mixer:** Fruity Reverb 2 → Decay = `2.0s`, Wet = `25%`.

**Render:** ~1.0s including chord decay.

---

## SFX 7 — `sfx_watershed_ceremony`

**Target path:** `public/audio/stings/sfx_watershed_ceremony.ogg`
**Duration:** 1500–2500 ms (the longest sting; carries ceremony weight)
**Character:** Ceremonial fall, restrained. Low piano + bowed pad swell, both decay together.

**Recipe (two-channel):**
- **Channel 1:** FL Keys
  - Felt piano (Hardness = 20, Stiffness = 15, Muffler = 50).
  - Single note: **D2** (very low). Velocity = `55`. Length = `1 beat`.
- **Channel 2:** Sytrus bowed-pad swell
  - Preset: Browse Sytrus presets for `Bowed Strings`, `Cello Pad`, `Bow Pad`, or `Strings - Soft`. If none fits: default Sytrus → OP1 sawtooth wave, OP2 triangle wave with FM, low-pass filter sweeping from 200 Hz to 1.5 kHz over 1.5s.
  - Pitch: **D2** (matches piano root) — or D3 octave higher for more pad presence above the piano note.
  - Volume envelope: Attack = `800ms`, Decay = `1000ms`, Sustain = `0`. (Slow swell, slow decay.)
- **Piano Roll:**
  - Channel 1 piano: bar 1 beat 1, length = 1 beat (D2).
  - Channel 2 pad: bar 1 beat 1, length = 4 beats (D2 or D3).
- **Master mixer:** Fruity Reverb 2 → Decay = `3.0s`, Wet = `30%` (ceremony cue gets more reverb than other stings).
- **Volume:** Master fader at `-3 dB`.

**Render:** ~2.0s with full reverb tail.

---

## SFX 8 — `sfx_major_expedition_launch`

**Target path:** `public/audio/stings/sfx_major_expedition_launch.ogg`
**Duration:** 1200–2000 ms
**Character:** Large but restrained. Sub bass swell + soft brass-like synth on top. Procession, not propulsion. No drum hit.

**Recipe (two-channel):**
- **Channel 1:** 3xOSC sub-bass
  - OSC1 sine wave at C1, OSC2/3 disabled.
  - Volume envelope: Attack = `500ms`, Sustain = full, Release = `600ms`. (Slow rise, sustain, slow release.)
- **Channel 2:** Sytrus brass-like
  - Preset: Browse Sytrus for `Brass Pad`, `Soft Horn`, `Synth Brass`. If none: default → OP1 sawtooth at -3 dB, OP2 sawtooth detuned by 7 cents at -6 dB, low-pass filter at 1.2 kHz with slow opening.
  - Pitch: **G2 + D3** (perfect fifth above the C1 sub).
  - Volume envelope: Attack = `400ms`, Sustain = full, Release = `600ms`.
- **Piano Roll:**
  - Channel 1 sub: bar 1 beat 1, length = `3 beats`.
  - Channel 2 brass: bar 1 beat 2 (200 ms after sub), length = `2 beats`. Velocity = `70`.
- **Master mixer:** Fruity Reverb 2 → Decay = `2.0s`, Wet = `20%`.

**Render:** ~1.5s.

---

## After all 8 are exported

1. **Listen pass.** Open each OGG in any player (Windows Media Player, VLC). Apply the 8-point eval checklist from `PHASE_1_GENERATION_PLAYBOOK.md`. Reject and re-record any that fail any check.

2. **Optional LUFS normalization pass.** If output levels feel inconsistent across the 8, run them through ffmpeg loudnorm at -14 LUFS (SFX target):

   ```
   FFMPEG="/c/Users/15516/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.1-full_build/bin/ffmpeg.exe"
   for f in public/audio/stings/*.ogg; do
     "$FFMPEG" -y -i "$f" -af "loudnorm=I=-14:LRA=7:tp=-1" -c:a libvorbis -q:a 4 -ar 44100 -ac 2 "$f.tmp.ogg" && mv "$f.tmp.ogg" "$f"
   done
   ```

3. **Sanity check paths:**
   ```
   ls public/audio/stings/
   ```
   Should list exactly 8 files matching the asset IDs.

4. **Commit.** Once you're satisfied with the eval pass.

---

## Realistic time estimate

- 5–10 min per SFX × 8 = 40–80 min total
- First 2-3 are slow as you find your way around plugin presets; last 5 are fast.
- If a recipe fights you, skip to the next sting and come back. Don't perfectionist any single one.

---

## Phase 2 / ship-grade replacement

These FL Studio prototype SFX are royalty-clean (your DAW + your patches + Freesound CC0 samples where used). They're shippable as-is for Steam EA — no AI disclosure needed since no generative model touched them.

For ship polish, the upgrade path is hiring a SFX designer to re-record from the same tonal brief, or commissioning short sting authoring from any indie game audio designer. Lower priority than music masters (Lyria contract path) — these prototype SFX will be acceptable for full Steam EA launch with no regen needed.
