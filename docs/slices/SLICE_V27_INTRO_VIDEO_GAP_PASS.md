# Slice V27: Intro Video-Gap Pass

**Status:** SHIPPED 2026-05-27 — S1-S8 implemented and locally verified after V26 base was confirmed at HEAD. Public/live-link proof remains the separate active gate.
**Reference docs:** `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/slices/SLICE_V26_INTRO_AUDIT_REMEDIATION.md`.
**Active gate at draft time:** Public/live-link proof on deployed URL (per `docs/INDEX.md` Current Critical Path 2026-05-25). V26 fixed structural intro damage; V27 closes the ambient + world-tonal + feedback-moment issues V26 did not cover.

## Origin

2026-05-27 four-agent parallel critique against the dev's own ~69.7-second intro screen recording (`a0gDH9SsMz.mp4`, 1914x1032 @ 30fps). Lenses → verdicts: `playtest-steam-refunder` REFUND, `playtest-tutorial-skipper` TOLERABLE, `playtest-streamer` DEAD-AIR, `playtest-cyberpunk-lifer` (tonal) WORLD-LIGHT. The recording surfaced 8 distinct issues V26's text-based critique did not catch. The convergent V26-covered ship-blockers (debug bracket tags, 14-grid `dark` text + CURRENT BLOCKER header, duplicate CRANK, "SHOW ME" CTA copy) are NOT in V27 scope — V26 owns them.

## Sub-tasks

Every sub-task has an explicit acceptance criterion. "Done" = criterion verified in the browser at `http://127.0.0.1:5173/` from cleared localStorage state.

### S1 — Resource gain pulse animation
- Files: `src/reimagined/components/ResourceBar.tsx` + `src/reimagined/style.css`.
- When any resource (Scrap / Power / Charge / Height / Insight) increments by player action (crank click, milestone reward, route return), emit a ≤200ms CSS pulse on the resource pill: `scale 1.0 → 1.08 → 1.0` + brief mint outline glow. Per-increment trigger; debounce if multiple ticks land in the same frame.
- Reduced-motion fallback (`prefers-reduced-motion: reduce`): color glow only for ~150ms, no scale change.
- **Acceptance:** from cleared localStorage → click CRANK → Scrap pill visibly pulses. Pulse is large enough to register at 720p stream resolution (a 12-px topbar number cannot swallow it). Pulse fires on milestone rewards too, not only on crank.

### S2 — Stage gear ambient motion (premise contradiction fix)
- File: `src/reimagined/components/Stage.tsx` (painted-gear backdrop).
- The painted gear backdrop must visibly rotate. Outer gear: ~360°/60s (one revolution per minute). If a second gear element exists in the asset, counter-rotate at ~360°/90s. The internal pitch ("a mechanism that has never stopped turning") is currently contradicted by a fully static backdrop — single sharpest tonal miss in the recording.
- Implementation: CSS `transform: rotate(...)` keyframes on the rendered gear element. No new assets. No Phaser work.
- Reduced-motion fallback: gear static but with a soft opacity pulse (e.g., 0.85 → 0.95 → 0.85 over ~4s) to retain "alive" signal.
- **Acceptance:** a 2fps frame sample across any 30s window shows visible angular delta. No manual interaction required to see motion.

### S3 — Milestone celebration card
- Files: new `src/reimagined/components/MilestoneToast.tsx` + integration in the milestone-firing path (`src/reimagined/sim/engine.ts` or wherever the ticker milestone event currently emits — after V26 S13 strips the `[MILESTONE]` bracket prefix, locate by the milestone-id emit).
- When a milestone fires (e.g., 10-pull snack milestone), in addition to the ticker entry, show a transient centered card: ~360x120px, semi-transparent dark bg, mint accent border, milestone name + "FILED" or similar stamp text. ~1500ms dwell, ~300ms fade-out. Click-to-dismiss.
- Reduced-motion fallback: card appears and disappears instantly with the same 1500ms dwell, no fades.
- Positioning: upper-center or right-center; must never overlap CRANK button or NextActionBar.
- **Acceptance:** cranking to the 10-pull milestone produces a visible card moment, not only a ticker line.

