# Playtest Verdict — Cottage Idler

I am the Cottage Idler. I play idle games 3-4 hours a week, usually right before bed or in 10-minute pockets. I quit games that make me feel bad about putting them down, that punish me for being away, or that shape urgency into their interface.

---

## Verdict

**Stay — with one amber flag to watch.**

WTA is structurally safe for this archetype. Nothing decays. Absence is rewarded, not punished. The dark-pattern audit is doing real work. The one amber flag is inventory pressure surfacing at 12-18 items with a coral warning color: it is managed well in code, but its visual presentation needs watching.

---

## Honeymoon (first 5 min)

The game opens onto a dark, deep-indigo surface with soft mint-green resource numbers ticking upward. The background is a radial gradient — no bright whites, no aggressive reds in the base chrome. The Hand Crank is right there, pulsing gently at `animation: wta-clicker-pulse 1.4s ease-in-out infinite` — a slow, round breathing animation, not a frantic flash. Scrap accumulates.

The NextActionBar (`src/reimagined/components/NextActionBar.tsx:8-21`) shows a kicker label "Next action" and a CTA string — passive framing, not demanding framing. No countdown. No "hurry." The button exists; I tap it or I don't.

First 5 minutes: this feels like a lantern warming up, not an alarm going off. I stay.

---

## Day 1 (first session, ~60 min)

The dark-pattern audit (`src/reimagined/sim/darkPatternAudit.ts`) explicitly declares:

- No streaks, daily claims, harvest windows, or calendar rewards (`id: "no_daily_pressure"`, status `"pass"`)
- Overclock is one bounded touch per cycle and does not create "open-browser vigilance as optimal play" (`id: "manual_overclock_optional"`)
- No hidden odds (`id: "no_hidden_odds"`, status `"pass"`)
- Local-first save with no backend dependency (`id: "local_first_save"`, status `"pass"`)

These are the exact things that made me quit the last three games I tried. They are checked. That earns trust.

Routes return on their own. The first route, `sump_dive`, takes 14 seconds and costs Scrap + Power. When it returns, I get resources. Nothing was lost while it ran. Nothing is lost if I walk away mid-route — the offline sim fast-forwards it (`src/reimagined/sim/offline.ts:82-114`).

The Works upgrades — Crank Grip, Tempered Picks, Quicker Hands — are permanent and stack. Nothing expires. Buying one and coming back two days later: it is still bought. Good.

---

## Day 7

The offline model (`src/reimagined/sim/offline.ts`) is the single most important cozy-safety decision in the codebase.

**What it does:**
- Caps offline at 8 hours (`MAX_OFFLINE_MS = 8 * 60 * 60 * 1000`, line 13)
- Runs at 80% efficiency (`EFFICIENCY = 0.8`, line 15)
- Fast-forwards route completions and resource deltas
- Shows a friendly ledger on return: routes completed, resources gained, bottleneck, next threshold

**What it does NOT do:**
- It does not reset anything
- It does not starve resources to zero (starvation is *reported* in the ledger but it is an informational note, not a penalty)
- It does not expire buffs or routes
- It does not make me feel bad for leaving

The 8-hour cap is the one potentially anxiety-shaped mechanic: if I am away for more than 8 hours, some time is "lost." The code reports `cappedMs` and shows "Cap hit" in the ledger. This is transparent, not punishing — I lose idle sim time, not actual progress. A Stardew player sleeps, the farm runs, they wake up and harvest. This matches that.

The OfflineModal diagnosis headline (`src/reimagined/sim/offline.ts:163-167`) reads either "Offline route work settled cleanly," "Offline production settled cleanly," or "The Works had little queued work to settle." All three framings are warm. None say "You missed X" or "You lost Y."

**Trust system** (`src/reimagined/sim/trust.ts`): trust cannot be lost. The trust module derives *allocation grammar rows*, *formula source rows*, and *save trust rows* — all read-only explanations of how the game works. There is no trust meter that decrements. Trust is an information surface, not a resource at risk.

