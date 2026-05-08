# Player Complaint Audit And Implementation Gameplan

Date: 2026-05-08

Scope: exhaustive critical review of the current Neon Village Idle working tree from a potential player/user complaint perspective. This is written for a future Codex session to implement, not as a retrospective.

Current repo warning: the checkout was already dirty before this audit started:

- `.gitignore`
- `src/App.css`
- `src/App.tsx`
- `scripts/convert-sfx-stings.sh` was untracked

Do not overwrite those changes blindly in the implementation session. Read the current files first and work with the existing diff.

## Evidence Used

- Browser playthrough in the Codex in-app browser at `http://127.0.0.1:5173/`.
- Fresh `New Village` start through title screen.
- Early route loop played through:
  - title screen
  - Glowhouse visit and first action
  - Solder Nook conversion
  - first Market Alley dispatch and return
  - Flooded Server Farm dispatch and return
  - first Project Board build
  - title/settings/credits surfaces
  - desktop and mobile viewport checks
- Browser console check: no warnings or errors observed.
- `npm.cmd run balance:sim`: passed and produced the current full progression diagnostic.
- `npm.cmd run balance:sim:forced-upgrades`: passed and produced the upgrade-forcing diagnostic.
- `npm.cmd test`: passed, 48 test files and 347 tests.
- `npm.cmd run build`: passed.
- `npm.cmd test -- --runInBand`: failed because Vitest does not support `--runInBand`; this is a command mistake, not a code failure.

## Blunt Verdict

The game is technically alive and the simulation is much stronger than the player-facing experience. The first loop works, tests are green, and the game reaches Major Expedition and Watershed targets in the sim. But a real player can still complain about:

- visible desktop layout duplication/overflow,
- unclear objective semantics,
- route returns that can feel silent,
- Quick Access buttons that do not reliably open the thing their label implies,
- panel density, especially Lantern Gate and Prestige,
- upgrade cards that look important but are bypassed by the canonical objective path,
- hidden objective guidance on mobile when a panel is open,
- late-game repetition and babysitting,
- placeholder/meta copy still visible in title/credits,
- heavy first-load assets and a large Phaser chunk.

This is not yet "nothing left to complain about." It is a good vertical slice under a UI/UX debt ceiling. The next implementation session should be a complaint-burning pass, not another content expansion.

## Non-Negotiable Constraints For The Implementation Session

- Work directly on `main`; no feature branches.
- Preserve the current architecture split:
  - sim core owns progression math and objective truth,
  - Phaser owns village rendering/interactables,
  - React owns panels/HUD and calls sim actions.
- Keep `getRunObjective` the single canonical objective source. Do not add an agenda/quest system.
- Do not add combat, equipment, large world map, many NPCs, relationships, market sim, backend, accounts, cloud saves, Steam integration, or multiplayer.
- Prefer existing panels and surfaces. Do not create a new top-level panel unless no existing surface can carry the fix.
- For UI changes, use the in-app browser verification path after tests/build.

## P0 Fixes

These are legitimate complaints that can make a first-time player bounce or distrust the game.

### P0.1 Fix Desktop Horizontal Duplication Or Overflow

Evidence:

- At the default/small desktop browser view, the right edge visibly showed another slice of the app: logo/objective/resource UI appeared again on the right side.
- This was visible in both Playwright screenshot and CUA screenshot at 1024 x 700.
- The same duplication/overflow pattern appeared in the initial 1280 x 720 capture.

Player complaint:

"Why is the game duplicated/cut off on the right side? Is this broken?"

Likely implementation area:

- `src/App.css`
- possibly root layout in `src/index.css`
- Phaser/village frame sizing if canvas is contributing to min-content width

Fix direction:

1. Audit `.shell`, `.game-frame`, `.village-stage`, `.village-canvas`, absolute overlays, and any wide child that can force horizontal overflow.
2. Ensure `html`, `body`, `#root`, `.shell`, and `.game-frame` cannot produce horizontal scroll in normal app view.
3. Add `overflow-x: hidden` only after identifying the wide element. Do not use it as the only fix if controls remain offscreen.
4. Check whether `display: grid` on `.shell` plus min-content sizing is letting `.game-frame` or child overlays exceed viewport width.
5. Add a focused browser smoke script or test note for:
   - 1024 x 700,
   - 1280 x 720,
   - 1440 x 900,
   - 390 x 844.

Acceptance:

- No duplicate app slice appears at the right edge in screenshots.
- There is no horizontal page scroll in desktop or mobile viewport.
- Save/load/menu buttons remain visible and usable.
- Phaser canvas stays framed and does not stretch beyond the intended play area.

### P0.2 Make The Objective Button Actually Feel Like The Next Action

Evidence:

- First objective says `Visit the Glowhouse` with button `Open Glowhouse`.
- Clicking it opens the panel but the objective remains `Visit the Glowhouse`.
- The player must then notice and press `Grow once` inside the panel before the objective advances.
- Same pattern appears for Solder Nook and Lantern Gate: opening the panel is not necessarily the actual completion event.

Player complaint:

"I clicked the next step. Why did the next step not complete?"

Fix direction:

1. Keep `getRunObjective` canonical.
2. Make objective wording match the real completion action:
   - If only opening the panel is expected, mark the objective complete on panel open.
   - If an internal action is required, the objective title/action should name that action directly.
3. For first-run objectives, prefer one of these patterns:
   - `Open Glowhouse` then immediately highlight `Grow once` with a short in-panel marker.
   - Or make objective action perform the first safe action when available, while still opening the panel for context.
4. Ensure each first-run step advances within one obvious click or clearly marks the required in-panel button.

Suggested tests:

- Extend `src/ui/gameController.test.ts` or `src/App.test.tsx` to cover:
  - clicking the first objective opens/highlights the required first action,
  - pressing the highlighted action advances to the next objective,
  - no first-run objective stays semantically stale after its labeled action.

Acceptance:

- A new player can follow `Next Commons Step` without having to infer a hidden second action.
- No objective says "Visit X" after the player already opened/visited X unless the UI clearly says what remains to do inside X.

### P0.3 Keep Objective Guidance Visible When Panels Are Open On Mobile

Evidence:

- On mobile, opening a panel hides the objective strip.
- During Flooded Server Farm return, the Gate panel stayed open, the crew was home, and the new objective was not visible.
- The player saw Gate idle, a disabled dispatch button, and no obvious next action until closing/navigating away.

Player complaint:

"The route finished and now I do not know what I am supposed to do."

Fix direction:

1. Add a compact in-panel objective marker for the current objective whenever the global objective strip is hidden.
2. Reuse `ObjectivePanelMarker` where possible.
3. If the current objective targets a different panel than the open panel, show a sticky mini CTA at the top or bottom of the active panel:
   - `Next: Build Patch Glowhouse Skylights`
   - button: `Open Project Board`
4. Do not create a new top-level panel. Put this in the existing active panel shell.

Suggested tests:

- App test with mobile-ish class/state is hard in jsdom, so add component-level tests around the conditional marker logic if extracted.
- Browser smoke must verify mobile `390 x 844` with a route return while panel is open.

Acceptance:

- A route returning while any panel is open always exposes the next objective in that same visible context.
- The player does not have to close the panel to discover the next step.

### P0.4 Make Expedition Returns Impossible To Miss

Evidence:

- First Market Alley and Flooded Server Farm returns updated resources/completions.
- If a panel is open, the feed/status context can be hidden, suppressed, or below the fold.
- The most important emotional event in the loop can feel like numbers silently changed.

Player complaint:

"Did my expedition finish? What did I get?"

Fix direction:

