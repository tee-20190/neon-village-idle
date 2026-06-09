# Playtest Verdict — Loss Averse
## What Turns Above (2026-05-27)

I am the Loss-Averse player. I play idle games 5-8 hours a week. I quit games that take resources away from me, punish wrong choices, let buffs expire without warning, or close content I missed. I refund games that make me feel bad. The genre promise is "things accumulate, you're never punished." If a game breaks that promise, it's gone.

---

## 1. Verdict

**Stay (with one conditional caveat)** — the core prestige loop is genuinely loss-safe, the audit now has 8 rows covering the main surfaces I care about, and the new Phase 1+2 additions fixed the single worst gap from the prior session: the route launch now exposes a net-flow preview before I commit.

---

## 2. Honeymoon (first 5 min)

The dark-pattern audit at `src/reimagined/sim/darkPatternAudit.ts:30-36` immediately tells me: no streaks, no daily claims, no harvest windows, no calendar rewards. Progress is routes, Workshop, Expeditions. I exhale.

The new audit row `route_net_flow_visibility` (`darkPatternAudit.ts:73-79`) is the single biggest change for my archetype since the prior panel. The row checks whether the route launch preview includes cost-now, current-rate carry, return payload, and net delta rows via `deriveRouteLaunchNetFlowPreview`. If this is `"pass"` at launch, I see net-positive or net-negative math in plain numbers before I commit any resources. That turns the thing that nearly bounced me (watching scrap tick down mid-route) into a pre-launch disclosure instead of a mid-run surprise.

The new `irreversible_state_warning` row (`darkPatternAudit.ts:81-88`) covers Route Memory before ascension. Status is `"guardrail"` if no primer is authored, `"pass"` if it is. This is the exact warning I asked for in my prior session. It exists. It is named in the audit.

---

## 3. Day 1 — route launch cost feel, irreversible state warnings

Route costs still create a scrap-negative launch on early routes (sump_dive: cost 35 scrap, return 18 scrap at `src/reimagined/sim/content.ts:283-284`). The net direction depends on fixer passive income running in parallel. The prior panel flagged this as a high-severity visual alarm for my archetype.

The `deriveRouteLaunchNetFlowPreview` function (`src/reimagined/sim/playerPanelPhase2.ts`) now supplies `hasVisibleNetFlow`, `routeLabel`, cost-now, current-rate carry, return payload, and net delta rows. The dark-pattern audit checks this at row `route_net_flow_visibility`. If the route launch confirmation panel surfaces this data clearly before I tap launch, the "watching scrap tick down" alarm is resolved at the decision point — not during the countdown.

The outstanding question: does the active-route countdown screen also show the net flow, or only the pre-launch confirmation? If countdown-only shows the launch cost deducted with no "expected net when fixers complete," a first-time player still panics mid-run. The audit checks net-flow in the confirmation (`proof: "Route launch confirmation and Live Rates share deriveRouteLaunchNetFlowPreview"`), but mid-run display is not audited. Medium risk, not showstopping.

The `irreversible_state_warning` audit row (`darkPatternAudit.ts:81-88`) now gates on `hasAuthoredRouteMemoryPrimer(state)` from `playerPanelPhase2.ts`. The ascend confirmation warns when `selectedMemory is empty`. For my archetype this is the critical fix: I now see a named warning before ascending without Route Memory protection. The warning is guardrail-status (not a gate), which is correct — I want information, not a lock.

---

## 4. Day 7 / long-arc — ascend-cost confidence

The `ascend()` function (`src/reimagined/sim/engine.ts:2861-2952`) keeps:

- All Cogs (additive, never subtracted by prestige mechanics)
- All equipment (`keptEquipment` = full inventory + equipped)
- Loadout frames and route loadout memory
- All projects
- Ascension perks
- Watershed state
- Route Memory data conditionally: `completedRoutes`, `lastRouteReturn`, `infrastructure` survive if `state.projects.route_memory` is true (`engine.ts:2912-2919`)

The conditional at line 2912 is still the only "wrong-choice" cost in the game: ascend without Route Memory built and route history does not survive. This is still real. But the `irreversible_state_warning` audit row now surfaces it. Players who read the ascend panel will see the guardrail. Players who don't read panels will still miss it — but the audit now catches it by name.

Auto-Salvage (`src/reimagined/sim/inventoryPressure.ts:55-66`) remains design-only: `"Output remains design-only here: future salvage should feed a Collection Archive before deleting anything."` No live item destruction mechanic exists yet. Protected classes (`equippedEquipmentIds`, `savedLoadoutFrameIds`, `firstClearRouteGear`, `rare/exotic`, `bestKnownCopy`) are all explicitly enumerated. The `future_salvage_safety` audit row (`darkPatternAudit.ts:89-97`) checks this at runtime and is `"pass"` only when all five protections are present in the spec copy.

