# Workbench Full Implementation - 2026-05-22

## Status

Implemented as the full optional Workbench / Calibration Layer for the combined
What Turns Above prototype.

The design rule is preserved: idle completes the path; calibration improves the
ride. Workbench outcomes are route-local, capped, non-failing, and optional. The
simulation owns the rules in pure TypeScript, React calls sim actions, and
Phaser remains a decorative backdrop layer.

## Phases Shipped

1. Foundation
   - Added MachineSignal, WorkbenchSession, CalibrationReward, OperatorProfile,
     GearItem, route calibration summaries, ledger entries, save migration, and
     route integration.
   - Save schema moved to v4 and old v0.1 pressure-only saves are normalized
     through Workbench and route-calibration merge helpers.

2. Puzzles
   - Pressure Stabilizer: short valve-pressure calibration.
   - Charge Routing: choose a safe path through current/heat/return tradeoffs.
   - Light vs Charge Balance: tune lamp and charge levels together.
   - Route Signal Decode: decode route-specific signal patterns.
   - Kit Packing: pick a bounded satchel kit for the active signal.

3. Rewards And Caps
   - Rewards are capped and route-local: speed, quality, choice, preview,
     stability, mastery, cosmetic, and ledger outcomes.
   - Route return summaries now show Workbench speed, quality, choice,
     stability, and resolved-signal counts.
   - Route results consume calibration impact without creating exclusive
     resources, uncapped speed, mandatory prestige currency, hard failure, or
     idle-only stalls.

4. Operator Identity
   - Added callsign, hands, gloves, lamp, compass, tuning fork, satchel, route
     coat, gear modifiers, route history, known signals, and tool wear.
   - Gear is config-driven and visible in the Workbench panel.

5. Prestige
   - Major Expedition adds Workbench marks, coat patches, ledger stamps, and a
     pending memory choice.
   - Memory choices add small persistent Workbench modifiers and visible
     "came back changed" state.

6. Ascension Atlas
   - Atlas starts with The Works active and later tier silhouettes.
   - Fragments arrive from route calibration, signal decoding, route return, and
     prestige.
   - Active play reveals fragments earlier; idle/prestige still reveals
     eventually.

7. Mastery And Automation
   - Puzzle mastery levels increase through successful calibration.
   - Mastered low-tier signals can use auto-calibration.
   - Simple rules are config-driven, including "If High Pressure, apply Safe
     Venting."

8. UI, Polish, And Accessibility
   - Workbench has clear previews, short puzzle controls, non-punitive abandon,
     route impact results, mastery/automation controls, Atlas visibility, gear
     identity, and ledger feedback.
   - Puzzles avoid tiny reaction windows and do not rely on color or audio-only
     cues.

## Balance Caps

| Outcome | Cap |
| --- | ---: |
| Route speed | 15% |
| Route quality | 12% |
| Route choice | 8% |
| Route stability | 10% |
| Mastery modifier | 5% |
| Preview | 1 extra preview step |
| Cosmetic / ledger | Non-power outcome |

Workbench route calibration capacity is five resolved signals per route. Extra
calibration attempts remain non-destructive but do not exceed the route-local
cap.

## Proof Commands

Automated proof used during implementation:

```powershell
npm.cmd run test -- src/reimagined/sim/engine.test.ts
npm.cmd run test -- src/reimagined/components/firstCycleCleanup.test.tsx
npm.cmd run test -- src/reimagined/sim/workbench.test.ts
npm.cmd run test -- src/reimagined/sim/engine.test.ts src/reimagined/sim/workbench.test.ts
npm.cmd run test -- src/reimagined/sim/engine.test.ts src/reimagined/components/firstCycleCleanup.test.tsx
npm.cmd run test -- src/reimagined/components/WorkbenchPanel.test.tsx
npm.cmd run test
npm.cmd run build
npm.cmd run visual:qa:reimagined
npm.cmd run visual:qa
git diff --check
```

Browser proof used the Codex in-app browser against
`http://127.0.0.1:5173/?qaState=workbench&proof=retry1`:

1. Opened a route with Workbench available.
2. Applied calibration from the Workbench panel.
3. Verified the route impact summary showed a capped Workbench speed reward.
4. Returned to Routes after completion.
5. Verified route-return text showed Workbench tuning and no console errors.

Visual QA reports inspected:

- `test-results/visual-qa/reimagined-latest/summary.md`
- `test-results/visual-qa/reimagined-latest/screenshots/desktop-wide__combined-workbench.png`
- `test-results/visual-qa/reimagined-latest/screenshots/mobile__combined-workbench.png`
- `test-results/visual-qa/reimagined-latest/screenshots/desktop-wide__combined-route-returned.png`
- `test-results/visual-qa/latest/summary.md`

## Risks

- Full human playtest is still pending; automated proof confirms the route ->
  Workbench -> puzzle -> reward -> route return contract but not subjective
  pacing or taste.
- Balance values are intentionally conservative. Human playtest should judge
  whether five optional puzzle surfaces feel like useful control or too much
  menu weight.
- Automation is intentionally simple and low-tier. More expressive rule editing
  should wait until the first-cycle playtest shows repeated calibration is fun.
- Atlas and operator identity are system-complete but art-light; final visual
  assets, animation, and audio remain future work.

## Human Playtest Checklist

1. Start a normal route and confirm it will complete without Workbench.
2. Open Workbench during the route and complete at least Pressure Stabilizer,
   Charge Routing, and Route Signal Decode.
3. Use Abandon on one puzzle and confirm no penalty or hard failure occurs.
4. Let the route return and confirm the result copy shows Workbench speed,
   quality, choice, stability, and resolved signals.
5. Run a second route with no calibration and confirm idle still completes it.
6. Reach Major Expedition, ascend, and choose a Workbench memory.
7. Confirm the operator appears changed through marks, patches, ledger stamps,
   and the selected memory modifier.
8. After gaining mastery, enable auto-calibration and confirm mastered low-tier
   signals resolve without blocking the route.
