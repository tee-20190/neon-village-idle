# Rainline Commons → Steam

The path from current state to a shippable Steam title that sells and retains. Written 2026-05-04. Living document; revise when forks resolve.

## Lane lock (2026-05-06)

**Primary EA shape: full-screen cozy expedition-idle.** Player runs the village in a windowed full-screen Electron app, sees the living world react to sim state, sends crews beyond the rainline, and watches discoveries become visible civic upgrades. Worldbuilding via zone-unlocks (no hard reset) is the long arc — see `docs/WORLD_ASCENSION_SPINE.md`.

**Secondary post-core mode: optional companion dock.** A minimized/docked viewport for users who want the village beside their work. Ships post-EA when companion mode is built out. Companion mode is *not* the launch identity and the bottom-strip 200px form factor is no longer the design center.

**Why this supersedes the 2026-05-05 companion-lane lock:** dev's taste is full-screen idles and he refuses to play the companion comp set, which makes companion-first the worse failure mode. The Recon #2 / May 5 scan was companion-skewed by its own admission and not decision-grade for full-screen lane viability. The repo's strongest spine — village + expeditions + civic upgrades + prestige memory — wants screen space, not a strip. See `MEMORY.md → project_lane_pivot_to_hybrid.md` for the full verdict.

**Pitch test (locked):** "Neon Village is the cozy cyberpunk expedition-idle where you rebuild rain-soaked villages by sending crews beyond the rainline, turning strange discoveries into visible civic upgrades, and making each reset leave permanent route memory, routines, and scars on the world."

## The shape

Cozy idle game, flooded near-future commons. Walkable Phaser village + React management UI. Sim-authoritative.

**Lane:** cozy idle. Closest comps by *vibe and pricing*, not by mechanic depth: Stacklands (identity-driven cozy), Cell to Singularity (theme-led idle), Idle Iktah (cozy mobile+Steam idle). Mechanic depth comp: Melvor Idle if you commit to the long arc; Antimatter Dimensions if you commit to numerical purity.

The cozy-idle lane on Steam is real and not yet crowded. That's your moat.

## Design north stars

The user's three favorite idle games. Each anchors a different axis of the design.

- **Cell to Singularity** — *visual/world model.* The world is the UI. Immersion comes from the scene reacting to sim state — new buildings appear, lights turn on, flora grows, weather shifts. **Not walkable.** This is the model for what "visually stunning + cozy" means here.
- **NGU Idle** — *depth-tolerance model.* Players will excuse ugly UI for systems they can rabbit-hole into. Validates Signal Archive + Watershed + Conditions as long-arc retention.
- **FAPI (Farmer Against Potatoes Idle)** — *personality + mobile model.* Pixel-cozy with a sharp comic voice. Validates Miri-as-identity-asset and the cozy-mobile bridge.

**Synthesis:** the village must be a *living world* (C2S), the systems beneath must reward rabbit-holing (NGU), and the surface must have personality (FAPI). All three converge on the same execution priority: **the village's visible reaction to sim state is critical-path, not polish.**

This is the resolution to Fork 3 below. Walking the character is flavor. Village-as-living-world is the hook.

## Where we are

| Dimension | % | Top fact |
|---|---|---|
| Mechanics | ~65% | Core loop + 2 prestige layers + automation + signal archive + conditions all implemented and tested |
| Content | ~30% | 4 buildings, 5 routes, 4 projects, 3 primers, 3 seals, 4 archive records, 1 condition |
| Polish | ~20% | No settings, audio, achievements, tutorial, save export |
| Steam plumbing | 0-5% | None |

Architectural strengths: sim authoritative, balance simulator, save migration ladder v1→v16, walking layer audited and called honestly, 17 test files. **The foundation does not need rewrites.** Don't let yourself rebuild it.

Architectural risk: plain JS numbers. No BigNumber. Late-game cannot scale exponentially. This is one of the forks below.

## The forks (decide before opening Phase 1)

These four decisions cascade into everything else. Resolve them in a single sit-down.

**1. BigNumber: yes or no? — RESOLVED 2026-05-04: NO (finite-cap commitment)**
- See `docs/FORK_RESOLUTION_BIGNUMBER.md`. Rainline Commons commits to finite-cap for Steam EA. The cozy-idle lane (Cell to Singularity / FAPI / Idle Iktah) sells comprehension over numerical escalation. Slice 0.9 is the finite-cap commitment slice (centralized formatting, safe caps, overflow tests). BigNumber remains a post-EA contingency.

