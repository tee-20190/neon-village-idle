# Slice V26: Intro Audit Remediation

**Status:** Shipped - 2026-05-27. S1-S17 implemented and verified through six Codex passes.
**Reference docs:** `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`.
**Active gate at draft time:** Public/live-link proof on deployed URL (per `docs/INDEX.md` Current Critical Path 2026-05-25). This slice unblocks the gate — a Steam-refund-decision player quits during the first 3 minutes of the build as it ships today, so the live-link gate cannot succeed until the intro is repaired.

## Origin

2026-05-27 four-agent parallel playtest swarm against the live combined prototype (commit `84eac37`, post Phase 1+2 player panel remediation). Lenses: `playtest-steam-refunder`, `playtest-hand-holder`, `playtest-colorblind-audit`, `playtest-tutorial-skipper`. Convergent verdict: **REFUND / UNPLAYABLE / FAILS (3 HIGH) / OFFENSIVE**. All four lenses agreed the first 3 minutes is broken; no dissent. 24 distinct issues catalogued, synthesized below into 17 surface-grouped sub-tasks.

## Sub-tasks (grouped by file/surface)

Every sub-task has an explicit acceptance criterion. "Done" = criterion verified in the browser at `http://127.0.0.1:5173/` from a fresh localStorage state.

### S1 — TitleOverlay: strip flavor paragraph
- File: `src/reimagined/components/TitleOverlay.tsx`.
- Delete the 34-word flavor paragraph ("You are a Fixer in The Works — the bottom tier…"). Keep title "WHAT TURNS ABOVE", tagline "CLIMB THE DEEPS.", single CTA "ENTER THE WORKS".
- **Acceptance:** zero paragraph text between tagline and CTA. The only player-visible strings on the overlay are wordmark, tagline, button label.

### S2 — App shell: gate mounting on `state.hasSeenTitle`
- File: `src/reimagined/App.tsx` (currently renders Stage/Tabs/Panels/StageProgress/NextActionBar/Ticker unconditionally with TitleOverlay layered on top).
- Conditional render: do not mount Stage, NextActionBar, StageProgress, Tabs, the active panel, or Ticker until `state.hasSeenTitle === true`. ResourceBar can stay (it carries no first-impression damage) or also gate it — implementer's call.
- **Acceptance:** before clicking ENTER THE WORKS, the page DOM contains only the TitleOverlay (plus painted background). No tab strip, no 14-item progress grid, no panels leaking through the scrim.

### S3 — NextActionBar first-session objective wired to manual-crank
- File: `src/reimagined/sim/engine.ts` → `getNextActionTarget`.
- When state is fresh (Cycle 1, 0 cranks, 0 Scrap), return `manual-crank` as the target with CTA copy "Pull the Hand Crank" (or equivalent). Only promote to "Hire another Fixer" or other upgrade objectives after the player has cranked at least once AND Scrap meets the upgrade cost.
- **Acceptance:** fresh load → dismiss title → NextActionBar reads a crank-pointing instruction. After 1+ crank lands and Scrap ≥ Hire Fixer cost, the bar advances.

### S4 — Tabs: hide locked tabs, add active-tab glyph, fix cue badges, realign short labels
- File: `src/reimagined/components/Tabs.tsx` + `src/reimagined/style.css`.
- Hide locked tabs entirely at first session OR collapse them into a single trailing "More to unlock (N)" pill. Render only the unlocked tabs (initially just THE WORKS).
- Active tab gets a `▶` glyph (or filled dot) prefix in addition to the existing 2px mint underline. The shape signal is non-color-redundant (colorblind requirement).
- Cue-state tabs (`is-objective-tab`, `is-cue-ready`, `is-cue-reward`) get a `.wta-tab-badge` with a count or `!` glyph — badge infrastructure already exists at `style.css:896`.
- Tab short-labels (responsive truncation) realigned: "Asc" for Ascend (not "Exp"), "Load" for Loadout (not "Gear"), "Wkbn" for Workbench (not "Bench"). Aliases that don't abbreviate the actual tab name mislead skipper-archetype players.
- On disabled-tab click (if any locked tab remains visible), fire an inline flash + transient tooltip with the unlock condition. No dead clicks.
- **Acceptance:** fresh state — tab strip shows 1 active tab + "More to unlock" placeholder. Active tab carries a glyph not just color. Cue states render badges. No tab short-label points at the wrong tab. Disabled-tab clicks produce visible feedback.

