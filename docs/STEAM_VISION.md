# Rainline Commons → Steam

The path from current state to a shippable Steam title that sells and retains. Written 2026-05-04. Living document; revise when forks resolve.

## Hybrid pivot 2026-05-07

CtS shell + 2 first-class probabilistic families (Expedition Drops + Companion Collection) locked. Finite-cap discipline preserved. See [`docs/HYBRID_ROADMAP_2026_05_07.md`](HYBRID_ROADMAP_2026_05_07.md) for the strategic lock and slice 0.14–0.23 decomposition.

## Lane lock (2026-05-06)

**Primary EA shape: full-screen cozy expedition-idle.** Player runs the village in a windowed full-screen Electron app, sees the living world react to sim state, sends crews beyond the rainline, and watches discoveries become visible civic upgrades. Worldbuilding via zone-unlocks (no hard reset) is the long arc — see `docs/WORLD_ASCENSION_SPINE.md`.

**Secondary post-core mode: optional companion dock.** A minimized/docked viewport for users who want the village beside their work. Ships post-EA when companion mode is built out. Companion mode is *not* the launch identity and the bottom-strip 200px form factor is no longer the design center.

**Why this supersedes the 2026-05-05 companion-lane lock:** dev's taste is full-screen idles and he refuses to play the companion comp set, which makes companion-first the worse failure mode. The Recon #2 / May 5 scan was companion-skewed by its own admission and not decision-grade for full-screen lane viability. The repo's strongest spine — village + expeditions + civic upgrades + prestige memory — wants screen space, not a strip. See `MEMORY.md → project_lane_pivot_to_hybrid.md` for the full verdict.

**Steam-facing pitch test (locked):** "Neon Village Idle is the cozy neon expedition-idle where you rebuild rain-soaked villages by sending crews beyond the rainline, turning strange discoveries into visible civic upgrades, and making each reset leave permanent route memory, routines, and scars on the world."

## The shape

Cozy idle game, flooded near-future commons. Walkable Phaser village + React management UI. Sim-authoritative.

**Lane:** cozy idle. Closest comps by *vibe and pricing*, not by mechanic depth: Stacklands (identity-driven cozy), Cell to Singularity (theme-led idle), Idle Iktah (cozy mobile+Steam idle). Mechanic depth comp: Melvor Idle if you commit to the long arc; Antimatter Dimensions if you commit to numerical purity.

The cozy-idle lane on Steam is real and not yet crowded. That's your moat.

## Design north stars

The user's three favorite idle games. Each anchors a **probabilistic-retention emotional model** (reclassified 2026-05-07 hybrid pivot — these are not axis references, they are the engines retention runs on).

- **Cell to Singularity — living-world presentation model.** The world is the UI. Immersion comes from the scene reacting to sim state — new buildings appear, lights turn on, flora grows, weather shifts. **Not walkable.** This is the model for what "visually stunning + cozy" means here.
- **NGU Idle — probabilistic equipment anticipation model.** Players keep returning for the next drop, not for the next number. Validates Expedition Drops as a first-class family and the Signal Archive + Watershed + Conditions stack as long-arc retention.
- **FAPI (Farmer Against Potatoes Idle) — collection anticipation model.** Pixel-cozy with a sharp comic voice. Validates Companion Collection as a first-class family and Miri-as-identity-asset.

**Synthesis:** the village must be a *living world* (C2S presentation), retention runs on probabilistic anticipation (NGU drops + FAPI collection), and the surface must have personality (FAPI voice). All three converge on the same execution priority: **the village's visible reaction to sim state is critical-path, not polish.**

This is the resolution to Fork 3 below. Walking the character is flavor. Village-as-living-world is the hook.

## Where we are