**Save system** (`src/reimagined/sim/save.ts`): progress cannot be lost through wrong choices. The migrate function at line 104 merges partial save data onto fresh defaults — it always produces a valid state, never crashes to a blank slate. The `clearSave()` function exists but requires deliberate player action. No mechanic auto-clears.

---

## Top 3 Concerns

**Concern 1: Inventory pressure surfacing via coral color**

`src/reimagined/sim/inventoryPressure.ts:3-4`:
```
export const INVENTORY_CROWDED_LIMIT = 12;
export const INVENTORY_PRESSURE_LIMIT = 18;
```

`src/reimagined/style.css` uses `--wta-coral: #ff8c8c` for the missing-costs display (`.wta-missing-costs`, line 1002-1012) — a warm red. The inventory pressure card (`.wta-inventory-pressure.is-pressure`, line 1581-1585) uses amber-tinted highlight, not red, which is fine. But the `nextAction` string at `pressureAt` reads "Review safe duplicate candidates before adding salvage economics" (line 103) — imperative framing that feels slightly urgent even if the situation is survivable.

The salvage system is design-only (`outputLine: "Output remains design-only here: future salvage should feed a Collection Archive before deleting anything."` at line 65). Nothing can be deleted yet. That is safe.

Risk: once salvage economics ship, the 18-item pressure gate could become an anxiety surface if the UI treats it as an urgent CTA. Worth flagging for that future slice review. For now: manageable.

**Concern 2: The overclock `"guardrail"` status and what it signals to the player**

`darkPatternAudit.ts:35-41`: When overclock is used in a cycle, the row status flips to `"guardrail"` and detail reads "Overclock is one bounded touch per cycle and does not create open-browser vigilance as optimal play." The game is *telling* me this is okay, which is good. But a player seeing a `"guardrail"` status row in an audit UI might feel like they triggered something borderline. The framing is correct internally; whether it reads as reassuring or anxiety-inducing in the rendered audit panel depends on how the UI surfaces this — worth a tone check on that panel specifically.

**Concern 3: `wta-objective-flash` animation on cards**

`src/reimagined/style.css:762-773`:
```css
@keyframes wta-objective-flash {
  0% {
    box-shadow:
      0 0 0 1px rgba(255, 202, 122, 0.78),
      0 0 30px rgba(255, 202, 122, 0.34);
  }
  100% {
    box-shadow:
      0 0 0 1px rgba(255, 202, 122, 0.24),
      0 0 12px rgba(255, 202, 122, 0.08);
  }
}
```

This flashes once (`1.2s ease-out 1` at line 923) on objective targets. A single flash is fine — it is a notification, not a demand. Compare to the `wta-clicker-pulse` which is `infinite` but at 1.4s ease-in-out — slow and breathing, not alarming.

What I am watching for: if the `is-objective-tab` amber highlight (line 715-718) on tabs is combined with the flash *and* persists, tabs could become an anxiety surface that reads "you must visit me." The tab styling is amber-tinted for the objective tab when not active — that is a soft nudge, not a blinking red badge. The tab badge (`.wta-tab-badge`, line 740-755) uses amber background, which is warm not alarming. I am watching this but not ringing the alarm yet.

---

## Decay Surfaces — Complete List

After reading all 8 required files:

- **None found.** No resource decays over time. No buffs expire. No timed event punishes absence. No streak mechanic. No harvest window.

The Light soft-cap (`LIGHT_SOFTCAPS` in `src/reimagined/sim/content.ts:909-913`) reduces incoming Light yield at high values — but this is a ceiling on *gain rate*, not a loss of existing Light. Existing Light is never removed. This is not decay; it is diminishing returns.

---

## Time-Limited Events — Complete List

None. `darkPatternAudit.ts` explicitly states: "No streaks, daily claims, harvest windows, or calendar rewards exist in the WTA surface." The content file (`src/reimagined/sim/content.ts`) defines routes, upgrades, recipes, projects, and perks — all permanent unlocks, none timed.

---

## Can Progress Be Lost Through Wrong Choices?