1. Add a route-return summary surface that appears over or inside the current panel:
   - route name,
   - gained resources,
   - first-clear intel,
   - new route/project unlocks,
   - next recommended action.
2. Keep it small and dismissible. Avoid a full-screen modal for every route after the first few returns.
3. First clear should be more explicit than repeat clear.
4. If a route return unlocks a route or project, call that out directly.
5. Tie this to the existing notification/feed system so it remains deterministic and testable.

Likely implementation area:

- `src/sim/expeditions.ts` for return summary data if not already exposed.
- `src/ui/gameController.ts` for surfacing the latest return event.
- `src/App.tsx` / panel shell for presentation.

Acceptance:

- First Market Alley return visibly says it unlocked or pointed to Flooded Server Farm.
- First Flooded Server Farm return visibly says why Project Board/Skylights is now ready.
- Repeat returns can be less intrusive but still visible.

### P0.5 Fix Quick Access Semantics

Evidence:

- Quickbar buttons are labeled `Grow`, `Build`, `Gate`, `Map`.
- On the current non-legacy hub path, clicking `Grow` or `Build` can move/zone the village and close the current panel instead of opening the corresponding panel.
- `Build` clicked after Flooded Server Farm return did not open Project Board; it closed the Gate panel and only revealed the objective strip.

Player complaint:

"I tapped Build. Why did it not open the build board?"

Fix direction:

Choose one consistent contract:

1. If quickbar is for panels, make it open panels.
2. If quickbar is for village navigation, relabel it as location travel and provide a separate obvious open action when arriving.
3. Recommended pragmatic fix: clicking a quickbar item should both enter the hub zone and open the associated panel when the player is already using UI-driven progression.
4. Preserve Phaser walkability, but do not make it fight dashboard ergonomics.

Acceptance:

- `Grow` opens Glowhouse.
- `Build` opens Project Board.
- `Gate` opens Lantern Gate.
- `Map` opens Map.
- If zone movement is still desired, it happens as a side effect, not instead of opening.

## P1 Fixes

These are not instant crashes, but they are strong enough to become Steam review complaints or refund reasons.

### P1.1 Reduce Lantern Gate First-Contact Density

Evidence:

- The first Lantern Gate panel shows all six routes at once.
- Locked routes expose time, cost, guaranteed rewards, chance rewards, completions, first clear, locked intel, lock reason, and description.
- The route card accessible names are huge because each route is a button containing all text.

Player complaint:

"This panel is a spreadsheet before I understand the game."

Fix direction:

1. Add progressive disclosure:
   - Show selected/recommended route first.
   - Collapse locked routes to name, lock reason, and route art/glyph.
   - Hide detailed rewards until route is unlocked or expanded.
2. Add a `Recommended` or `Next commons step` route band at the top.
3. Use concise `aria-label`s for route buttons. The visible card can remain detailed, but screen readers should not receive a paragraph-length button name.
4. Keep detailed reward math available, but not as the first thing a new player reads.

Acceptance:

- First Gate visit focuses the player on Market Alley.
- Locked routes tease progression without drowning the player.
- Route cards remain keyboard/screen-reader usable.

### P1.2 Stop Treating Upgrades As Dead Or Optional-But-Unexplained UI

Evidence:

- Baseline `balance:sim` reached first Major Expedition at about 1h 44m and bought no upgrades.
- Forced-upgrade sim reached first Major Expedition at about 1h 19m and bought many upgrades.
- Upgrade cards are prominent in Glowhouse/Solder panels, but the canonical objective path does not route players into them.

Player complaint:

"Are upgrades traps? Am I supposed to buy them or ignore them?"

Fix direction:

1. Decide product intent:
   - If upgrades are core, `getRunObjective` must sometimes point at the next high-value upgrade.
   - If upgrades are optional optimization, label them as optional and avoid making them look like mandatory progression.
