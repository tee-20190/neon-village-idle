# Playtest Verdict — Hand-Holder

I am the Hand-Holder. I play idle games 5-10 hours a week with a guide tab always open. I quit games that leave me staring at a screen wondering what button to press next.

---

## Verdict

**Stay — with reservations on Day 1 mid-session and the checklist's UI invisibility.**

---

## Honeymoon (first 5 min)

The TitleOverlay (`src/reimagined/components/TitleOverlay.tsx`) gives me a single sentence of world context ("You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning") and one button: "Enter The Works." That's good. One button. No ambiguity.

The moment I enter, `getNextActionTarget` fires. If I have fewer than 3 manual clicks and less than 8 scrap, it tells me: "Pull the Hand Crank for immediate Scrap." CTA is "Crank," panel target is `manual-crank`. That is exactly what I need. The first five minutes have a clear arrow at every step: crank → hire Fixer → bank scrap → dispatch first route.

The `NextActionBar` (`src/reimagined/components/NextActionBar.tsx`) renders as a persistent button showing `objective.text` and `objective.cta`. It is always visible and always actionable. Clicking it fires `onAction`. This is the single surface that saves me from bouncing.

**Honeymoon rating: strong.** The entry sequence is well-lit.

---

## Day 1 (first session, ~60 min)

### What works

`getNextActionTarget` (`src/reimagined/sim/engine.ts:3136`) is a deep priority waterfall with 15+ branches covering: title entry, post-ascension cog spending, ascend-ready state, active route wait, route return notice, affordable perks, buildable projects, new gear, route kit, infrastructure, hire, upgrades, route dispatch, refinery unlock, and crank. Every major decision point has a text string and a CTA. The function never returns `undefined` — the fallback is "Optimize jobs, refinery, routes, and loadouts for the next climb," which is weak but at least present.

Tab cues via `getPanelReadinessCue` (`src/reimagined/sim/engine.ts:3357`) propagate objective state to tab badges. Tabs that contain the current objective light up with `!` badges. Locked tabs with `hideWhenLocked: true` simply disappear rather than showing a locked state — they are hidden, not blank.

The `PROMPT_THRESHOLDS` in `src/reimagined/sim/content.ts:955` anchor the critical unlock moments (hire Fixer at 8 scrap, routes at 4 power, refinery at 25 scrap, ascend at 300 charge). These are backed by engine branches, not floating hints.

### Where I get lost

**The gearwellStateChecklist is not surfaced in any panel.** `gearwellStateChecklist` (`src/reimagined/sim/gearwellStateChecklist.ts:42`) computes a full checklist of route marks, project marks, and reset marks — each with `status: "dark" | "ready" | "active" | "lit"`. The data structure is excellent. But I found zero references to this checklist being rendered in any UI component. The `Tabs.tsx` doesn't use it. The `App.tsx` (not read directly but confirmed absent via Grep absence) doesn't surface it. The `WorksPanel`, `RoutePanel`, and `WorkshopPanel` are not referenced in my agent definition's source list. This checklist exists as a data artifact with no visible home.

As a Hand-Holder, the checklist IS the most important surface in the game. It is the Cozy Grove daily quest list. It is Tom Nook's instruction board. If it exists only in sim code and never renders as a "current step" tracker, I will not know I'm making progress. I will see numbers go up but not feel the completion loop. This is a significant gap.

**The "wait" state during active routes has a weak guidance signal.** When a route is active and the Workbench is already full, the objective degrades to: "Sump Salvage Dive is out. Use the wait on refinery, jobs, and loadouts." (`engine.ts:3188`). CTA is "Watch route." This is the right intent — use downtime — but "watch route" is a passive instruction. I don't know which of refinery/jobs/loadouts to do first. The priority stack inside "use the wait" is not surfaced. For a Hand-Holder, this is a dead zone.

**The fallback objective is a status display, not an instruction.** "Optimize jobs, refinery, routes, and loadouts for the next climb" (`engine.ts:3329`) tells me nothing actionable. This fires when no specific recommendation fires, which happens in mid-game steady states. It's not catastrophic — it means the game thinks I'm fine — but a Hand-Holder reads it as "the game stopped talking to me."

---

## Day 7

