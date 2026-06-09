# Agent Workflow Research - 2026-05-13

Status: workflow research packet for testing. The reusable operating rules have been promoted to `docs/CODEX_EXECUTION_CONTRACT.md`; use that live contract for future Codex behavior.

Purpose: turn the current Codex, Claude, and GPT 5.5 Pro Extended tool surface into repeatable Neon Village workflows that can be compared for progression impact, efficiency, review yield, and final success.

## Bottom Line

The strongest default workflow is now peer-first:

`Shared evidence packet -> Codex/GPT/Claude peer critique or proposal -> evidence scorecard chooses the best plan -> best-equipped agent executes -> local tests/build/browser proof -> peer review of the diff -> fix true findings -> commit/push main -> human three-session command-console playtest`

That workflow is strong because it removes fixed authority while preserving accountability:

- Codex, Claude, and GPT 5.5 Pro Extended start as peer collaborators.
- No model wins by role. Claims win by evidence freshness, repo visibility, reproducibility, tests, browser proof, and alignment with the active playtest gate.
- Codex usually executes local edits and verification because it has the current filesystem, shell, test, build, browser, and git access.
- GPT 5.5 Pro Extended sees `main`, so `main` remains the default for GPT-facing review, but short-lived branches or PRs are allowed when Claude tooling, isolation, or risk control justify them.
- Human playtest remains the only authority on first-session comprehension and idle-loop feel.

Use `/ultrareview` selectively. It is likely highest value after a local proof pass on broad, player-facing, cross-layer changes. It is overkill for one-line fixes, pure docs, or low-risk copy.

## Peer Arbitration Rule

When models disagree, do not ask "which model outranks the others?" Ask "which claim has the best proof path?"

Score claims in this order:

1. Fresh local source, tests, build logs, browser proof, screenshots, telemetry, or human playtest results.
2. Diff-aware critique with exact file references and a reproducible failure or improvement.
3. Repo-aware GPT review from `main`, when `main` contains the relevant work.
4. Product/taste critique that names the player-facing consequence and a testable next action.
5. Stale docs, stale memory, screenshots without full context, or claims about runtime behavior the model could not see.

## Current Neon Village Gate

The active product gate is not "more features." It is whether `?commandConsole=1` makes the first loop legible:

`route -> return -> project/equip -> next route`

The live-link gate requires a fresh browser run where opening choice, dispatch, return reward, first spend target, and next action are obvious before public testing.

The workflow should therefore optimize for:

- fewer regressions in the first 5 to 10 minutes;
- higher clarity around route cost, timer, reward, project payoff, and equip payoff;
- faster rejection of stale or scope-creeping external advice;
- proof that the build the user sees is the build being reviewed.

## Sources Checked

Official current docs checked on 2026-05-13:

- OpenAI Codex skills: `https://developers.openai.com/codex/skills/`
- OpenAI Codex Windows app: `https://developers.openai.com/codex/app/windows/`
- OpenAI Codex app review: `https://developers.openai.com/codex/app/review/`
- Claude Code commands: `https://code.claude.com/docs/en/commands`
- Claude Code `/ultrareview`: `https://code.claude.com/docs/en/ultrareview`
- Claude Code `/ultraplan`: `https://code.claude.com/docs/en/ultraplan`
- Claude Code slash commands: `https://docs.anthropic.com/en/docs/claude-code/slash-commands`
- Anthropic Claude Opus 4.7 announcement: `https://www.anthropic.com/news/claude-opus-4-7`

Local project and machine surfaces checked:

- `AGENTS.md`
- `docs/AI_TEAM_OPERATING_MODEL.md`
- `docs/INDEX.md`
- `docs/LIVE_LINK_PLAYTEST_GATE.md`
- `docs/archive/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`
- `package.json`
- `C:\Users\15516\.codex\skills`
- `C:\Users\15516\.codex\plugins\cache`
- `C:\Users\15516\.claude\skills`
- `C:\Users\15516\.claude\plugins`
- `C:\Users\15516\.claude\agents`
- `C:\Users\15516\.claude\commands`

## What Codex Is Best At Here

Codex should be treated as a peer with unusually strong local execution access.

High-leverage Codex capabilities for this repo:

| Capability | Use for Neon Village |
|---|---|
| Local shell and repo access | Read current files, preserve dirty work, implement patches, run scripts. |
| Codex skills | Load targeted workflows such as browser, game playtest, frontend debugging, Phaser, React, docs, GitHub. |
| Plugins | Bring in specialized skill bundles: Game Studio, Build Web Apps, GitHub, Browser, Vercel, Netlify, Cloudflare. |
| In-app browser | Verify Vite UI at `http://127.0.0.1:5173/`, inspect DOM/screenshot/console when practical. |
| Local Playwright | Fall back for repeatable browser harnesses, telemetry exports, or multi-run checks. |
| Automations | Future use only: recurring monitors or scheduled follow-ups, not needed for the current playtest gate. |
| Worktrees/branches | Useful for risky or review-isolated work, but `main` remains the GPT-visible default. |
| GitHub app/CLI | Commit, push, PR, CI, and PR-comment loops when a PR-style review is useful. |

Top Codex skills for this project right now:

| Tier | Skills | Why they matter |
|---|---|---|
| A | `browser`, `playwright`, `game-playtest`, `frontend-testing-debugging` | First-session command-console proof needs browser evidence, not just unit tests. |
| A | `game-ui-frontend`, `web-game-foundations`, `phaser-2d-game` | Best fit for HUD, shell, Phaser/React boundary, and browser-game architecture. |
| A | `react-best-practices` | Use after multi-component TSX work, especially command-console panels. |
| B | `github`, `gh-fix-ci`, `gh-address-comments`, `yeet` | Useful only when a PR/CI loop exists or we are publishing a verified slice. |
| B | `openai-docs`, `skill-creator`, `skill-installer` | Useful for improving Codex itself or checking current OpenAI product behavior. |
| B | `sprite-pipeline`, `web-3d-asset-pipeline`, `three-webgl-game` | Useful later if a concrete visual asset/runtime task requires them. |
| C | Vercel/Netlify/Cloudflare/Stripe/iOS/Office skills | Do not spend current loop time here unless deployment, payment, docs, or platform work is explicitly opened. |

## What Claude Is Best At Here

Claude should be treated as a peer with unusually strong skeptical review, planning, and high-blast-radius critique.

High-leverage Claude surfaces:

| Capability | Use for Neon Village |
|---|---|
| `/review` | Default skeptical pass after local proof. Ask for bug/risk/missing-test findings only. |
| `/ultrareview` | Use after local proof on broad or risky diffs. Best for cross-file player-facing changes. |
| `/ultraplan` | Use before implementation only when scope is ambiguous or the slice could fork architecture. |
| Subagents | Good for separated review roles: critic, PR reviewer, test writer, E2E runner, build-error resolver. |
| Hooks | Future leverage: enforce review discipline or block risky patterns, but not needed until workflow stabilizes. |
| Skills/plugins | Useful for reusable Claude-side review, design, session hygiene, and automation recommendations. |
| MCP | Useful only when it gives Claude real context it otherwise lacks. Do not duplicate Codex local truth. |
| CLAUDE.md/memory | Useful for stable Claude behavior, but stale project state must be treated as suspect. |

Top Claude skills/agents for this project right now:

| Tier | Skills or agents | Why they matter |
|---|---|---|
| A | `/review`, `/ultrareview`, `pr-reviewer`, `critic` | Highest review yield against Codex diffs and stale assumptions. |
| A | `test-writer`, `e2e-runner`, `build-error-resolver` | Useful when a bug needs proof, a browser harness fails, or coverage is missing. |
| A | `claude-automation-recommender`, `workflow-discipline` | Best meta-tools for improving the Codex/Claude operating loop after real runs. |
| B | `architect`, `planner`, `/ultraplan` | Use on ambiguous architecture or design forks, not routine implementation. |
| B | `frontend-design`, Claude.ai Design | Use for visual/art direction critique and UI polish after product logic is coherent. |
| B | `session-report`, `session-review`, `wrap-up`, `decision`, `claude-md-improver` | Useful for reducing context drift and durable handoffs after long sessions. |
| C | `cavecrew`, `caveman-review`, `/batch` | Potentially useful for compressed review, but test on low-risk loops before trusting. |
| C | Office, Obsidian, Telegram, Discord, hardware, betting, NotebookLM skills | Not relevant to the current game workflow. |

## Local Inventory

Codex local skill inventory: 107 unique skill names found.

Most relevant Codex skills by name:

`browser`, `playwright`, `game-playtest`, `game-studio`, `game-ui-frontend`, `web-game-foundations`, `phaser-2d-game`, `frontend-testing-debugging`, `frontend-app-builder`, `react-best-practices`, `github`, `gh-fix-ci`, `gh-address-comments`, `yeet`, `openai-docs`, `skill-creator`, `skill-installer`, `sprite-pipeline`, `web-3d-asset-pipeline`, `imagegen`, `vercel-api`, `vercel-cli`, `deployments-cicd`, `netlify-deploy`.

Full Codex skill name inventory:

`agent-browser`, `agent-browser-verify`, `agents-sdk`, `ai-elements`, `ai-gateway`, `ai-generation-persistence`, `ai-sdk`, `auth`, `bootstrap`, `browser`, `building-ai-agent-on-cloudflare`, `building-mcp-server-on-cloudflare`, `chat-sdk`, `Chrome`, `cloudflare`, `cms`, `cron-jobs`, `deployments-cicd`, `doc`, `documents`, `durable-objects`, `email`, `env-vars`, `frontend-app-builder`, `frontend-testing-debugging`, `game-playtest`, `game-studio`, `game-ui-frontend`, `geist`, `geistdocs`, `gh-address-comments`, `gh-fix-ci`, `github`, `imagegen`, `investigation-mode`, `ios-app-intents`, `ios-debugger-agent`, `ios-ettrace-performance`, `ios-memgraph-leaks`, `json-render`, `marketplace`, `micro`, `ncc`, `netlify-ai-gateway`, `netlify-blobs`, `netlify-caching`, `netlify-cli-and-deploy`, `netlify-config`, `netlify-deploy`, `netlify-edge-functions`, `netlify-forms`, `netlify-frameworks`, `netlify-functions`, `netlify-identity`, `netlify-image-cdn`, `next-forge`, `nextjs`, `observability`, `openai-docs`, `payments`, `pdf`, `phaser-2d-game`, `playwright`, `plugin-creator`, `Presentations`, `react-best-practices`, `react-three-fiber-game`, `routing-middleware`, `runtime-cache`, `sandbox-sdk`, `satori`, `shadcn`, `sign-in-with-vercel`, `skill-creator`, `skill-installer`, `Spreadsheets`, `sprite-pipeline`, `stripe-best-practices`, `supabase-postgres-best-practices`, `swiftui-liquid-glass`, `swiftui-performance-audit`, `swiftui-ui-patterns`, `swiftui-view-refactor`, `swr`, `three-webgl-game`, `turbopack`, `turborepo`, `upgrade-stripe`, `v0-dev`, `vercel-agent`, `vercel-api`, `vercel-cli`, `vercel-firewall`, `vercel-flags`, `vercel-functions`, `vercel-queues`, `vercel-sandbox`, `vercel-services`, `vercel-storage`, `verification`, `web-3d-asset-pipeline`, `web-game-foundations`, `web-perf`, `workers-best-practices`, `workflow`, `wrangler`, `yeet`.

Claude local skill inventory: 59 unique skill names found.

Most relevant Claude skills by name:

`claude-automation-recommender`, `claude-md-improver`, `frontend-design`, `workflow-discipline`, `session-report`, `session-review`, `wrap-up`, `decision`, `skill-creator`, `skill-development`, `command-development`, `agent-development`, `hook-development`, `mcp-integration`, `cavecrew`, `caveman-review`, `codemap`, `model-guide`.

Full Claude skill name inventory:

`access`, `agent-development`, `build-mcp-app`, `build-mcpb`, `build-mcp-server`, `cardputer-buddy`, `cavecrew`, `caveman`, `caveman-commit`, `caveman-compress`, `caveman-help`, `caveman-review`, `caveman-stats`, `claude-automation-recommender`, `claude-md-improver`, `code-graph-guide`, `codemap`, `command-development`, `configure`, `decision`, `defuddle`, `discover`, `docx`, `example-command`, `example-skill`, `frontend-design`, `hook-development`, `improve`, `instruction-placement-guide`, `json-canvas`, `m5-onboard`, `math-olympiad`, `mcp-integration`, `model-guide`, `notebooklm`, `obsidian-bases`, `obsidian-cli`, `obsidian-markdown`, `optimize`, `pdf`, `picks`, `playground`, `plugin-settings`, `plugin-structure`, `pptx`, `resume`, `session-report`, `session-review`, `skill-creator`, `skill-development`, `subagent`, `wiki-apply`, `wiki-ingest`, `wiki-lint`, `wiki-query`, `workflow-discipline`, `wrap-up`, `writing-hookify-rules`, `xlsx`.