### S4 — Tab pill label truncation fix
- Files: `src/reimagined/components/Tabs.tsx` + `src/reimagined/style.css`.
- At fresh-state density the inner WorksPanel tab pills truncate ("REFINERY: Return a…", "PROGRESSION: Find geo…", "WORKSHOP: Find gea…") — observed at frame_0007 of the recording. Truncated descriptions are worse than no descriptions: they hint at depth without delivering. Fix by (a) widening the pill / shortening the description so it fits at default density, OR (b) removing the description line on the inner tab strip entirely (leaving just the tab name).
- May be partially mooted by V26 S4 (locked-tab hiding). Verify post-V26 state first; if visible unlocked tabs still truncate, fix.
- **Acceptance:** no inner tab pill renders `…` ellipsis at fresh-state default density.

### S5 — Tier-rail vertical-pressure encoding
- File: `src/reimagined/components/Stage.tsx` (left-rail tier labels: THE CROWN / RAINLINE/HORIZON / THE RISERS / THE WORKS / TIER 1).
- Current rendering: uniform-weight low-opacity sans-serif on the left margin — reads as decorative sidebar, not a climb-ladder. Tonal lens flagged as biggest world-credibility miss after the static gear.
- Encode vertical pressure visually. Implement at minimum:
  - Top tier (THE CROWN) at smaller font (~0.65em) + lower opacity (~0.25).
  - Bottom / current tier (THE WORKS) at full font + full opacity + left-edge mint anchor dot or accent border.
  - Vertical connecting line OR opacity gradient between tier labels, denser toward the bottom.
- Stacks with V26 S14 (YOU ARE HERE callout) — both target ladder legibility; do not regress S14.
- **Acceptance:** a brand-new player without explanation reads the left rail as a vertical ladder, identifies THE WORKS as their position, and perceives the tiers above as heavier / farther.

### S6 — Onboarding surfaces "Gearwell" as a named place
- File: `src/reimagined/components/TitleOverlay.tsx` (preferred) OR a first-session inline element near Stage.
- The recording contains zero player-visible references to "Gearwell" in 69 seconds despite Gearwell being the named colossal mechanism per `docs/CREATIVE_DIRECTION_2026_05_17.md`. After V26 S1 strips the title flavor paragraph, the onboarding has no slot where the word lands.
- Pick the least intrusive option:
  - **Preferred:** extend the title tagline. "CLIMB THE DEEPS." → "CLIMB THE DEEPS OF THE GEARWELL." Single line; respects V26 S1's "title screen has only wordmark + tagline + CTA" rule.
  - **Fallback:** a single first-session inline label rendered once near the Stage backdrop ("THE GEARWELL — TIER 1: THE WORKS") that dismisses on first crank.
- **Acceptance:** at least one player-visible string contains "Gearwell" within the first 60 seconds of fresh-state play. No new paragraphs introduced. V26 S1 single-tagline rule remains intact (no return of the 34-word flavor paragraph).

### S7 — RESET button first-session hide
- Files: `src/reimagined/components/ResourceBar.tsx` (topbar) + `src/reimagined/components/SettingsMenu.tsx`.
- The RESET button is visible in the topbar at fresh-state Cycle 1. To a refund-archetype buyer, prominent RESET at second 5 plants "this is a resettable dead-end" before they've earned the right to think it.
- Move RESET into the Settings menu (which V26 S12 renames to SETTINGS / gear icon). Reset becomes "Settings → Reset save (with confirm dialog)".
- **Acceptance:** fresh state — no RESET button visible in topbar. RESET still reachable through Settings menu with explicit confirm prompt.

### S8 — Verify V26 S3 actually works at fresh load
- File: `src/reimagined/sim/engine.ts` (`getNextActionTarget`).
- The 2026-05-27 recording shows "Pull the Hand Crank for immediate Scrap" as the NextAction at frame_0010 — implying V26 S3 either already works or was already correct pre-V26. After V26 ships, explicitly verify the spec'd behavior at fresh load.
- **Acceptance:** from cleared localStorage → page load → NextAction reads a crank-pointing instruction. After 1+ crank lands AND Scrap meets Hire-Fixer cost → bar promotes to the Hire-Fixer objective. Self-report includes explicit "S8 verified" line, not silent pass.