2. Add a small "Recommended now" state for upgrades only when ROI is clear.
3. Avoid upgrade spam after prestige resets. Forced sim showed huge repeated upgrade purchase logs after resets.
4. Consider moving upgrade purchases into the same "Next Commons Step" logic only when they reduce a current bottleneck.

Acceptance:

- A player can tell when an upgrade is smart now vs later.
- The baseline objective path no longer makes prominent upgrade cards feel irrelevant.

### P1.3 Smooth The First Major Expedition Grind

Evidence:

- Baseline first Major Expedition readiness: about 1h 44m.
- Forced upgrades: about 1h 19m.
- First-run requirement: six Old Arcology Door completions.
- Baseline diagnostic reported 28m 30s of no active expedition before first Major Expedition readiness.

Player complaint:

"I got the idea already. Why am I repeating route chores for another hour?"

Fix direction:

1. Keep the target window, but reduce felt repetition.
2. Before the first Major Expedition, introduce one or more of:
   - clearer repeated-route planner,
   - route auto-repeat preview that unlocks just before Old Door repetition becomes tedious,
   - stronger route-return summaries for Old Door progress,
   - a `6 returns` progress meter that is always visible when this is the path.
3. Consider allowing a limited pre-prestige automation unlock, but keep it earned and sim-state-driven.
4. Do not add new content just to hide repetition. Fix the repeated action loop.

Acceptance:

- The six Old Door clears feel like a deliberate departure ritual, not repeated chores.
- No long stretch leaves the player wondering whether they are doing the optimal thing.

### P1.4 Make Route Selection Follow The Objective More Aggressively

Evidence:

- After returns, the Gate panel can remain selected on the previous route.
- The dispatch button can be disabled for the selected route while the current objective points elsewhere.
- The objective can target Flooded Server Farm while selected route was still Market Alley until objective action changed it.

Player complaint:

"The game says run one thing but the gate is still looking at another thing."

Fix direction:

1. When objective has `targetRouteId`, keep selected route synchronized unless the player deliberately selected a different route.
2. If player selection differs from objective, show a clear "Objective route: X" action.
3. After route return, if the next objective route changed, update selection or show a direct CTA.

Acceptance:

- The Gate panel and objective strip do not disagree silently.
- Dispatch footer always explains why it is disabled and what to do next.

### P1.5 Make Project Board Readable As A Decision Surface

Evidence:

- Project Board is much clearer than Lantern Gate, but still dense after first build.
- It shows completed, needs resources, locked, purpose, cost, effect, state, and buttons for all projects.
- The late locked `Tune Causeway Wind Chimes` icon/fallback surfaced as a visible `Ch` text fragment in DOM.

Player complaint:

"The Board is useful, but I am reading too much at once."

Fix direction:

1. Keep the next project featured.
2. Collapse far-future locked projects.
3. Keep purpose and effect visible for the next project, but compact locked future cards.
4. Fix or intentionally style fallback icon text so `Ch` does not look like a broken asset.
5. Add "source of missing resources" directly on the featured next project:
   - `Get scrap from Flooded Server Farm`
   - `Get route data from Canal Relay Rooftops`

Acceptance:

- First Project Board visit makes the next project obvious in less than five seconds.
- Future projects tease but do not dominate.

### P1.6 Make Post-Prestige Surfaces Less Scroll-Pile

Evidence:

- PrestigePanel source includes Major Expedition, Memory Primer, Signal Archive, Rainline Conditions, Watershed, departure plan, ceremony, checklist, reward, ledger, next run.
- Tests cover pieces, but the actual late-game panel will become a long vertical pile as systems unlock.
- The current code already has a special `showPostReturnPrimerOnly` branch, which is the right instinct.

Player complaint:

"The prestige panel became a filing cabinet."

Fix direction:

1. Do not add a new top-level panel.
2. Add section-level focus within PrestigePanel:
   - current objective section first,
   - collapse non-current systems,
   - keep launch readiness summary sticky or near top.
