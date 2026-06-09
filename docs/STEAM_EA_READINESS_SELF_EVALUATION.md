# Steam EA Readiness Self-Evaluation

Scope: code-side hardening toward the mid-2027 Steam Early Access target in `docs/STEAM_VISION.md` and `docs/archive/PHASE_1_PLAN.md`.

Out-of-scope guardrails preserved:
- Full-screen primary game lane stays locked.
- Locked palette and visual direction stay unchanged.
- The three-tier ascension spine stays unchanged.
- No visual or audio assets were generated or requested.
- Demoted Slice 0.12 remains demoted.

Verdict: no code-side shipping blocker found in this pass remains unresolved. The game is not Steam-shipped; the remaining blockers are production, asset, platform, and external validation work that Codex cannot complete alone.

## Visual QA Harness Addendum

Added 2026-05-12: the repo now has a whole-app visual QA harness at `npm.cmd run visual:qa`. It starts or targets a Vite dev server, captures canonical title/gameplay/panel/modal/reduced-motion screenshots across desktop, tablet, and mobile-ish viewports, and writes `test-results/visual-qa/latest/report.json` plus `summary.md`.

This is a measurable failure gate, not an art-taste oracle. It catches layout overflow, duplicate UI surfaces, clipped HUD/quickbar/resource text, panel/modal safe-zone problems, root-count errors, fresh console/page errors, conservative blank/black/debug-color screenshot symptoms, and suspicious visible debug/placeholder tokens. Human review is still required for composition, Steam screenshot quality, art direction, and cozy feel.

## Iteration 1: Offline Catch-Up Integrity

Ranked shipping blockers:
1. Long offline windows collapsed into one expedition cycle, making auto-repeat return behavior materially wrong.
2. Offline report copy could understate what happened while away.
3. Regression coverage did not prove chained offline route completions.

Resolved top blocker: offline progress now advances in deterministic 10-second segments, handles route-return boundaries, and reports completed expedition chains instead of a single coarse tick.

## Iteration 2: Player-Controlled Save Portability

Ranked shipping blockers:
1. No export/import path existed before Steam Cloud, leaving players unable to back up or move saves.
2. Invalid imports risked confusing or destructive recovery behavior.
3. Settings UI had no visible save-transfer feedback.

Resolved top blocker: the settings menu now supports JSON save export/import with strict payload validation and player-facing success/error messages.

## Iteration 3: Settings And Motion Safety

Ranked shipping blockers:
1. Reduced-motion was only OS-driven and not a persistent in-game setting.
2. Ceremony video playback could not be disabled independently.
3. Phaser/react motion state was split and not test-covered.

Resolved top blocker: persistent user settings now control reduced motion and ceremony video playback, flow into React and Phaser, and survive reloads.

## Iteration 4: Dialog Keyboard Containment

Ranked shipping blockers:
1. Modal dialogs did not trap focus, so keyboard users could tab into the obscured app.
2. Escape behavior was inconsistent across blocking surfaces.
3. First-route selection lacked focused accessibility regression tests.

Resolved top blocker: shared dialog focus handling now traps Tab/Shift+Tab, focuses the active dialog, and supports Escape dismissal where the surface is cancellable.

## Iteration 5: Render Crash Recovery

Ranked shipping blockers:
1. A React render error could blank the whole game without recovery copy.
2. There was no retry path for transient UI crashes.
3. Crash handling had no regression test.

Resolved top blocker: the app root now has an error boundary with retry/reload actions and save-preservation copy.

## Iteration 6: Local Save Corruption Recovery

Ranked shipping blockers:
1. A corrupted primary local save fell through to a fresh game even when a recent valid state had existed.
2. No backup slot protected against bad writes or partial browser storage corruption.
3. Save-load tests did not cover backup restoration.

Resolved top blocker: saving now maintains a previous-save backup, loading falls back to that backup, restores the primary slot, and reports the recovery.

## Iteration 7: First-Run Visible Reaction Density

Ranked shipping blockers:
1. The village could fail the target of at least 8 visible first-run reactions per hour because only major visual changes counted.
2. "Reacting village" proof was not represented in the balance simulator.
3. The HUD reaction badge did not expose ambient cue count.