No, with one minor note. The Ascension (Major Expedition) resets run-state resources as part of prestige. This is expected NGU loop behavior, not a "wrong choice" that punishes you — it is the explicit game loop. The save migration always merges to valid state. The route readiness stacks cap at 2 and are consumed cleanly. No choice irreversibly blocks progress.

---

## UI Tone Assessment

**Gentle.** The palette (`style.css:3-23`) is:
- Background: `#060810` to `#0a0d18` — deep indigo-black, dark but not aggressive
- Accent: `--wta-mint: #84f7d5` — soft teal-green
- Warning: `--wta-amber: #ffca7a` — warm gold, not red
- Danger adjacent: `--wta-coral: #ff8c8c` — used sparingly for missing costs

There is no red for the primary game loop. Amber signals "ready for action" — invitation framing. Coral signals "you can't afford this yet" — information, not shame.

The animation vocabulary is breathing (`ease-in-out infinite` at gentle speeds) rather than flashing (only one `infinite` flash at `wta-route-return-flash` on route completion, which is celebration, not urgency).

The NextActionBar (`NextActionBar.tsx`) uses `data-tone={objective.tone}` — tone is injected from the engine, which allows the game to modulate urgency by progression state. If the engine ever sets `tone="urgent"` and the CSS hard-codes that to a red pulse, that would break cozy safety. That path does not exist yet in the read files.

---

## Would a Stardew Player Feel Safe Here?

**Yes, with caveats.**

The structural decisions are right: nothing decays, offline is graceful, no fail states, no timed events, no hidden odds. A Stardew player would recognize the rhythm: go away, come back, find things accumulated, decide what to do next.

The caveats: this is a darker, denser aesthetic than Stardew. The deep indigo shell, the industrial theming (Sump Dives, Pressure Drains, gear mechanics), the multi-panel interface with 10+ tabs — this is not a cheerful green farm. A Stardew player who arrived expecting Chillquarium warmth would need 15-20 minutes to calibrate to the tone. The game is cozy by *structure* but industrial by *aesthetic*. That is a valid design choice, but it means the Cottage Idler retention window is the first 20 minutes: if the structural safety is communicated clearly in that window, they stay; if the aesthetic reads as anxiety-inducing before the safety signals land, they bounce.

---

## What Would Convert a Hesitant Cottage Idler

1. **The offline return screen is the key retention moment.** It needs to feel warm — "while you were away, your crew filed 2 routes and stockpiled 84 scrap" is gentle. "Cap hit: 2h 14m exceeded the 8-hour window" leading with the cap-hit language is anxiety-shaped. Audit the OfflineModal rendering to ensure the positive ledger lines read before the cap-hit line.

2. **Rename or reframe the inventory pressure indicator.** At 12+ items, the UI shifts tone. If the header of that card says "Pressure" in coral, a Stardew player reads "I did something wrong." If it says "Getting crowded — here are easy candidates to review" in amber, it is an invitation. The underlying logic is already soft (`inventoryPressureNextAction` at line 97 returns "No cleanup pressure yet" / "Review safe duplicate candidates" / "manual review first" — all reasonable). The copy needs to match that gentleness in the render layer.

3. **Quiet Mode is the right idea, lean into it.** `settings.quietMode` exists. If the tutorial path surfaces a single "want a quieter experience?" toggle in the first minute, the Cottage Idler who is overwhelmed by the 10-tab interface has an immediate exit ramp to a lower-density shell. That converts the hesitant cohort.

---

## Summary Judgment

WTA passes the Cottage Idler structural checklist: no decay, no timed events, no fail states, graceful offline, transparent odds, no hidden FOMO. The dark-pattern audit is real and well-designed. The palette is dark but not aggressive. The NextActionBar is an invitation, not a demand.

The game makes me feel anxious in zero places right now. The inventory pressure surface and the offline cap-hit framing are the two future watchpoints — both are manageable with copy and render-layer decisions, not engine rewrites.

Safe to bring a Stardew player in. They will need 15-20 minutes to warm up to the aesthetic, but the structural decisions will hold them once they do.
