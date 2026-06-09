> **ARCHIVED 2026-06-09** — Executed gameplan; work completed.

# Player Complaint Audit And Implementation Gameplan

Date: 2026-05-08

Scope: exhaustive critical review of the current Neon Village Idle working tree from a potential player complaint perspective. This is written as a next-session implementation plan for Codex, not as a historical recap.

Goal standard: anything a reasonable new or returning player could complain about should be named here unless the current browser, sim, test, or build evidence already disproved it.

Current repo warning: the checkout was dirty before this audit only because `scripts/convert-sfx-stings.sh` was untracked. Do not stage, delete, or rewrite that script unless the next task explicitly owns it.

## Evidence Used

- Browser playthrough in the Codex in-app browser at `http://127.0.0.1:5173/`.
- Fresh title screen review at desktop, tablet-ish, and mobile viewports.
- Fresh `New Village` first-run path through:
  - title screen,
  - settings and credits,
  - Glowhouse first action,
  - Solder Nook first conversion,
  - Lantern Gate first dispatch,
  - Market Alley return,
  - Project Board readiness via QA state,
  - Major Expedition readiness,
  - Major Expedition confirmation and ceremony,
  - post-prestige Memory Primer,
  - Signal Archive,
  - Rainline Conditions,
  - Watershed readiness,
  - Atlas first-route picker state.
- Responsive checks at:
  - 1280 x 720,
  - 1024 x 700,
  - 390 x 844.
- Browser console spot checks: no current console warnings or errors observed in the inspected flows.
- `npm.cmd run balance:sim`: passed.
- `npm.cmd run balance:sim:forced-upgrades`: passed.
- `npm.cmd test`: passed, 48 files and 349 tests.
- `npm.cmd run build`: passed.

## Blunt Verdict

The current game is no longer a placeholder shell. The first run, prestige, post-prestige, and Watershed targets exist; the sim reaches them; the test suite is green; and multiple earlier UI failures have been fixed.

It is still not at the requested "nothing left to complain about" bar. The remaining player complaints are mostly about trust, focus, and friction:

- the first required panel actions are hidden below the fold;
- route-return summaries exist, but they are too bulky, sometimes stale, and often point at the wrong visible context;
- late-game objective buttons open Prestige but do not focus Signal Archive, Conditions, or Watershed;
- Atlas first-route selection is not reliably reachable/clickable in the integrated game;
- mobile and 1024-wide layouts collide with Phaser prompts and expose debug-like labels;
- the midgame has legitimate repetition and upgrade-guidance complaints even though the balance windows pass.

The next session should not add content. It should burn down these complaints until the current content is obvious, focused, and hard to misread.

## Retired Complaints

Do not waste the next implementation session re-fixing stale issues unless fresh evidence proves they regressed.

- Title screen polish is materially better. The main title, version, primary menu, footer, settings, and credits are now coherent.
- The old visible studio placeholder and Claude/meta credits complaint is fixed in the inspected title/credits surfaces.
- Settings now has a visible close button.
- Achievements are collapsed by default, and locked achievements are hidden when expanded.
- The old desktop right-edge duplicated app slice was not visible in the checked 1280 x 720, 1024 x 700, or 390 x 844 passes.
- Lantern Gate no longer presents the full old spreadsheet wall at first contact. Locked route cards are much more compact, and accessible labels are concise.
- Project Board is substantially clearer than before. Purpose, effect, source, and fallback labels are understandable.
- Late-game QA fixtures now exist in `src/ui/qaState.ts`.
- The Major Expedition surface is much more readable than older notes suggested.
- The first Major Expedition ceremony modal is a strong surface and should be preserved.
- Post-prestige Memory Primer focus is good in the dedicated `post-prestige` QA state.
- The test suite and build pass on the current codebase.

## Non-Negotiable Implementation Constraints

