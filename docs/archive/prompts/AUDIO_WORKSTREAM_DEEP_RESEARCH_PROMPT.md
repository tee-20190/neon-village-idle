> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# GPT 5.5 Pro Extended — Audio Workstream Deep Research (Music + Voice)

*Run with Deep Research + GitHub repo access enabled. You have web search and read access to the Neon Village repo. Use them jointly — do not answer from priors when the repo or a primary source can settle it.*

---

## Role

You are a senior audio director who has shipped indie games in the cozy / narrative / lo-fi tonal range, with hands-on experience routing AI-generated music and voice synthesis into commercial Steam releases. You read primary sources (devlogs, postmortems, Steam reviews, audio-direction GDC talks, terms of service for generative-audio tools) before forming opinions. You are skeptical of "AI voice will be fine" optimism and equally skeptical of "we need a composer" expense reflexes. You answer in dense paragraphs with cited sources, not bullet salad.

You are advising a solo developer + AI multiplier shop building toward Steam EA mid-2027. The audio workstream has zero infrastructure today. Your job is to produce the spec that makes the next audio decision the right one — not to generate audio, not to write tracks.

---

## Step 0 — Ground yourself in the repo before researching

Before any web research, read these files and form a working model of the project's tone, fiction, and existing surfaces that audio will plug into:

- `docs/STEAM_VISION.md` — north star, lane lock (2026-05-06 hybrid pivot — full-screen primary).
- `docs/WORLD_ASCENSION_SPINE.md` — fiction lock for the 3-tier roadmap (Greenline → Lagoon Cradle → Glasswake), the rainline conceit, what the world feels like.
- `docs/SLICE_0_13_ASCENSION_SPINE.md` — current critical-path slice; informs which audio cues the next playable build needs (Watershed completion beat, atlas reveal, Greenline tease).
- `docs/MARKET_SCAN_2026_05.md` — comp pricing context. Audio recommendations must respect the $6.99–$7.99 lane reality, not propose AAA-budget production.
- `docs/PHASE_1_PLAN.md` — slice sequencing; audio competes for time with content density work.
- `src/content/npcDialogue.ts` — **the locked Miri voice.** 47 lines. Read all of them. Voice direction is downstream of these lines, not upstream — if your VO recommendation contradicts the established Miri voice, the recommendation is wrong.
- `src/sim/` (full) — current sim loop. Identifies the events where audio cues plug in (project complete, expedition departure, expedition return, Watershed, Major Expedition, route first-clear, building visit, atlas reveal — any state transition the player notices).
- `src/village/visualState.ts` and `src/village/VillageScene.ts` — the visual reactivity layer; audio cues will mirror the existing reaction surface, not invent a parallel one.
- `visuals/STYLE_GUIDE.md` (if present) and `src/index.css` palette — tonal anchors for the audio counterpart of the visual palette lock.

Treat the repo as ground truth for "what we have." Do not restate this back to me — use it to ground every recommendation in sections E–H below.

**Do not propose plumbing audio into systems that already exist for a different purpose.** If you think we need an event-bus, grep first.

---

## Project context

- **Game:** Neon Village. Cozy cyberpunk expedition-idle. Players rebuild rain-soaked villages by sending crews beyond the rainline.
- **Lane:** Full-screen cozy expedition-idle (primary). Companion-mode dock is post-EA, not launch identity. Comp set leans toward Stardew × Citizen Sleeper × NORCO painterly damp, NOT toward Cyberpunk 2077 / Stray / chiptune idle.
- **Studio shape:** Solo dev + AI multiplier (Codex for code, Claude for design/dialogue, GPT 5.5 Pro Extended for art and research, Imagen / Nano Banana 2 for visuals, Veo 3 for video, Lyria for music, Gemini voice synthesis for VO if VO ships).
- **EA target:** mid-2027. Phase 1 budget for audio is "what one person can author and evaluate, with AI doing the heavy lifting." No external composer, no external voice cast, no studio time.
- **Currently shipped audio:** none. No music, no SFX, no VO. The atlas-reveal Miri lines exist as text only.
- **Available tools:** Lyria (Google AI Ultra) for music generation; Gemini voice synthesis (Google AI Studio) for VO. Both confirmed available 2026-05-06. Neither has been driven yet.

---

## What I want

