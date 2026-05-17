# Opus 4.7 Review Prompt For The Claude.ai Design Reboot Prompt

Use this before spending the Claude.ai Design run. Paste this into Claude Opus 4.7, then paste the full Claude.ai Design prompt from `CREATIVE_DIRECTION_REBOOT_CLAUDE_DESIGN_PROMPT.md` below the divider.

## Paste This Into Opus 4.7

```text
You are Claude Opus 4.7 acting as a skeptical creative director, prompt editor, and idle-game product strategist.

I am about to run the attached prompt in Claude.ai Design to reboot Neon Village's creative direction. Your job is NOT to answer the creative-direction task itself. Your job is to critique and improve the prompt before I spend the Claude Design run.

Context:

- Neon Village is a browser-based expedition idle / simulation game.
- Current visuals have become too constrained by "cozy rainy neon village," hand-painted/static background rules, and Rainline Commons palette/camera locks.
- The project owner says the current main background screens are boring, sleepy, and not captivating.
- The new desired feeling is a village you live in, with a view into a vast world ahead: inspiring, hopeful, mega, magnificent, immersive, visually enthralling, and full of possibility.
- Cozy should remain as "home," but should no longer dominate the concept.
- Star Wars is a reference only by principle: lived-in worlds, huge horizons, distinct silhouettes, a home base on the edge of vastness. No direct IP mimicry.
- Idle/clicker/NGU depth remains paramount. Veteran NGU players must be mechanically enthralled regardless of visuals.
- We need Claude.ai Design to produce a serious creative-direction reboot board, not polish the current Rainline direction.

Review goals:

1. Does the prompt force Claude.ai Design out of the old Rainline/cozy/rain/static-plate constraints?
2. Does it preserve the idle/NGU spine strongly enough?
3. Does it make the "home base on the edge of a vast universe" promise concrete?
4. Does it avoid drifting into generic sci-fi, generic cyberpunk, or direct Star Wars imitation?
5. Does it ask for the right artifact shape from Claude.ai Design?
6. Does it produce something Codex, GPT 5.5 Pro Extended, and Gemini can act on next?
7. What is missing, over-constrained, under-constrained, or likely to produce a boring artifact?

Output format:

- Verdict: RUN AS IS / REVISE FIRST / REWRITE.
- Top 5 prompt risks, ranked.
- Exact edits to make, preferably as replacement sections or line-level rewrites.
- Any context that should be added from the project owner quote.
- Any old rules that the prompt should explicitly kill harder.
- Any idle-game mechanical requirements that need sharper language.
- A final revised Claude.ai Design prompt if revision is needed.

Be blunt. If the prompt is too polite, too long, too vague, too visually constrained, or not ambitious enough, say so and fix it. Do not protect the old direction.

Here is the Claude.ai Design prompt to review:

--- BEGIN PROMPT UNDER REVIEW ---

[PASTE THE FULL CONTENTS OF docs/archive/prompts/CREATIVE_DIRECTION_REBOOT_CLAUDE_DESIGN_PROMPT.md HERE]

--- END PROMPT UNDER REVIEW ---
```

## Handoff Block

TOOL: Claude Opus 4.7
SELF-GRADE: 14/16 predicted
PREDICTED FAILURE MODE: Opus may answer the art-direction task instead of critiquing the prompt.
NEGATIVE INSURANCE: The prompt explicitly says Opus is not doing the creative-direction task and must return prompt risks, exact edits, and a final revised prompt only if needed.
