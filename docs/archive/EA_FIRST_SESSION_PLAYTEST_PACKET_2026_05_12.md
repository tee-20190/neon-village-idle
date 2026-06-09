> **ARCHIVED 2026-06-09** — Point-in-time playtest packet; work completed.

# EA First-Session Playtest Packet

Status: live packet for the next Early Access gate. Automated tests and `balance:sim` can prove wiring, but they are not the EA verdict. The verdict comes from first-session humans plus the local playtest telemetry export.

## Purpose

Run 15, 60, and 120 minute first-session tests before more hub-zone art, storeproof capture, or reveal-audio work. The session should answer whether a new player understands routes, collection equips, visible village change, and the next goal without being walked through the loop.

## Recruiting Gate

- Minimum sample: N >= 5 testers.
- Mix idle-fluent and non-idle players.
- Include at least one reduced-motion run.
- Record session length, idle-game familiarity, reduced-motion setting, and whether the player returns voluntarily.

## Pre-Test Brief

Give only this:

> This is a cozy cyberpunk idle game. Your goal is to rebuild Rainline Commons by sending crews on routes beyond the rainline and using what they bring back. Play naturally. Think aloud if you can, but I will not guide you.

Do not explain:

- Which panel to open.
- How drops or companions work.
- How to reach the second route clear.
- What Watershed means.
- Which collection set is useful.

## Observer Checklist

Use timestamps. Do not coach unless the tester is fully blocked and the session would otherwise end.

### 15 Minute Session

- Time to first route start.
- Whether the player starts the first route unaided.
- Whether the player reaches the second route clear unaided.
- First point where the player idles out for more than 30 seconds.
- Whether they notice route return summary, route rewards, and next commons step.
- Whether any panel open looks like searching instead of intent.
- Any quote that indicates collection effects are unclear.

Pass thresholds:

- >=80% reach 2nd route clear unaided.
- Median first route start <90s.
- Median first idle-out >8 min.

### 60 Minute Session

- Whether the player opens Dispatch Locker without being told.
- Treat Companion Habitat as long-tail/post-Memory-Primer evidence unless it appears naturally; do not fail a 60-minute run because the player never reaches it.
- Whether they equip or swap a drop unprompted.
- If Companion Habitat is reached, whether they display, clear, or swap a companion unprompted.
- Whether they can say what changed because of an equip.
- Whether they can name a set they want to complete.
- Whether hub-zone movement changes a resource decision or just feels decorative. Use telemetry to see where they moved; use observer notes and post-session answers to judge whether the walk changed a decision.

Pass thresholds:

- >=60% articulate why they equip/swap drops unprompted.
- >=40% name a set they want to complete.
- Hard kill: any tester says "I can't tell if equipping does anything" -> retune `route_yield` / `route_duration` before more visual work.

### 120 Minute Session

- Whether the tester schedules or asks for a return session without prompting.
- Whether they can articulate their next goal.
- Whether they voluntarily reach first Watershed.
- Whether the Rainline Dock, Atlas, Sister, and Greenline preview feel like payoff or decoration.
- Whether collection and route goals still feel legible after the first Major Expedition.

Pass thresholds:

- >=50% schedule a return session unprompted.
- >=70% articulate next goal.
- At least one voluntarily reaches first Watershed.

Current `npm.cmd run balance:sim` reaches first Major Expedition at about 1h 36m and first Watershed at about 4h 26m on the scripted objective path. Companion Habitat unlock is tied to Remembered Rows after the Memory Primer path, so treat 60-minute Habitat exposure as a bonus observation, not a pass/fail expectation. Treat the 120-minute Watershed threshold as a hard evidence gate for unusually strong player pull or a retune trigger, not as an expected automated outcome.

## Telemetry Export

Telemetry is dev-only and local. It does not send data anywhere.

1. Run the Vite app in dev mode.
2. At the end of each session, open `Menu`.
3. Click `Export Playtest JSON`.
4. File the downloaded JSON with the tester notes.
5. Click `Clear Playtest Log` before the next tester.

Expected telemetry signals:

- panel opens
- hub-zone entries
- drop equip/replacement events
- companion display/clear/replacement events
- before/after effective modifier percentages
- idle-out durations longer than 30s
- route start/finish timestamps
- actual route duration versus preview duration
- supplies spent and refunded
- manual conversion clicks
- Major Expedition attempts
- Watershed attempts and first-Watershed approach/ready/completed signals

## Post-Session Questions

Ask after the timer ends:

- What were you trying to do next?
- What did the last route give you?
- Did equipping anything feel useful? Why?
- Did any panel feel like it belonged to a place in the village?
- Which set, companion, route, or project would you chase next?
- What felt like decoration rather than a decision?
- Would you schedule another session? If yes, what are you coming back for?

## Decision Rule

If the thresholds fail, fix the failed loop before more visual work. If telemetry and quotes disagree, trust the human quote first and use telemetry to locate the moment of confusion.
