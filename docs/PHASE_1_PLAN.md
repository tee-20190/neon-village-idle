# PHASE_1_PLAN.md

## Lane lock (2026-05-06) — read first

The 2026-05-05 companion-lane lock is **superseded** by the hybrid pivot. EA primary is full-screen cozy expedition-idle; companion mode is post-core, optional, not launch identity. See `docs/STEAM_VISION.md` → "Lane lock (2026-05-06)" and `docs/WORLD_ASCENSION_SPINE.md` for the full revision.

**Phase 1 slice impacts:**
- **Slice 0.12 (Desktop hit-testing addon)** is **DEMOTED to post-EA** — no longer Phase 1 critical path. See §0.12 below for the demotion banner. Original technical body archived under [`docs/research/`](research/).
- **Slice 0.13 (Ascension Spine)** SHIPPED 2026-05-06 (commit `6f1ccc3`). Replaced 0.12 as the next code-implementation target. Master spec at [`docs/slices/SLICE_0_13_ASCENSION_SPINE.md`](slices/SLICE_0_13_ASCENSION_SPINE.md).
- **EA shipping-blocker hardening** expanded through 2026-05-07 via Codex `/goal` — 17 iterations, including completed ambient cue rendering/suppression. Self-eval at [`docs/STEAM_EA_READINESS_SELF_EVALUATION.md`](STEAM_EA_READINESS_SELF_EVALUATION.md).
- **Slices 0.7 → 0.11** continue as written; world reactivity, audio, finite-cap, automation surface, and content-density wave 1 are all still on the EA path.

---

## Rainline Commons Phase 1 — World-first content density roadmap

Phase 1 is the bridge from "mechanically promising idle prototype" to "Steam Early Access page can sell the fantasy in a 10-second glance." The settled hook is not walkable exploration. The hook is a village that visibly remembers the player's progress. The walking layer remains optional flavor. The village surface is the marketing surface, the UI surface, and the emotional proof that progression matters.

Phase 1 therefore sequences world reactivity before content density. Rainline Commons already has enough systems to validate the thesis: four projects, five expedition routes, three Watershed Seals, three Memory Primers, archive records, Rainline Conditions, Major Expedition prestige, and Watershed meta-prestige. If those systems cannot make home feel alive, adding 3x content would only multiply quiet checklists. Slice 0.7 answers that risk first.

The next five slices should stay ruthless: one slice to make the world react, one slice to give the world sound, one slice to resolve number-scale identity, one slice to expose earned automation, and one slice to begin content density with visual reactions baked in from the start.

---

## 0.7 — World reactivity: Make Home React

**Target effort: 1.0–1.5 AI-multiplied solo-dev weeks.**

Slice 0.7 makes the existing village visibly respond to the existing sim. Every current project completion, route unlock, Watershed Seal, Memory Primer, and prestige milestone gets a visible village reaction through `getVillageVisualState` in `src/village/visualState.ts`. The slice is deliberately not a content expansion. It is a proof-of-thesis slice: the village becomes the UI, not just decoration behind panels.

The target implementation is a fully derived visual state object, deterministic hash, Phaser reaction layer, vector fallbacks for missing final art, a visual asset manifest, and tests that prove old-save backfill and Watershed reset behavior. Current-generation visuals clear when the sim resets; permanent meta-progression remains visible through seal carvings, primer glyphs, and first-Watershed ambience. The balance sim gains a visual-state hash tracker so future slices can detect whether progression is producing visible world changes.

**0.7a status:** ambient reaction layer is implemented. Existing derived cues now have fallback visual assets, Phaser bursts, modal/reduced-motion suppression, StatusDock cue classes, focused tests, balance-sim proof, and browser smoke coverage.

**0.7b status:** archive/condition visual binding is implemented for the current content set: 8 Signal Archive records and 4 Rainline Conditions. Filed records add Project Board archive pins, active conditions add temporary lighting, completed conditions add gate carvings, and the visual hash/transition keys/HUD counts all update from authoritative sim state.

Success is not "the art is final." Success is that the player can glance at the village and tell: I finished projects, opened routes, crossed prestige thresholds, and left marks that survived reset. This is the foundation for every future content wave.

---

## 0.8 — Audio first pass: Rainline gets sound

**Target effort: 1.0–2.0 AI-multiplied solo-dev weeks.**

Slice 0.8 adds the first audio identity pass — music, SFX, and ambient bed — after world reactivity. Audio reinforces visible state rather than masking a static world. The goal is a coherent sonic language, not a full soundtrack.

**Locked decisions (per `docs/workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md`, accepted 2026-05-06):**

