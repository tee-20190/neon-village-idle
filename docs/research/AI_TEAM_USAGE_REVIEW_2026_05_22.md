# AI Team Usage Review - 2026-05-22

Status: reviewed operating recommendation after the combined What Turns Above
prototype became the official baseline.

This note logs the GPT 5.5 Pro Extended consultation on model/team usage and
Codex's repo-truth review of those recommendations. It intentionally records
capabilities and roles, not private account costs.

## Context

GPT 5.5 Pro Extended verified `main` at `76b3e76` (`Record combined prototype
as official game state`) and judged the current combined prototype as
meaningfully improved versus the older B4b/command-console/walking-hub churn,
with the caveat that it is now a coherent prototype rather than a proven
long-run idle game.

Codex then checked the concrete claims against the local source. The concrete
pre-playtest cleanup findings were valid:

- internal prototype credit was visible on the title screen;
- topbar hard reset had no confirmation;
- Charge and Light panel copy contradicted mechanics;
- Workshop/rigs unlock early through starter rigs;
- Projects are duplicated between Routes and Workshop;
- Auto-Loadout is surfaced after a perk but does not have tick-loop behavior.

Codex applied the no-regret invalid-signal fixes immediately, then completed the
narrow first-cycle cleanup for Workshop timing, duplicate Projects ownership,
and Auto-Loadout truthfulness.

## Recommended Model Roles

### GPT 5.5 Pro Extended

Use for adversarial product judgment, idle-loop critique, roadmap triage, market
or genre research synthesis, and ranking the next slice after Codex or a human
playtest produces evidence.

Good questions for GPT:

- Does the first cycle create a real desire to continue?
- Which playtest failure matters most?
- Is this patch improving comprehension, or just adding UI?
- Is the next proposed slice justified by current player evidence?

Do not use GPT as implementation authority, final runtime truth, or a substitute
for a human playtest. GPT's repo connector reads `main`; if the relevant work is
local or on a branch, merge/push it or provide the diff/context explicitly.

### Claude 5x Max / Claude Code

Use for skeptical code/spec review, stale assumption hunting, architecture risk,
fake-system detection, duplicated state, and checking whether UI claims are
backed by simulation behavior.

Good Claude review targets:

- first-cycle cleanup patches;
- hiding or reframing early Workshop/rig exposure;
- removing duplicate Projects surfaces;
- implementing or hiding Auto-Loadout;
- validating that panel copy matches mechanics.

Do not use Claude for another large roadmap or broad "complete game" spec until
first-cycle playtest evidence exists.

### Gemini 3.5 Flash / Antigravity 2.0

Use as a fast scout for repo-grounded research drafts, browser-surface QA,
first-click/friction scans, screenshot-level readability checks, mobile cramped
layout checks, and visual prompt drafting after a specific asset need is proven.

Good Gemini/Antigravity prompts:

- Where would a new player click first?
- Which labels are confusing?
- What looks tappable but is not?
- What looks important but has no payoff?
- Where does the current mobile surface feel cramped?

Do not use Gemini/Antigravity as final judge of balance, code correctness,
architecture, or long-term progression.

### Codex

Codex owns repo truth, local edits, tests, builds, browser proof, visual QA,
telemetry, source-of-truth docs, and final adjudication of model output against
current evidence.

Codex should keep working in small evidence-driven patches, especially:

- removing invalid playtest signal;
- proving local behavior in browser;
- instrumenting first-cycle events;
- implementing only the fixes surfaced by playtest;
- updating source-of-truth docs when gates or behavior change.

Codex should not expand B5, add new systems, commission broad art waves, or stop
at green tests when the player-facing question is still unproven.

## Near-Term Cadence

Week 1:

- freeze feature scope;
- remove obvious invalid-signal issues;
- run local proof;
- perform an owner first-cycle playthrough or human first-cycle playtest.

Week 2:

- implement only the sharpest comprehension, balance, readability, and UX fixes;
- have Claude review the patch for stale assumptions and fake systems;
- have GPT judge whether the patch improves the game loop rather than adding
  surface area.

Week 3:

- rerun the first-cycle playtest;
- only if comprehension and pacing improve, decide whether to prepare a
  live-link gate or one narrow next-system proof.

## Scope Discipline

Do not build B5-style deeper rig/loadout systems next unless first-cycle evidence
supports it.

Do not add Lore resources, challenges, automation scripting, Decimal migration,
another prestige layer, route tier, station, broad art wave, audio, backend,
cloud saves, accounts, Steam plumbing, multiplayer, market simulation, NPC
systems, relationship systems, or combat before the first-cycle baseline is
proven.

Do not revive the walking-hub or command-console shell debate. The current
baseline is `src/reimagined/`; older surfaces are historical reference unless
explicitly reopened.

## Current Follow-Up Queue

1. Run an owner first-cycle playthrough from fresh save and record timestamps for
   the first crank, hire, refinery enable, route unlock, route dispatch, route
   return, project, loadout/rig interaction, Charge comprehension, and Ascend
   readiness.
2. After that evidence exists, ask GPT to rank the next fix and Claude to review
   the chosen patch/spec for scope creep.
