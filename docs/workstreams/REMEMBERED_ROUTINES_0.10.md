# Remembered Routines - Slice 0.10

## Design intent

Remembered Routines make existing earned automation legible as village mastery. The Solder Nook learns repeatable rhythms only after the relevant Memory Primers are remembered, and those routines stay comfort-tier support for planning routes rather than a replacement for active play.

## Routine table

| id | label | unlock source | unlock effect | control kind | earned-because copy |
|---|---|---|---|---|---|
| auto_press_parts | Auto-press parts | Memory Primer: Remembered Rows | Solder Nook can press parts without prompting. | toggle | Earned by remembering Remembered Rows. |
| auto_pack_supplies | Auto-pack supplies | Memory Primer: Salvage Habits | Solder Nook can keep supplies packed up to target. Signal Archive: gate_timing_notes lifts max target from 20 to 30. | supplyTarget | Earned by remembering Salvage Habits. |
| auto_repeat_route | Auto-repeat route | Memory Primer: Lantern Recall | Courier reruns the selected route from memory when dispatch is ready. Sim quirk: only fires when another active routine is also running this slice. | routeSelect | Earned by remembering Lantern Recall. |

## Onboarding hint

The remembered-routines hint appears once per save after the first routine is earned or active. It dismisses either through the Got it button or the first routine interaction, then persists in `automation.routinesOnboardingDismissed` across save/load.

## Watershed behavior

Memory Primers reset at Watershed, so routines re-lock until the primers are purchased again. Active routine toggles and the selected repeat route are wiped, while the supply target and onboarding-dismissal flag persist. Watershed Marks, seal levels, Signal Archive records, blueprints, and lifetime route records keep their existing persistence behavior.

## Non-changes

Slice 0.10 adds no new routines, no new economy, no new prestige layer, no new resources, and no balance retune. The only lock-consistency changes are the `lantern_recall` gate inside `setAutomationConfig` for `autoRepeatRouteId` and the `autoRepeatRouteUnlocked` field on `AutomationStatus`.

## Auto-repeat sim quirk

`applyAutomation` only fires `autoRepeatRouteIfReady` alongside another active routine. The UI surfaces this honestly in the next-tick preview. A future slice may decouple route repeat, but this slice does not.

## Future fork

Post-EA routine expansion is a future fork, not a Phase 1 dependency. Future automation should remain comfort-tier over active verbs, per Recon #2.