- Work directly on `main`. Do not create feature branches.
- Preserve `getRunObjective` as the single canonical objective source. Do not add an agenda, quest, or parallel objective layer.
- Keep the architecture split:
  - sim core owns progression math and objective truth;
  - Phaser owns village rendering, prompts, movement, and ambient visuals;
  - React owns panels, HUD, quickbar, map, notifications, and dashboards.
- Do not add combat, equipment, large world map, many NPCs, relationship systems, market simulation, backend, accounts, cloud saves, Steam integration, or multiplayer.
- Prefer existing UI surfaces. Do not create new top-level panels.
- For UI changes, verify with the in-app browser at the relevant viewport after targeted tests, full tests, and build.

## P0 Complaints

These are valid first-session or trust-breaking complaints. Fix these first.

### P0.1 First Required Actions Are Buried Below The Fold

Evidence:

- Fresh run objective starts with `Grow once in the Glowhouse`.
- Clicking `Open Glowhouse` opens the panel, but the visible first viewport shows the building art, flavor, and upper panel content. The required `Grow once` button is below the fold.
- The same pattern appears for Solder Nook. `Press 1 part` exists, but the player has to scroll before the required first action is visible.
- The objective strip can name the right action, but the panel layout hides the thing the strip tells the player to do.

Player complaint:

"The game told me to press Grow once, but I opened the Glowhouse and could not see the button."

Likely implementation area:

- `src/App.tsx`
- `src/App.css`
- panel components for Glowhouse and Solder Nook
- `ObjectivePanelMarker` usage

Fix direction:

1. When an objective opens a target panel, the actionable objective control must be visible without manual scrolling at 1280 x 720, 1024 x 700, and 390 x 844.
2. Reuse the existing objective marker pattern instead of inventing a new tutorial layer.
3. If the hero/art block pushes the action below the fold, reduce, collapse, or reorder it during first-run objective states.
4. Consider a target-scroll behavior only if it is deterministic and does not fight panel state. Prefer layout that naturally puts the action in view.
5. Keep the objective action label in `RunObjective.actionLabel`; do not duplicate objective wording in component-local state.

Acceptance:

- Starting a new game and clicking `Open Glowhouse` shows `Grow once` in the first visible panel viewport.
- After `Grow once`, clicking `Open Solder Nook` shows `Press 1 part` in the first visible panel viewport.
- No first-run objective requires the player to scroll before seeing its required button.
- The in-panel marker points to the exact required action, not just the correct building.

Suggested verification:

- `npm.cmd test`
- `npm.cmd run build`
- Browser fresh run at 1280 x 720 through Glowhouse and Solder Nook.
- Browser fresh run at 390 x 844 through the same steps.

### P0.2 Route-Return Summary Is Visible But Noisy And Misaligned

Evidence:

- Market Alley return is no longer silent. A return summary appears in the Gate panel.
- The summary is bulky enough to cover or crowd the route card and dispatch area.
- It includes stale dispatch text, for example the old "crew rolled out" departure notification inside the return context.
- The next objective after Market Alley return was `Press parts for Skylights`, but the open panel was still Lantern Gate.
- In the `first-project-ready` QA state, the return summary overlays the Project Board and creates duplicate-looking `Build project` actions.

Player complaint:

"The expedition came back, but the summary is cluttered and the next step is not where I am looking."

Likely implementation area:

- route-return summary model/presentation
- notification/feed filtering
- panel shell objective/return surfaces
- `src/ui/gameController.ts`
- `src/App.tsx`

Fix direction:

1. Separate departure notifications from return summaries. A return summary should not replay dispatch text as if it were part of the reward.
2. Compact the return summary. It should include:
   - route name,
   - first-clear or repeat-clear status,
   - resource gains,
   - unlocked or advanced target,
   - one next action.
3. If the next action targets a different panel, show a clear CTA that opens the exact target panel and target marker.
4. Avoid duplicate primary actions. If the summary says `Build project`, do not also leave an equally prominent duplicate directly beneath it without hierarchy.
5. Make return summaries dismissible, but do not require dismissal before the next action is possible.