Claude local agents found:

`architect`, `build-error-resolver`, `critic`, `doc-updater`, `e2e-runner`, `planner`, `pr-reviewer`, `refactor`, `scout`, `test-writer`.

Claude local commands found:

`batch`, `codemap`, `explain`, `learn`, `log`, `review-logs`, `setup-project`, `test`.

## Workflow Candidates To Test

### Workflow A: Peer Evidence Packet Loop

Use for ordinary implementation slices and command-console fixes.

1. Build a shared evidence packet: active docs, relevant files, current diff, acceptance criteria, test commands, and known risks.
2. Ask Codex, Claude, and/or GPT for critique or plan only when their view can materially change the result.
3. Score proposals by the peer arbitration rule, not by model identity.
4. Let the best-equipped agent execute. In practice this is usually Codex for local edits because Codex has the live workspace.
5. Run targeted tests.
6. Run `npm.cmd run test` when sim/UI risk justifies it.
7. Run `npm.cmd run build`.
8. Verify UI with in-app Browser or Playwright.
9. Run peer review of the diff, usually Claude Code `/review` first.
10. Classify findings: true, false, duplicate, stale, scope creep, or not worth the cost.
11. Fix true findings and rerun proof.
12. Commit and push `main`.
13. Human runs the three-session command-console playtest when the slice touches first-session comprehension.

Expected best use: command-console clarity fixes, route reward/payoff patches, UI shell work, small sim changes.

### Workflow B: Peer Ultrareview Gate

Use for broad, cross-layer, or high-risk changes.

1. Start from a shared evidence packet and invite peer disagreement early if the scope is ambiguous.
2. Execute the selected plan locally.
3. Run tests, build, and browser proof before asking `/ultrareview` to judge the diff.
4. User runs Claude `/review`.
5. Fix true findings.
6. User runs Claude `/ultrareview`.
7. Score every `/ultrareview` finding against live files, tests, browser behavior, current docs, and the active product gate.
8. Rerun full proof.
9. Commit/push `main`.

Expected best use: command-console promotion to default, new route/equip loop semantics, save migration, multi-panel UI revisions.

Cost/risk: slower, more quota, possible remote-sandbox drift. Do not use before local proof.

### Workflow C: Branch-Isolated Claude Review

Use when review needs a PR or branch, but GPT still needs `main`.

1. Codex creates a short-lived branch only for isolation.
2. Codex implements and proves locally.
3. Claude reviews the branch/PR or runs `/ultrareview`.
4. The local executor fixes and merges back to `main`.
5. GPT review waits until `main` is updated or receives an explicit diff/context packet.

Expected best use: risky experiments, review tooling that expects PRs, or work that should not land on `main` before review.

### Workflow D: Three-Way Strategy Fork

Use before implementation when the product question is under-specified.

1. Create one shared evidence packet from current docs, visible repo state, playtest evidence, and the concrete decision to make.
2. Ask GPT, Claude, and Codex for independent ranked recommendations.
3. Compare the recommendations by progression impact, evidence freshness, cost, and testability.
4. Pick the smallest testable slice, regardless of which model proposed it.
5. Execute locally and verify with tests/build/browser proof.

Expected best use: deciding whether route choice, equip payoff, or project payoff is the real first-session blocker.

Do not use for obvious bug fixes.

### Workflow E: Visual Asset Production Loop

Use only after the code-side visual blocker is verified from current evidence.

1. The local executor reads `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`.
2. The local executor authors prompts with the required handoff block.
3. User generates assets in Google AI Studio / Nano Banana 2, GPT Image 2, Veo, or ElevenLabs as appropriate.
4. Claude.ai Design scores outputs against the visual checklist.
5. The local executor mounts only approved runtime candidates.
6. The local executor runs `npm.cmd run visual:qa`, screenshots, build, and browser proof.
7. Human playtest confirms whether the visual improved attachment or comprehension.

Expected best use: Commons raster planes and later hub-zone briefs.

### Workflow F: Failure Investigation Loop

Use when tests, build, browser, or telemetry are broken.

1. Codex reproduces locally and captures the smallest failing command or browser path.
2. The local executor fixes if the failure is obvious.
3. If stuck, hand Claude only the failing command, logs, relevant files, and expected behavior.
4. Claude `build-error-resolver` or `e2e-runner` proposes a fix.
5. Verify against the live repo before accepting the fix.