### S5 — StageProgress: collapse 14-item grid, kill "dark"/"lit" DOM-text leak, rename labels
- File: `src/reimagined/components/StageProgress.tsx` + `style.css`.
- 14-item progress grid: collapsed by default. Only the next-milestone summary line ("Sump Salvage Dive needs 30 Scrap, 15 Power.") shows above. Disclosure widget expands the full grid for players who want it.
- Remove the literal text content `"dark"` / `"lit"` rendered next to each milestone name (currently leaks the `data-status` attribute as visible DOM text). Replace with: lock icon glyph for dark, lit icon for lit, plus `aria-label` for screen readers. The status carries via icon + opacity, not raw text.
- Rename header "CURRENT BLOCKER" → "NEXT MILESTONE" (the current wording reads as failure state to refund-archetype players).
- Rename counter "0/14 LIT" → "0/14 milestones reached" — or hide the counter until the first milestone lights.
- Replace jargon "launch cost" with explicit numeric requirement breakdown ("needs 30 Scrap, 15 Power").
- **Acceptance:** fresh state — only the next-milestone summary line is visible. Grid hidden behind disclosure. No raw `dark`/`lit` strings in DOM. Counter reads in plain language. Header reads "NEXT MILESTONE" not "CURRENT BLOCKER".

### S6 — Panel prose paragraphs → tooltips; jargon replacement
- File: `src/reimagined/components/WorksPanel.tsx` (covers HAND CRANK, UPGRADES, FIXERS, JOBS subsections).
- Each section's intro paragraph moves to a `(?)` icon next to the section header. Hover/tap reveals the prose. The button or first action element leads the section visually.
- Specific jargon replacements:
  - "snack milestone" → "first reward"
  - "grace pulls before recovery matters" → "free pulls"
  - "Active clicking speeds the first loop. Pull the crank for immediate Scrap; once Power is online, each pull also throws a small spark into the ledger…" → tooltip only.
  - "Permanent improvements to The Works. Buy these before routing more economy through systems." → "Upgrades make your Fixers and Crank more efficient."
  - "Dispatch fixers from the conveyor. Idle fixers wait at the bench. Equip them in the Loadout panel once drops arrive." → tooltip only.
  - "Pick a job for an idle fixer. Longer hauls yield more, but tie up the fixer." → tooltip only.
- **Acceptance:** each panel section leads with a button/card, not a paragraph. Prose only appears on tooltip activation. No "snack milestone" or "grace pulls" strings remain visible by default.

### S7 — Single CRANK button (kill the duplicate)
- Files: `src/reimagined/components/Stage.tsx` (carries `.wta-clicker-hotspot` in the diorama) + `src/reimagined/components/WorksPanel.tsx` (carries `.wta-clicker-button`).
- Two CRANK buttons render simultaneously with the same label and gain. Resolve: keep the Stage diorama hotspot as the primary (painted-into-scene affordance). Remove the WorksPanel CRANK button entirely, OR shrink it to ~40% size with a "(or click here)" label so the redundancy is explicit.
- **Acceptance:** one primary CRANK CTA is visually dominant. If both remain, the secondary is clearly subordinated.

### S8 — ResourceBar: show all 5 resources, kill duplicate per-second strip
- File: `src/reimagined/components/ResourceBar.tsx` + Stage diorama footer (`src/reimagined/components/Stage.tsx`).
- ResourceBar header renders all 5 resources (Scrap, Power, Charge, Height, Insight) from minute 1. Zero-value resources ghost at ~0.4 opacity so they're present-but-de-emphasized, signaling "this exists, you'll unlock it" without dominating attention.
- Stage diorama footer's per-second strip ("0.0/S SCRAP / 0.0/S POWER / 0.0/S CHARGE / 0M / 0 INSIGHT") removed OR repurposed to show only non-zero rates. The duplicate display in two formats confuses refund-archetype players.
- Format clarity: per-second values prefix with `+` so "+0.0/s" reads as gain-rate, not absolute value.
- **Acceptance:** header shows 5 resource slots. Diorama footer no longer duplicates the topbar. "/S" reads unambiguously as a rate.

### S9 — NextActionBar CTA: fill + glyph + copy
- File: `src/reimagined/components/NextActionBar.tsx` + `style.css` (`.wta-nextaction-cta`).
- Fill the CTA background (solid mint `#84f7d5` fill, dark text inside) so the button is a distinct filled element vs the surrounding instruction text. Current implementation collapses to 1.00:1 simulated deuteranopia contrast — the CTA is invisible to colorblind players as a separate element.
- Add a `→` glyph after the CTA label for non-color shape signal.
- Replace "SHOW ME" literal with destination tab name + arrow, e.g., "WORKS →" or "GO →". "SHOW ME" reads as tutorial-assistant babysitting to skipper-archetype players.
- **Acceptance:** under DevTools deuteranopia CSS filter, the CTA is visually distinct from the surrounding sentence. Copy is destination-named, not "SHOW ME".