3. Preserve exact reset/persist copy, but avoid repeating it in multiple sections.
4. Use `ObjectivePanelMarker` consistently for Memory Primer, Signal Archive, Conditions, Watershed.

Acceptance:

- When the objective is `Spend route memory`, the player sees Route Memory first and can buy in one click.
- When the objective is `File Signal Archive`, the target record is first/visible.
- When Watershed is ready, the ceremony is obvious without scrolling through unrelated archive content.

### P1.7 Add A Persistent Reminder For Skipped First-Route Picker

Evidence:

- FirstRoutePicker supports `Choose later`.
- Tests indicate the auto-prompt should not keep firing after a skipped Watershed.
- Atlas can offer re-entry, but a player can miss or forget it.

Player complaint:

"I skipped a choice and now I do not know how to set it."

Fix direction:

1. Do not spam the modal.
2. If `world.firstRouteId` is null and cleared route options exist, make the Atlas objective/status clearly persistent.
3. Add a small status in the objective strip or Atlas quick hint after Watershed:
   - `First route not pinned`
   - action: `Open Atlas`
4. Keep `choose later` valid, but never let it disappear into memory.

Acceptance:

- Skipping does not block play.
- The player always has a visible route back to the choice.

### P1.8 Replace Placeholder And Meta Credits Copy

Evidence:

- Title and credits show `© 2026 [studio name placeholder]`.
- Credits mention `Claude.ai title, atlas, and plate artifacts originated May 6-7, 2026`.

Player complaint:

"This looks unfinished and breaks the fiction."

Fix direction:

1. Replace `[studio name placeholder]` with the intended studio/legal placeholder or remove until real.
2. Move model/tool provenance to a dev credits/details section only if the user wants it public.
3. Keep player-facing credits diegetic and professional.

Acceptance:

- No bracket placeholder is visible in title or credits.
- Credits do not read like an internal build note.

### P1.9 Make Settings Less Spoilery And Easier To Close

Evidence:

- Title settings expose the full achievements list: Major Expedition, Signal Archive, Rainline Conditions, Watershed, Greenline, Causeway.
- Settings popover has no explicit close button; the user must click Settings/Menu again or elsewhere.

Player complaint:

"Why is the settings menu spoiling the whole game?"

Fix direction:

1. Keep achievements available, but consider:
   - collapsed achievement section,
   - hidden details for locked late-game achievements,
   - reveal achievement descriptions after the system is discovered.
2. Add a clear close affordance or make menu toggling visually obvious.
3. Keep save import/export accessible but not dominant.

Acceptance:

- New players are not immediately shown every late-game system name unless they expand achievements intentionally.
- Settings can be closed without guessing.

## P2 Fixes

These are polish, accessibility, or production-readiness items that still count as valid complaints.

### P2.1 Improve Mobile Panel Ergonomics

Evidence:

- Mobile panel view works, but the panel consumes the center and hides global objective/status.
- The route list starts below the fold.
- The close button is visible, but the player can end up in a panel with no global next-step context.

Fix direction:

- Add compact in-panel next objective, as covered in P0.3.
- Keep panel footer action sticky on mobile where possible.
- Avoid requiring route-list scrolling for the recommended/selected route.

### P2.2 Improve Accessibility Names For Dense Buttons

Evidence:

- Route card buttons expose enormous accessible names because all nested text becomes the button label.

Fix direction:

- Add concise `aria-label` on route buttons.
- Keep details visible but not all part of the action name if possible.
- Test with DOM snapshot to ensure route button names are short.

### P2.3 Fix Grammar And Microcopy Friction

Observed examples:

- `Press max (1 parts)` should be `Press max (1 part)`.
- `Pack max (1 supplies)` should be `Pack max (1 supply)`.
- `Filed` as achievement status can be confused with Signal Archive's filing language.
- `Gate is idle and mildly humming` is charming once, but after a route return it can bury the more important "crew came home" event.

