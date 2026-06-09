# Playtest Verdict — Cottage Idler
## What Turns Above (2026-05-27)

I am the Cottage Idler. Stardew, Cozy Grove, Animal Crossing, Spiritfarer. I play idle games in 10-minute pockets. I came up on gentle accumulation and I quit any game the moment it makes me feel watched, behind, or punished for leaving. I am your canary for anxiety-shaped UI.

---

## 1. Verdict

**Stay.**

WTA is structurally safe for this archetype. The single most important change in this build — the offline cap expansion from 8 hours to 24 hours — directly fixes the primary structural concern I would have raised. Nothing decays. Nothing expires. The OfflineModal framing improved. The dark-pattern audit passes. One amber flag remains on inventory pressure copy (unchanged from prior panel), and the `tone="urgent"` path on the NextActionBar still warrants a tone audit when Ascension is ready — but neither blocks a Stay verdict.

---

## 2. Honeymoon (first 5 min) — anti-FOMO check

The shell opens onto `#060810` deep indigo. Soft mint resource numbers tick up. No flashing red anywhere in the chrome. The Hand Crank pulses at `wta-clicker-pulse 1.4s ease-in-out infinite` — slow breathing, not alarm-clock flashing (`style.css:730-736`).

The NextActionBar (`src/reimagined/components/NextActionBar.tsx:10-23`) reads "Next action" as the kicker and "Show me" as the CTA. Passive framing. No countdown. No "act now." The button is an invitation. I can tap it or ignore it.

The `wta-route-ready-pulse` (`style.css:651`) fires when a route can launch. It is a 1.15s ease-in-out — still breathing, still gentle. Not an alarm.

First 5 minutes: nothing demands my attention. Scrap accumulates. I am being welcomed, not paged.

Anti-FOMO check: passed. No timed event, no daily claim, no streak counter. `darkPatternAudit.ts:32-36` declares `"no_daily_pressure"` at `"pass"` status, citing explicitly: "No streaks, daily claims, harvest windows, or calendar rewards exist in the WTA surface."

---

## 3. Day 1 — pressure surfaces

**Dark-pattern audit** (`src/reimagined/sim/darkPatternAudit.ts:30-98`) passes on all four ground-floor checks for this archetype:
- `no_daily_pressure`: pass — no streaks, claims, windows
- `manual_overclock_optional`: pass/guardrail — bounded one touch per cycle, not open-browser vigilance
- `no_hidden_odds`: pass — no RNG tables on core loop
- `local_first_save`: pass — no backend, no cloud, no account

Routes return on their own. Offline fast-forwards them (`offline.ts:86-91`). Nothing is lost while a route runs.

**Inventory pressure** (`src/reimagined/sim/inventoryPressure.ts:3-4`): crowded threshold is 12, pressure threshold is 18. The `nextAction` string at pressure reads "Review safe duplicate candidates before adding salvage economics" — imperative framing, slightly urgent tone. The salvage system remains design-only (`inventoryPressure.ts:65`: "Output remains design-only here: future salvage should feed a Collection Archive before deleting anything"). Nothing can be deleted yet. But the copy in the UI still says "pressure" at 18 items, which is anxiety-adjacent. This concern is unchanged from the prior panel.

**Click streak** (`engine.ts:648-649`): `streak` counts consecutive crank pulls within `CRANK_RECOVERY_MS`. Streak multiplier caps at 25 pulls (`Math.min(streak - 1, 24)`). This is a bonus mechanic, not a penalty for absence — the streak meter decays only within a very short window and its absence does not reduce base yield below baseline. A player who puts the game down and comes back does not find a punished baseline. This is safe.

**Workbench `expiresAt`** (`types.ts:411`): the field exists in the type but is always initialized to `null` (`workbench.ts:863`). No workbench signal expires. This is a design placeholder, not an active timer. Confirmed safe.

---

## 4. Day 7 / long-arc — Quiet Mode reality

**The critical change this build:** `src/reimagined/sim/offline.ts:14`:

```
export const MAX_OFFLINE_MS = 24 * 60 * 60 * 1000;
```

Prior build had `8 * 60 * 60 * 1000` (8 hours). This build ships 24 hours.

This is the most cozy-safe decision in the entire Phase 1+2 patch. A Stardew player sleeps for 10 hours, goes to work for 8 hours, comes back 18 hours later — they are now within cap. The prior 8-hour cap would have fired a "Cap hit" line for every working adult's natural absence pattern. The 24-hour cap matches one human day. This is exactly right.