Acceptance:

- First Market Alley return says what came back and what it unlocked or points to next.
- First Flooded Server Farm return makes `Patch Glowhouse Skylights` obvious without burying it.
- Return summary copy contains no stale departure notification.
- Summary never obscures the only visible next action.

Suggested verification:

- Fresh browser run through Market Alley return.
- `?qaState=first-project-ready` browser pass.
- Component or controller test that departure feed entries do not appear in return summary data.

### P0.3 Late Prestige Objectives Open The Wrong Visible Section

Evidence:

- `?qaState=signal-archive` shows objective `File Rainline Markers`, button `Open Signal Archive`.
- Clicking/opening that state lands on the top of the Prestige panel. The first visible viewport is Major Expedition and completed/disabled readiness context, not Signal Archive.
- `?qaState=rainline-condition` shows objective `Set Switchyard Blackout`, button `Open Conditions`, but again opens the top of Prestige rather than Conditions.
- `?qaState=watershed-ready` shows objective `Hold the Watershed Ceremony`, button `Open ceremony`, but the first viewport again starts with Major Expedition content.
- Completed Memory Primer content sits above current late-game targets and forces the player to dig.

Player complaint:

"I clicked Open Signal Archive, but the game opened a giant prestige page and made me hunt for the archive."

Likely implementation area:

- `src/ui/PrestigePanel.tsx`
- `src/sim/objectives.ts`
- panel focus/section ordering logic in `src/App.tsx`

Fix direction:

1. Add objective-aware section focus inside the existing Prestige panel.
2. Do not add a new Prestige sub-router unless the existing component is already structured for it. A simple focus prop or section ordering helper is enough.
3. When objective target is:
   - Memory Primer: show Memory Primer first.
   - Signal Archive: show Signal Archive first.
   - Rainline Conditions: show Conditions first.
   - Watershed: show Watershed ceremony first.
   - Major Expedition: show Major Expedition first.
4. Collapse or summarize completed non-current systems above the target.
5. Remove useless purchased-primer visible-value lines such as `biomass 11.3/s -> 11.3/s`. A purchased card should say it is remembered and what it did, not show a no-op delta.

Acceptance:

- `Open Signal Archive` puts a fileable record in the first visible Prestige viewport.
- `Open Conditions` puts the target condition controls in the first visible viewport.
- `Open ceremony` puts the Watershed ceremony action in the first visible viewport.
- Completed Memory Primer cards do not crowd late-game objectives.
- No purchased primer card displays a no-op before/after value.

Suggested verification:

- Browser:
  - `?qaState=signal-archive`
  - `?qaState=rainline-condition`
  - `?qaState=watershed-ready`
  - `?qaState=post-prestige`
- `npm.cmd test`
- `npm.cmd run build`

### P0.4 Atlas First-Route Picker Re-Entry Is Broken Or Too Fragile

Evidence:

- `?qaState=first-route-picker` opens Atlas, but the objective still reads `Hold the Watershed Ceremony`.
- The state is intended to expose first-route picking, but objective priority appears to select Watershed instead.
- The `Pick your first route` button exists in the DOM and tests pass at component level.
- In the integrated browser, clicking or pressing the visible `Pick your first route` control did not open the picker modal during the audit.
- The CTA is visually small and positioned inside the map enough that it is easy to miss.

Player complaint:

"I skipped a route choice and cannot find or open it again."

Likely implementation area:

- `src/sim/objectives.ts`
- `src/ui/AtlasPanel.tsx`
- `src/ui/FirstRoutePicker.tsx`
- Atlas panel click/overlay layering
- `src/ui/qaState.ts`

Fix direction:

1. Fix objective priority when `world.firstRouteId` is null and cleared route options exist. First-route selection should have an explicit canonical objective when it is player-actionable.
2. Verify that Atlas CTA click handlers are not blocked by map overlay layers, transformed containers, or stale disabled state.
3. Make the re-entry CTA visually prominent in the first Atlas viewport, not a small map annotation.
4. Keep `Choose later` valid, but ensure it creates a persistent visible route back to the choice.
5. Add an integrated App test or browser-oriented regression note because component tests currently do not catch the integrated failure.

Acceptance:

- `?qaState=first-route-picker` objective is about choosing or pinning the first route, not Watershed.
- Clicking `Pick your first route` in the running app opens the modal.
- Confirming a route updates state and dismisses the CTA.
- Choosing later does not spam the modal, but leaves an obvious Atlas re-entry affordance.

Suggested verification:

- `npm.cmd test`
- Browser `?qaState=first-route-picker` at 1280 x 720 and 390 x 844.
- Confirm route selection in the integrated app, not only component tests.

### P0.5 Phaser Prompts Collide With UI And Expose Debug-Like Text

Evidence:

- At 1024 x 700, the bottom resource strip and quickbar overlap or crowd a large Phaser prompt.
- The visible prompt includes `E / click: Exit to Commons`.
- The view also exposes `DEV Glowhouse Interior` style text.
- On mobile, a huge `E / click: Exit to Commons` prompt sits across the lower playfield above the resource/quickbar stack.

Player complaint:

"Why is there a desktop keyboard prompt covering the game on mobile, and why am I seeing DEV text?"

Likely implementation area:

- Phaser prompt rendering
- `src/village` or `src/phaser/village` prompt labels
- responsive app layout in `src/App.css`

Fix direction:

1. Remove or gate debug-like `DEV` labels from player-facing village prompts.
2. Use input-context-aware prompt copy:
   - desktop: `Press E or click to exit`
   - touch/mobile: `Tap to exit`
3. Reserve safe area above resource/quickbar strips so prompts cannot overlap controls.
4. Consider reducing prompt size at narrow heights and on mobile.
5. Verify both default exterior and interior/zone states.

Acceptance:

- No production player-facing prompt includes `DEV`.
- Mobile does not show desktop-only `E` instructions as the primary prompt.
- Prompt text does not overlap resource strip, quickbar, or panel controls at 1024 x 700 or 390 x 844.

Suggested verification:

- Browser 1024 x 700 interior and exterior.
- Browser 390 x 844 interior and exterior.
- Screenshot review after any CSS or Phaser prompt changes.

## P1 Complaints

These are serious enough to become negative reviews, but should follow the P0 trust fixes.

### P1.1 Objective Strip Still Loses Action Context After Opening A Panel

Evidence:

- When a panel opens, the strip can still feel like it is one step behind if the required action is inside the panel.
- After route returns, the current objective may point to Solder or Project Board while a different panel remains open.
- The objective action is correct more often than older builds, but visible context still lags the real next action.

Player complaint:

"The next-step button opened something, but the screen I am looking at does not feel like the next step."

Fix direction:

1. Treat objective open actions and panel-local markers as a single contract.
2. If objective action opens a panel, the panel must visibly acknowledge that objective.
3. If the open panel is not the target panel, show an in-panel `Next Commons Step` redirect.
4. Use exact sim-owned action labels from `RunObjective.actionLabel`.

Acceptance:

- Every objective action either completes a safe action or opens the exact visible control needed next.
- No objective action leaves the player in a panel with no visible relation to the objective.

### P1.2 First Major Expedition Repetition Still Risks Feeling Like Chores

Evidence:

- `npm.cmd run balance:sim` passes target windows.
- First Major Expedition readiness is about 1h 44m in baseline.
- Baseline requires six Old Arcology Door completions.
- The sim reports about 28m 30s of no active expedition before first Major readiness.
- Supplies are depleted at every checked baseline checkpoint.

Player complaint:

"I understand the loop, but now I am just babysitting route prep and repeat clears."

Fix direction:

1. Do not change the target window blindly. The issue is felt repetition, not only duration.
2. Add a visible Old Door readiness meter when that path is active.
3. Make each repeat return explicitly advance the Major Expedition plan.
4. Consider a limited, earned pre-prestige helper only if it is sim-state-driven and subordinate to normal route checks.
5. Use balance sim output to prove manual actions drop or clarity improves without breaking readiness windows.

Acceptance:

- The six Old Door clears read as a departure plan, not an unexplained chore.
- The player can always tell how many clears remain and why.
- No long stretch leaves the Gate idle without a visible reason or next action.

Suggested verification:

- `npm.cmd run balance:sim`
- Browser QA around Major readiness if fixture exists or is added.

### P1.3 Upgrade Intent Is Still Undersold

Evidence:

- Baseline sim buys no upgrades and still passes.
- Forced-upgrade sim reaches first Major Expedition much faster.
- Upgrade cards remain prominent in the production panels.
- A normal player can reasonably ask whether upgrades are traps, optional, or missed guidance.

Player complaint:

"Are upgrades important, or is the objective path telling me to ignore them?"

Fix direction:

1. Decide the product contract:
   - upgrades are core and sometimes objective-worthy;
   - or upgrades are optional optimization and should be framed that way.
2. Add a lightweight `Recommended now` state only when an upgrade materially helps the current bottleneck.
3. Avoid pushing every available upgrade into the objective path.
4. Do not add a new optimization advisor. Keep this inside current panels and objective logic.

Acceptance:

- A player can tell when buying an upgrade is smart now.
- Prominent upgrade cards no longer feel disconnected from the canonical path.
- Baseline and forced-upgrade sims remain inside expected windows.

### P1.4 Prestige Panel Is Improved But Still Too Much Of A Filing Cabinet

Evidence:

- Major Expedition readiness, confirmation, and ceremony are strong.
- Post-prestige Memory Primer focus is good in the dedicated state.
- But after more systems unlock, Prestige can still show Major Expedition, Memory Primer, Signal Archive, Conditions, Watershed, readiness, ledgers, and ceremony content in one long stack.

Player complaint:

"The prestige page became a filing cabinet."

Fix direction:

1. Implement the P0 objective-aware section focus.
2. Collapse completed or non-current Prestige systems.
3. Keep the Major Expedition readiness summary available, but not always above the current objective.
4. Preserve the good ceremony modal and confirmation copy.

Acceptance:

- Current objective section appears first.
- Non-current systems remain accessible but do not dominate.
- The strong ceremony flow is not weakened.

### P1.5 Summary And Card Actions Can Duplicate Each Other

Evidence:

- `first-project-ready` shows route return summary and Project Board context together.
- Both summary and board/card areas can expose `Build project` style actions.
- Without clear hierarchy, duplicate primary actions look like accidental UI repetition.

Player complaint:

"Why are there multiple build buttons? Which one is the real one?"

Fix direction:

1. Route summary CTA should either scroll/focus the card or be the only primary action.
2. If both summary and card controls remain, make one secondary and one primary.
3. Use one action label from the objective source where possible.

Acceptance:

- On Project Board after first relevant return, there is one obvious primary build action.

### P1.6 Atlas Future-Expansion Copy Looks Like A Placeholder

Evidence:

- Atlas states expose labels like `coming in a future expansion`.
- In a dev/EA build this may be honest, but in the running game it can read like unfinished placeholder text.

Player complaint:

"This looks like a TODO instead of a mysterious map."

Fix direction:

1. Replace future-expansion wording with diegetic locked-state language.
2. Keep truthful scope, but avoid internal roadmap phrasing in primary play surfaces.
3. If a feature is intentionally unavailable in Early Access, put that in a secondary detail surface, not the map's main callout.

Acceptance:

- Atlas locked/hotspot copy feels like world state, not implementation backlog.

### P1.7 Route Return Visibility Is Weaker On Mobile

Evidence:

