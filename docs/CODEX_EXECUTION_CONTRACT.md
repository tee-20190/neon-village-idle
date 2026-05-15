# Codex Execution Contract

Status: live project operating contract, promoted 2026-05-13.

Purpose: make Codex the gatekeeper of proof for Neon Village work. This file turns the agent workflow research and repeated `/goal` lessons into mandatory project behavior.

## Highest-Leverage Defaults

Future Codex sessions should treat these as the most important operating habits in the project, not optional enhancements:

1. Start from repo truth before planning or editing.
2. Consolidate dirty work before opening new scope.
3. Rank repo-doable gaps and take the highest-leverage local fix first.
4. Use iteration floors for unattended `/goal` work so one green patch does not end a multi-hour run.
5. Prove meaningful UI work in a browser.
6. Prove visual/layout work with `npm.cmd run visual:qa` plus screenshot/report review.
7. Prove public playtest gates on the deployed link, not only localhost.
8. Use current-doc tools, GitHub/Vercel surfaces, subagents, and automations when they materially improve proof, review, or follow-through.
9. Treat external-model output as input until current repo evidence verifies it.

## Non-Negotiable Start

Every serious implementation, audit, or `/goal` run starts from repo truth:

1. Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, this file, and `docs/INDEX.md`.
2. Run `git status --short --branch`.
3. Classify dirty files before editing:
   - task-owned files;
   - unrelated user or prior-agent work to preserve;
   - generated artifacts that should stay ignored or unstaged;
   - conflicts that affect the current task.
4. Identify the active gate from `docs/INDEX.md` and any linked gate doc.
5. Rank repo-doable gaps before planning. Prefer the highest-leverage local fix over new scope, polish, or broad brainstorming.

If the tree is dirty, consolidation comes first. Work with existing changes, preserve unrelated edits, and stage only intended paths.

## Iteration Contract

For ordinary work:

1. Choose one narrow, player-meaningful target.
2. Implement the smallest complete vertical slice that satisfies the target.
3. Run the narrowest relevant proof.
4. Update source-of-truth docs when behavior, gates, or status changed.
5. Reassess repo truth once before stopping.

For unattended `/goal` work:

1. Require an explicit minimum iteration floor, normally at least 3 verified passes unless only external/manual blockers remain.
2. After each completed pass or verified commit, refresh `git status`, `docs/INDEX.md`, and the active gate docs.
3. Re-rank remaining repo-doable gaps and continue to the next highest-leverage local gap.
4. If local work is exhausted, produce a tight handoff that names the external/manual blocker and the next exact user action.

Do not stop after one green patch unless the prompt explicitly asks for one patch or all remaining work is blocked outside the repo.

## Verification Ladder

Use the smallest credible proof path, but do not under-prove player-facing work.

| Work type | Required proof |
|---|---|
| Sim/core progression | Targeted Vitest, then `npm.cmd run test` when shared behavior is touched. Use `npm.cmd run balance:sim` for balance, cap, idle, prestige, route, drop, companion, or economy changes. |
| UI/React/Phaser surfaces | Targeted tests when available, `npm.cmd run build`, and browser proof at `http://127.0.0.1:5173/` or a strict alternate local URL. |
| Visual/layout changes | `npm.cmd run visual:qa`, then manual inspection of `test-results/visual-qa/latest/summary.md` and `test-results/visual-qa/latest/screenshot-grid.png` or the individual screenshots. A green run is the floor, not the taste verdict. |
| Live-link/public testing gates | Localhost proof is insufficient. Use Vercel deployment/build-log/deployment-inspection tools when available, then smoke the deployed public URL. |
| Branch, PR, or review workflows | Use GitHub tooling for PR comments, review threads, CI status, and review loops when a PR materially improves isolation or risk control. Default `main` still applies for GPT repo visibility unless a short-lived branch is justified. |
| Docs-only operating-rule changes | Run `git diff --check` at minimum. Broader code tests are not required unless behavior changed. |