Resolved top blocker: ambient cue visual state now exposes near-cap, conversion-ready, route-ready, crew-return, objective-change, and project-ready cues. The balance simulator reports `firstRunVisibleEvents=361`, `firstRunEventsPerHour=207`, `target>=8 PASS`.

## Iteration 8: Short-Away Offline Report Pacing

Ranked shipping blockers:
1. Browser smoke exposed a "While you were away" modal after about 25 seconds, creating noisy return pacing.
2. Passive short-away biomass gains were presented as if they were meaningful offline milestones.
3. No regression test covered short passive offline intervals.

Resolved top blocker: passive short-away reports are suppressed below 60 seconds unless an expedition completes, a project becomes affordable, or a resource caps.

## Iteration 9: Local Achievement And Presence To Desktop Steam Bridge

Ranked shipping blockers:
1. Local achievements had Steam-style keys but no runtime path to the existing Electron Steam IPC.
2. Browser builds needed to stay silent when the desktop preload API was absent.
3. Failed Steam unlocks and rich-presence writes risked noisy retry loops because the React controller ticks once per second.

Resolved top blocker: local achievement unlocks now mirror to `window.neonVillageDesktop.steam.unlockAchievement` when the desktop bridge exists, use each achievement definition's `steamKey`, and no-op in browser builds. The controller also sets coarse Steam rich presence from real game state. Achievement unlocks attempt each key once per web session, and rich presence writes only when the status value changes.

## Iteration 10: Production Steam App ID Configuration

Ranked shipping blockers:
1. The desktop Steamworks binding initialized directly against Spacewar App ID 480, making the production App ID path ambiguous.
2. Invalid App ID env could have fallen back to test behavior instead of failing loudly.
3. Forge packaged `steam_appid.txt` with Spacewar 480 by default.

Resolved top blocker: desktop Steam initialization now resolves the App ID from `NV_STEAM_APP_ID`, Steam-provided `SteamAppId` / `SteamGameId`, or `STEAM_APP_ID`, falls back to Spacewar only when no App ID env exists, and rejects invalid env values. Forge also excludes `steam_appid.txt` by default so the Spacewar helper is not bundled into normal packages; `NV_PACKAGE_STEAM_APPID_TXT=1` opts into that file only for local package smoke.

## Iteration 11: Desktop Save Backup Recovery

Ranked shipping blockers:
1. The Steam desktop save store had one primary `save.json` file while the browser save path already had backup recovery.
2. A corrupt desktop save could fall through to a fresh/web fallback after renderer storage was cleared.
3. Desktop save-store behavior had no direct unit coverage.

Resolved top blocker: desktop saves now keep the previous valid primary as `save.backup.json`, recover from a missing or corrupt primary by reading the backup, and restore the primary file when backup recovery succeeds. The backup writer refuses to replace a valid backup with a malformed primary.

## Iteration 12: Watershed Ceremony In-App Confirmation

Ranked shipping blockers:
1. The Watershed prestige action still used native `window.confirm`, which breaks the polished in-game shell and behaves poorly in packaged desktop flows.
2. The confirm path bypassed the existing React confirmation-card pattern used by Major Expedition.
3. No UI regression proved the Watershed action required an in-game second click before reset.

Resolved top blocker: the Watershed ceremony now uses an in-panel confirmation action pair and summary card. The first click opens the in-game confirmation, the cancel button dismisses it, and only the second in-game ceremony click calls the reset handler. A source scan now finds no remaining native confirm usage in `src` or `desktop`.

## Iteration 13: Explicit Steam Achievement Unlock IDs

Ranked shipping blockers:
1. The desktop Steam unlock helper still defaulted a missing achievement ID to Spacewar's `ACH_WIN_ONE_GAME`.
2. The local desktop smoke depended on that implicit default instead of naming the test achievement explicitly.
3. Missing or malformed renderer IPC arguments could initialize Steam before failing the achievement request.