- Mobile hides the right-side status dock/feed.
- If a route returns while a panel is open, the player depends on in-panel summary and objective focus.
- Current mobile pass was readable in static layout, but return context can still be lost when the active panel is wrong.

Player complaint:

"Something happened, but on mobile I do not know what."

Fix direction:

1. Compact route-return summaries must work in mobile panel view.
2. The next action CTA must remain above the fold or in a sticky footer.
3. Do not rely on the desktop status dock for critical route-return information.

Acceptance:

- Mobile route return shows route name, key gain/unlock, and next action without closing the panel.

## P2 Complaints

These are polish and production-readiness issues that still count as legitimate complaints.

### P2.1 Settings Import/Export Buttons Look Too Bright And Tool-Like

Evidence:

- Settings is much improved.
- The export/import controls remain visually bright compared with the rest of the title/settings surface.

Player complaint:

"The settings menu suddenly looks like a developer utility."

Fix direction:

- Restyle save import/export actions to match the title settings hierarchy.
- Keep them accessible, but visually secondary.
- Preserve the clear close button and audio status line.

### P2.2 Resource Strip Truncation At Medium Width

Evidence:

- At 1024 x 700, bottom resource labels can truncate into fragments such as route data or blueprint labels.
- This is not game-breaking, but it makes the app feel cramped.

Fix direction:

- Review resource chip min-width and abbreviation rules.
- Prefer intentional abbreviations over accidental text clipping.
- Ensure chips do not overlap Phaser prompts or quickbar controls.

### P2.3 Disabled Major Expedition Button Confuses Late Objectives

Evidence:

- In Signal Archive, Conditions, and Watershed QA states, the top of Prestige can show a disabled `Finish one readiness path first` button before the current objective section.
- When the current objective is not Major Expedition, this disabled button is the wrong first visual priority.

Fix direction:

- Objective-aware section focus should move this out of the first viewport unless Major Expedition readiness is the objective.
- If shown, label it as background status rather than the main action.

### P2.4 Browser Screenshot Capture Felt Heavy In Late Prestige

Evidence:

- A Playwright screenshot timed out once during the Signal Archive QA state.
- A CUA screenshot eventually succeeded but took noticeably longer than normal.
- This is not proof of player runtime lag, but it is a smell around late Prestige rendering density or screenshot load.

Fix direction:

- After section-focus changes, re-check late Prestige screenshots.
- If still slow, inspect render weight and large images in Prestige/Atlas surfaces.

### P2.5 Build Weight Remains Worth Watching

Evidence:

- `npm.cmd run build` passes.
- The Phaser chunk remains about 1.7 MB minified.
- The build includes several large title and visual assets.
- No Vite chunk-size warning appeared in this run, but asset weight is still a reasonable idle-game complaint if first load feels slow.

Fix direction:

- Do not optimize blindly before UX fixes.
- Later, inspect whether title/Steam capsule assets are shipping at runtime sizes larger than needed.
- Preserve visual quality, but avoid loading master assets when smaller runtime versions exist.

### P2.6 Copy And State Labels Need A Final Player-Facing Pass

Evidence:

- Current copy is much better, but player-facing surfaces still mix operational labels, poetic labels, and technical states.
- Prompt text and Atlas copy are the clearest offenders.

Fix direction:

- Do a final grep/review for:
  - `DEV`,
  - `coming in a future expansion`,
  - internal QA wording,
  - no-op value deltas,
  - stale departure text inside return summaries.
- Keep diegetic language where it helps, but make primary action labels literal.

## Balance And Progression Findings

### Baseline Sim

`npm.cmd run balance:sim` passed.

Important observed milestones:

- First parts: 31s.
- First supplies: 1m21s.
- Market Alley start: 1m21s.
- Market Alley return: 3m11s.
- First project / Patch Glowhouse Skylights: 7m51s.
- Rig Beacon: 22m41s.
- Map Switchyard: 36m21s.
- Neon Drain Switchyard first complete: 43m46s.
- Old Arcology Door first complete: 56m01s.
- First Major Expedition ready/launched: 1h44m33s.
- First Watershed reset: 4h14m56s.
- First-run repeated route counts:
  - Old Arcology Door: 6.
  - Switchyard: 1.
  - Canal: 3.
  - Flooded Server Farm: 4.
  - Market Alley: 1.
- No-expedition waiting before first Major Expedition: 28m30s.
- Upgrades purchased: none.
- Supplies depleted at all checkpoints.

Interpretation:

- The math passes the target windows.
- The first hour still risks feeling like route babysitting.
- The baseline path does not teach or require upgrades.
- The player-facing UX must make repeated route work feel like a deliberate plan.

### Forced-Upgrades Sim

`npm.cmd run balance:sim:forced-upgrades` passed.

Important observed milestones:

- First Major Expedition ready/launched: 1h19m03s.
- First Watershed reset: 3h49m26s.
- No-expedition waiting before first Major Expedition: 8m.
- Many upgrades were purchased.
- Finite caps stayed acceptable in the diagnostic.

Interpretation:

- Upgrades materially improve pacing.
- The current player guidance does not explain that.
- The solution is not necessarily to force upgrades. The solution is to make upgrade intent legible.

## Recommended Implementation Order

### Slice A: First-Run Trust And Responsive Prompt Safety

Goal: eliminate the fastest legitimate bounce complaints.

Tasks:

1. Put first objective actions above the fold in Glowhouse and Solder Nook.
2. Ensure every objective-opened panel visibly acknowledges the exact current objective.
3. Remove or gate `DEV` player-facing prompt text.
4. Make prompt copy input-context-aware for desktop versus touch.
5. Reserve safe area so Phaser prompts cannot collide with bottom resource/quickbar UI.

Files to inspect first:

- `src/App.tsx`
- `src/App.css`
- `src/sim/objectives.ts`
- `src/phaser/village/*`
- `src/village/*`

Verification:

- `npm.cmd test`
- `npm.cmd run build`
- Browser fresh run:
  - 1280 x 720: Glowhouse and Solder first actions visible.
  - 1024 x 700: no prompt/resource/quickbar collision.
  - 390 x 844: no desktop-only prompt as primary mobile copy.

### Slice B: Route Return And Panel Focus

Goal: every expedition return should feel understood and useful.

Tasks:

1. Compact route-return summaries.
2. Remove stale departure feed entries from return summaries.
3. Add exact next-action CTA when the next objective targets another panel.
4. Prevent duplicate primary actions between summary and target card.
5. Ensure mobile route returns do not depend on the desktop status dock.

Files to inspect first:

- `src/ui/gameController.ts`
- `src/App.tsx`
- route return summary presentation files, if already split
- `src/sim/expeditions.ts`
- `src/ui/qaState.ts`

Verification:

- Fresh browser run through first Market Alley return.
- Browser `?qaState=first-project-ready`.
- `npm.cmd test`
- `npm.cmd run build`

### Slice C: Prestige Section Focus

Goal: objective buttons inside Prestige must land on the actual objective.

Tasks:

1. Add objective-aware focus or ordering to `PrestigePanel`.
2. Show Signal Archive first when filing archive records.
3. Show Conditions first when setting Rainline Conditions.
4. Show Watershed first when holding the ceremony.
5. Collapse completed Memory Primer and remove no-op value deltas.

Files to inspect first:

- `src/ui/PrestigePanel.tsx`
- `src/sim/objectives.ts`
- `src/App.tsx`
- `src/ui/qaState.ts`

Verification:

- Browser:
  - `?qaState=post-prestige`
  - `?qaState=signal-archive`
  - `?qaState=rainline-condition`
  - `?qaState=watershed-ready`
- `npm.cmd test`
- `npm.cmd run build`

### Slice D: Atlas First-Route Re-Entry

Goal: skipped first-route choice must be recoverable and obvious.

Tasks:

