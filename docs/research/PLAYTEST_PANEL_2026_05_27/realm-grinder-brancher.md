# Playtest Verdict — Realm Grinder Brancher
## What Turns Above (2026-05-27)

I am the Realm Grinder Brancher. I play idle games 15+ hours a week. I quit when every player ends up at the same endpoint, when "choices" cost nothing to reverse, and when faction/path/identity is a label with no mechanical consequence. Realm Grinder's faction draft is the gold standard: you choose a path at game start, the math changes, and you can't freely undo it.

---

## 1. Verdict

**Stay (with reservations).** The Conditions/Seals system has real constraint math and the Route Memory primer gap is now named explicitly in the game-map doc. Not a branching game yet, but the architecture can support one — and one specific Phase 1+2 addition (playerPanelPhase2.ts `ExpeditionReadinessSummary`) signals the dev is instrumenting exactly the fork moment where branching must land.

---

## 2. Honeymoon (first 5 min)

Same read as yesterday: the vocabulary is right. "Route families," "Works Posture," "Conditions," "Seals," "Operator identity." The rig frame system (lamp/press/compass slots, `content.ts` lines 657–730) looks like a loadout builder. The callsign system implies a named operator with a distinct identity.

Then I check `operatorIdentity.ts`. Still a display function. `deriveOperatorFrameIdentity` (lines 10–47) reads state and formats label rows: callsign, gear equipped, route kit count, projects online. No conditional sim math. No `if identity === X then formula changes`. The identity surface is cosmetic — same finding as 2026-05-26.

What is new: `playerPanelPhase2.ts` exists as of this commit. It imports `routeDurationMs`, `routeRewardPreview`, and `completeRoute` directly. It builds `ExpeditionReadinessSummary` including `oneMoreRoute` — a forward projection of what the next route dispatch will do to expedition readiness, including `cogsDelta` and `turnsDelta`. This is transparency instrumentation at the exact moment (post-first-Expedition) where build identity should diverge. The dev is looking at the fork point even if the fork itself is not yet mechanically exclusive.

---

## 3. Day 1 — branching identity, build divergence

Route unlock chain is unchanged from 2026-05-26:

1. Power >= 4 → sump_dive
2. 2 sump returns → pressure_drain
3. Height >= 10 → gear_stair
4. 2 gear returns → switchback_relay
5. Insight >= 7 → riser_echo
6. Light >= 120 → crown_intake

Every player unlocks all six routes in this order. `ROUTE_ORDER` (`content.ts` line 416) encodes a ladder, not a tree. Route families (sump/gear/riser/crown) are named districts on that ladder. Running sump doesn't lock or penalize gear.

Route directives (`ROUTE_DIRECTIVES`, `content.ts` lines 432–487) still change per-dispatch at zero cost. Material Haul (+20% Scrap/Power/Light, -8% Height/Charge/Insight) vs Route Proof (+12% Height/Charge/Insight, -8% Scrap/Power/Light) look like build identity but are free sliders. No persistent "I am a Haul operator" gate anywhere downstream.

Ascension perks (`ASCENSION_PERKS`, `content.ts` lines 862–901): six perks, all additive, no mutual exclusions. scrap_bonus, power_bonus, fixer_slots, light_softcap, charge_rate, automation_tier. Every player can buy all of them. The perk list is a queue, not a tree.

One new signal: `playerPanelPhase2.ts` lines 39–72 constructs `ExpeditionReadinessDelta` rows that track before/after deltas on charge, height, and insight per route. This gives the player forward visibility into which route closes the expedition gap fastest. This is legibility work, not branching work — but it is precisely instrumenting the moment where Route Memory primer would need to fire to create a fork.

---

## 4. Day 7 / long-arc — exclusivity, cycle-bound identity

Conditions/Seals (`routeConditions.ts`) remain the closest thing to a fork in the live code:

- `heavy_gear` (gear family): +35% launch cost, loadout effects doubled (`applyRouteConditionLoadoutEffects` lines 268–284). This is real math change — a loadout that was +30% Charge yield becomes +60% under heavy_gear.
- `blackout` (riser family): light rewards cut to 35% of base.
- `no_crank` (sump family): manual crank mechanically disabled while active.
- `quiet_refinery` (riser family): -30% charge reward, -8% duration.
- `thin_air` (crown family): -28% height reward, +18% duration.