For every serious task, end with a report covering files changed, commands run, tests passed or failed, behavior implemented, known risks, and the next step.

## Tooling Rules

- Browser proof is mandatory for meaningful UI work. Prefer the Codex in-app browser path described in `AGENTS.md`; fall back to terminal Playwright only when that path is unavailable or inadequate.
- `visual:qa` is a real gate after visual or layout changes. Treat red harness output as a repair backlog, not optional noise.
- Use Vercel capabilities for deployment, build logs, deployment inspection, and live-link smoke checks when the live-link gate or public proof is in scope.
- Use GitHub capabilities for PR comments, review threads, CI, and PR-based review when risk or tooling justifies a branch.
- Use Context7 or primary official docs when current React, Vite, Phaser, Playwright, Vercel, or other library/API syntax or configuration matters. Do not answer from stale recall when the current docs can settle it.
- Use OpenAI Developer Docs MCP for OpenAI, Codex, OpenAI API, Agents SDK, or ChatGPT Apps questions.
- Use subagents only when the user explicitly asks for parallel agents, delegation, or independent verification. Give each subagent a bounded, non-overlapping task.
- Use automations for reminders, recurring checks, deployment follow-ups, watch tasks, and thread wakeups. Prefer a thread heartbeat for continuing this thread later.
- Do not use every plugin by habit. Stripe, iOS, Cloudflare, Netlify, Office, and other platform tools are irrelevant unless the active task actually touches them.

## External Model Workflow

External models are input, not authority. Score claims by evidence freshness:

1. Current local source, tests, build logs, browser proof, screenshots, telemetry, deployed-link proof, or human playtest evidence.
2. Diff-aware review with exact file references and reproducible findings.
3. Repo-aware GPT review from `main`, only when `main` contains the relevant work.
4. Product/taste critique with a testable consequence.
5. Stale docs, stale memory, or claims about files/runtime behavior the model could not see.

Preferred high-risk workflow:

`Codex local tests/build/browser proof -> Claude /review -> fix true findings -> optional /ultrareview for broad diffs -> Codex adjudicates findings -> commit/push main -> human command-console playtest when relevant`

## Fresh Thread Discipline

Use one active slice per chat. Chats are for execution, repo docs are for memory, archives are for history, and fresh threads are for speed.

When a decision must survive the chat, update the smallest source-of-truth doc instead of relying on a long transcript. When a doc becomes stale, reconcile it or archive it; do not let stale docs compete with current repo truth.

## Prompt Templates

Default professional request:

```text
Start from repo truth. Read AGENTS.md, docs/AI_TEAM_OPERATING_MODEL.md, docs/CODEX_EXECUTION_CONTRACT.md, docs/INDEX.md, and git status first. Preserve unrelated dirty files. Identify the current gate, rank local repo-doable gaps, implement the highest-leverage fix, run the narrowest relevant tests plus build/browser/visual proof as appropriate, update docs if source-of-truth changes, then reassess once before stopping. Report files changed, commands run, tests, behavior, risks, and next step.
```

Unattended `/goal` request:

```text
/goal Work autonomously on the current Neon Village gate. Begin with git status, AGENTS.md, docs/AI_TEAM_OPERATING_MODEL.md, docs/CODEX_EXECUTION_CONTRACT.md, docs/INDEX.md, and current gate docs. Preserve unrelated dirty files. Rank repo-doable gaps before planning. Complete at least 3 verified iteration passes unless only external/manual blockers remain. After each verified commit or completed pass, refresh repo truth and pick the next highest-leverage local gap. Use targeted tests, npm.cmd run test, npm.cmd run build, npm.cmd run balance:sim, npm.cmd run visual:qa, browser proof, live-link proof, and git diff --check when relevant. If local work is exhausted, produce a tight handoff explaining what is blocked, why it is external/manual, and the next exact user action.
```