- **V1 — No VO ever.** Neon Village ships text-led permanently. Miri's voice lives entirely in `src/content/npcDialogue.ts`. Synthesized voice does not enter the EA build. If post-1.0 experimentation ever happens, clips key to existing `dialogueId` so unvoiced lines fall back to text non-destructively (`audio/voice/miri/<dialogueId>.wav`).
- **F2 — Contract-backed final shipping masters.** Prototype freely in consumer Google AI Studio / AI Ultra. Final masters that ship to Steam come from a contract-backed and indemnified service path (Vertex AI when Lyria/voice are available there; otherwise royalty-cleared library) until consumer-tool commercial-use parity is verified by account-specific Google ToS capture.
- **Audio prefs live in `localStorage`, not `GameState`.** Save state stays sim-pure; volume, mute, music/SFX/ambient sliders are device-level client preferences.

**Music scope.** 3-track MVP at first playable EA build (`music_hub_rainline_base`, `music_gate_route_planning`, `music_watershed_atlas_reveal`); 10-track 1.0 target. Full inventory, tonal lock, and paste-ready Lyria prompt template live in `docs/workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md` sections C and E. Tonal lock summary: 62–86 BPM, D/E/G/A modal centers, felt piano + muted electric piano + low-passed pad + filtered rain + transformer hum; forbidden: supersaws, trap hats, dubstep, chiptune, lofi-girl-at-cafe, vinyl-crackle, orchestral hero swells, lyric vocals. Music controller is **state-based crossfade (S1)**, not adaptive layered scoring; three states are hub baseline, planning/active route, ceremony foreground.

**SFX scope.** Roughly 14 earcons keyed to existing milestones — project complete, expedition depart, expedition return, route first-clear, Major Expedition launch, Watershed completion, seal purchase, primer purchase, archive record unlock, condition change, panel open/close, building hover/select, atlas open, and atlas Greenline reveal stinger. Sparse civic feedback language, not Foley theater.

**Implementation.** Add `src/village/audioAssetManifest.ts` mirroring the visual asset manifest pattern with a category union (`music | ambient | ui | village | expedition | prestige`), `loop`, `baseVolumeDb`, and optional `duckMusicDb`. Loader uses fallback silence so missing audio never blocks tests. Event hooks subscribe to existing sim-state changes — do not invent a parallel event bus. Files land under `audio/music/`, `audio/sfx/`, and `audio/ambient/`. Lyria authoring is two-pass: texture/harmonic language first, loop discipline second; manual post pass (trim, loop point, tail, loudness normalization) is permanent because Lyria is a sketch/render tool, not a loop-finishing tool.

**Eval.** Binary checklist, fail-any-reject philosophy mirroring the visual pipeline. Eight checks per the research doc section G: tonal-lock conformance, loop seam, mix headroom, diorama fit, state fit, memory-over-novelty, no-demo-reel, asset utility.

Acceptance is a village that sounds rainy, warm, and lightly electrical; major progression has emotional punctuation without becoming loud or arcade-like. No new progression mechanics ship in this slice.

---

## 0.9 — Number-scale identity: finite-cap commitment and formatting polish

**Target effort: 0.75–1.25 AI-multiplied solo-dev weeks.**

Slice 0.9 resolves the BigNumber fork by committing to a finite-cap EA identity rather than adopting `break_eternity.js` or another arbitrary-precision stack. Rainline Commons is aiming at cozy idle players in the lane of Cell to Singularity's presentation warmth, FAPI's personality, and Idle Iktah's readable long-term goals — not at NGU-style astronomical number depth as the main promise. That argues for readable resource scales, capped tiers, prestige meaning, and world-state feedback over suffix escalation.

The slice should add explicit finite-scale guardrails: central resource formatting, cap-aware copy, overflow tests, save serialization tests around high-but-valid values, and UI polish so numbers stay legible without scientific notation or meme suffixes. It should also document the ceiling: what maximum values are expected before EA, what values are invalid, and what happens if a future balance pass approaches the cap. This is a strategic clarity slice as much as a code slice.

Implementation targets: a unified `formatResourceAmount`, `formatRate`, and `formatDurationCompact`; replacement of scattered number formatting; tests for edge cases; simulator assertions that resource values remain below defined safe caps across target runs; and copy edits that frame progression as village capacity, expedition readiness, and memory preservation rather than infinite currency inflation. The output should make later content easier to balance because the team is no longer designing around an undecided number philosophy.

BigNumber can be reconsidered post-EA only if actual player behavior shows demand for endless exponential progression. It should not be added preemptively in Phase 1.

---

## 0.10 — Earned automation UI: make existing sim infra visible

**Target effort: 1.25–2.0 AI-multiplied solo-dev weeks.**

Slice 0.10 ships the deferred automation surface. The old automation concept should remain earned, cozy, and diegetic: villagers do not become bots, they learn routines. The sim infrastructure exists, but the player-facing UI is not wired. This slice should expose automation as a late-early-game comfort unlock, not as a new prestige layer or a replacement for active decisions.

The unlock surface should live inside an existing panel, likely near upgrades/projects or expedition prep, not as a new top-level panel. Suggested copy direction: "Village Routines" or "Remembered Routines." The first tutorial step should appear only when the player has demonstrated the repeated action manually enough times or crosses the existing unlock threshold. Copy should emphasize relief: "The village can remember this rhythm now."

