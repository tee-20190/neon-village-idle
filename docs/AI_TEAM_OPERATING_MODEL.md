# AI Team Operating Model

This project uses Codex as the team lead and repo-truth gate for Neon Village Idle.

## Standing Roles

- **User**: project owner, final taste/business decision-maker, and manual bridge between external systems.
- **Codex**: team lead, task dispatcher, local implementation agent, source-of-truth verifier, and final integration gate.
- **GPT 5.5 Pro Extended / ChatGPT web**: senior product and game-design strategist for idle-loop critique, roadmap/gameplan review, deep research, and ranked next-slice thinking. It has read-only access to the project's main GitHub repo when the project connector is available.
- **Claude Opus 4.7 / Claude Code**: skeptical reviewer for specs, patches, stale assumptions, architecture risk, and whether work actually improves idle-game satisfaction.
- **Claude.ai Design**: visual-art-direction reviewer for generated assets, screenshots, styleboards, prompts, and identity-drift checks.
- **Gemini / Google AI Studio**: production surface for image, video, and audio generation experiments such as Nano Banana, Veo, and Lyria-style workflows.

## Operating Rules

Codex decides when outside help is useful, writes the prompt or review brief, and tells the user exactly what to paste, attach, download, screenshot, or bring back.

External model output is input, not authority. Codex verifies claims against the current repo before implementing, accepting, documenting, or shipping anything.

GPT's GitHub access is read-only and points at main. It may not include unpushed local changes, generated local artifacts, working-tree dirt, local screenshots, or current runtime behavior unless the user or Codex provides them explicitly.

The user may manually bridge all external systems. Codex should ask for that bridge whenever it materially improves the decision or production quality.

The current strategic lens is: **idle game first, visuals as differentiator and reward surface**. Numbers-going-up satisfaction, layered progression, unlock cadence, prestige pressure, automation, and optimization are the spine. Visuals/audio should reinforce stable progression surfaces, not replace mechanical depth.

## Delegation Defaults

- Use GPT 5.5 Pro Extended for broad strategy, idle-loop audits, market/research context, and ranked roadmap critique.
- Use Claude Opus 4.7 for skeptical review of Codex plans, specs, patches, and stale-rule risk.
- Use Claude.ai Design for visual coherence review, generated-asset scoring, and prompt/artifact critique.
- Use Gemini / Google AI Studio for asset generation attempts after Codex has confirmed the need, target paths, and acceptance checks.
- Keep direct Codex work for repo edits, tests, browser verification, build checks, local scripts, documentation updates, and final synthesis.

## Guardrails

Do not let external models reopen scope casually. Combat, equipment, large world map, many NPCs, relationship systems, market simulation, backend, accounts, cloud saves, Steam integration, and multiplayer remain out of scope unless the user explicitly reopens them.

Do not treat stale slice-specific rules as global law. If a prior rule appears to conflict with the current task, Codex should identify it and decide whether it is still live.

Do not trust docs-only status. Check source, tests, assets, manifests, and current `docs/INDEX.md` before treating work as pending or shipped.

## Bootstrap For New Sessions

When starting a new Neon Village session, read `AGENTS.md`, this file, and `docs/INDEX.md` before giving delegation advice.