| Dimension | % | Top fact |
|---|---|---|
| Mechanics | ~70% | Core loop + 2 prestige layers + automation + signal archive + conditions all implemented and tested |
| Content | ~35% | 4 buildings, 6 routes, 5 projects, 3 primers, 3 seals, 8 archive records, 4 conditions |
| Polish | ~55% | Settings, reduced motion, save export/import, local achievements, offline catch-up reports, error recovery, and in-game reset confirmations exist; audio, full tutorial, and final asset pass remain |
| Steam plumbing | ~40% | Electron shell exists, now defaults to a normal Steam game window, with desktop saves, App ID config, achievement IPC, achievement manifest export, rich presence IPC, packaging, and navigation guards; Steam Cloud, depot setup, real app registration, and store assets remain external |

Architectural strengths: sim authoritative, balance simulator, save migration ladder v1→v16, walking layer audited and called honestly, 17 test files. **The foundation does not need rewrites.** Don't let yourself rebuild it.

Architectural risk: plain JS numbers. No BigNumber. Late-game cannot scale exponentially. This is one of the forks below.

## The forks (all resolved)

These four decisions cascaded into everything else. All resolved before Phase 1 opened.

**1. BigNumber: NO (finite-cap commitment) — RESOLVED 2026-05-04.**
- See `docs/research/FORK_RESOLUTION_BIGNUMBER.md`. Rainline Commons commits to finite-cap for Steam EA. The cozy-idle lane sells comprehension over numerical escalation. Slice 0.9 is the finite-cap commitment slice (centralized formatting, safe caps, overflow tests). BigNumber remains a post-EA contingency only if player behavior demands it.

**2. Mobile: post-EA — RESOLVED 2026-05-04.**
- Capacitor wrap planned for after Steam EA stabilizes. Don't fork attention now. Every Phase 1 slice should avoid making mobile impossible.

**3. Walking layer: optional flavor — RESOLVED 2026-05-04.**
- The design north stars (Cell to Singularity, NGU, FAPI) are all non-walkable. Immersion comes from the *world reacting*, not from traversing it. **Village-as-living-world → critical hook.** Every sim state change must produce a visible village change. Walking the character is optional flavor. Visual asset pipeline is critical-path, not polish.

**4. Audience target: cozy-first presentation, drop-driven depth retention — RESOLVED 2026-05-04, REFRAMED 2026-05-07.**
- Cozy-idle audience anchors EA pricing ($7.99) and review tone. Cozy-first presentation is the lead promise; probabilistic Drops + Companion Collection drive depth retention inside the cozy shell. Locked palette, Miri voice, and visual reactivity all point here.
- **Finite-cap clause (2026-05-07).** Drops + Companions caps ladder into the existing finite-cap system — per-item +8% / channel +20% / set bonus +6% / set total +12% / per-companion +3% / display total +9% / codex completion +8%; aggregate theoretical ceiling ~+49%. BigNumber remains rejected. See [`workstreams/FINITE_CAP_CEILING_0.9.md`](workstreams/FINITE_CAP_CEILING_0.9.md).
- **Phase 1 path (2026-05-07).** Exactly two new first-class families approved for EA: Expedition Drops + Companion Collection. After they land, content density resumes via multiplication of routes, projects, primers, seals, archive records, conditions, drop tables, and companion rosters. **No additional first-class systems enter EA** — no challenge ladder, no research tree, no crew management, no third family without re-opening the hybrid lock.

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

**Phase 4 - Steam plumbing (~Apr-May 2027, overlaps Phase 3)**
**Electron** for distribution (Tauri rejected 2026-05-05 - transparent macOS windows require `macOSPrivateApi` which blocks Mac App Store; see `docs/research/DESKTOP_HITTEST_RESEARCH_2026_05.md`). Steamworks SDK, Cloud saves, achievement sync, depots, release branch, production App ID, press kit packaging, and demo build (~2 hours). **Windows-first EA.** Store-page readiness now starts in P0, not Phase 4; see `docs/STEAM_PAGE_READINESS_P0.md`.