## In scope

- Every issue enumerated in S1–S8.
- `src/reimagined/**` components, `src/reimagined/sim/engine.ts` (S3 milestone emit, S8 verify), `src/reimagined/style.css`. May touch `src/styles/chromeTokens.css` for any new animation tokens.
- `docs/INDEX.md` slice row append. **If `docs/INDEX.md` is dirty at start, render the row inline in the final report for hand-application rather than editing the file mid-flight.**

## Out of scope

- Re-doing anything V26 S1–S17 covers — V26 owns those.
- New systems, new content, balance changes.
- `src/sim/save.ts` schema changes (per `CLAUDE.md` hard rule).
- Combat / equipment / large world map / many NPCs / relationship systems / market sim / backend / accounts / cloud saves / Steam integration / multiplayer (per `AGENTS.md`).
- Visual asset regeneration — S2 animates the existing painted gear asset via CSS transform.
- Phaser scene work — Stage motion is CSS on the rendered React/SVG layer, not Phaser.
- Live-link / Vercel deployment — separate gate.

## Iteration floor

**At least 4 verified passes** per `docs/CODEX_EXECUTION_CONTRACT.md` §Iteration Contract. Suggested batching (each pass = build + browser proof + acceptance check):

1. **S1 + S3** — resource pulse + milestone card (both feedback/animation).
2. **S2 + S5** — gear motion + tier-rail vertical encoding (both Stage upgrades).
3. **S4 + S7** — tab truncation + RESET hide (chrome cleanup).
4. **S6 + S8** — Gearwell surface + verify V26 S3.

One pass may land multiple S-items; the floor counts verified iterations.

## Forbidden stops

- "good enough" — every S has an explicit acceptance criterion.
- "V26 already covers this" — V26 covers a different set; only the 8 V27 items are in scope.
- "animation library needed" — use CSS keyframes or `requestAnimationFrame`; no new deps.
- "milestone path is complex" — the firing path already emits ticker entries. Splice a transient component subscription onto the same emit.
- "design choice" — every S has a synthesized fix direction in this spec. Decide.

## Verification rigor

Per `docs/CODEX_EXECUTION_CONTRACT.md` §Verification Ladder for UI/React work:

- Targeted vitest first; `npm.cmd run test` after surface touches >2 components in a pass.
- `npm.cmd run build` every iteration.
- Browser proof at `http://127.0.0.1:5173/` every iteration — clear localStorage, dismiss title, walk the first 60 seconds, confirm each S in the pass meets its acceptance criterion.
- `npm.cmd run visual:qa` after passes 1, 2, and 4. Inspect `test-results/visual-qa/latest/summary.md` and `screenshot-grid.png`.
- Reduced-motion verification for each animation S (S1, S2, S3): toggle `prefers-reduced-motion: reduce` via DevTools emulation and verify the spec'd fallback fires.
- `git diff --check` always.

## Self-evaluation report (required at end of run)

Produce at end:

- Files changed (full list).
- Commands run (full list).
- Tests passed/failed.
- Behavior implemented — **one line per S1–S8 stating yes / no / partial against the acceptance criterion**.
- Reduced-motion verification result per animation S (S1, S2, S3).
- Known risks / limitations.
- Recommended next step. Suggested: re-record a fresh 60-second intro session and re-run the four-agent video critique swarm (steam-refunder, tutorial-skipper, streamer, cyberpunk-lifer tonal). Confirm verdicts shift to KEEP / GENUINE-DEPTH-VISIBLE / RETAIN / WORLD-PRESENT before promoting to the live-link gate.

## docs/INDEX.md entry to append

Add this row to the `slices/` table in `docs/INDEX.md` in the same commit that updates the spec status (or render inline if INDEX is dirty at start):

```
| [`slices/SLICE_V27_INTRO_VIDEO_GAP_PASS.md`](slices/SLICE_V27_INTRO_VIDEO_GAP_PASS.md) | SHIPPED 2026-05-27 | 8 sub-tasks closing the V26-missed gaps from the 2026-05-27 video-evidence critique (refunder / skipper / streamer / tonal). Ambient motion, world-tonal anchors, feedback-moment animation. |
```