These mutate live math in ways that matter. The problem is still the same: all five Conditions can be completed. `completeActiveConditionForRoute` (`routeConditions.ts` line 208) marks completed and awards a Seal. The player can hold all five Seals. There is no "pick two of five" gate, no cycle-bound exclusion. `routeSealDurationMultiplier` (line 243) stacks all earned seals multiplicatively — a player who completes all five ends up with every family compressed.

Two Conditions share the riser family (blackout and quiet_refinery). This is the closest the code comes to a natural exclusion: both target riser routes, both must be completed with riser proof, but they are not mechanically exclusive. A player who does blackout first, then quiet_refinery second, ends up with both Seals. No fork.

The roadmap (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` Band 4) still describes a Route Memory primer with three post-Expedition choices. That is still planned, not built. But the `playerPanelPhase2.ts` `oneMoreRoute` projection block is the right instrumentation to sit alongside that primer — it tells the player what the next dispatch does before they commit a Route Memory choice.

Watershed (`aboveEngineSpike.ts` line 43): `isAboveEnginePrerequisiteMet` requires `state.watershed.count > 0`. This is a gate every player passes through, not a fork. The Above Engine proof validates BigNumber math at 1e420 scale — engineering, not player-choice branching.

At hour 100: two players have the same perks, the same six routes, the same five Seals (order differs). No build divergence. The community would produce one "optimal Condition order" guide, not multiple build threads.

---

## 5. Cross-archetype conflicts

The Legibility-First player will love `playerPanelPhase2.ts`. The `ExpeditionReadinessSummary.oneMoreRoute` block directly answers "what does one more route dispatch do" — that is the clearest forward-projection this game has had. The Brancher benefits from that transparency only if a real choice follows the projection. Right now the answer to "which route should I run next" is always "whatever closes the expedition gap fastest" — one answer, no build divergence.

The NGU Ladder player is well served by the current single-ladder design. The Brancher and the NGU Ladder player want opposite things: the ladder player wants to know what comes next on the single optimal path; the Brancher wants two viable paths to compare. The Phase 1+2 changes improve the ladder player's experience without addressing the Brancher's core need.

---

## 6. Recommended next move

Build the Route Memory primer with genuine exclusivity. The roadmap names three choices (Remembered Hands / Remembered Route / Remembered Light). Gate each player to one at first Major Expedition, with a Watershed-cost switch. The `playerPanelPhase2.ts` expedition readiness infrastructure is already in place to show the player what they are choosing and what it costs. The Conditions/Seals system already has the constraint-math pattern. Combine them: let the Route Memory primer choice gate which Conditions unlock in post-Expedition play. A "Remembered Route" player can unlock heavy_gear and no_crank; a "Remembered Light" player can unlock blackout and quiet_refinery. Now two players at hour 100 have different Seal sets and cannot cross-complete. That is a build fork. That is what keeps me.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26/realm-grinder-brancher.md line 9): **"Bounce — not a refund, but a frustrated hold."**

**Moved to: Stay (with reservations).**

What moved me: `playerPanelPhase2.ts` did not exist in the 2026-05-26 read. Its presence — specifically `ExpeditionReadinessSummary` with `oneMoreRoute` forward projection and `cogsDelta`/`turnsDelta` outputs — signals that the dev is actively instrumenting the expedition threshold moment. That is the exact architectural seam where the Route Memory primer fork must land. The 2026-05-26 codebase had no evidence the dev was looking at that moment; the 2026-05-27 build has explicit forward-projection rows at that seam.

What did not move me: `operatorIdentity.ts` is still a display function (unchanged, lines 10–47). Route unlocks are still a sequential ladder (`ROUTE_ORDER`, `content.ts` line 416). Conditions are still all-completable (`completeActiveConditionForRoute`, `routeConditions.ts` line 208). The fork is not built. My stay is conditional: if the Route Memory primer lands without exclusivity, I bounce again.

File-line change that moved me: `src/reimagined/sim/playerPanelPhase2.ts` lines 58–72 — `oneMoreRoute` block with `cogsDelta` and `turnsDelta`. That object did not exist in any file on 2026-05-26.
