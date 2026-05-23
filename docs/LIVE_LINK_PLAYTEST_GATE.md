# Live-Link Playtest Gate

Status: locked first external validation milestone.

## Purpose

Do not treat live-link playtesting as today's development task. Treat it as the first public validation gate after the opening route loop is coherent enough that strangers can judge the game instead of the scaffolding.

This gate exists to prevent premature Reddit, Steam, or broad public-demo pushes while still giving product development a concrete target.

## Verdict

The project is too early for broad public playtesting or a top-level community post.

It is not too early to aim for a narrow Feedback-Friday-safe live-link build once the current What Turns Above first-cycle route loop is stable, public, and directly playable in a browser.

## Target Surface

The first public test should validate one concrete player question:

> Does the first route dispatch and return create understandable idle-game agency, or does it feel like arbitrary flavor before the game starts?

The test is not a whole-game demo, not a launch beat, not a wishlist push, and not a general survey about what incremental players want.

## Success Criteria

The live-link build is Feedback-Friday-safe only when all of these are true:

- A public browser link opens directly with no login.
- A fresh run works from an empty save.
- The first 5-10 minutes contain a coherent idle loop, not just UI scaffolding.
- The player enters The Works, understands the Hand Crank bootstrap, and reaches jobs/refinery without external explanation.
- Route dispatch and return produce visible resource, gear, rig, or route-proof change.
- The next action after return is obvious from in-game state.
- At least one unlock, near-unlock, or spend target is visible after the first return.
- No half-introduced systems appear in the posted path.
- Workbench, loadout, automation, and Ascend surfaces do not overpromise behavior beyond the current sim.
- The public build matches the post copy exactly.
- Known test failures are either fixed or demonstrably outside the posted path.

## Development Target

Aim current product development at this first-session vertical slice:

1. Enter The Works from a fresh save.
2. Hand Crank bootstrap into fixer jobs and refinery.
3. First affordable route dispatch.
4. Route timer and active state.
5. Return reward with visible payoff.
6. Spend reward on a first visible upgrade, gear, rig, or project.
7. Clear "now you are idling/progressing" state and next-cycle preview.

## Current Local Evidence - 2026-05-22

The official current game is the reimagined What Turns Above runtime at
`http://127.0.0.1:5173/`. The older command-console path is historical
reference and is not the live-link target unless explicitly reopened.

- `docs/research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md` defines the immediate high-volume Antigravity / Gemini 3.5 Flash surrogate batch protocol.
- `docs/research/FIRST_CYCLE_OVERHAUL_2026_05_22.md` records the current first-cycle proof pass plus surrogate and human playtest scripts.
- `scripts/first-cycle-proof.ts` measures first hire, refinery, route afford/dispatch/return, first project, Light, Charge, Major Expedition, and cycle-2 route return across idle-leaning, moderate-active, and spam-active profiles.
- Recorded local proof says `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, and `npm.cmd run visual:qa:reimagined` passed for the current reimagined baseline.
- Fresh consolidation proof on 2026-05-22: `npm.cmd run first-cycle:proof` passed across idle-leaning, moderate-active, and spam-active profiles with no missing milestones.
- Fresh Route Loop repair proof on 2026-05-23: `npm.cmd run first-cycle:proof`
  passed across idle-leaning, moderate-active, and spam-active profiles with no
  missing milestones; active profiles now reach Major Expedition before the
  idle-leaning profile instead of being trapped by default Sump Dive looping and
  Max Rate refinery Power starvation.
- The remaining product risk is not missing simulator proof; it is blind-play evidence, especially active-vs-idle prestige feel, mobile Ascend readability, route-return payoff visibility, and whether Workbench/automation surfaces arrive too early.

Remaining blockers before Feedback Friday: repeated valid Antigravity / Gemini 3.5 Flash surrogate first-cycle batches against the current reimagined build, any focused first-cycle cleanup those batches expose and Codex verifies, a deployed public no-login link, and a clean fresh-profile deployed-link smoke. Real human evidence remains stronger when available.

## Posting Rule

When this gate is green, use Feedback Friday first. Do not make a top-level `r/incremental_games` post for this version.

Do not call it a demo unless the playable build demonstrates the loop beyond the first route return. Use "small early slice" or "early browser prototype" instead.

## Verification Before Posting

- Verify the deployed public link, not just localhost.
- Use a fresh browser profile or cleared local storage.
- Confirm the crank, jobs/refinery, route dispatch, timer, return payoff, first spend target, and next-cycle preview match the post.
- Confirm no unsupported or too-early surfaces distract from the first-session question.
- Re-check current subreddit rules and Feedback Friday instructions before posting.
- Confirm no self-content was posted there in the prior 30 days.

## Related Docs

- `docs/research/FIRST_CYCLE_OVERHAUL_2026_05_22.md`
- `docs/research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md`
- `docs/COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`