### S10 — (Active tab colorblind redundancy: covered in S4. Cross-reference only.)

### S11 — Amber/coral disambiguation: warning glyph + token contrast
- File: `style.css` (`.wta-missing-costs`, `.wta-warning-card`).
- Prepend a `⚠` glyph (via CSS `::before` or component change) to error/missing-cost states. Today they rely solely on coral color, which collapses to ~1.20:1 against the amber cost-indicator under deuteranopia.
- Optional: shift the coral or amber token enough perceptual distance that deut-sim contrast between the two tokens reaches ≥ 3:1. If shifting tokens, update both `style.css` definitions and `src/styles/chromeTokens.css` if mirrored.
- **Acceptance:** error states carry an icon glyph. Under deut simulation, amber-cost and coral-error are distinguishable by shape even if color collapses.

### S12 — SettingsMenu: rename trigger + collapse stage-view paragraph
- Files: `src/reimagined/components/ResourceBar.tsx` (MENU button label) + `src/reimagined/components/SettingsMenu.tsx`.
- Rename the "MENU" button to "SETTINGS", or replace with a `⚙` gear icon. "MENU" implies nav (go to title / quit), but the contents are settings (Reduced motion, Sound, Density, Save/export).
- Stage view section's 5-line all-caps description paragraph ("CAPTURE MODE STABILIZES SCREENSHOTS; PRESENTATION ADDS A GEARWELL WORDMARK WITHOUT CHANGING THE SIM.") collapses to one line by default. Move detail to a tooltip or an "Advanced" subsection.
- **Acceptance:** header reads "SETTINGS" (or shows gear icon). Stage view section is single-line by default.

### S13 — Ticker: strip debug tags from player-visible log entries
- File: `src/reimagined/components/Ticker.tsx` (or wherever log entries get rendered).
- Strip `[ACTION]`, `[*]`, and any other bracket-prefixed debug tags from player-facing log entries. Entries should read as flavor-tinted feedback, not log output.
- **Acceptance:** no entry in the ticker contains a `[BRACKET]` prefix visible to the player.

### S14 — World map: "YOU ARE HERE" callout + tier badges
- File: `src/reimagined/components/Stage.tsx` (Stage diorama component).
- Add a single callout "YOU ARE HERE: THE WORKS — TIER 1" anchored to the current tier on the world map. Today the map shows THE VEIL / THE CROWN / RAINLINE / HORIZON / THE RISERS as decorative-looking text — players don't know it's the ascension ladder, and they don't know which tier is "now".
- Add faint TIER N badges or "LOCKED" overlay glyphs on tiers above current.
- **Acceptance:** brand-new player sees their position labeled; locked tiers signal as locked future content (not decoration, not playable now).

### S15 — Resource icon glyphs (LOW)
- File: `src/reimagined/components/ResourceBar.tsx` + `style.css`.
- Add a small icon prefix per resource type in the header pill: a glyph each for Scrap / Power / Light / Charge / Height / Insight. Reduces eye-travel on the crowded topbar and adds non-color signal.
- **Acceptance:** each resource pill has a glyph + label, not label alone.

### S16 — Fixer is-selected glyph
- File: `src/reimagined/components/WorksPanel.tsx` (fixer rows) + `style.css` (`.wta-fixer.is-selected`).
- Add a `✓` or filled-dot glyph inside the selected fixer row. Keep the existing border-color shift.
- **Acceptance:** selected fixer rows carry both border + glyph indicator.

### S17 — UPGRADES jargon header rewrite
- File: `src/reimagined/components/WorksPanel.tsx` (UPGRADES section header).
- Replace "Permanent improvements to The Works. Buy these before routing more economy through systems." (jargon: "routing more economy through systems") with "Upgrades make your Fixers and Crank more efficient." (already covered in S6 jargon list — cross-referenced here for traceability.)
- **Acceptance:** no "routing more economy" string in the UPGRADES panel.

## In scope

- Every issue enumerated in S1–S17 above.
- `src/reimagined/**` components, `src/reimagined/sim/engine.ts` (NextActionBar logic in S3 only), `src/reimagined/style.css` and `src/styles/chromeTokens.css` for accessibility tokens.
- `docs/INDEX.md` slice table: append the V26 row. **If `docs/INDEX.md` is dirty in the working tree at start, render the row inline in the final report for hand-application rather than editing the file mid-flight.**

