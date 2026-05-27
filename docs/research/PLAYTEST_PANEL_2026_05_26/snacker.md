# Playtest Verdict — Snacker Archetype
**Agent:** playtest-snacker
**Date:** 2026-05-26
**Build:** ecd0652 (post Watershed Echo + full-map roadmap proof)

---

I am a Snacker. I play idle games 8-12 hours/week spread across 20-30 daily micro-sessions. I quit games that make me read before I can act, block me behind a modal I can't skip, or fail to change any visible number in 3 minutes.

---

## Verdict

**Conditional Stay.** Boot is fast, the NextActionBar is correct in design, and save is bulletproof. But the first-session decision surface has a TitleOverlay gate that adds a mandatory click before I see any state, and the "meaningful action" in a cold-boot 3-minute session is just a Hand Crank pull — which yields no persistent visible delta unless I also dispatch a Fixer job. The game respects short sessions structurally; it does not yet reward them viscerally.

---

## Honeymoon (first 5 min)

Boot path is synchronous localStorage read + `initialState()` inside `useState` lazy initializer (`useGame.ts:25`, `initialBootState` at line 138). No async waterfall, no suspense boundary. If localStorage has a save, `simulateOffline` runs before first render — still synchronous. Estimate: <500ms to interactive on any modern machine. This is better than my bar.

But the first frame is the TitleOverlay (`App.tsx:185`): `{!state.hasSeenTitle && <TitleOverlay onEnter={enter} />}`. The NextActionBar is suppressed until `state.hasSeenTitle` is true (`App.tsx:179`). So my first view is a title card, not the action surface. One click to dismiss. Acceptable but the bar counts as a session-entry tax on every cold boot (new save only; returning players with a save have `hasSeenTitle: true`).

After Enter: `NextActionBar` is a single-button component (`NextActionBar.tsx:8-22`) — kicker label "Next action", bold text, CTA. On a fresh game the first objective is "Pull the Hand Crank for immediate Scrap" / CTA "Crank" (`engine.ts:3307-3316`) because `state.manual.clicks < 3 && state.r.scrap < 8`. One glance, one click. This is the correct mobile-idle shape.

Click count from boot to meaningful action on a returning session: **1 click** (click the NextActionBar CTA, which calls `openObjectiveTarget` which dispatches `setPanel` and scrolls to the target). This is exactly what I need.

---

## Day 1 (first session, ~60 min)

The objective waterfall in `getNextActionTarget` (`engine.ts:3136-3335`) is well-ordered for snackers:

1. Enter title (one-time)
2. Post-ascension: Spend Cogs (urgent, rare)
3. Major Expedition ready (urgent)
4. Active route + workbench slot open (productive wait)
5. Active route, no slot (idle wait)
6. Route returned with payoff (reward claim)
7. Affordable perk banked (meta spend)
8. Buildable project (workshop unlock)
9. New gear recovered (loadout)
10. Route kit / infrastructure / charge-route objectives
11. Hire Fixer, upgrade works, dispatch route, enable refinery, crank, fallback optimize

Each state surfaces exactly one next action. The priority chain means a 3-minute visitor always lands on a state-appropriate single instruction. This is textbook Egg Inc. / AFK Arena loop design.

The Tabs component (`Tabs.tsx:11-85`) uses `hideWhenLocked: true` on 8 of 10 tabs. A new player sees only "The Works" and (once `power >= 4 || height > 0`) "Routes." Menu depth is 0-1 clicks from boot for the entire first cycle. This is correct.

The OfflineModal (`OfflineModal.tsx`) surfaces on return if `elapsedMs >= 10_000` (`useGame.ts:155`). It shows scrap/power/light/charge gained, a bottleneck, and a next threshold. One "Resume" button. Auto-dismisses cleanly. The modal content is a perfect snacker return-visit loop: claim the numbers, read one line of what's blocking you, close. The 8-hour offline cap is stated inline — no hidden punishment.

Where Day 1 friction lives: the first-session pacing target from `firstCycleTelemetry.ts`. The "prototype-compressed" window for first Major Expedition readiness is 4-10 minutes (`PROTOTYPE_FIRST_EXPEDITION_TARGET_MS`, lines 9-11). The full-game target is 60-120 minutes (lines 3-6). If the game ships at full-game pacing, a 3-minute session in the first cycle produces **no ascension event** — which is fine — but also no route return if the first route takes >3 minutes. The manual crank + fixer jobs are the only visible delta. Scrap and power numbers tick up, but the snacker mental model from AFK Arena is "claim the thing then close." There is no thing to claim on a sub-route-duration session.

---

## Day 7

The route-return loop is where snackers either lock in or drift. The auto-save fires every 5 seconds (`useGame.ts:10`, `SAVE_INTERVAL_MS = 5_000`) and on `visibilitychange` and `beforeunload` (`useGame.ts:89-97`). Closing mid-session loses at most 5 seconds of progress — effectively zero. This is the correct answer to "can I close at any moment."

The route-return payoff notice auto-dismisses after 10 seconds (`App.tsx:79-83`) and respects `quietMode`. This is tuned correctly for snackers who come back, see a badge, claim it, and leave.