Resolved top blocker: Steam achievement unlocks now fail closed when no achievement ID is provided, returning `Achievement ID is required.` before Steam App ID resolution or initialization. The desktop smoke hook now passes `ACH_WIN_ONE_GAME` explicitly, keeping Spacewar usage confined to the local smoke path.

## Iteration 14: Desktop Renderer Navigation Guard

Ranked shipping blockers:
1. The Electron shell did not explicitly block renderer window-open attempts.
2. The shell did not have a top-level navigation allowlist, so an accidental link or compromised renderer surface could leave the bundled game page.
3. There was no test proving the packaged renderer URL boundary.

Resolved top blocker: the desktop main process now denies renderer window-open attempts and prevents top-level navigation unless the target is the bundled `dist/index.html` file URL. The pure navigation guard test covers the allowed bundled renderer URL, hash-only navigation, external protocols, and other local files.

## Iteration 15: Steam Window Mode Alignment

Ranked shipping blockers:
1. The Electron wrapper still defaulted to the old transparent 150px companion strip even though the locked Steam lane is a full-screen cozy expedition-idle.
2. Steam players would receive a taskbar-hidden always-on-top shell instead of a normal game window with standard window controls.
3. The companion-strip geometry was embedded directly in `main.ts`, making future lane changes harder to test.

Resolved top blocker: the desktop shell now defaults to a normal resizable/maximized Steam game window with taskbar presence, standard chrome, fullscreen support, and no always-on-top behavior. The legacy strip remains available only through explicit companion-mode env flags, and pure unit tests cover both window modes.

## Iteration 16: Steam Achievement Manifest Export

Ranked shipping blockers:
1. Achievement definitions existed in code and mirrored to Steam IPC, but there was no repo-owned export for Steamworks portal entry.
2. Steam API names could drift from local achievement IDs without a validation gate.
3. The local Spacewar smoke achievement key needed an explicit guard so it never entered the production manifest.

Resolved top blocker: the canonical achievement definitions now build a validated Steam manifest with local ID, Steam API name, display name, description, and hidden flag. `npm.cmd run steam:achievements` exports JSON by default, with CSV and Markdown formats available for Steamworks setup. Tests prove the manifest follows `ACHIEVEMENT_ORDER`, keeps API names unique and uppercase, and rejects `ACH_WIN_ONE_GAME`.

## Iteration 17: Ambient Cue Render Completion

Ranked shipping blockers:
1. Slice 0.7a's sim-side ambient cue state existed, but the Phaser renderer did not draw transient cue bursts.
2. Modal ceremonies, offline reports, and new-game confirmation had no way to suppress non-blocking ambient bursts.
3. The status dock counted active cues without visually reflecting which village surface wanted attention.

Resolved top blocker: ambient cues now have explicit fallback asset IDs, manifest entries, active visual-state assets, Phaser one-shot burst rendering, reduced-motion and modal suppression, and status-dock cue classes. Tests prove cue asset coverage, cue transitions, suppression behavior, reduced-motion behavior, and the App-to-Phaser suppression prop. Balance sim still passes the first-run visible reaction density target.

## Iteration 18: Archive And Condition Village Reactions

Ranked shipping blockers:
1. Signal Archive and Rainline Conditions were mechanically real but visually silent in the home scene.
2. The old 0.7b outline only covered 4 archive records and 1 condition, while current content has 8 archive records and 4 conditions.
3. The visual hash and transition keys did not expose archive filing, condition start, or condition mastery as first-class village events.

Resolved top blocker: every current Signal Archive record and Rainline Condition now has a derived visual key, fallback asset, hash input, transition family, active asset, and HUD reaction count. Archive pins appear from filed records; active Rainline Conditions use temporary lighting; mastered conditions leave gate carvings. Tests prove all 8 archive records and 4 conditions map from authoritative sim state without save-only visual fields.

## Iteration 19: Playtest Route-Finish Telemetry

Ranked shipping blockers:
1. Route starts were recorded through player actions, but normal timer-driven route completions were not passed through the playtest telemetry transition recorder.
2. The first-session packet depends on route finish timestamps to judge second-route-clear comprehension and idle-out timing.
3. Without a controller-level regression, the export could claim route-finish support while real dev sessions missed the event.

