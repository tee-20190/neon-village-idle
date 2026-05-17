# Claude.ai Design Reboot — Attachments

For: `../CREATIVE_DIRECTION_REBOOT_CLAUDE_DESIGN_PROMPT.md`

Drop screenshots here as PNG. In the Claude.ai conversation, paste the prompt text first, then attach the PNGs in numeric order.

---

## Required — current screens that are "boring/sleepy"

These are the proof of what the reboot must beat. Capture from a live dev server, not mockups.

```
npm.cmd run dev
# then open http://127.0.0.1:5173/
```

Capture at the actual play viewport. No browser chrome if possible (Chrome DevTools → "Capture full size screenshot" works, or F11 fullscreen).

1. **`01-failing-current-command-console.png`** — the command-console / core-loop surface. The screen the player stares at most. (Just got the visual-maturity repair pass in commit `85e0e0d` — capture the current post-repair state, not pre-repair.)
2. **`02-failing-current-title-or-background.png`** — the title / main background screen.
3. **`03-failing-current-village-stage.png`** — the in-game village stage in actual play (painted plate + overlays, not a static mockup file).

---

## Optional — one prior Claude.ai Design win

4. **`04-OPTIONAL-prior-win-atlas-v1.png`** — Atlas Map v1 HTML artifact (the 16/16 world-map flagship from 2026-05-06). Shows Claude.ai Design "you've succeeded at world-scale composition before — this is the bar."

Skip this if you want to keep the prompt minimal. **Do NOT substitute** Rainline Plate v1, Companion Habitat v1, Dispatch Locker v1, Companion Habitat v1, or any other cozy-register flagship — those re-anchor on the direction we're escaping.

---

## Do NOT attach

- Source code (`src/`, palette tokens, painted-plate CSS, Phaser scene files).
- The codebase as a whole.
- Reference screenshots from other games (Rusty's, Stardew, Spiritfarer, NGU, etc.) — mimicry / anchor risk.
- Any cozy-register prior flagship.
- Earlier text docs about the current Rainline direction.

The prompt already captures the constraints in plain English. Attaching the old direction (in code, screenshots of prior cozy wins, or reference comps) re-anchors the model on the direction we're trying to escape.

---

## Send

1. Paste the prompt text from `../CREATIVE_DIRECTION_REBOOT_CLAUDE_DESIGN_PROMPT.md` (use the revised version if you updated it) into a fresh Claude.ai conversation.
2. Attach the 3 (or 4) PNGs in numeric order.
3. Send. Single shot — no follow-ups should be needed for the artifact pass.

If you can't capture the 3 screenshots right now, **send the prompt with no attachments** — that is strictly better than attaching the codebase or older cozy-register flagships.