1. Fix objective priority for `world.firstRouteId === null` with cleared route options.
2. Fix integrated Atlas CTA clickability.
3. Make the first-route CTA prominent in the first Atlas viewport.
4. Add an integrated regression test or browser checklist because current component tests did not catch the issue.
5. Replace future-expansion primary copy with diegetic locked-state copy.

Files to inspect first:

- `src/sim/objectives.ts`
- `src/ui/AtlasPanel.tsx`
- `src/ui/FirstRoutePicker.tsx`
- `src/ui/firstRoutePrompt.test.ts`
- `src/ui/AtlasPanel.test.tsx`
- `src/ui/qaState.ts`

Verification:

- Browser `?qaState=first-route-picker` at 1280 x 720 and 390 x 844.
- Confirm picker opens and route selection persists.
- `npm.cmd test`
- `npm.cmd run build`

### Slice E: Midgame Repetition And Upgrade Guidance

Goal: reduce legitimate grind complaints without widening scope.

Tasks:

1. Add explicit Old Door or Major Expedition progress framing for repeated clears.
2. Make route returns advance that plan visibly.
3. Decide and implement upgrade intent:
   - objective-worthy when it resolves a current bottleneck,
   - or clearly optional optimization.
4. Re-run baseline and forced-upgrade sims after any balance or objective changes.
5. Keep automation earned and sim-state-driven if touched.

Files to inspect first:

- `src/sim/objectives.ts`
- `src/sim/formulas.ts`
- route and upgrade content config
- panel components for Glowhouse/Solder/Gate/Prestige
- balance simulation script/tests

Verification:

- `npm.cmd run balance:sim`
- `npm.cmd run balance:sim:forced-upgrades`
- `npm.cmd test`
- `npm.cmd run build`
- Browser around Major Expedition readiness fixture or equivalent QA state.

## Suggested Next Codex Prompt

Use this in the next session:

```text
Read docs/PLAYER_COMPLAINT_GAMEPLAN_2026_05_08.md and implement Slice A only.

Do not add new systems. Do not create a branch. Work on main. Preserve getRunObjective as the canonical objective source. Start by making first objective actions visible above the fold, adding exact in-panel objective context, removing/gating DEV prompt text, making prompts input-context-aware, and preventing Phaser prompts from colliding with bottom UI.

Before editing, inspect current dirty files and do not revert user changes. After editing, run npm.cmd test, npm.cmd run build, and browser verification at 1280x720, 1024x700, and 390x844.
```

## Done Criteria For This Whole Gameplan

The current gameplan is complete only when all of these are true:

- Fresh-run Glowhouse and Solder required actions are visible without scrolling.
- Every objective-opened panel visibly shows the exact current objective target.
- Route returns are compact, satisfying, and free of stale departure text.
- Route returns always expose one clear next action.
- Prestige objective buttons focus the actual target section.
- Signal Archive, Conditions, Watershed, and Memory Primer each work as first-visible objective targets.
- Atlas first-route picker can be reopened, clicked, confirmed, and skipped without trapping the player.
- Mobile and 1024-wide layouts show no prompt/resource/quickbar collisions.
- No player-facing prompt includes `DEV`.
- Mobile prompt copy does not lead with desktop-only keyboard instructions.
- Midgame repeated route work has a clear visible plan.
- Upgrade cards either receive useful guidance or are clearly framed as optional optimization.
- `npm.cmd run balance:sim` passes.
- `npm.cmd run balance:sim:forced-upgrades` passes.
- `npm.cmd test` passes.
- `npm.cmd run build` passes.
- Browser smoke passes for:
  - fresh first run,
  - first route return,
  - first project ready,
  - Major Expedition ready and ceremony,
  - post-prestige Memory Primer,
  - Signal Archive,
  - Rainline Conditions,
  - Watershed ready,
  - first-route picker,
  - 1280 x 720,
  - 1024 x 700,
  - 390 x 844.
