# AI Team Operating Model

This project uses a peer AI collaboration model for Neon Village Idle.

## Standing Participants

- **User**: project owner, final taste/business decision-maker, and manual bridge between external systems.
- **Codex**: local implementation and verification surface with current filesystem, shell, test, build, browser, and git access.
- **GPT 5.5 Pro Extended / ChatGPT web**: peer product/game-design strategist for idle-loop critique, roadmap/gameplan review, deep research, and ranked next-slice thinking. It has read-only access to the project's main GitHub repo when the project connector is available.
- **Claude Opus 4.7 / Claude Code**: peer reviewer/planner for specs, patches, stale assumptions, architecture risk, and whether work actually improves idle-game satisfaction.
- **Claude.ai Design**: peer visual-art-direction reviewer for generated assets, screenshots, styleboards, prompts, and identity-drift checks.
- **Gemini / Google AI Studio**: production surface for image, video, and audio generation experiments such as Nano Banana, Veo, and Lyria-style workflows.

## Operating Rules

All AI systems start each task on an even basis. No model wins because of its name or assigned role. Claims earn weight through evidence freshness, repo visibility, reproducibility, test coverage, browser proof, playtest evidence, and alignment with the active project gate.

All model output is input until verified. Codex output is not exempt. GPT, Claude, and Codex claims should all be checked against the current repo, tests, assets, docs, screenshots, telemetry, or human playtest evidence before they become project decisions.

Codex usually performs local edits and verification because it has the live workspace, not because its judgment outranks GPT or Claude. When another model has the stronger argument, fresher context, or better testable plan, use that model's recommendation.

GPT's GitHub access is read-only and points at main. It may not include unpushed local changes, generated local artifacts, working-tree dirt, local screenshots, or current runtime behavior unless the user or Codex provides them explicitly.

Branching policy follows that limitation rather than treating `main` as an engineering constraint: default to `main` for GPT-facing work, but use short-lived branches or PRs when Claude Code review tools, isolation, or risk control make them useful. Codex must merge or otherwise surface the relevant diff before asking GPT to judge it from repo state.

The user may manually bridge all external systems. The active local agent should ask for that bridge whenever it materially improves the decision or production quality.

The current strategic lens is: **idle game first, visuals as differentiator and reward surface**. Numbers-going-up satisfaction, layered progression, unlock cadence, prestige pressure, automation, and optimization are the spine. Visuals/audio should reinforce stable progression surfaces, not replace mechanical depth.

`docs/CODEX_EXECUTION_CONTRACT.md` is the live execution contract for local work. It governs dirty-tree handling, iteration floors, verification ladders, Browser Use, `visual:qa`, Vercel live-link proof, GitHub/PR review use, Context7/current-doc checks, OpenAI docs MCP use, subagent authorization, automations, and final reporting.

## Evidence Weighting

When models disagree, prefer the claim with the strongest evidence:

1. Current local source, tests, build logs, browser proof, screenshots, telemetry, or human playtest results.
2. Fresh diff-aware review from Claude Code, Codex, or GPT with exact file references.
3. Repo-aware GPT review from `main`, when `main` contains the relevant work.
4. General strategy or taste critique, useful but not sufficient to override live evidence.
5. Stale docs, stale memory, screenshots without the full answer, or claims about files/runtime behavior the model could not see.

## Collaboration Defaults

- Use GPT 5.5 Pro Extended for broad strategy, idle-loop audits, market/research context, and ranked roadmap critique.
- Use Claude Opus 4.7 for skeptical review of Codex plans, specs, patches, and stale-rule risk.
- Use Claude.ai Design for visual coherence review, generated-asset scoring, and prompt/artifact critique.
- Use Gemini / Google AI Studio for asset generation attempts after the need, target paths, and acceptance checks are confirmed from current evidence.
- Use Codex for repo edits, tests, browser verification, build checks, local scripts, documentation updates, and synthesis when local execution is needed.

## Guardrails

Do not let any model reopen scope casually. Combat, equipment, large world map, many NPCs, relationship systems, market simulation, backend, accounts, cloud saves, Steam integration, and multiplayer remain out of scope unless the user explicitly reopens them.

Do not treat stale slice-specific rules as global law. If a prior rule appears to conflict with the current task, identify it and decide from current evidence whether it is still live.

Do not trust docs-only status. Check source, tests, assets, manifests, and current `docs/INDEX.md` before treating work as pending or shipped.

## Bootstrap For New Sessions

When starting a new Neon Village session, read `AGENTS.md`, this file, `docs/CODEX_EXECUTION_CONTRACT.md`, and `docs/INDEX.md` before giving delegation advice.
