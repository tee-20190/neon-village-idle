# Sora 2 Prompt Library

For GPT Pro → Sora 2. Sora's strengths over Veo for this project:
- Stronger physics simulation — water, rain, reflections, subtle ripples.
- Better with **looping ambience** (consistent texture across frames).
- More forgiving of "no subject, just atmosphere" prompts.

Use Sora primarily for the **rain ambience loop** that overlays the Phaser scene. Use Veo for the gate ceremonies (Veo handles narrative beats better).

Output: 1024×640, 6–10s, seamless loop. Export to WebM (VP9). Target ≤700KB.

## Style preamble

```
Cozy cyberpunk village ambience, painterly hand-illustrated style, steady rain, palette of deep ink #080a12, mint #84f7d5, sky blue #79d9ff, amber window glow #ffca7a. No people. No camera motion. The first and last frame match for seamless looping. No text. No music — ambient sound only.
```

---

## `vid_rain_ambience` — primary ambient loop

```
[STYLE PREAMBLE]

Subject: a wet rooftop tile, viewed straight down at a slight angle. The tile pattern has rectangular grout lines holding pools of rainwater. Rain falls at a slight angle, creating thousands of tiny ripple rings in the puddles. Reflections in the puddles show suggested amber window glow from off-screen (warped, painterly, not literal). A few wet leaves stuck to the tile, very still. A single drip from an unseen overhang lands at center every 2 seconds, creating a larger ripple.

Lighting: cool overall, key amber bounce from the puddles only. The dry-tile parts of the frame should be dark ink, almost silhouette.

Beat: 8 seconds total. Loop point at the largest center ripple — the loop visually resets when the ripple has fully dissipated.

Audio: pure rain ambience, the periodic single drip plates audibly at the 2/4/6/8s marks (faintly louder at 4 and 8s), no music, no traffic, no voices. Subtle distant low rumble of wind through cables.
```

---

## Optional secondary loops

### `vid_puddle_reflection_lantern` (route card hover state)

```
[STYLE PREAMBLE]

Subject: a single shallow puddle in close-up, with the reflection of a strung amber lantern wavering in it. Rain disrupts the reflection in continuous tiny rings. 6-second loop, no other motion in frame.
Audio: rain only.
```

### `vid_drone_hover_idle` (UI accent for "expedition active")

```
[STYLE PREAMBLE]

Subject: a small courier drone hovering in place, viewed in three-quarter profile. Its propellers are a soft motion blur. A single mint indicator light blinks once per second. Rain falls around it. Slight bobbing motion only. 6-second loop.
Audio: faint propeller whir, rain.
```

This is for a possible "expedition active" badge; lower priority than the rain ambience.

---

## Sora-specific gotchas

- Sora *loves* to add lens flare and bokeh. Add "no lens flare, no bokeh, no depth-of-field blur" if it creeps in — the look here is painterly-flat, not photoreal.
- Sora sometimes inserts faint background music. The "no music — ambient sound only" line is non-negotiable; repeat it.
- For seamless loops, Sora is more reliable than Veo, but it occasionally slips a single frame; if so, the ImageMagick / ffmpeg re-loop pass is:
  ```
  ffmpeg -i input.mp4 -filter_complex "[0:v]reverse[r];[0:v][r]concat=n=2:v=1:a=0,trim=start=0:end=8" -an output.webm
  ```
  This is a "ping-pong" loop fallback if the seamless attempt fails.