Resolved top blocker: the one-second controller game loop now records state transitions after each authoritative `advanceGame` tick, so timer-driven route completions flow through the same local telemetry export as action-driven starts. A controller regression proves a running Market Alley route emits an active-to-inactive transition when the timer completes.

## Iteration 20: Panel Safe-Zone Visual QA

Ranked shipping blockers:
1. `npm.cmd run visual:qa` found active panels extending into the fixed bottom HUD safe zone across panel/modal/reduced-motion captures.
2. Desktop panels were sized to the bottom shell band instead of the higher quickbar/resource safe zone.
3. Tablet/mobile quickbar hiding lost to later chrome quickbar CSS, so the hidden responsive quickbar rule did not actually apply.

Resolved top blocker: active panels now leave explicit bottom clearance above the fixed HUD on desktop and shorter desktop viewports, tablet/mobile panel heights are tightened, and the responsive hide rule targets the chrome quickbar with enough specificity. The whole-app visual QA harness now passes 30 captures with zero errors, warnings, console errors, or page errors.

## Command-Console Follow-Up: Signal Crew Trial

Added 2026-05-16: the current command-console build includes a committed Signal Crew / Lantern Check trial (`fd94991`). It appears inside the active-route Crew Lantern block after the first route return, is hidden on the first-ever Market Alley shakedown, and only shortens the active route timer. It does not alter route rewards, drops, chance rewards, or route costs.

This is not a new Steam-readiness pass condition and does not replace human playtesting. Treat it as a feel/attention test inside the existing first-session command-console gate: keep it only if testers read it as useful agency during a wait, and revise or remove it if it feels like another chore or distracts from route return, project payoff, equip payoff, or the next action.

## Iteration 21: What Turns Above Full-Map Local Proof

Ranked shipping blockers:
1. The 2026-05-26 full-map plan was source truth but not yet implemented in the local WTA prototype.
2. Route topology, Conditions/Seals, Watershed, inventory pressure, automation stop rules, and high-ceiling number proof could become paper systems if not tied to executable sim/UI tests.
3. Local implementation could be mistaken for Steam EA readiness without deployed URL proof, human playtest evidence, final assets, or platform setup.

Resolved top blocker: the repo-doable full-map lock is implemented locally in `src/reimagined/`: first-cycle telemetry export, prototype-compressed pacing classification, route registry/topology/autopsy, Major Expedition ceremony, Route Memory primer, second-run comparison, automation audit/reserves/stop conditions, inventory pressure and auto-salvage spec, Pressure Drain, Switchback Relay, Gearwell state checklist, five Conditions with Seals, Watershed proof, an isolated Above Engine high-ceiling resource spike, and a narrow Echo reward that compresses early routes after proof. This is still local proof only. It does not satisfy public-link, human-fun, final-asset, Steamworks, or packaging readiness.

## Verification