The objective's `tone: "reward"` state (route returned, new gear) and `tone: "urgent"` (ascend ready) will drive repeat visits. The tab-badge system in `Tabs.tsx:148-152` shows "!" or "✓" on unlocked tabs that have ready actions — a snacker scanning the tab row gets the same glance-affordance as a notification dot on mobile.

The automation system (`automation.autoPatrol`, `autoRoutes`, `autoRefinery`) is explicitly gated — auto-routes require `coil_ledger` project. This means early-game sessions are not yet "open, claim, close." They require manual dispatch of fixers and manual route launch. For Day 7, once automation unlocks, the session shape converges on pure snacker: open, see offline gains, claim route return if ready, re-dispatch automated route, close. That's 30-60 seconds. Correct.

---

## Top 3 Concerns

**1. Zero visceral delta for sub-route-duration sessions (Day 1-3)**

File: `src/reimagined/sim/firstCycleTelemetry.ts:3-11`

The first route in prototype-compressed mode takes 4-10 minutes minimum. A 3-minute session before the first route returns yields: scrap ticks, maybe a fixer job completion, no route return, no OfflineModal on next boot (elapsedMs < 10,000ms threshold). The snacker closes with no reward moment. AFK Arena gives you an idle chest to claim every session regardless of session length. WTA has no equivalent hook before the route loop begins.

Concrete risk: Day 1-3 snackers who haven't hit first route return will not have a "claim moment." They pull the crank, dispatch a fixer, stare at a progress bar, close. Second session opens to scrap they barely notice. Day 3 they forget the game exists.

**2. TitleOverlay blocks NextActionBar on cold boot (minor but real)**

File: `src/reimagined/App.tsx:179, 185`

`NextActionBar` is gated by `state.hasSeenTitle`. New-save boot shows TitleOverlay first. For returning players this is transparent (save has `hasSeenTitle: true`). For first-time boot only: 1 extra click. Not a quit trigger alone, but it delays the "I know what to do" moment by one interaction.

More relevant: if a player wipes their save or opens in private/incognito, every session starts with the TitleOverlay gate. For snackers who clear storage for any reason, this fires repeatedly.

**3. Route duration floor and the "wait" objective signal**

File: `src/reimagined/sim/engine.ts:1096-1098` (`routeDurationMs` clamps to minimum 4,000ms) and `getNextActionTarget:3186-3196`

When a route is active with no open workbench slot, the NextActionBar says "Use the wait on refinery, jobs, and loadouts" with `priority: "wait"`. This is honest but it is the least satisfying snacker state. The snacker is told "nothing to do, optimize while waiting." That maps to the AFK Arena dead-session feel — you've already sent your heroes, you're just burning time.

The workbench calibration path (open slot) partially solves this by giving an active interaction during route travel. But calibration is a puzzle surface, not a one-click claim. Snackers who open the workbench mid-route need to know the puzzle doesn't block route completion — the game is correct here (calibration is optional, route idles to completion regardless), but the NextActionBar copy "idle still completes the route" (`engine.ts:3179`) is the right reassurance.

Net: the "wait" state is unavoidable for route-active sessions, but it only becomes a quit trigger if it's the dominant session state. At Day 7+ with automation, it almost never is.

---

## What Would Convert Me

**One thing:** add a claimable early-session reward that does not require route completion.

The Hand Crank already exists as an active-play surface. Give it a "streak milestone" — every 10 cranks within a single session produces a small bonus drop (scrap surge, a fixed item, a log entry). This costs zero systems: `state.manual.clicks % 10 === 0` is already tracked (`engine.ts:683`). The existing `nextClicks === 1 || nextClicks % 25 === 0` log line is the skeleton.

This gives Day 1-3 snackers a 90-second loop: open, crank 10 times, see the milestone toast, close. They have a "claim moment" before automation unlocks. The route is still the main loop; the crank streak is the snacker-flavored appetizer. No new systems, no scope creep, just a threshold on existing data.

---

## Evidence Index

- Boot path: `src/reimagined/useGame.ts:138-158` (`initialBootState`)
- Save safety: `src/reimagined/useGame.ts:10` (5s autosave), `89-97` (hide/unload hooks)
- NextActionBar component: `src/reimagined/components/NextActionBar.tsx:8-22`
- NextActionBar gate: `src/reimagined/App.tsx:179` (`hasSeenTitle` condition)
- TitleOverlay gate: `src/reimagined/App.tsx:185`
- First-decision priority chain: `src/reimagined/sim/engine.ts:3136-3335`
- Crank milestone log hook: `src/reimagined/sim/engine.ts:683`
- Tab unlock / hide-when-locked: `src/reimagined/components/Tabs.tsx:11-85`
- OfflineModal return flow: `src/reimagined/components/OfflineModal.tsx:9-51`
- Offline report threshold: `src/reimagined/useGame.ts:155`
- Route duration floor: `src/reimagined/sim/engine.ts:1096-1098`
- First-cycle pacing windows: `src/reimagined/sim/firstCycleTelemetry.ts:3-11`
- Auto-route unlock gate: `src/reimagined/sim/engine.ts:836` (`projects.coil_ledger`)