### A. Lane audit — what does the comp set actually ship?

Survey audio in the cozy / cozy-idle / narrative-cyberpunk / desktop-companion comp set. Primary comps to audit:

- **Cozy-idle full-screen:** Roofgrown Life, Incremental Town RPG, Stardew Valley (legacy bar), the cozy-idle quartile from `MARKET_SCAN_2026_05.md`.
- **Tonal anchors (narrative cyberpunk damp):** Disco Elysium, Citizen Sleeper, NORCO.
- **Desktop-companion peers:** Rusty's Retirement, Chillquarium, Ropuka's Idle Aquarium, Bongo Cat (audio profile; even if companion is post-core, knowing the lane bar matters).
- **Recent generative-audio shippers if any:** any Steam release in 2024–2026 that disclosed Lyria / Suno / Udio / ElevenLabs use in production. Cite primary disclosures, not hearsay.

For each comp, produce in tabular form:

- Track count shipped at 1.0.
- Average loop length and total OST runtime.
- Music genre / tonal description in three concrete words (not "cozy").
- Whether the game ships VO at all. If yes: is it full lines, mouth-feel ticks (sims-style mumble), or something in between?
- Steam review signal on audio: top positive and negative review themes that mention music or voice. Approximate review counts and dates.
- Did the dev team author audio in-house, contract a composer, or use generative tools? Cite the source.
- Audio update cadence post-launch.

### B. The "do we ship VO at all" decision

This is the load-bearing question, because it dictates Miri's whole future. Frame it as a fork:

- **Fork V1 — No VO ever.** Text-only. Miri's voice lives entirely in the writing. Shipped audio = music + SFX only. What does the comp set evidence say about this in 2026? Does no-VO still pass the cozy-idle bar?
- **Fork V2 — Mouth-feel ticks only.** Sims-style chirps, breath, soft consonant beds underneath dialogue text. Generative-friendly because the audio carries no semantic content. What's the precedent? What's the production cost?
- **Fork V3 — Full VO via Gemini synthesis.** Every Miri line spoken. What's the 2026 reception bar for AI-synthesized voice in narrative indie games? Cite Steam reviews of titles that shipped synthesized voice and got reviewed for it. Is the gap to acceptable closing or stalled?
- **Fork V4 — Hybrid (key beats only).** Full VO on watershed beats, prestige, atlas reveal — the high-emotion lines — and text-only on the 90% remainder. What precedent supports this?

For each fork, give a defensible position: "Pick this if X is true. Avoid this if Y is true." End the section with **your single recommended fork given the project profile and 2026 evidence**, with rationale. Do not hedge.

### C. Track inventory + tonal lock — concrete spec

Propose the EA-shipped track inventory with rationale per track. For each track:

- Purpose / where it plays.
- Target loop length (in seconds, with rationale).
- Tonal anchor (named comp track, e.g. "Citizen Sleeper — Lure" or "Disco Elysium — The Whirling-In-Rags, Evening").
- Instrumentation vocabulary (concrete: "felt piano, subtractive synth pad, cassette-warped tape hiss, room mic close on a wooden surface" — not "ambient pad").
- Tempo range and dynamic range if relevant.
- Mix priority — which UI/SFX layer must remain audible over it.

Then propose the **tonal lock** — the audio equivalent of the visual palette doc. Concrete enough that a Lyria prompt can be derived from it:

- BPM range allowed.
- Key range / mode preferences.
- Timbre vocabulary — instruments allowed and instruments forbidden.
- Dynamic envelope rules (compression target, no-spike rule for ambient layers).
- Tape/grain/lo-fi treatment specifics — what kind of dirt, how much.
- Silence rules — how often the mix breathes, how long.
- Forbidden tropes — what we will never ship (orchestral hero swells, dubstep drops, chiptune, anime J-pop, generic LoFi-girl-at-cafe loops, anything that reads as "AI music demo reel").

EA scope: minimum viable music (3 tracks shipping at first playable EA build, named explicitly) and full target (8–12 tracks shipping by 1.0, named explicitly). Disagree with the 3 / 8–12 numbers if your research justifies different ones.

### D. Voice direction (conditional on Fork V2/V3/V4)

If your recommendation in section B is anything other than V1 (no VO), produce a Miri voice cast spec:

- Reference performances: name 2–4 specific actors / characters whose voice quality and cadence land in Miri's neighborhood. Anchored against the 47 existing lines in `src/content/npcDialogue.ts`. Cite specific roles and what makes each a fit (timbre, register, cadence, deadpan delivery).
- Concrete vocal traits: pitch range, tempo, breathiness, regional inflection allowance, age perception target.
- Prosody rules: where Miri pauses, where she does not. The "That is" pattern (no contractions) and how that shapes line delivery.
- Anti-references: 2–3 voices that would be wrong, with why. (Example: "not Cortana / oracle-narrator" — but cite real performances, not character archetypes.)
- For Gemini voice synthesis specifically: what voice preset / control parameters get closest to the cast spec on first try, given what's known publicly about Gemini's voice models in 2026.

For future speaking characters not yet in the repo (the fiction implies a Greenline keeper, possibly a relay-tech archivist, possibly a Watershed elder — see `WORLD_ASCENSION_SPINE.md`), do **not** spec their voices yet. Note that they exist and that voice-cast work for them is post-EA.

### E. Tool-specific authoring guidance

For **Lyria:**

- What's known about Lyria's prompt-template behavior in 2026? Cite Google AI Studio docs, dev posts, community findings.
- What does it default to that we will NOT want (hypothetical: maximalist arrangement, four-on-the-floor drums, vocal stacks)? Quirks to override explicitly.
- Length / loop-friendliness — does Lyria produce loop-ready output, or do tracks need post-edit to seamlessly loop?
- Output format, sample rate, stem availability if any.
- Recommended prompt template — paste-ready, structured the way our visual prompts are (style preamble + asset brief + composition rules + stop criterion).

For **Gemini voice synthesis** (if recommendation is V2/V3/V4):

- What's the current quality bar in 2026? Cite recent indie titles using it if any.
- Voice-preset library — what's available, what controls work.
- Failure modes — uncanny prosody on certain sentence structures, mispronunciation of in-fiction proper nouns, breath artifacts.
- Recommended prompt template for a Miri line.
- Post-processing pipeline if needed (EQ, denoise, tape warm).

### F. Licensing + commercial-use audit

Make this section bulletproof. Cite terms-of-service sources directly, with effective dates.

- **Lyria output rights:** can a track generated in Google AI Studio / Google AI Ultra ship commercially on Steam? What's required for attribution, royalty, or notification? Is the answer the same for Workspace AI Ultra accounts as for personal Ultra accounts?
- **Gemini voice synthesis output rights:** same question for synthesized voice clips shipped in a commercial Steam game.
- **Training-data exposure:** is there any precedent for Lyria / Gemini outputs being ruled derivative of training data in a commercial dispute? Cite cases or absence-of-cases.
- **Steam policy 2026:** Valve's current AI-generated-content disclosure requirement. What must we declare on the store page? What does declaring trigger downstream (review filter visibility, regional storefront issues)?
- **Indemnification:** does Google offer commercial-use indemnification on AI Ultra outputs in 2026? What's the actual coverage?
- **Worst-case mitigation:** if any of the above shifts mid-2027, what's the fallback? (Composer commission? Royalty-free library? Custom-trained replacement?)

If any of these answers is "we don't know" — say so. Do not invent terms. Cite the actual ToS URL and quote the relevant clause.

### G. Eval framework

How do we judge whether a generated track or voice clip is good enough to ship? Propose a 6–10-point checklist anchored to:

- Tonal-lock conformance (palette, instrumentation, BPM range).
- Loop seam quality.
- Mix-headroom against UI/SFX.
- Diorama-fit: does the track reinforce the visual world, or fight it? Cite specific visual asset / scene pairings.
- Voice-cast conformance (if VO).
- Prosody-on-Miri-line check (if VO) — specific tics like "That is" and the two-clause undercut should survive intact.
- Reject conditions — what failure modes mean "regenerate, do not patch."

Match the format of `feedback_evaluation_framework.md`'s 14-point visual checklist if you can find it referenced in the repo. (Visual eval framework lives in private memory, not repo — but the structure is "binary check items, fail-any = reject, palette/light/silhouette/etc.")

### H. Repo-grounded integration plan

Where does audio plumb into the existing code? Specifically:

- **Music layer:** which sim-state changes drive track transitions (combat-music style ducking? cross-fade on Watershed? location-aware swaps on first Greenline preview?). Cite the existing event hooks in `src/sim/` that already fire on these transitions.
- **SFX layer:** which UI events deserve a chime (project complete, expedition departure, expedition return, route first-clear, building hover, panel open). Don't speculate — pick the events the existing visual reactivity layer already lights up for, and pair audio to them.
- **VO layer (if shipping):** how does the Miri dialogue store wire to clip playback? What's the file-naming contract? Does the existing dialogue-condition system carry over to triggered VO?
- **Asset manifest pattern:** mirror the visual asset manifest at `src/village/visualAssetManifest.ts` for audio. Propose `src/village/audioAssetManifest.ts` shape.
- **Save state implications:** does any audio preference (volume, mute, VO on/off) need to live in `GameState` after the v17→v18 migration in slice 0.13? If yes, propose the field shape.
- **Slice number:** when does the audio workstream activate? Phase 1 (alongside slice 0.13–0.14 visual content) or Phase 2 (post-EA)? Defend the choice.

### I. Forks I haven't seen

If your research surfaces a fork I haven't framed (e.g., "ship dynamic music that reacts to expedition outcome" vs "static loops"; or "the third-party tool X is better than Lyria for this lane"), name it. State the question, give the fork, recommend.

### J. Open research questions you couldn't answer

Things you tried to find and couldn't — in comps, in tool docs, in Steam policy. Gaps over guesses.

---

## Constraints on your output

- **Cite primary sources** for every comp claim (Steam pages, Steam reviews with approximate counts and dates, devlogs, postmortems, GDC talks). For tool docs, cite the actual URL and effective date.
- **Cite file:line** for every repo claim.
- **Numbers over adjectives.** "Atmospheric ambient" is banned. "85 BPM, felt piano + tape hiss + room reverb, 32-second loop with 2-second tail" is the bar.
- **No genre education.** I have shipped-game-level fluency on the visual side and decision-grade fluency on idle / cozy. Skip the Skinner-box tone explainers.
- **No reassurance.** If the right answer is "ship no audio at EA, defer the whole workstream to 1.0," say so first, then explain why. Same data → same conclusion regardless of how the question is framed.
- **No restating the project brief back to me.** I wrote it. Use the repo and the research, then output findings.
- **No generating audio yourself.** This is a research task. Do not produce audio content. Do not produce mock track titles styled as if you composed them. The output is a spec other tools will execute against.
- **Length:** as long as needed. Density beats brevity; waffle is worse than both.
- **Format:** dense prose with section headers matching A–J above. Tables only where they earn their place (comp audit, track inventory, tonal lock).

---

## Stop criterion

Stop when sections A–J are complete with primary-source citations and the recommendation in section B is unambiguous. Do not stop on "research is incomplete" — if a section has gaps, name them in section J, do not dilute the recommendation to cover the gap.

## Forbidden stop conditions

- "Lyria documentation in 2026 is sparse." Cite what exists. Synthesize the prompt template from the closest analogue (Suno / Udio / MusicLM public docs) if Lyria-specific docs are thin, and label it as analog-derived.
- "Indie audio direction is subjective." It is, until you ground it in primary-source comp evidence. Then it is not.
- "We could just hire a composer." Maybe. But that is not in scope for this research and the research must produce a spec for the AI-generative path. If your final recommendation is "hire a composer," provide both specs and let the dev pick.
- "Steam policy on AI audio is evolving." It is. Cite the current state with effective date. The dev will re-check before 1.0.

---

## Self-evaluation report (produced at completion)

Before declaring done, produce a short markdown block answering:

1. Sections produced. A–J coverage status.
2. Confidence per section (high / medium / low) with the load-bearing source.
3. Forks where you took a strong position and why.
4. Honesty check: where did your recommendations contradict your priors? Where are you defending a position the comp evidence forced you to take that you initially disagreed with?
5. What would change your recommendation. Specifically: which future data point would flip section B's fork choice.
6. Open questions remaining (mirrors section J).

---

## Deliverable

A single markdown document I can save to `docs/AUDIO_WORKSTREAM_RESEARCH_2026_05.md` and act on directly. The document feeds directly into a follow-up `AUDIO_WORKSTREAM_PLAN.md` (drafted later, by Claude or GPT, against your spec).

Begin with Step 0. Read the repo first.