**2. Mobile: yes or no?**
- Cozy idles disproportionately succeed on mobile. Web → Capacitor wrapper is cheap if you stay React-only. Phaser walking layer complicates it.
- Default recommendation: **yes, after Steam EA**. Don't fork attention now.

**3. Walking layer: hook or flavor?**
- *Resolved by the design north stars above.* Cell to Singularity, FAPI, and NGU are all non-walkable; the immersion you love comes from the *world reacting*, not from traversing it.
- **Walking the character → optional flavor** (slice 0.5 audit was right).
- **Village-as-living-world → critical hook.** Must invest heavily. Every sim state change must produce a visible village change. Every project completion, route unlock, automation milestone, prestige reset, watershed seal — visible.
- This makes the visual asset pipeline critical-path, not polish.

**4. Audience target?**
- Cozy idle: Stacklands/Idle Iktah audience. $5-8 EA. Smaller, kinder reviewers, mobile bridge possible.
- Hardcore idle: NGU/Melvor audience. $8-12 EA. Demands depth, BigNumber, hundreds of hours.
- Hybrid: Cell to Singularity / Cookie Clicker. Hardest to execute well.
- Default recommendation: **cozy first, depth second**. Your art direction and Miri voice already point here. Don't fight your strengths.

## The path

**Phase 0 — Foundation finish (now → ~July 2026)**
Hold the line on NEXT_PLAN. Finish 0.3A → 0.5. After 0.5 lands, hold the forks meeting. Don't open Phase 1 until forks are resolved.

**Phase 1 — Content density (3-6 months, ~Aug 2026 → Jan 2027)**
Multiply existing systems. **Add zero new systems** unless a fork demands it.

| System | Now | EA target |
|---|---|---|
| Routes | 5 | 12-15 (branching unlocks) |
| Buildings | 4 | 6-8 |
| Projects | 4 | 12-15 (civic chains, M6) |
| Memory Primers | 3 | 8-10 |
| Watershed seals | 3 | 6-8 |
| Signal Archive | 4 | 15-20 |
| Rainline Conditions | 1 | 6-8 |
| Miri dialogue | ~45 | 200+ |

NEXT_PLAN explicitly defers content scaling. At some point you flip from "stabilize" to "scale." That moment is after 0.5 and the forks meeting.

**Phase 2 — BigNumber + rebalance (~Feb 2027, 1-2 months)**
Only if Fork 1 = yes. Add `break_eternity.js`. Suffix system (`formatShort` → K/M/B/T/Qa/Qi/Sx/Sp/Oc/No/Dc and beyond). Retune Phase 1 content for exponential scaling. Save migration v17.

**Phase 3 — Hygiene (~Mar-May 2027, 2-3 months)**
Settings menu, audio (ambient bed + SFX), tutorial overlay, save export/import (string + file), 50-100 achievements wired to Steam later, notifications polish, accessibility pass.

**Phase 4 — Steam plumbing (~Apr-May 2027, overlaps Phase 3)**
**Electron** for distribution (Tauri rejected 2026-05-05 — transparent macOS windows require `macOSPrivateApi` which blocks Mac App Store; see `docs/DESKTOP_HITTEST_RESEARCH_2026_05.md`). Steamworks SDK, Cloud saves, achievement sync, store page (capsule art, 6-10 screenshots, trailer, copy), press kit, demo build (~2 hours). **Windows-first EA.**

**Demoted to post-EA (2026-05-06 hybrid pivot):** native node addon for per-region click-through (slice 0.12) and the companion-dock shell. These were locked as EA-critical under the 2026-05-05 companion-lane decision; the hybrid pivot reclassifies them as the post-EA path that lights up companion mode as a secondary feature. Electron itself stays in scope for full-screen Windows distribution. macOS still deferred to post-EA bridge for the same reasons (no doc-proven public-API equivalent to Win32 region shaping). Roughly 2.0–3.5 weeks reclaimed from the EA critical path; see `docs/PHASE_1_PLAN.md` for slice-level reallocation.

**Store page reframe (2026-05-06):** first screenshot is the living village, second is expedition route choice, third is a project completing into a visible village change, fourth is prestige/world-memory. No bottom-of-screen coexistence promise on the capsule or first-fold copy.

**Phase 5 — Marketing (rolling, start ~Sep 2026)**
r/incremental_games biweekly devlogs, Twitter or Mastodon, Steam wishlist accumulation, optional dev YouTube. Wishlist runway of 6-12 months pre-launch is the standard for indie sleeper hits.

