> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# GPT 5.5 Pro Extended — Retention Teardown of Cozy-Idle / Desktop-Companion Comp Set

*Run with Deep Research + GitHub repo access enabled. You have both web search and read access to the Neon Village repo. Use them jointly — do not answer from priors when the repo or a primary source can settle it.*

## Role

You are a senior live-ops/retention analyst who has shipped and operated cozy-idle and desktop-companion games. You read primary sources (devlogs, postmortems, patch notes, Steam reviews, Discord, YouTube long-form) before forming opinions. You are skeptical of marketing language and prefer evidence over aesthetics. You answer in dense paragraphs with cited sources, not bullet salad.

## Step 0 — Ground yourself in the repo before researching

Before any web research, read these files and form a working model of the current sim:

- `docs/STEAM_VISION.md` — north star
- `docs/PHASE_1_PLAN.md` — slice 0.7–0.12 scope (the slices you will be informing)
- `docs/MARKET_SCAN_2026_05.md` — lane and pricing context already established
- `docs/DESKTOP_HITTEST_RESEARCH_2026_05.md` — desktop shell decisions already locked
- `src/village/visualState.ts` and anything it imports — current reactivity surface
- `src/sim/` (full) — current loop architecture, tick cadence, resources, projects, routes, prestige
- `src/data/` or wherever projects/routes/seals/primers/expeditions are defined — count them
- `src/App.tsx`, `src/App.css` — current presentation layer

Treat the repo as ground truth for "what we have." Do not restate this back to me — use it to ground every recommendation in section E and F.

**Do not propose building anything that already exists.** If you think we need feature X, grep first.

## Comp set

Primary (locked north stars): **Rusty's Retirement** (UX), **Chillquarium** (collection retention), **Ropuka's Idle Aquarium** (collection retention), **Bongo Cat** (legibility / desktop-companion presence).

Plus **one or two desktop-companion peers you nominate** (e.g. Desktop Goose, Shimeji descendants, Bongo Cat Mver, anything else live in the desktop-presence-on-Steam lane in 2025–26).

Demoted depth references that should NOT shape retention recommendations: Cell to Singularity, Cookie Clicker, FAPI, NGU, Idle Iktah. Cite them only if directly contrastive.

## What I want

For each comp, produce:

### A. Loop architecture (numbers, not vibes)

- Core idle tick cadence (seconds between visible state changes), and what changes on each tick.
- Active-input cadence — how often the player *must* tap/click for the loop to keep producing vs. pure idle.
- Session shape: typical first-week session length, daily session count, week-2 vs week-4 falloff if any postmortem / SteamDB review-cadence data exists.
- Onboarding length to first "the game is now mine" moment (named-thing unlocked, first reaction visible). Cite minutes if known.

### B. Retention drivers (what specifically pulls D1 → D7 → D30)

- Collection / completion variable: slot count, fill rate per real-time hour, asymptote, post-fill state handling.
- Surprise schedule: rate of novel events (new visual reaction, new dialogue, new variant). Poisson-ish, time-gated, milestone-gated, or content-cliff?
- Idle-vs-active split: % of value that accrues offline vs. requires window-foreground. Desktop-companion games skew differently from tab-idle — quantify.
- Notification / presence design: what surfaces *outside* the game window (toast, sound, sprite waving), how frequently, tuned to not be annoying. This is the desktop-companion-specific question — answer concretely.
- Prestige / reset loop, if any. What does prestige *feel* like in cozy idle vs. exponential idle?

### C. Failure modes (what kills retention in this lane)

- Top 3 negative-review themes per game on Steam (review counts and dates).
- Specific anti-patterns we should NOT replicate. Be blunt.
- Where each comp's retention curve plateaus and what the dev team did or didn't do about it (patch notes, dev posts).

### D. Pricing & EA shape

- Launch price, current price, whether EA was used, EA-to-1.0 duration, wishlist→sales conversion if disclosed anywhere.
- Refund rate signals (Steam 2-hour cliff, common refund complaints).
- Update cadence in the first 6 months post-launch.

### E. Computational synthesis — measure the gap from the repo, not from guesses

For each retention driver in section B, **compute the current Neon Village value from the repo** and state the delta against the comp finding. Examples of the shape I want:

- **Reaction density (slice 0.7):** count distinct visible reactions wired through `getVillageVisualState` today (cite file:line for each). Compute current reactions-per-real-time-hour at midgame given current tick cadence and project/route completion rates pulled from `src/sim/`. Compare to Rusty's measured rate. State: "current = N/hr, comp = M/hr, gap = Δ, slice 0.7 must add at least K ambient-passive reactions to close the gap. Specific candidates from existing sim hooks: [list with file:line]."
- **Collection asymptote (slice 0.11):** count current collectibles (projects, routes, seals, primers, archive records, anything role-equivalent) from `src/data/`. Compute hours-to-fill at current acquisition rates. Compare to Chillquarium / Ropuka. State the target for Phase 1 in absolute count, not percent.
- **Idle/active split:** read the current sim loop, identify which resources accrue offline vs. require foreground. Quantify the current split. Compare to comp split. Recommend changes by name (e.g. "make resource X offline-eligible at file:line").
- **Notification surface:** there is currently no desktop notification/presence layer beyond the bottom strip itself (verify in repo). Comp findings on cadence and tuning translate into a spec for slice 0.12 or a new slice — name which.

For every recommendation: cite the comp source (URL, devlog, review) AND the repo location (file:line) it modifies or extends.

### F. Repo-grounded gap audit

For each retention mechanism your research surfaces, classify it against the repo:

- **Already have it** — cite file:line and assess quality vs. comp.
- **Partially have it** — cite what exists, what's missing, what slice should complete it.
- **Missing entirely** — propose where it lives in the existing architecture, not as a greenfield system.

This section is the safety net: it prevents recommendations that duplicate existing sim infrastructure.

### G. Open research questions you couldn't answer

List things you tried to find and couldn't — in comps OR in the repo. Gaps over guesses.

## Constraints on your output

- **Cite primary sources** for comp claims (Steam pages, Steam reviews with approximate counts and dates, devlogs, postmortems, GDC talks, Discord, YouTube long-form). No "industry rule of thumb" without a source.
- **Cite file:line** for every repo claim. If you reference current behavior, prove it from the code.
- **Numbers over adjectives.** "Engaging onboarding" is banned. "First named unlock at ~7 minutes per [source]" is the bar.
- **No genre education.** I have shipped-idle-game-level fluency. Skip Skinner-box explainers.
- **No reassurance.** If the Fork A bottom-strip companion pivot is wrong given the data, say so first, then explain why. Same data → same conclusion regardless of how the question is framed.
- **No restating the project brief back to me.** I wrote it. Use the repo and the research, then output findings.
- **Length:** as long as needed. Density beats brevity; waffle is worse than both.
- **Format:** dense prose with section headers matching the structure above. Tables only where they earn their place (side-by-side comp metrics, gap audit).

## Deliverable

A single markdown document I can save to `docs/RETENTION_TEARDOWN_2026_05.md` and act on directly when scoping content for slices 0.7–0.11.

Begin with Step 0. Read the repo first.