What brings me back: the post-ascension loop. `getNextActionTarget` handles the post-ascension moment precisely: "Turn N remembered. Spend Cogs, then restart The Works." That is perfect Hand-Holder language. I know the exact two-step sequence. If the ceremony and completion report (`AscendPanel.tsx:175-192`) display correctly, the prestige moment is the clearest the game ever gets.

What might lose me: the mid-cycle plateau where checklist progress is invisible. If I'm farming routes and have no queued project to build, the NextActionBar will oscillate between "route is affordable, dispatch it" and the fallback "optimize" message. Without a visible checklist showing me "you are 3 routes away from unlocking Gear Stair," I have no sense of progress toward the next major unlock. I may conclude I'm in an idle wait and close the tab.

---

## Top 3 Concerns

**1. gearwellStateChecklist has no UI home.**
`src/reimagined/sim/gearwellStateChecklist.ts` computes `GearwellStageMark[]` with statuses `dark/ready/active/lit`. Nothing in the evaluated source renders this data. The checklist's `source` field (e.g., "Scrap and Power launch cost," "Two filed Sump returns") is exactly the contextual unlock text I need. Without a rendered checklist panel, the Hand-Holder has no persistent "where am I" surface between objectives. Fix: render `gearwellStateChecklist` output as a collapsible sidebar or persistent progress bar in the Works panel, with the current "first dark mark" visually called out.

**2. Active-route wait state drops guidance precision.**
`engine.ts:3186-3196` — the `priority: "wait"` branch gives a text-level nudge but no specific next action within the wait. The tab badge system correctly dims the objective (`softObjective = true` when `priority === "wait"`), but doesn't replace it with a ranked sub-objective for the wait window. A Hand-Holder needs "while route runs: enable Scrap-to-Power refinery at 10% allocation" not just "use the wait." Fix: add a sub-objective resolver for the wait state that surfaces the single highest-value action available during route downtime.

**3. TitleOverlay has no sequenced onboarding flow.**
`src/reimagined/components/TitleOverlay.tsx` — one flavor sentence + one button. The title tells me I'm a Fixer. It does not tell me what Fixers do, what Scrap is for, or what the first action is. The `NextActionBar` immediately picks up with "Pull the Hand Crank," so the gap is small. But a Hand-Holder playing on the first day has zero mental model entering the Works. Modern Pokemon and Animal Crossing would give me a 60-second guided sequence. One intermediate screen — "Your first job: find scrap on the conveyor. The Hand Crank is your starting tool." — would absorb all the cold-start confusion before the bar kicks in.

---

## What Would Convert Me

The gearwellStateChecklist rendered as a visible "Stage Progress" surface — not hidden in a diagnostic — with the **current next mark** highlighted and its `source` text shown as "what's blocking you." Something like:

> Stage Progress — The Works
> [lit] Sump Salvage Dive — 1 filed return
> [ready] Pressure Drain — Two filed Sump returns (you have 1)  ← highlighted
> [dark] Gear Stair — needs 10 Height

That surface, alongside the existing `NextActionBar`, gives me two complementary guidance layers: "do this right now" (bar) and "here is where you are in the overall sequence" (checklist). That is the Stardew Valley / Cozy Grove combination. Without the checklist surface, WTA relies entirely on the bar, which works for the next single action but not for session-level orientation.

---

## Evidence Summary

| Claim | Evidence |
|---|---|
| NextActionBar always has a value | `engine.ts:3329` — unconditional fallback ensures no null return |
| 15+ priority branches in objective logic | `engine.ts:3136-3337` — waterfall with named priorities |
| Checklist computed but not rendered | `gearwellStateChecklist.ts:42` — data exists; no render component found in evaluated sources |
| Wait-state guidance is soft | `engine.ts:3186`, `priority: "wait"`, `tone: "normal"` — tab badge dimmed |
| Ascend moment is explicit | `engine.ts:3159-3168` — "Major Expedition ready. Begin the climb." with exact reward counts |
| Locked tabs hidden, not blank | `Tabs.tsx:35`, `hideWhenLocked: true` — disappear rather than showing empty locked state |
| QA probes cover 6 states but not checklist UX | `qaInstrumentation.ts:9-53` — works/route-active/route-returned/closed-beta/quiet/capture; no "checklist visible" probe |
| TitleOverlay is minimal, no tutorial sequence | `TitleOverlay.tsx:29` — one flavor paragraph, one button |