Fix direction:

- Centralize pluralization in `src/ui/format.ts`.
- Review all button labels generated from counts.
- Keep flavor, but prioritize operational clarity in action surfaces.

### P2.4 Make Audio State More Transparent

Evidence:

- Audio controls exist.
- Console had no audio errors.
- Browser autoplay/user gesture constraints make it hard for a player to know whether audio is active, muted, or waiting for a gesture.

Fix direction:

- Add a small status line in settings:
  - `Audio ready`
  - `Audio starts after first click`
  - `Muted`
- Keep it inside existing settings, not a new UI.

### P2.5 Reduce Build Weight And First Load Risk

Evidence:

- Build succeeded, but production output included:
  - `PhaserVillage` chunk around 1.7 MB minified,
  - title capsule master around 5.7 MB,
  - large title logo asset around 466 KB.
- Vite emitted a chunk-size warning.

Player complaint:

"The game takes too long to load for an idle game."

Fix direction:

1. Use runtime-sized title assets instead of full Steam master assets in the app.
2. Keep Steam capsule masters in `visuals/`, but do not ship the largest master in normal web runtime.
3. Consider manual chunks for Phaser if it meaningfully improves first screen load.
4. Measure before/after build output.

Acceptance:

- No multi-megabyte Steam master asset ships to the title screen.
- Vite chunk warning is either gone or documented with a deliberate threshold.

### P2.6 Add A Review/QA Route For Late-Game UI States

Problem:

Late systems are hard to browser-review without hours of play or localStorage injection.

Fix direction:

1. Add dev-only fixture controls behind `import.meta.env.DEV` and a query param such as `?qaState=post-prestige`.
2. Or add a dev-only save fixture importer that loads named states:
   - first route return,
   - first project ready,
   - first Major Expedition ready,
   - post-prestige route memory,
   - Signal Archive target,
   - Rainline Condition active,
   - Watershed ready,
   - first-route picker available.
3. Do not expose this in production.

Acceptance:

- Browser smoke can verify late UI states without corrupting production state or adding player-facing cheats.
- Future Codex sessions can review "entire game" honestly.

## Balance And Progression Complaints

### Baseline Sim Findings

From `npm.cmd run balance:sim`:

- First parts: about 31s.
- First supplies: about 1m 21s.
- First Market Alley dispatch: about 1m 21s.
- First Market Alley return: about 3m 11s.
- Project Board visited and first project completed: about 7m 51s.
- Map the Switchyard complete: about 36m 21s.
- Neon Drain Switchyard first complete: about 43m 46s.
- Old Arcology Door first complete: about 56m 1s.
- First Major Expedition ready and launched: about 1h 44m.
- First Watershed reset: about 4h 14m.
- Idle/no-expedition waiting before first Major Expedition: 28m 30s.
- Upgrades purchased: none.
- Supplies depleted at all checkpoints.

Complaint interpretation:

- Early loop is functional.
- The first 8 minutes are mostly understandable but too easy to derail with panel confusion.
- Mid-run waits and repeated route prep are the main grind risk.
- Upgrades are currently an attractive but non-canonical side system.

### Forced-Upgrade Sim Findings

From `npm.cmd run balance:sim:forced-upgrades`:

- First Major Expedition ready and launched: about 1h 19m.
- First Watershed reset: about 3h 52m.
- Idle/no-expedition waiting before first Major Expedition: 8m.
- Many upgrades bought, including repeated Warmer Grow Lights after resets.
- Biomass hit finite cap in forced-upgrade path.

Complaint interpretation:

- Upgrades are powerful enough to matter, but the game does not guide normal players into using them.
- The route to a smoother first Major Expedition exists in the math but not in the player guidance.
- Forced upgrades can create cap pressure and log spam.

## Recommended Implementation Order

### Slice A: Layout And Objective Trust

