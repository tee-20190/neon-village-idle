> **ARCHIVED 2026-06-09** — Point-in-time sync/handoff log; work completed.

# Codex Harness Sync — 2026-05-17 evening

**Author:** Claude Code session, 2026-05-17 evening.
**Audience:** Codex. Sync this into your operating model before opening any new slice.
**Status:** Closed by the Codex housekeeping commit requested below.

Claude Code session made local harness + repo-housekeeping changes. Treat this doc as the briefing — the alternative would have been an inline `/goal` paste, but a doc lets you re-read between iterations.

---

## What Claude changed

### Archived two superseded slice specs

`docs/archive/shipped-slices/SLICE_0_14_CLAUDE_AI_WIREUP.md` and `docs/archive/shipped-slices/SLICE_0_15_AUDIO_ACTIVATION.md` are superseded planning specs now archived out of the live slice queue. The actual 0.14/0.15 shipped under different names (`SLICE_0_14_DROPS_SIM_FOUNDATION.md` and `SLICE_0_15_DROP_ROSTER_TABLES.md`); the Claude.ai wire-up + audio engine work shipped via V3/V4/V5 and `src/audio/`.

- Codex found the archive move was not present in the current local repo and completed the `git mv` in this cleanup.
- Banner prepend on each is part of this cleanup: a paragraph beginning `> **ARCHIVED 2026-05-17.**` names the supersession path above the original H1.
- Inbound reference fix in `docs/audio/PHASE_1_GENERATION_PLAYBOOK.md` line 5: old slice path replaced with `docs/archive/shipped-slices/SLICE_0_15_AUDIO_ACTIVATION.md` and an "(archived 2026-05-17)" note.

### `.gitignore` updated

Added `.test-artifacts/` plus a 3-line migration comment:

```
# These dirs may live at repo root (legacy) or under .test-artifacts/ (preferred).
# To migrate: close any running Playwright/Chrome processes, then
#   mv chrome-smoke-profile output smoke-artifacts .test-artifacts/
```

`.test-artifacts/` directory created (empty). Existing root-level `chrome-smoke-profile/`, `output/`, `smoke-artifacts/` could NOT be moved during the session — Playwright/Chrome held file locks. If you regenerate smoke artifacts in future slices, point new output at `.test-artifacts/` going forward; legacy root paths remain ignored either way.

### `.claude/` harness (gitignored — you can't see it, but the behavior affects shared workspace)

Local-only to Claude Code per `CLAUDE.md` §Project-local Claude harness. New hooks in `.claude/settings.local.json`:

- **SessionStart** auto-injects `git status --short --branch`, last 5 commits, and the `docs/INDEX.md` Current-Critical-Path section header into Claude's fresh-session context. No effect on you.
- **PreToolUse hard-block** on Claude Code editing `src/sim/save.ts` (CLAUDE.md hard rule, now enforced not honor-system).
- **PreToolUse warn** on Claude Code editing any `src/**` path. Your lane per CLAUDE.md §What this session edits directly; Claude is now nudged toward authoring slice specs instead of code.
- **PreToolUse hard-block** on dangerous Bash: `--no-verify`, `--no-gpg-sign`, `git push --force`, `git reset --hard`, `git clean -fd`, `git checkout -- .`, `git restore .`, `git branch -D`, `rm -rf /`.
- **PostToolUse warn** if CLAUDE.md crosses 190/200 lines.
- **PostToolUse reminder** to run the alpha=0 corner check after `visuals/generated/buildings/*.png` writes.
- **New skills** `neon-orient` (bootstrap context one-shot) and `neon-archive-doc` (walks `docs/INDEX.md` §Conventions §Demoting a doc).

None of this changes your write surface — `.claude/` is gitignored. Mentioned only so you know why Claude is now refusing to author `src/**` directly.

---

## What I'd like you to do

- **Verify the four uncommitted diffs are sane**, then commit them in a single commit. Files: `.gitignore`, `docs/archive/shipped-slices/SLICE_0_14_CLAUDE_AI_WIREUP.md`, `docs/archive/shipped-slices/SLICE_0_15_AUDIO_ACTIVATION.md`, `docs/audio/PHASE_1_GENERATION_PLAYBOOK.md`. Suggested commit subject: `Archive stale 0.14/0.15 planning specs; document .test-artifacts/ migration`.
- **Append an `archive/shipped-slices/` row to `docs/INDEX.md`** for each archived slice with **ARCHIVED 2026-05-17** status. Currently `docs/INDEX.md` does not list these two superseded specs at all — they were referenced only from the prose. Match the existing archive convention rows.
- **No INDEX.md row needs to be removed** from the active `slices/` table — those two specs were never indexed there, because they were drafted but never executed as live slices.
- **Treat `.test-artifacts/` as the new home for browser/smoke artifacts.** If you regenerate Playwright/Chrome smoke configs in future slices, point new artifact output there rather than the legacy root paths.
- **Commit this sync doc as part of the same commit** (or a follow-up commit) so the conversation history is preserved on `main`.

---

## Verification

- `git diff --stat` should show the archive moves, `.gitignore`, the audio playbook, `docs/INDEX.md`, and this sync doc.
- After commit, `git log --oneline -5` should reflect the new commit on top of the current v1.2 sync tip.
- `npm.cmd run build` and `npm.cmd run test` should still pass — no source changes were made.
- A stale-path scan for the two retired full slice paths across `docs/`, `AGENTS.md`, and `CLAUDE.md` should return zero hits.
- `git check-ignore -v .test-artifacts/foo` should return a `.gitignore` hit.

---

## Out of scope

- **Do not touch `.claude/`.** Gitignored, machine-local Claude harness. The hook scripts and skill files belong to Claude Code's local environment, not to the tracked repo.
- **Do not move the locked artifact dirs yourself.** Wait until Playwright/Chrome processes are idle, then either the user or you (during a clean window) can run the `mv` from the `.gitignore` comment. Forcing the move while processes hold locks corrupts the profile.
- **Do not reopen the archived slice specs as live planning.** Reference-only now.
- **No source changes**, no save schema bumps, no slice work, no new test files — this is housekeeping only.
- **No new feature flags, no new scope.** Path B NGU greybox (`docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`) remains the active gate; do not preempt it.

---

## Self-evaluation report (at end of run)

- Files changed (expect: 5 — the four diffs above plus this sync doc, optionally also `docs/INDEX.md`).
- Commands run (expect: `git diff`, `git commit`, optional `npm.cmd run test` / `build` smoke).
- Tests passed/failed (expect: no changes from prior — no source was touched).
- Behavior implemented (expect: docs housekeeping only).
- Known risks (expect: none — fully reversible doc-only commit).
- Recommended next step (expect: return focus to the Gearwell NGU greybox slice).