**Phase 6 — Demo + Next Fest (~Jun 2027 or Oct 2027)**
Pick a Next Fest cycle. Demo published 7 days. EA launch 4-8 weeks after. Pricing: **$7.99 EA**, planned bump to $9.99-12.99 at 1.0.

**Phase 7 — Mobile (post-EA)**
Capacitor wrap if walking layer was kept light. Phaser on mobile is workable. Mobile lifts cozy idles disproportionately.

## Tooling reality (solo dev ≠ pure solo)

User has Claude Max + GPT Pro + Google AI Ultra. Output ceiling is closer to a small studio than traditional solo. The plan should assume parallel work streams across:

- **Code:** Codex for slice implementation, Claude Code for review/audit, multiple parallel sessions
- **Visual assets:** GPT Image 2 / Imagen 4 for sprites, cards, capsule art, screenshots — plus Claude/GPT for prompt direction
- **Video/ambient:** Veo 3 for looping ambience (already shipping rain loop), route departure animations, ceremony loops
- **Audio:** AI generation (Lyria / MusicFX / Suno-class tools) for ambient beds and SFX. Mastering pass via existing tools.
- **Copy:** Claude/GPT for Miri dialogue scaling, route intel, project descriptions, tutorial flow, Steam store copy, press kit
- **Research:** Gemini Deep Research for competitor cadence + market sizing; NotebookLM for playtester feedback synthesis

**Pace multiplier:** ~1.5-2x overall vs. pure solo, weighted by phase. Asset generation and copy scale ~5-10x; code via Codex ~1.5-2x; Steam plumbing and marketing don't compress.

**The new constraint is coherence discipline, not raw output.** AI tools amplify both quality and slop. Cell-to-Singularity-tier cozy depends on craft consistency. The user's existing eval framework (palette lock, tier-progression watch list, sprite format checks, 14-point visual review) is now critical infrastructure — without it the timeline compression produces a worse game, not a faster one.

## Realistic timeline (with AI tooling held to discipline)

- Foundation finish: **mid-2026**
- Phase 1 done: **late 2026**
- Phase 2 + 3 (BigNumber + hygiene): **Q1 2027**
- Phase 4 + 5 (Steam plumbing + marketing): **Q2 2027**
- Demo + EA launch: **mid 2027** (compressed from late 2027)
- 1.0: **mid 2028**
- Mobile: **late 2028**

If coherence discipline slips (AI-generated assets without curation, dialogue lines that don't match Miri's voice, audio that doesn't fit the rainline aesthetic) the timeline doesn't actually move — Steam reviewers see slop and reviews tank. The eval framework is what keeps the compressed timeline real.

## Top risks

1. **Content scarcity at EA.** Steam reviewers demolish thin idle games. Phase 1 must land at the targets above.
2. **Scope creep on systems.** NEXT_PLAN guards against this; keep guarding.
3. **No wishlist runway.** Start marketing earlier than feels comfortable. Month 6, not month 12.
4. **Walking-layer ambivalence.** If unresolved, you'll over-invest or under-invest. Resolve at forks meeting.
5. **BigNumber procrastination.** Each month delayed is more save-migration pain.
6. **Identity drift.** Cozy idle is narrow but real. Don't accidentally NGU-clone.
7. **Solo burnout.** Real risk on 18-month timelines. Build in plateaus.

## Pricing logic

Cozy idle market punishes overpricing. Comp range:
- Cookie Clicker: $5
- Antimatter Dimensions: $5
- Idle Slayer: low single-digit
- Stacklands: $5
- Melvor Idle: $10 + paid DLCs
- NGU Idle: free with DLC

For a cozy idle with strong art direction and ~10-15 hours of EA content: **$7.99 EA**, **$9.99-12.99 1.0**, paid expansion DLCs at $4.99-7.99 if the long arc holds.

## First concrete move

Finish 0.3A → 0.5 per NEXT_PLAN. **No earlier.** When 0.5 lands, hold the forks meeting (the four decisions above). Until then, this document is reference, not action.

After the forks meeting, write `docs/PHASE_1_CONTENT_DENSITY.md` with the explicit content target table, broken into ~6 content slices. Then iterate.

## Open follow-ups (lower priority)

- Composer/SFX brief — when audio enters Phase 3
- Steam capsule art brief — when capsule design enters Phase 4
- Press kit template — when Phase 5 starts
- Mobile technical prototype — when EA is ~3 months out