Goal: remove the most obvious "this is broken" first-session complaints.

Tasks:

1. Fix desktop horizontal duplication/overflow.
2. Make objective action semantics match actual action completion.
3. Keep current objective visible inside panels on mobile and whenever the global strip is hidden.
4. Fix Quick Access semantics.
5. Add route-return summary for first clears.

Tests/checks:

- `npm.cmd test`
- `npm.cmd run build`
- Browser:
  - fresh title,
  - new game,
  - first Glowhouse/Solder/Gate loop,
  - first Market Alley return,
  - 1024 x 700 screenshot,
  - 390 x 844 screenshot,
  - console errors/warnings.

### Slice B: Panel Density And Route Return Clarity

Goal: make the first hour feel intentional instead of like a spreadsheet.

Tasks:

1. Collapse/streamline Lantern Gate locked route cards.
2. Feature objective route and synchronize selected route with objective.
3. Compact Project Board future locked projects.
4. Fix count pluralization and route-card accessibility names.
5. Improve settings/credits placeholders and achievement spoilers.

Tests/checks:

- focused App/Panel tests,
- `npm.cmd test`,
- `npm.cmd run build`,
- browser first-route and project-board pass.

### Slice C: Midgame Babysitting And Upgrade Integration

Goal: reduce legitimate grind complaints without expanding content.

Tasks:

1. Decide upgrade intent and route objective guidance into key upgrades when useful.
2. Add pre-prestige repeated-route helper or clearer Old Door progress support.
3. Reduce no-expedition waiting before first Major Expedition.
4. Make supplies bottlenecks feel planned, not repetitive.
5. Keep finite caps green in baseline and forced-upgrade sims.

Tests/checks:

- `npm.cmd run balance:sim`
- `npm.cmd run balance:sim:forced-upgrades`
- targeted tests for objective upgrade routing.
- full suite/build.

### Slice D: Late-Game UI QA Harness

Goal: make future full-game browser review honest and repeatable.

Tasks:

1. Add dev-only late-game fixture loading.
2. Verify post-prestige Memory Primer.
3. Verify Signal Archive and Rainline Conditions.
4. Verify Watershed ready/completion and first-route picker reminder.
5. Verify Atlas no-op hotspots have clear locked feedback.

Tests/checks:

- dev-only fixture tests,
- browser smoke for every named late-game state,
- no production exposure.

## Suggested Next Codex Prompt

Use this in the next session:

```text
Read docs/PLAYER_COMPLAINT_GAMEPLAN_2026_05_08.md and implement Slice A only.

Do not add new systems. Do not create a branch. Work on main. Preserve getRunObjective as the canonical objective source. Start by fixing desktop horizontal duplication/overflow, objective action semantics, mobile in-panel objective visibility, Quick Access semantics, and first-clear route-return summaries.

Before editing, inspect current dirty files and do not revert user changes. After editing, run npm.cmd test, npm.cmd run build, and browser verification at 1024x700, 1280x720, and 390x844.
```

## Done Criteria For The Entire Gameplan

This gameplan is complete only when:

- No desktop viewport shows duplicated/cut-off app UI.
- A new player can follow `Next Commons Step` through first project without guessing.
- Route returns are visibly satisfying and explain rewards/unlocks.
- Quickbar labels match behavior.
- Mobile never hides the only next-step guidance inside an open panel.
- Gate and Board panels are readable at first contact.
- Upgrades are either meaningfully guided or visibly optional.
- First Major Expedition repetition has a visible progress/planning affordance.
- Prestige, Memory Primer, Signal Archive, Conditions, Watershed, Atlas, and first-route picker can all be browser-verified via a repeatable dev-only path.
- Placeholder/meta credits copy is gone.
- Build weight is reduced or intentionally documented.
- `npm.cmd test`, `npm.cmd run build`, `npm.cmd run balance:sim`, and browser smoke all pass.