Automation scripts (`src/reimagined/sim/automationComposer.ts`) have no resource-loss path: Route Loop picks the best affordable route, Refinery Max Rate explicitly "preserves launch reserves," Auto-Patrol only redispatches idle fixers, Workbench rules fire preset calibrations that are `"abandoned without penalty"` (`engine.ts:1440`). Nothing in the automation system subtracts resources from state.

The Watershed reset (`engine.ts:2955-2980`) is the deepest prestige layer. It keeps cogs, equipment, loadout frames, route memory, projects, rigs, completed routes, infrastructure, workbench state, and settings. The reset surface is narrower than Major Expedition. For my archetype this reads as safe.

---

## 5. Cross-archetype conflicts

**vs. permadeath-curious:** The permadeath-curious player wants challenge runs with real stakes. My archetype and theirs are direct opposites. Every safety mechanism I applaud — no expiring buffs, no content lockout, no challenge runs that cost prestige — is a features the permadeath player wants removed or made optional. WTA cannot serve both in the same mode. The current build serves my archetype. If the dev adds challenge modes later, they must be fully opt-in with zero bleed into the main progression. The architecture currently has no challenge-run hooks; that is the correct posture for keeping my archetype comfortable.

---

## 6. Recommended next move

The `route_net_flow_visibility` audit row passes only when `routeNetFlow?.hasVisibleNetFlow` is true. The active-route countdown screen is not covered by this check. Add a second audit row or extend the existing one to verify that mid-run display also shows net flow (or at minimum shows "fixer income is covering the launch cost"). This is the one remaining moment where my archetype can panic mid-session.

The `irreversible_state_warning` row covers ascend without Route Memory but is guardrail-status. No change needed to the gate logic — the guardrail is correct posture. The recommendation is to verify in the AscendPanel UI that the warning is visually prominent (not buried in a row of 8 stats) when the primer is absent.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict: **"Stay — with one unresolved concern that could flip this if it plays worse than it reads."**
(`docs/research/PLAYTEST_PANEL_2026_05_26/loss-averse.md`, line 9)

**Held. Stay remains Stay.** The conditional wording from the prior session ("could flip this if it plays worse than it reads") is partially resolved but not fully retired.

What moved me toward confidence:

- `route_net_flow_visibility` audit row (`darkPatternAudit.ts:73-79`) — directly addresses prior Concern #1 (scrap ticking down during route). The mechanism to show net flow pre-launch now exists and is audited. Prior verdict flagged this as "High. Could cause a session-one refund." That flag is downgraded to Medium pending UI confirmation.
- `irreversible_state_warning` audit row (`darkPatternAudit.ts:81-88`) — directly addresses prior Concern #2 (Route Memory gating). Prior verdict recommended "One audit row addition: `no_irreversible_state_loss`." The dev shipped an equivalent row under a different name. The prior concern is resolved in code.
- `future_salvage_safety` audit row (`darkPatternAudit.ts:89-97`) — addresses prior Concern #3 partial (Auto-Salvage spec guard). The audit now verifies the protection copy at runtime. Prior verdict flagged this as "will need an audit row when it ships." It shipped.

What did not move me:

- Mid-run countdown still not confirmed to show net flow (only pre-launch confirmation is audited). The prior verdict's Concern #1 is partially resolved; the countdown-screen half remains open.
- Route Memory conditional (`engine.ts:2912-2919`) is unchanged in behavior. The mitigation (guardrail warning) is new. The underlying mechanic — ascending without Route Memory loses route history — is still real and still the only "wrong-choice" cost in the game.

Net: the 2026-05-27 build is meaningfully better for my archetype. The audit went from 5 rows to 8 rows, and the 3 new rows address exactly the surfaces I flagged. Verdict stays Stay. Confidence in Stay is higher than prior session.

---

**Punishment surfaces found (2026-05-27):**
1. Route net-negative scrap display during mid-run countdown — visual alarm, not mechanical loss; pre-launch net-flow now audited, mid-run not yet
2. Ascending without Route Memory loses route history — real but recoverable; now has guardrail warning in audit

**Punishment surfaces explicitly NOT found:**
- No expiring buffs
- No missable events or daily windows
- No challenge runs that destroy prestige currency
- No permanent content lockout
- No automation script that can lose resources
- No ruin-your-save failure mode
- Trust system is informational only; no trust-decrease mechanic
- Cogs are additive and never subtracted by prestige
- Equipment fully preserved across ascensions and Watershed resets
- Auto-Salvage remains design-only with 5 explicit protection classes
