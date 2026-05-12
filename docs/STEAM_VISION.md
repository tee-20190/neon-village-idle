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
| Content | ~65% | Lower-bound EA counts are now present in source: 4 buildings, 16 routes, 15 projects, 11 primers, 9 seals, 24 archive records, 12 conditions, 24 drops / 6 sets, and 12 companions; content approval and human validation remain open |
| Polish | ~60% | Settings, reduced motion, save export/import, local achievements, offline catch-up reports, error recovery, in-game reset confirmations, visual QA, and several flagship visual lifts exist; audio reveal cues, Commons rasters, playtest proof, and final asset approval remain |
| Steam plumbing | ~40% | Electron shell exists, now defaults to a normal Steam game window, with desktop saves, App ID config, achievement IPC, achievement manifest export, rich presence IPC, packaging, and navigation guards; Steam Cloud, depot setup, real app registration, and store assets remain external |

Architectural strengths: sim authoritative, balance simulator, save migration ladder v1→v22, walking layer audited and called honestly, and 88 source test files. **The foundation does not need rewrites.** Don't let yourself rebuild it.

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

**Current EA gate (refreshed 2026-05-12)**
The repo has moved past the original foundation plan and the first content-density targets. The next gate is not another broad system or art wave; it is product proof:

1. Reconcile stale docs against current `main`.
2. Build a 15/60/120-minute first-session playtest packet with telemetry.
3. Prove Commons Plaza v2 and the walkable hub improve player understanding and desire to continue.
4. Run Steamworks/store/desktop packaging work against real platform inputs.
5. Use playtest findings to decide whether `production.ts`, hub-zone mechanics, audio reveal cues, or Commons rasters are the next bottleneck.

| System | Current source count | EA target status |
|---|---:|---|
| Routes | 16 | Lower-bound target met |
| Buildings | 4 | Still compact by design |
| Projects | 15 | Lower-bound target met |
| Memory Primers | 11 | Lower-bound target met |
| Watershed seals | 9 | Lower-bound target met |
| Signal Archive records | 24 | Lower-bound target met |
| Rainline Conditions | 12 | Lower-bound target met |
| Drops / sets | 24 / 6 | Hybrid roster present; tuning needs playtest proof |
| Companions | 12 | Hybrid roster present; visual identity still placeholder-light |

**Post-EA / conditional work**
BigNumber remains rejected for EA. Production Steamworks setup, depot/release branch work, Steam Cloud decisions, store assets, and hardware/package QA remain platform/manual work. Additional world zones, new systems, mobile, and companion dock stay post-EA unless player evidence reopens them.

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

As of 2026-05-12, the code-side foundation and first content-density targets are ahead of the original dated phase plan. The schedule is now evidence-gated rather than calendar-gated:

- First-session playtest packet plus telemetry: **next Codex slice**
- Commons raster plane intake and human art verdict: **after generated planes exist**
- Steam page, capsule, and screenshot packet: **after Commons/playtest gate**
- Desktop packaging and Steamworks real-App-ID smoke: **when Steamworks account/depot inputs exist**
- EA launch: **only after playtest, store, packaging, content approval, and platform gates clear**
- 1.0 and mobile: **post-EA**

If coherence discipline slips (AI-generated assets without curation, dialogue lines that don't match Miri's voice, audio that doesn't fit the rainline aesthetic) the timeline doesn't actually move — Steam reviewers see slop and reviews tank. The eval framework is what keeps the compressed timeline real.

## Top risks

1. **Unvalidated first-session loop.** Green tests and balance sims do not prove that players understand route returns, collection equips, village change, or why they should come back.
2. **Walking hub as decoration.** Each zone needs a resource-decision answer before more zone art is commissioned.
3. **Commons not storeproof yet.** The flagship Commons raster planes still need intake, QA, and human screenshot verdict.
4. **Audio/reveal mismatch.** Reveal cues should wait until the thing they celebrate has a proved mechanical or emotional role.
5. **Platform/store work outside code.** Steamworks setup, depot/release branch work, store assets, package QA, and content approval remain manual gates.
6. **Identity drift.** Cozy idle is narrow but real. Do not turn playtest feedback into broad new systems before fixing the proven bottleneck.
7. **Solo burnout.** Real risk on long timelines. Use gates to kill fake work early.

## Pricing logic

Cozy idle market punishes overpricing. Comp range:
- Cookie Clicker: $5
- Antimatter Dimensions: $5
- Idle Slayer: low single-digit
- Stacklands: $5
- Melvor Idle: $10 + paid DLCs
- NGU Idle: free with DLC

For a cozy idle with strong art direction and ~10-15 hours of EA content: **$7.99 EA**, **$9.99-12.99 1.0**, paid expansion DLCs at $4.99-7.99 if the long arc holds.

## First concrete move (2026-05-12)

Ship the EA playtest-gate packet before commissioning more hub-zone art. The packet should add dev-only telemetry export, effective-percent collection UI honesty, a 15/60/120-minute first-session test script, and a hub-zone mechanical-answer audit. Commons raster generation may continue externally from the locked brief, but further zone art waits for the Commons/playtest verdict.

## Open follow-ups (lower priority)

- Reveal-cue SFX brief after collection/reveal surfaces pass playtest.
- Steam capsule final asset acceptance after Commons/storeproof screenshots pass.
- Press kit template after the store packet and first capsule/capture tests stabilize.
- Mobile technical prototype after EA stabilizes.
