# Antigravity First-Cycle Surrogate Protocol - 2026-05-22

Status: live pre-human friction gate.

## Purpose

Use the user's high-volume Antigravity / Gemini 3.5 Flash access as a repeated
blind-player friction scout for the current What Turns Above first cycle.

This is not a claim that Gemini is a human. It is a cheap way to run many
browser-first playthroughs, find recurring comprehension failures, and patch the
sharpest blockers before spending scarce real human attention.

## Evidence Boundary

Valid surrogate evidence must be browser-first and fresh-save.

A run is `NOT ADJUDICABLE` if it lacks any of these:

- Fresh browser profile, cleared storage, or explicit new-save proof.
- The exact URL and commit or branch under test.
- Viewport size and device mode.
- Monotonic timestamps for the required first-cycle milestones.
- Screenshots or clear browser observations for the blocker being claimed.
- Confirmation that docs, source files, proof scripts, and prior audit notes were
  not read before the blind playthrough.
- Console error notes, even if there were no errors.

Surrogate findings are input until Codex verifies them against the current repo,
runtime, tests, and browser evidence.

## Batch Shape

Run Antigravity in three independent lanes per batch:

1. Blind novice, desktop viewport, no idle-game expertise assumed.
2. Impatient clicker, mobile viewport, tries obvious buttons and spam-clicking.
3. Optimizer-leaning idle player, tablet or desktop viewport, tries to reason
   about costs, payoffs, and prestige.

Each lane starts from a fresh save at the current reimagined runtime:

```text
http://127.0.0.1:5173/
```

If using a deployed URL later, use that public URL instead and record it exactly.

Store artifacts under:

```text
playtest-artifacts/antigravity-first-cycle-YYYY-MM-DD/run-XX/
```

## Patch Threshold

Patch immediately when a P0 blocker is browser-evidenced:

- Cannot enter The Works.
- Cannot identify the first action within 15 seconds.
- Cannot dispatch or understand the first route.
- Cannot recover from an error or broken layout.

Patch a P1 blocker when it repeats in at least two valid runs, or when one run
has strong screenshot evidence:

- Route return payoff is missed.
- Player misunderstands project, gear, or rig payoff.
- Major Expedition kept/reset/cycle-2 contract is misunderstood.
- Cycle 2 does not read as faster or more capable.
- Workbench, loadout, automation, or Ascend appears too early or overpromised.

Do not patch P2/P3 taste notes from a single surrogate run. Aggregate them until
there is a repeated pattern or a human/owner judgment.

## Clean-Enough Rule

The surrogate gate is clean enough for the next Codex decision when:

- Three valid runs in a row produce no P0 blockers.
- No P1 blocker repeats across the latest three valid runs.
- The first route dispatch and return are understood in every latest valid run.
- Any remaining issues are ranked P2/P3 and can be deferred without expanding
  scope.

This does not replace real human validation. It means the obvious friction has
been reduced enough that a human playtest is less likely to waste time on known
fixable problems.

## Antigravity Prompt

Use this as the starting prompt for each lane:

```text
You are acting as a blind first-time player for What Turns Above.

Do not read the repo, docs, source files, scripts, prior audits, or test output
before the playthrough. Use only the browser surface until the run is over.

Target:
- Open the current game at http://127.0.0.1:5173/
- Start from a fresh save. Clear local storage or use a fresh browser profile.
- Play naturally until the first Major Expedition and the first two minutes of
  cycle 2, or until you hit a blocker where you are stuck for more than 10
  seconds on what to do next.

Persona for this run:
[blind novice desktop / impatient clicker mobile / optimizer idle player]

Record timestamps for:
- Entered The Works.
- First crank.
- First extra fixer hired.
- Refinery enabled.
- Scrap to Power enabled.
- First route affordable.
- First route dispatched.
- First route returned.
- First project built.
- First Light.
- First Charge.
- Major Expedition ready.
- First Major Expedition completed.
- First two minutes of cycle 2.

For each confusion point, record:
- Exact screen or panel.
- What you expected.
- What you clicked or tried.
- What text or visual cue misled you.
- Whether you recovered without outside help.
- Screenshot or browser-observable evidence.

Do not invent telemetry. If you did not observe something, say not observed.

Output exactly:

VALIDITY:
- Fresh save proof:
- URL:
- Commit or branch, if visible:
- Viewport:
- Browser:
- Docs/source read before playthrough: yes/no
- Console errors:
- Verdict: VALID or NOT_ADJUDICABLE

TIMELINE:
| Milestone | Timestamp | Evidence |

BLOCKERS:
| Priority | Screen | Evidence | Player interpretation | Suggested smallest fix |

COMPREHENSION:
- First action:
- Jobs/refinery:
- Route dispatch:
- Route return payoff:
- Project/gear/rig payoff:
- Light/Charge:
- Major Expedition kept/reset/cycle-2:
- Cycle 2 difference:

FINAL VERDICT:
- SURROGATE_CLEAN, READY_FOR_CODEX_TRIAGE, or NOT_ADJUDICABLE
- Top 3 fixes only
```

## Codex Triage After Each Batch

Codex should:

1. Read only the batch artifacts and current repo truth.
2. Downgrade incomplete runs to `NOT ADJUDICABLE`.
3. Group findings by repeated blocker, not by model confidence.
4. Verify each proposed blocker in source or browser before patching.
5. Patch only the smallest first-cycle blocker.
6. Run the narrowest relevant tests, then `npm.cmd run build`; use
   `visual:qa:reimagined` for visual/layout changes.
7. Update this protocol or the current gate docs only when the gate changes.

## Out Of Scope

- No combat, boss layer, lore resource, BigNumber migration, backend, Steam,
  world map, NPC system, art wave, or command-console revival.
- No new system just because a surrogate asks for one.
- No accepting an Antigravity summary as shipped truth without Codex
  verification.