## Out of scope

- New systems, new content, new balance changes.
- Combat / equipment / large world map / many NPCs / relationship systems / market sim / backend / accounts / cloud saves / Steam integration / multiplayer (per `AGENTS.md` scope exclusions).
- `src/sim/save.ts` schema changes (per `CLAUDE.md` hard rule — never modify save schema without an explicit slice spec naming the version bump).
- Visual asset regeneration (no Gemini/Veo/Lyria work; existing assets only).
- Phaser scene work (no walkable hub; `project_walkable_hub_killed_2026_05_17` memory still applies).
- Live-link / Vercel deployment (separate gate; this slice unblocks it but doesn't ship it).

## Iteration floor

**At least 6 verified passes** per `docs/CODEX_EXECUTION_CONTRACT.md` §Iteration Contract for unattended `/goal`. The fix list spans 11 distinct files / surfaces. Suggested batching (one pass per logical group):

1. S1 + S2 + S7: title overlay + shell-gate + duplicate CRANK kill (smallest changes, biggest visual impact).
2. S3 + S4 (excluding cue-state badge work): first-session objective + locked-tab hiding + tab realignment.
3. S5 + S6 + S17: StageProgress collapse + "dark" text removal + panel prose-to-tooltip + jargon swaps.
4. S8 + S15: ResourceBar consolidation + resource icons.
5. S9 + S11 + S4-active-tab-glyph + S16: colorblind redundancy pass (all shape/glyph additions batched).
6. S12 + S13 + S14: polish + map callout + settings rename + ticker debug-tag strip.

One pass may land multiple S-items; the floor counts verified iterations (each with build + browser proof), not S-items.

## Forbidden stops

- "good enough" — every S has an explicit acceptance criterion. Criterion not met → pass not done.
- "design work needed" — every S includes a synthesized fix direction. Design is decided.
- "test infra too complex" — `npm.cmd run visual:qa` + targeted vitest + `http://127.0.0.1:5173/` browser proof are the existing harness. Use them.
- "high items shipped, mid/low can wait" — colorblind HIGH and MEDIUM both ship in this slice. Polish items S12–S17 ship in this slice.
- "the colorblind items can ship in a follow-up slice" — they ship here. 3 deuteranopia HARD fails block accessibility ship-readiness.

## Verification rigor

Per `docs/CODEX_EXECUTION_CONTRACT.md` §Verification Ladder for UI/React work:

- Targeted vitest first; `npm.cmd run test` after surface touches >2 components in a pass.
- `npm.cmd run build` every iteration (UI surface).
- Browser proof at `http://127.0.0.1:5173/` every iteration — clear localStorage, dismiss title, walk the first 3 minutes, confirm each S in the pass meets its acceptance criterion. The walkthrough mirrors the playtest swarm's path.
- `npm.cmd run visual:qa` after passes 1 + 3 + 5; review `test-results/visual-qa/latest/summary.md` and `screenshot-grid.png`.
- Colorblind passes (S9, S11, S4 active-tab-glyph, S16 fixer-glyph): verify under a deuteranopia simulation. Apply DevTools CSS filter or use `preview_eval` to inject `filter: url('#deuteranopia')` and re-screenshot. Confirm CTA, active tab, error states remain distinguishable.
- `git diff --check` always.

## Self-evaluation report (required at end of run)

Produce at end:

- Files changed (full list).
- Commands run (full list).
- Tests passed/failed.
- Behavior implemented — **one line per S1–S17 stating yes / no / partial against the acceptance criterion**.
- Known risks / limitations.
- Recommended next step. Suggested: re-run the four-agent playtest swarm (steam-refunder, hand-holder, colorblind-audit, tutorial-skipper) against the post-fix build to confirm verdicts shift from REFUND/UNPLAYABLE/FAILS/OFFENSIVE to at least HOLD/TOLERABLE/PASSES/TOLERABLE before promoting to live-link gate.

## docs/INDEX.md entry to append

Add this row to the `slices/` table in `docs/INDEX.md` in the same commit that updates the spec status (or render inline if INDEX is dirty at start):

```
| [`slices/SLICE_V26_INTRO_AUDIT_REMEDIATION.md`](slices/SLICE_V26_INTRO_AUDIT_REMEDIATION.md) | Draft | First-3-min intro fix pass — 17 sub-tasks from 2026-05-27 4-agent playtest swarm (refund/unplayable/colorblind-fail/offensive convergent verdict) |
```
