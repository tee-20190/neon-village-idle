# Veo 3 Prompt Library

For Google AI Ultra → Veo 3. Use for the **two ceremonial gate loops** — these are the highest-leverage motion assets in the whole game (per `NEXT_PLAN.md` Slice 0.3B).

Veo 3 rewards:
- A specific camera position and motion (or held camera).
- A clear "before → during → after" beat structure.
- Loop language: "the final frame matches the first frame for seamless looping."
- Audio direction (Veo 3 generates synchronized audio).

Output: 1024×640, 4–6s, looping. Export to WebM (VP9). Target file size ≤500KB after compression.

## Style preamble

Paste at the top of every Veo prompt:

```
Cozy cyberpunk diorama in steady rain. Hand-illustrated painterly look, soft neon, palette of deep ink (#080a12), mint (#84f7d5), sky blue (#79d9ff), amber (#ffca7a), violet (#9aa2ff). Wet asphalt sheen, rain falling at a slight angle from upper left. No people, no faces. The first and last frame must be identical for seamless looping. No text overlays. No camera shake.
```

---

## `vid_gate_dispatch` — Lantern Gate sends a crew out

```
[STYLE PREAMBLE]

Subject: the Lantern Gate at the edge of Rainline Commons. Camera fixed, framed slightly low and angled three-quarters, the gate filling the right two-thirds of the frame, the village receding into mist on the left.

Beat 1 (0.0–1.5s): the gate is at rest. Lanterns sway gently. Rain falls. Faint amber from the dispatch desk lamp.
Beat 2 (1.5–3.0s): every lantern brightens in a soft mint-amber pulse, traveling along the arc from left to right. A small courier drone lifts off the dispatch desk, rises, and exits frame to the right (out toward the route).
Beat 3 (3.0–5.0s): the lanterns dim back to their idle level. Rain continues. The dispatch desk lamp settles. The frame returns exactly to its starting state.

Camera: held. No zoom. Subtle parallax on the rain in the foreground only.
Audio: gentle rain ambience throughout, a soft mint chime at beat 2 (low, like a small temple bell, not a digital ping), a faint drone propeller sound briefly in beat 2 fading off-screen. No music. No voice.
Loop: final frame must visually match first frame so the loop is seamless.
```

---

## `vid_gate_return` — Lantern Gate, crew returns

```
[STYLE PREAMBLE]

Subject: same Lantern Gate as `vid_gate_dispatch`, same camera framing — direct visual rhyme.

Beat 1 (0.0–1.5s): gate at rest, lanterns idle. The beacon at the top of the arch (only visible if the t2 project is complete — for this loop assume t2) gives a single soft pulse, suggesting incoming.
Beat 2 (1.5–3.5s): a small drone enters from the right, slows, lands gently on the dispatch desk. As it lands, every lantern brightens in a soft welcome-pulse from right to left. A faint mint particle stream drifts from the drone toward the village interior left of frame (route memory drifting home).
Beat 3 (3.5–5.0s): the lanterns settle, the drone idles on the desk. Frame returns to the rest state — but the desk now has the drone on it. (For looping purposes, the rest-state IS the version with drone present; the dispatch loop and return loop are framed slightly differently to allow this.)

Camera: held. No zoom.
Audio: rain throughout, a soft warm chime at beat 2 (slightly different note than dispatch — a fifth above), the drone landing has a faint thump and a single small fan-down whir. No music. No voice.
Loop: final frame matches first frame.
```

Note: `vid_gate_return` rests with the drone present and `vid_gate_dispatch` rests without — the React layer will swap which loop plays based on `state.expedition.active`.

---

## Optional later: `vid_lantern_gate_idle`

If a third loop is wanted for a fully idle long-state pass:

```
[STYLE PREAMBLE]

Subject: same Lantern Gate, idle for 8 seconds. Lanterns sway gently in rain. Beacon pulses once at the 4-second mark. Rain falls. A single drip from the dispatch desk awning every 2 seconds. No drone activity.
Audio: rain only, optional very soft wind through cable. No chimes.
Loop: 8 seconds, final frame = first frame.
```

This is lower priority than the two ceremonial loops.

---

## Iteration tips

- Veo 3 tends to add "epic camera moves" by default. The preamble's "camera held" + "no camera shake" + "no zoom" all matter — repeat them if Veo drifts.
- If the lanterns flicker in a distractingly random way, prompt with "lanterns sway gently and uniformly" to dampen the noise.
- If the audio gets too musical, prompt: "ambient sound only, no melodic music, no instrumentation."
- The "first and last frame identical for seamless looping" instruction is honored ~60% of the time; if it isn't, do a tiny manual crossfade in post (Premiere/Resolve, 6 frames).