**Demoted to post-EA (2026-05-06 hybrid pivot):** native node addon for per-region click-through (slice 0.12) and the companion-dock shell. These were locked as EA-critical under the 2026-05-05 companion-lane decision; the hybrid pivot reclassifies them as the post-EA path that lights up companion mode as a secondary feature. Electron itself stays in scope for full-screen Windows distribution. macOS still deferred to post-EA bridge for the same reasons (no doc-proven public-API equivalent to Win32 region shaping). Roughly 2.0–3.5 weeks reclaimed from the EA critical path; see `docs/PHASE_1_PLAN.md` for slice-level reallocation.

**Store page reframe (2026-05-06):** first screenshot is the living village, second is expedition route choice, third is a project completing into a visible village change, fourth is prestige/world-memory. No bottom-of-screen coexistence promise on the capsule or first-fold copy.

**Phase 5 - Marketing (rolling, start now / May 2026)**
Steam page readiness, capsule direction, screenshot capture, trailer beat planning, public devlogs, creator cold reactions, and wishlist accumulation start now. October 2026 is quiet wishlist seeding, not page creation. r/incremental_games biweekly devlogs, Twitter or Mastodon, Steam wishlist accumulation, and optional dev YouTube remain useful channels.

**Phase 6 - Demo + Next Fest (June 2027 primary)**
June 2027 Steam Next Fest is the primary launch-funnel anchor. February 2027 is demo rehearsal / beta, and October 2026 is wishlist seeding. Demo published 7 days. EA launch 4-8 weeks after June 2027 Next Fest only if page/demo traction clears gates. Pricing: **$7.99 EA**, planned bump to $9.99-12.99 at 1.0.

**Phase 7 — Mobile (post-EA)**
Capacitor wrap if walking layer was kept light. Phaser on mobile is workable. Mobile lifts cozy idles disproportionately.

## Tooling reality (solo dev ≠ pure solo)

User has Claude Max + GPT Pro + Google AI Ultra. Output ceiling is closer to a small studio than traditional solo. The plan should assume parallel work streams across:

- **Code:** Codex for slice implementation, Claude Code for review/audit, multiple parallel sessions
- **Visual assets:** GPT-Image-2 for transparent sprites/icons and precise stills; Nano Banana 2 / Gemini 3.1 Flash Image for atmospheric routes, hub planes, maps, and source-aware edits; Nano Banana Pro reserved for Steam capsule or marquee hero failures; Claude/GPT for prompt direction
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
- Phase P0 page readiness and marketing start: **May 2026**
- Quiet wishlist seeding: **October 2026**
- Demo rehearsal / beta: **February 2027**
- Phase 4 Steam plumbing: **Q2 2027**
- Primary Next Fest: **June 2027**
- EA launch: **4-8 weeks after June 2027 Next Fest if gates clear**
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

## First concrete move (2026-05-06)

Forks are locked. Slices 0.3A → 0.6.x are landed. Painted-hub-pivot work is on `main`. The current concrete move is **Slice 0.13 — Ascension Spine** (see `docs/slices/SLICE_0_13_ASCENSION_SPINE.md`), executed via Codex `/goal` as a bundled implementation run. This slice covers save schema v17→v18, PhaserVillage full-screen mode flip, diegetic atlas object, atlas panel UI, and player-pick first-route carryover.

Sibling deliverables track in parallel: the Greenline postcard illustration runs through the Imagen / GPT 5.5 Pro Extended visual pipeline; Miri's atlas-reveal dialogue runs through a Claude prompt. Neither blocks the Codex slice — the atlas panel ships with a fallback rectangle for the illustration and a neutral one-liner for Miri. When sibling deliverables drop, they replace the fallback at known asset paths; the panel renders correctly in either state.

## Open follow-ups (lower priority)

- Composer/SFX brief — when audio enters Phase 3
- Steam capsule final asset acceptance - after P0 capsule directions are tested
- Press kit template — after the P0 page packet and first capsule/capture tests stabilize
- Mobile technical prototype — when EA is ~3 months out