Expected best use: Playwright harness failures, Vite build failures, React state regressions, flaky route-choice telemetry.

### Workflow G: Session Hygiene Loop

Use after long or expensive sessions, not before every small change.

1. Codex writes/updates a compact repo doc or working note if the decision should survive.
2. Claude `session-report`, `session-review`, or `wrap-up` can summarize Claude-side usage.
3. Codex updates only the repo source of truth, not stale chat memory.

Expected best use: after a major review loop or when a workflow experiment gives a reusable result.

## Experiment Scorecard

Every workflow test should record the same fields:

| Metric | Record |
|---|---|
| Task type | Bug fix, UI slice, sim change, visual mount, architecture change, docs. |
| Workflow | A, B, C, D, E, F, or G. |
| Local proof before external review | Commands, browser path, artifacts, failures. |
| External model used | GPT, Claude `/review`, Claude `/ultrareview`, Claude.ai Design, other. |
| Peer evidence parity | Did each model receive the same current evidence, or was context uneven? |
| Winning basis | What evidence made one proposal/finding beat the others? |
| Human bridge count | Number of manual paste/upload/download/screenshot steps. |
| True findings | Findings Codex accepted and fixed. |
| Rejected findings | False, stale, duplicate, scope creep, or not worth it. |
| Time cost | Rough wall-clock. |
| Token/context cost | Qualitative low, medium, high. |
| Rework count | Number of fix-and-rerun loops. |
| Final proof | Tests/build/browser/playtest evidence. |
| Progression impact | Did the first-session loop improve? |
| Recommendation | Keep, modify, reserve for rare cases, or drop. |

## Recommended First Tests

### Test 1: Command Console Review Yield

Run Workflow A on the next command-console loop fix.

Success condition: the peer loop produces either a better implementation plan or a cleaner review result than Codex-direct alone. If findings are mostly stale or scope creep, tighten the evidence packet and prompts.

### Test 2: Ultrareview Value Check

Run Workflow B only after a larger command-console change, such as promotion to default or route/equip payoff changes across sim and UI.

Success condition: `/ultrareview` finds a true issue that normal `/review`, GPT critique, or local proof missed. If it does not, reserve `/ultrareview` for save migrations and broad visual/sim rewires.

### Test 3: Strategy Fork Check

Run Workflow D when deciding the next product blocker after the route-choice harness:

- shorter route pacing;
- stronger first-return payoff;
- clearer project/equip causality;
- reduced Convert click pressure.

Success condition: the three-way comparison produces a smaller, clearer slice than any single-model default, and the final human session improves.

### Test 4: Commons Visual Loop

Run Workflow E for the Commons raster plane set only after command-console gate evidence says visuals are not masking a broken loop.

Success condition: Claude.ai Design rejects weak assets before Codex wastes time mounting them, and visual QA confirms no regression.

## Recommended Operating Default

Until we have experiment data, use this as the project default:

1. Start major or ambiguous tasks with a shared evidence packet.
2. Treat Codex, GPT, and Claude as peers at the proposal/review stage.
3. Choose by evidence score, not model identity.
4. Use Codex for local implementation when filesystem/test/browser access is needed.
5. Run local proof before high-cost external review.
6. Use Claude `/review` for non-trivial diffs.
7. Use `/ultrareview` only after local proof on high-blast-radius diffs.
8. Push `main` only after rerun proof.
9. Human three-session playtest decides whether the command-console first loop is real.

## Anti-Patterns

- Do not ask GPT to judge unpushed local work as repo truth.
- Do not run `/ultrareview` on unproven code and let it become the first verification layer.
- Do not let Codex, Claude, or GPT win a disagreement by status instead of evidence.
- Do not let any model reopen forbidden scope unless the user explicitly reopens it.
- Do not treat stale `.claude/state.md` or old docs as current without checking `docs/INDEX.md` and source.
- Do not add more visual production before the first-session gate unless the visual task is directly tied to comprehension.
- Do not use PR/branch flow just because it exists. Use it when it buys isolation, review tooling, or risk control.

## Next Action

Use Workflow A on the next command-console fix. If the next diff crosses sim, UI, save, and browser behavior, upgrade to Workflow B and record whether `/ultrareview` produced unique true findings. For the next ambiguous product call, run Workflow D and force all three models to argue from the same evidence packet.