**OfflineModal framing** (`offline.ts:167-172`): the cap-hit headline now reads "A full day of offline work settled; the rest waited without penalty." Prior concern was that "Cap hit" language leads the modal. In this build the headline absorbs the positivity first — the warm framing lands before the cap-hit detail row. The detail row still says "Cap hit" (`offline.ts:183`) but it is now below the warm headline, not leading it. This is a partial fix. The cap-hit row language ("Cap hit: Xh exceeded the 24h settlement window; no streak or claim was lost") is technically non-punishing but the words "Cap hit" still carry urgency connotation. Recommendation: rename to "Full day settled" in the value column rather than "Cap hit."

**Trust system** (`src/reimagined/sim/trust.ts`): trust cannot be lost. The trust module is a read-only information surface — allocation grammar rows, formula source rows, save trust rows. No trust meter, no decrementing. Confirmed.

**Save system** (`src/reimagined/sim/save.ts:46-60`): migration always produces valid state. No mechanic auto-clears. No progress lost through wrong choices. The Major Expedition (Ascension) resets run-state resources by design — this is the prestige loop, not a punishment.

**Decay surfaces — complete audit:** None found across all 8 required files. No resource decays over time. No buff expires. No timed event. The Light soft-cap in `content.ts` is a ceiling on gain rate, not loss of existing Light. Not decay.

---

## 5. Cross-archetype conflicts (me vs active-clicker)

The Hand Crank click-streak multiplier (`engine.ts:648-672`) rewards rapid clicking. This is the active-clicker's game. As a Cottage Idler, I will never optimize this — I will click occasionally, get baseline yield, and idle. The game does not punish me for choosing idle over active. Baseline scrap income continues without clicking. The streak bonus is additive upside for the clicker, not a baseline penalty for the idler.

Conflict: the active-clicker and the NGU veteran will want denser information in the same panels I want quieter. The 10+ tab interface is their element; it is overwhelming to me. `settings.quietMode` exists as a solution. If the tutorial surfaces this toggle in the first minute, I have an exit ramp. If it does not, the first 15-20 minutes are a filtering gauntlet for this archetype — some will bounce before discovering the mode exists.

This is a design-layer conflict, not an engine conflict. The engine is safe for both archetypes. The UI density is the friction point.

---

## 6. Recommended next move

1. **Rename "Cap hit" to "Full day settled"** in the OfflineModal value column (`offline.ts:183`). The framing is currently warm in the headline but cold in the detail. One word swap eliminates the anxiety connotation without changing any logic.

2. **Audit inventory pressure card copy in the render layer.** The engine copy at `inventoryPressure.ts:97-106` is already appropriately gentle. Verify the React component surfacing this card does not introduce the word "pressure" or use coral color (`--wta-coral: #ff8c8c`) as the header. Amber is acceptable; coral signals urgency.

3. **Surface Quiet Mode toggle in tutorial flow.** The hardest moment for the Cottage Idler is the first 60 seconds of tab overwhelm. One early invite to quieter density retains the cohort that would otherwise bounce.

4. **Tone-check the `urgent` NextActionBar when Ascension ready.** `engine.ts:3207` sets `tone: "urgent"` when `canAscend`. `style.css:2734-2755` applies amber background and amber text. Amber is acceptable. Verify no additional pulsing animation fires on the NextActionBar itself at urgent tone — a pulsing CTA for "begin the expedition" is an invitation for the NGU vet, an alarm for the Cottage Idler.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (from `docs/research/PLAYTEST_PANEL_2026_05_26/cottage-idler.md`, line 9):

> **Stay — with one amber flag to watch.**

Current verdict: **Stay.**

The amber flag qualifier is removed. The 24-hour offline cap (`offline.ts:14`) eliminates the structural concern that would have fired it. The prior panel's Day 7 section noted: "The 8-hour cap is the one potentially anxiety-shaped mechanic: if I am away for more than 8 hours, some time is 'lost.'" That mechanic no longer applies to a normal human absence pattern.

What moved me: `offline.ts:14` — the constant changed from `8 * 60 * 60 * 1000` to `24 * 60 * 60 * 1000`. Single line, maximum cozy-safety impact.

What failed to move me: the inventory pressure copy (`inventoryPressure.ts:97-106`) remains unchanged from the prior panel. The two remaining recommended next moves (cap-hit rename, Quiet Mode tutorial surfacing) were flagged in the prior panel and are still unfiled. The verdict holds at Stay despite these open items because they are render-layer concerns, not structural ones — and the structural architecture is sound.