Passed:
- `npm.cmd run test` - 122 files, 921 tests for the full current repo.
- `npm.cmd run first-cycle:proof` - exports telemetry JSON and classifies the current WTA first cycle as prototype-compressed.
- `npm.cmd run balance:reimagined` - 24/24 deterministic WTA balance/proof checks passed.
- `npm.cmd run balance:sim` - legacy/full sim balance harness passed first-Major-Expedition, Watershed, finite-cap, visual-state, archive, and condition checks.
- `npm.cmd run build` - TypeScript and Vite production build.
- Browser proof at `http://127.0.0.1:5173/` - Ascend/Watershed/Above Engine, route topology/Conditions/automation, inventory pressure, and Gearwell checklist surfaces loaded with no console errors; screenshots saved under `test-results/browser-proof/`.
- `npm.cmd run visual:qa` - 95 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors.
- `git diff --check` - no whitespace errors.
- `npm.cmd test` - 90 files, 598 tests.
- `npm.cmd run build` - TypeScript and Vite production build.
- `npm.cmd run balance:sim` - Steam-relevant progression, finite-cap, prestige, and visible-reaction metrics pass.
- `npm.cmd run visual:qa` - 30 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors.
- `npm.cmd test` in `/desktop` - Steam App ID resolver and Forge resource tests pass.
- `npm.cmd test` in `/desktop` - Desktop save backup creation, corrupt-primary recovery, and backup-preservation tests pass.
- `npm.cmd test` in `/desktop` - Missing Steam achievement IDs fail closed before Steam initialization; explicit achievement IDs unlock through the provided key.
- `npm.cmd test` in `/desktop` - Renderer navigation guard allows only the bundled index file and blocks external/other-file navigation.
- `npm.cmd test` in `/desktop` - Default desktop mode is the Steam game window; companion strip is explicit opt-in.
- `npm.cmd test -- src/content/steamAchievementManifest.test.ts src/sim/achievements.test.ts` - Achievement criteria and Steam manifest validation pass.
- `npm.cmd run steam:achievements` - JSON manifest export succeeds.
- `npm.cmd run steam:achievements -- --format=csv` - CSV manifest export succeeds.
- `npm.cmd test -- src\village\visualState.test.ts src\phaser\village\VillageVisualReactionController.test.ts` - Ambient cue visual state, manifest coverage, Phaser burst rendering, suppression, and reduced-motion tests pass.
- `npm.cmd test -- src\App.test.tsx src\village\VillageScene.test.ts` - App shell and Phaser scene wiring pass, including ambient cue modal suppression.
- `npm.cmd test -- src\village\visualState.test.ts src\phaser\village\VillageVisualReactionController.test.ts src\App.test.tsx` - Archive/condition visual derivation, manifest coverage, transition keys, and HUD count wiring pass.
- `npm.cmd run balance:sim` - Visual state now reports `archives=8`, `completedConditions=4`, `unique=327`, `maxAssets=40`, and visible reaction density remains `target>=8 PASS`.
- `npm.cmd test -- src/ui/playtestTelemetry.test.ts src/ui/gameController.test.ts src/ui/gameController.playtestTelemetry.test.ts` - Playtest telemetry export helpers, controller behavior, and timer-driven route-finish telemetry pass.
- `npm.cmd test -- src/ui/PrestigePanel.test.ts` - Watershed ceremony uses in-app confirmation and avoids native confirm.
- `npm.cmd run typecheck` in `/desktop` - Electron bridge, window-mode, and main-process types pass.
- `npm.cmd run build` in `/desktop` - Forge packaged `win32 x64`; packaged resources included `dist` and did not include `steam_appid.txt` by default.
- `NV_DESKTOP_SMOKE=1 npm.cmd run start` in `/desktop` - Default Steam game window launched, desktop save wrote, rich presence set, explicit Spacewar test achievement unlocked, and Friends overlay IPC returned OK.
- Browser smoke at `http://127.0.0.1:5173/` - app loaded, achievement bridge stayed silent without a desktop API, no console errors.
- Browser smoke via terminal Playwright at `http://127.0.0.1:5173/` - app loaded, snapshot showed the core HUD/objective/status dock, screenshot saved to `output/playwright/neon-cue-smoke.png`, and zero console errors were reported.

Non-blocking command issue:
- `npm.cmd test -- --runInBand` is not a supported Vitest flag in this repo. The normal suite was run and passed.

## Remaining Work For The Developer

Codex cannot complete these without external accounts, assets, human playtest input, or platform access:
- Steamworks setup: app registration, real `NV_STEAM_APP_ID` value, depot configuration, Steam Cloud, production achievement definitions, store page, release branch, review checklist.
- Store assets: capsules, trailer, screenshots, final logo/key art, and audio/visual asset acceptance.
- Human playtesting: first-session comprehension, retention, cozy feel, accessibility comfort, and pacing validation on real players.
- Desktop packaging and hardware QA: Windows device matrix, controller/Steam Deck decisions, installer/update behavior, crash-log policy.
- Content approval: enough final routes, projects, Miri lines, archive entries, audio cues, and world reactions to support the EA promise.

Recommended next step: run the next EA-readiness pass against actual desktop packaging and Steamworks-adjacent requirements once those assets/accounts are available.