UI targets: automation status row, unlock explanation, toggle controls for existing eligible actions, clear "earned because…" text, and a small preview of what the routine will do. The UI must show automation as constrained by the same sim rules as manual play. No free resources, no hidden time skips, no extra automation economy.

Testing targets: automation toggles do not fire when locked, do not mutate unavailable actions, survive save/load, respect reset rules, and remain deterministic in seed-based tests. Manual QA should check that automation feels like a reward for mastery rather than a confusing parallel game.

This slice should not expand the automation system beyond the already planned scope. It makes existing automation legible and safe.

---

## 0.11 — Content density wave 1: more to do, with reactions baked in

**Target effort: 2.0–3.5 AI-multiplied solo-dev weeks.**

Slice 0.11 begins the actual content-density wave after the reactivity/audio/number/automation foundation is in place. The target is to move from roughly 30% EA content density toward a noticeably fuller vertical slice without destabilizing the economy. Every new piece of content must ship with its village reaction defined at the same time; no more invisible checklist progression.

Targets:
- +4 expedition routes.
- +4 village projects.
- +5 Memory Primers or equivalent carryover choices.
- +4 Signal Archive records.
- +3 Rainline Conditions.
- +1–2 additional upgrade tiers or upgrade branches only if they fit existing systems.
- No new prestige layer.
- No new ResourceId unless separately justified and approved in a later slice.

Each new route should add both a route-map marker and at least one environmental implication. Each new project should visibly alter a building, lane, gate, board, skyline, or ambient village behavior. Each new primer should add a subtle permanent village-memory mark. Each archive record should connect to an existing visual or audio cue where possible. Each new condition should change village lighting, particles, ambience, or UI tone without forcing a new mechanic.

The content wave should include simulator targets before implementation: first prestige remains in the 60–120 minute range, first Watershed remains in the 3–20 hour range, and post-reset lift remains meaningful without compression. The balance sim should report visual-state hash changes and content milestones, not just resource outcomes.

Narrative direction: the village is learning how to survive the rainline, not conquering it. Content should deepen personality and place: repaired signs, warmer workshops, mapped detours, archive rituals, courier traces, signal lanterns, and remembered routines. The player should feel a growing home, not a spreadsheet with more rows.

---

---

## 0.12 — Desktop hit-testing addon (Windows-first) — DEMOTED

**STATUS: DEMOTED to post-EA (2026-05-06).** This slice supported the bottom-strip companion shape. The hybrid pivot makes companion mode post-core, so per-region click-through is no longer EA-critical. Replacement EA-critical slice: **0.13** — see [`docs/slices/SLICE_0_13_ASCENSION_SPINE.md`](slices/SLICE_0_13_ASCENSION_SPINE.md). Original technical body archived for resurrection if companion mode is ever built out post-EA — see [`docs/research/DESKTOP_HITTEST_RESEARCH_2026_05.md`](research/DESKTOP_HITTEST_RESEARCH_2026_05.md) and [`docs/research/DESKTOP_HITTEST_GAUNTLET.md`](research/DESKTOP_HITTEST_GAUNTLET.md). Do not execute as live work without re-confirmation.

---

## 0.13 — Ascension Spine — SHIPPED

**STATUS: SHIPPED 2026-05-06** (commit `6f1ccc3`). Replaced 0.12 as the next code-implementation target. Save schema v17→v18, full-screen layout pass, diegetic atlas object, atlas panel UI, player-pick first-route carryover. Master spec at [`docs/slices/SLICE_0_13_ASCENSION_SPINE.md`](slices/SLICE_0_13_ASCENSION_SPINE.md). Sibling deliverables (Greenline postcard illustration, Miri atlas-reveal lines) ship via panel fallbacks until canonical assets land — see [`docs/slices/SLICE_0_13_PARALLEL_PROMPTS.md`](slices/SLICE_0_13_PARALLEL_PROMPTS.md).

**Follow-on:** EA shipping-blocker hardening pass expanded through 2026-05-07 via Codex `/goal`. 17 iterations resolved, including ambient cue render/suppression completion. Verdict in [`docs/STEAM_EA_READINESS_SELF_EVALUATION.md`](STEAM_EA_READINESS_SELF_EVALUATION.md): no code-side shipping blocker remains; remaining EA work is dev-only (Steamworks setup, store assets, playtest, packaging, content approval).

---

## Phase 1 operating rules

1. World reaction comes with content, not after content.
2. Derived state is preferred; save only authoritative facts.
3. Sim remains authoritative.
4. React and Phaser read from `GameState`.
5. Tests are the contract.
6. No file over 300 lines.
7. Old saves grandfather forward.
8. Mobile remains a future bridge, but every slice should avoid making mobile impossible.
9. The walking layer stays optional flavor.
10. Steam EA appeal is judged by the village surface: screenshots, short clips, and idle readability.

The expected Phase 1 outcome is a Rainline Commons build where the player can watch the village and understand progress emotionally before reading a panel. That is the difference between "idle game with cozy art" and "cozy idle world."
