> **ARCHIVED 2026-06-09** — Executed gameplan; work completed.

# CONTENT_DENSITY_GAMEPLAN_2026_05_09.md

> **STATUS: LOCKED 2026-05-09 by adversarial-pass synthesis.**
> Source spine: `docs/research/content_density_audit/gpt55_pro_47k.md` (GPT 5.5 Pro Extended deep research, 2026-05-08, 47k words).
> Synthesis: GPT 5.5 Pro Extended standard mode, 2026-05-09, two passes (initial + 6-fix revision).
> Triggers: 16 slice specs at `docs/slices/SLICE_0_24_*.md` through `docs/slices/SLICE_0_39_*.md`, authored by Codex during the `/goal` run.
> Supersedes: nothing (additive). Continues from `HYBRID_ROADMAP_2026_05_07.md` (slices 0.14–0.23 SHIPPED 2026-05-08/09).

---

## `/goal` directive (paste into Codex)

```
/goal Ship the Content-Density Queue (slices 0.24 through 0.39) per docs/CONTENT_DENSITY_GAMEPLAN_2026_05_09.md. For each slice, author docs/slices/SLICE_0_X_NAME.md first (mirroring SLICE_0_23_SISTER_RECOGNITION_CHAIN.md structure: status, /goal directive, iteration floor, in/out scope, sub-tasks S1..Sn with checkbox acceptance criteria, forbidden stops, verification rigor, completion self-evaluation), then ship code against that spec, then run targeted tests + npm.cmd run test + npm.cmd run build + npm.cmd run balance:sim + browser boot at http://127.0.0.1:5173/ (console error count zero), then update docs/INDEX.md with shipped status + commit SHA, then commit with subject "SLICE_0_X_NAME ship [slice]". Honor the save schema ladder verbatim (8 bumps v23 through v30; 0.28 progressive-fills v25, 0.34 progressive-fills v28; cosmetic localStorage slices skip migration). Honor the +49% aggregate modifier ceiling on every balance:sim run. Author per-slice specs in dependency order; do not parallelize within this run. Floor = ceiling: every acceptance criterion in every authored slice spec must be green. Do not stop on missing visual assets, missing audio masters, missing human narrative review (text-first fallbacks are correct), spec verbosity, save migration discomfort, anti-pattern fences (re-read §"Anti-pattern guardrail list" and pick a different approach), or roster cap discomfort (24 drops / 36 companions are locked). At end of run produce the bundle-wide self-evaluation block per §"Self-evaluation report".
```

**Prerequisite gate:** confirm visual `/goal` is complete in `docs/INDEX.md` (V12 Postcard art mounting shipped) and the cap harness reports `<= +49%` aggregate ceiling on the current v22 save surface BEFORE firing this directive. If visual `/goal` is still in flight, the directive halts on prerequisite check and does not proceed to 0.24.

---

## TL;DR

Content-density starts at **0.24** and deepens the shipped hybrid instead of reopening it. The posture is: **make Rainline Commons feel bottomless before broadening**, using route-state depth, evidence/codex density, and companion bond arcs as the three clocks the report calls for. Fire first: **0.24 Route-State Grammar + Completion Contract**, then **0.25 Route-State Content Wave A**, then **0.26 Weathered Conditions + Route Evidence Hooks**. Phase summary: Phase 1 makes current Rainline routes dense; Phase 2 reframes those routes through evidence/provenance/routines; Phase 3 turns companion memory into retention. Risk posture: no flat drop expansion, no 100+ villager dump, no mandatory mastery, no uncapped modifiers, no second colony, no UI surface that cannot answer "what is this in the village?"

---

## Strategic posture lock

Neon Village stays the locked **CtS shell + Expedition Drops + Companion Collection** hybrid. The content-density queue does **not** add a third first-class family, does **not** reopen BigNumber, does **not** unlock playable Greenline, and does **not** turn cozy Rainline presentation into an exposed spreadsheet. Strategic anchor from the deep research report: **"Neon Village cannot hit NGU/FAPI-scale hours on collection charm alone. It needs a second clock and a third clock layered under the cozy shell: route planning, evidence/codex completion, long-tail relationship arcs, and optional mastery challenges."** (`gpt55_pro_47k.md` §"Executive summary").

Shipped state: per `docs/INDEX.md`, the non-visual hybrid queue is complete through Sister Recognition Chain (0.23). Visual replacement work is active (V11 shipped 2026-05-09; V12 Postcard art mounting next). Therefore this plan starts at **0.24** and treats Drops, Companions, Atlas Evidence, Postcards, and Sister Recognition as existing substrate, not future inventions. `src/sim/types.ts` canonical IDs constrain implementation: route depth applies to existing `RouteId` entries; hub presentation stays in the six canonical zones (`commons-plaza`, `solder-nook-interior`, `glowhouse-interior`, `project-board-archive`, `lantern-gate-plaza`, `rainline-dock`).

The +49% aggregate modifier ceiling is preserved. New content may create choices, evidence, state, memory, cosmetics, optional badges, and capped comfort, but it may not add uncapped power. Cozy quality bar is not a later polish pass: every player-facing system must answer "what is this in the village?" (report §"Cozy preservation at scale").

---

## 14-vector verdict table

| rank | vector | verdict | one-sentence reason citing report | primary slice that delivers it |
| ---: | --- | --- | --- | --- |
| 1 | Route depth / route-state families | COMMIT | Report's "immediate scale-up should be route depth, evidence depth, and companion arcs in that order"; Phase 1 target = route families with "3–5 conditional branches and 2–3 weather states." | 0.24 Route-State Grammar + Completion Contract |
| 2 | Atlas evidence depth / codex lattice | COMMIT | Report's second clock is "evidence/codex completion"; Phase 2 = "evidence ledger expands to 150–250 entries tied to route states rather than only to drop IDs." | 0.29 Atlas Evidence Lattice Wave A |
| 3 | Companion bond curves, route preferences, pair banter | COMMIT | Report says "expand companions as a bond-and-pairing system, not a flat roster"; Phase 3 = companions expand to "36 with bond curves, route preferences, and pair-banter clusters." | 0.31 Companion Bond Curves + Role Archetypes |
| 4 | Relic provenance, wear, route-state meaning | COMMIT | Report rejects "new drops are merely larger numbers"; drops must be grounded through "relic states, provenance, wear, weather, and route condition overlays" (§"Content-type taxonomy"). | 0.28 Relic Provenance + Wear States |
| 5 | Remembered routines + player planning boards | COMMIT | Report names player-authored optimization as attractive only "if framed as expedition planning boards and hub workflows" (§"Content-type taxonomy"). | 0.27 Route Planner Board + Choice Cadence Gate |
| 6 | Sister recognition / village memory arcs | MODIFY | Modify from standalone narrative expansion into evidence- and companion-triggered memory callbacks; hybrid lock forbids a third first-class family while report says authored content should be spent on "sister arcs, village memory, key route landmarks." | 0.33 Pair Banter + Sister Memory Callback Pack |
| 7 | Optional mastery / Storm Drills | MODIFY | Modify from challenge ladder into optional storm route restrictions; report says optional challenges retain experts but must not become "mandatory for narrative or basic economy" (§"Anti-grind moves"). | 0.35 Optional Storm Drills Foundation |
| 8 | Seasonal rainline overlays | MODIFY | Modify from live-ops cadence into in-game weather/festival overlays; report says seasonals deliver "evidence variants, decorations, dialogue, codex entries—not must-have power" (§"Anti-grind moves"). | 0.37 Seasonal Overlay Template: Rainline Bloom |
| 9 | Shareable social planning / community export | DEFER | Report says "support community planning before you support modding," but not before route/evidence/bond grammar is stable (§"Ranked retention"). | out of plan |
| 10 | Flat drop count expansion | SKIP | Report's explicit anti-pattern: "do not brute-force drops from 24 to 200 unless route conditions and evidence states multiply their meaning." | out of plan |
| 11 | Flat companion roster expansion / 100+ villagers | SKIP | Report: "36 villagers with route preferences, work quirks, bond thresholds, pairing reactions will likely outperform 100 villagers with shallow one-line personalities." | out of plan |
| 12 | Hub zone expansion beyond canonical six | DEFER | Report's Phase 1 framing is "Rainline bottomless without broadening"; EA lock keeps Rainline Commons + locked Greenline preview only. | out of plan |
| 13 | Player-authored base layout / free decoration | DEFER | Cozy decorating fits the lane, but report warns player-authored optimization fails when UI becomes "spreadsheet-first and fiction falls out." | out of plan |
| 14 | Cross-village / second colony / playable Greenline | SKIP | Strategic lock: EA does not ship playable Greenline; report's stop condition is to deepen Phase 3, not speculate beyond. | out of plan |

---

## Slice queue table

Week estimates are execution estimates bounded by the 1–3 week slice rule and 30–60 codex-week queue envelope; not benchmark claims from the report. **Author-split percentages are author estimates, not values from the report.** Total queue: **38 codex-weeks** across **16 slices**.

| # | name | weeks | definition of done | save schema bump | depends on | author split |
| --- | --- | ---: | --- | --- | --- | --- |
| 0.24 | Route-State Grammar + Completion Contract | 2 | Defines route-family completeness, branch/weather/evidence contracts, UI nouning, tests, no-new-ID rule. | yes, v23 | visual goal complete; cap harness green | codex 55% / GPT 30% / Gemini 5% / Claude.ai 10% / audio 0% |
| 0.25 | Route-State Content Wave A | 3 | Adds route-state tables across existing `RouteId` entries with branch copy, weather tags, drop/evidence hooks. | no, uses v23 | 0.24 | codex 35% / GPT 45% / Gemini 15% / Claude.ai 5% / audio 0% |
| 0.26 | Weathered Conditions + Route Evidence Hooks | 2.5 | Adds weathered condition tracking, route-state evidence triggers, reduced-motion return summaries, simulator assertions. | yes, v24 | 0.25 | codex 50% / GPT 35% / Gemini 10% / Claude.ai 5% / audio 0% |
| 0.27 | Route Planner Board + Choice Cadence Gate | 2.5 | Adds planner board, saved route intents, choice cadence checks, stop-point messaging. | yes, v25 | 0.26 | codex 65% / GPT 20% / Gemini 5% / Claude.ai 10% / audio 0% |
| 0.28 | Relic Provenance + Wear States | 2 | Adds provenance/wear overlays to Drop instances, copy rules, reveal text, cap-safe modifier composition. | no, uses v25 progressive data fill | 0.27 | codex 50% / GPT 35% / Gemini 10% / Claude.ai 5% / audio 0% |
| 0.29 | Atlas Evidence Lattice Wave A | 3 | Expands evidence into route-state lattice, codex tiers, postcard triggers, evidence completeness tests. | yes, v26 | 0.28 | codex 35% / GPT 50% / Gemini 10% / Claude.ai 5% / audio 0% |
| 0.30 | Evidence Interpretation + Postcard Shelf UI | 2.5 | Replaces text-only evidence browsing with diegetic shelf interpretation, filters, return-card summary, audio hook anchors. | no, cosmetic localStorage namespace | 0.29 | codex 55% / GPT 20% / Gemini 10% / Claude.ai 10% / audio 5% |
| 0.31 | Companion Bond Curves + Role Archetypes | 3 | Adds bond-phase model, route preference roles, bottleneck cap, quality gate for roster growth. | yes, v27 | 0.30 | codex 50% / GPT 40% / Gemini 5% / Claude.ai 5% / audio 0% |
| 0.32 | Companion Roster Wave A | 2 | Adds approved companion definitions (IDs not named in this plan), habitat copy, affinities, codex tests. | no, uses v27 | 0.31 | codex 35% / GPT 45% / Gemini 15% / Claude.ai 5% / audio 0% |
| 0.33 | Pair Banter + Sister Memory Callback Pack | 2.5 | Adds pair banter clusters, Sister evidence callbacks, seen-state tracking, human narrative review gate. | yes, v28 | 0.32 | codex 30% / GPT 55% / Gemini 5% / Claude.ai 10% / audio 0% |
| 0.34 | Remembered Routines Board Upgrade | 2.5 | Expands routines into diegetic tools/civic improvements, planner automations, non-punitive mastery follow-through. | no, uses v28 progressive data fill | 0.27, 0.33 | codex 60% / GPT 25% / Gemini 5% / Claude.ai 10% / audio 0% |
| 0.35 | Optional Storm Drills Foundation | 2.5 | Adds opt-in drill state, constraints, badge rewards, no-baseline-gate tests, cap-safe reward harness. | yes, v29 | 0.34 | codex 70% / GPT 20% / Gemini 5% / Claude.ai 5% / audio 0% |
| 0.36 | Storm Drill Content Pack A | 2 | Adds first optional drill set over existing route states, cozy intro/outro copy, fallback completion paths. | no, uses v29 | 0.35 | codex 55% / GPT 35% / Gemini 5% / Claude.ai 5% / audio 0% |
| 0.37 | Seasonal Overlay Template: Rainline Bloom | 2.5 | Adds reusable seasonal overlay template for cosmetics, codex, narrative, capped nonessential mechanical hooks. | yes, v30 | 0.30, 0.36 | codex 45% / GPT 40% / Gemini 10% / Claude.ai 5% / audio 0% |
| 0.38 | Clock Cap + Content-Debt Compression Pass | 2 | Enforces visible clock cap, collapses duplicate panels, validates abstraction rules, runs onboarding cliff checks. | no, cosmetic localStorage namespace | 0.37 | codex 70% / GPT 15% / Gemini 5% / Claude.ai 10% / audio 0% |
| 0.39 | Audio Handoff + Release Readiness Hooks | 1.5 | Emits hybrid event hook map for 0.8b audio, return-card earcons, release-readiness QA checklist. | no, cosmetic localStorage namespace | 0.38 | codex 60% / GPT 25% / Gemini 5% / Claude.ai 5% / audio 5% |

---

## Save schema ladder

Current save state is **v22**. Each bump must update `SAVE_VERSION`, migration tests, import/export round trip, and corrupted-save handling. **Migration-surface reduction:** 0.27 and 0.28 share v25 (planner intent + relic provenance are progressive fills in the same route-context/departure-result namespace); 0.33 and 0.34 share v28 (pair callbacks + remembered routines are progressive fills in the same memory/routine namespace).

| ladder step | slice | schema obligation |
| --- | --- | --- |
| v22 → v23 | 0.24 | Old-save round-trip creates empty route-state completion namespace without changing existing `RouteId`, drops, companions, evidence. |
| v23 retained | 0.25 | Data-only: route-state definitions and copy tables consume v23; no migration. |
| v23 → v24 | 0.26 | Legacy saves get empty weathered-condition history and no evidence auto-awards until a qualifying return event fires. |
| v24 → v25 | 0.27 | Old saves initialize planner templates and route-context extension empty; active expedition untouched; offline reports still resolve. |
| v25 retained | 0.28 | Progressive data fill: existing Drop instances receive provenance/wear values lazily on qualifying returns; corrupted-inventory test verifies no modifier ceiling breach. |
| v25 → v26 | 0.29 | Existing `worldEvidence` maps into lattice namespace without duplicate postcards or re-fired Sister scenes. |
| v26 retained | 0.30 | Cosmetic localStorage namespace, no migration; old-save visual boot must pass. |
| v26 → v27 | 0.31 | Existing Companion instances preserve `bondXp`, `bondLevel`, display slots, codex tiers while adding bond-phase defaults. |
| v27 retained | 0.32 | Data-only: companion definitions, habitat copy, affinities consume v27; no migration. |
| v27 → v28 | 0.33 | Old saves initialize pair-banter and memory/routine extension flags empty; do not replay already consumed `sisterScenesSeen`. |
| v28 retained | 0.34 | Progressive data fill: existing automation settings map to routine cards, preserving `autoRepeatRouteId`, supply target, dismissed onboarding. |
| v28 → v29 | 0.35 | Old saves initialize drill state locked/unstarted; no story, route, resource, baseline economy gate is introduced. |
| v29 retained | 0.36 | Data-only: drill definitions consume v29; no migration. |
| v29 → v30 | 0.37 | Old saves initialize seasonal overlay history empty; missed overlays never create failed or expired required objectives. |
| v30 retained | 0.38 | Cosmetic localStorage namespace, no migration; old-save UI boot must show no more than the locked visible clock cap. |
| v30 retained | 0.39 | Cosmetic localStorage namespace, no migration; event hook map must be optional when audio is disabled. |

---

## Phase-gate table

| phase name (NV-canonical) | hour-target floor | slices that fire inside | exit criterion | content-completeness rule |
| --- | ---: | --- | --- | --- |
| Phase 1 — Rainline Bottomless Without Broadening | 100h floor (report's "frequent in the first 10 hours, regular in the first 100" surprise cadence) | 0.24, 0.25, 0.26, 0.27 | Every current route has branch/weather/evidence meaning, planner reason to revisit, clean stop point after return. | A route is not complete until it has conditions, evidence hooks, drop context, planner affordance, diegetic return summary. |
| Phase 2 — Reframe the Same Rainline | 300h floor (report §"Open questions and anti-patterns" naming hour 300 as a planning/choice milestone) | 0.28, 0.29, 0.30, 0.34 | Existing routes feel different through relic provenance, evidence interpretation, remembered routines without adding a new first-class family. | Reframing is complete only when the same route can matter through provenance, evidence, routine, village memory. |
| Phase 3 — Memory Becomes Retention | 3000h floor (report's multi-thousand-hour retention target + open-question milestone) | 0.31, 0.32, 0.33, 0.35, 0.36, 0.37, 0.38, 0.39 | Companion bonds, pair banter, optional drills, seasonal overlays, audio hooks retain without mandatory pressure or cap breaches. | Memory content is complete only when bond, evidence, optional mastery, seasonal callbacks create new meaning without new compulsory power. |

---

## Risk fence table

Severity values are author estimates based on the report's risk themes, not numbered report scores.

| risk | severity (author estimate) | defending slice or process gate | fallback if fence fails |
| --- | ---: | --- | --- |
| AI-generated homogeneity / sameness | 5 | 0.33 human narrative review gate + GPT style matrices before Codex import | Cut the pack to the strongest authored subset, ship fewer lines with higher distinctiveness. |
| Balance debt cascade / +49% ceiling breach | 5 | 0.28, 0.35, 0.37 cap-safe simulator assertions | Convert offending rewards to cosmetics, evidence, badges, non-stacking comfort text. |
| Onboarding cliff / dashboard overload | 5 | 0.27 progressive planner reveal + 0.38 visible clock cap | Hide the surface behind return-card prompts until the player has a relevant route/state trigger. |
| Save schema bloat / migration failure | 5 | Every bump v23–v30 requires old-save round-trip + corrupted-state tests | Downgrade the slice to data-only tables; defer persistent state until smaller schema can pass. |
| Flat drop expansion becomes fake density | 4 | 0.24 route-state contract blocks standalone drop growth | Remove new drops from scope; spend the content pass on provenance/evidence for existing drops. |
| Companion roster bloat / shallow bonds | 4 | 0.31 bond quality gate before 0.32 roster growth | Freeze roster count; add pair banter or route preferences for existing companions instead. |
| Procgen sterility / loss of village grounding | 4 | 0.28 provenance copy rules + 0.29 evidence interpretation requirements | Replace procedural variants with named route-state families, one authored anchor per family. |
| Optional mastery becomes mandatory | 4 | 0.35 no-baseline-gate tests + 0.36 fallback completion paths | Remove mechanical rewards; leave only badges, cosmetics, optional evidence interpretations. |
| Endless-runway trap / live-ops debt | 4 | 0.37 seasonal template with fixed content split + 0.38 debt pass | Retire the overlay into a permanent codex set; pause new seasonal work until debt is cleared. |
| Visual asset sprawl / performance regression | 3 | Gemini bulk variants only; Claude.ai one flagship per design week; 0.38 compression pass | Collapse variants into CSS frames, palette overlays, text-first fallbacks. |

---

## Anti-pattern guardrail list

1. **Do NOT expand drops as a flat count race.** Surfaces in 0.28 or any future drop table pass. Gate: 0.24 route-state contract + "flat drop expansion" risk fence.
2. **Do NOT add 100+ villagers or companions before bond density is proven.** Surfaces in 0.32. Gate: 0.31 bond quality gate + "companion roster bloat" risk fence.
3. **Do NOT let Storm Drills gate story, baseline resources, route unlocks, required economy.** Surfaces in 0.35, 0.36. Gate: no-baseline-gate tests + "optional mastery becomes mandatory" risk fence.
4. **Do NOT expose raw multipliers as the player-facing reason to care.** Surfaces in 0.28, 0.35, 0.37. Gate: cap-safe simulator assertions + diegetic copy review in 0.28.
5. **Do NOT create a new top-level dashboard when an existing zone can hold the fiction.** Surfaces in 0.27, 0.30, 0.34. Gate: 0.38 visible clock cap + progressive disclosure review.
6. **Do NOT add playable Greenline, second colony, or new hub zones in this queue.** Surfaces as scope escape during 0.25 or 0.37. Gate: Phase 1 "Rainline bottomless without broadening" exit criterion.
7. **Do NOT make seasonal content depend on real-world attendance pressure.** Surfaces in 0.37. Gate: fixed seasonal content split + "endless-runway trap" risk fence.
8. **Do NOT store uncapped numeric state or uncapped modifiers.** Surfaces in every save bump from 0.24 through 0.37. Gate: +49% aggregate cap harness + per-bump migration tests.
9. **Do NOT let AI bulk copy ship without a distinctiveness pass.** Surfaces in 0.25, 0.29, 0.32, 0.33. Gate: GPT style matrix + human narrative review + "AI-generated homogeneity" risk fence.
10. **Do NOT exceed the screen's progression-clock budget.** Surfaces once planner, evidence, bond, drill, seasonal surfaces coexist. Gate: 0.38 Clock Cap + Content-Debt Compression Pass.

---

## Open-question commits

### Q1: Background:choice ratio at hour 30 / 300 / 3000?

**Locked: Moderate fork — 5:1 / 10:1 / 18:1** [author commitment, not in report]. **Locked by:** 0.27. **Basis:** Report's cozy rule "constant permission to stop" — planning density declines as player masters routines, preserving occasional meaningful choices.

| fork | ratio | tradeoff |
| --- | --- | --- |
| Conservative | 8:1 / 14:1 / 24:1 | Safest cozy posture; risks too few decisions for NGU/FAPI players. |
| Moderate (recommended) | 5:1 / 10:1 / 18:1 | Early planning legible, midgame strategic, late game ambient without empty. |
| Aggressive | 3:1 / 7:1 / 12:1 | Strongest optimizer appeal; risks spreadsheet collapse, second-monitor calm violation. |

### Q2: Maximum hand-touched villagers?

**Locked: Moderate fork — 36 max** (no 100+ dump). **Locked by:** 0.31. **Basis:** Report's Phase 3 names 36 with bond curves, route preferences, pair-banter clusters; report states "36 villagers... will likely outperform 100 villagers with shallow one-line personalities."

| fork | cap | tradeoff |
| --- | ---: | --- |
| Conservative | 24 [author commitment] | Highest quality per character; underserves collection anticipation. |
| Moderate (recommended) | 36 | Matches report's differentiated-roster argument while preserving collection arc. |
| Aggressive | 48 [author commitment] | More collection surface; bond writing and visual review become bottleneck. |

### Q3: Automation = routines / tools / civic improvements?

**Locked: All three, with strict noun discipline** [author commitment, not in report]. Repeated route execution = **routine**; planner assistance = **tool**; unlockable village-wide automation = **civic improvement**. **Locked by:** 0.34. **Basis:** Report's "Automation should follow mastery" fits all three, provided player demonstrates mastery first.

### Q4: Abstract vs diegetic UI layers?

**Locked:** Abstract-only = simulator assertions, cap harnesses, balance telemetry, route weights, RNG seeds, export diagnostics. Always-diegetic = drops, companions, evidence, route states, routines, storm drills, seasonal overlays, Sister memory, all player-facing rewards [author commitment, not in report]. **Locked by:** 0.38. **Basis:** Report says math can be deep under the hood, player-facing nouns must answer "what is this in the village?"

### Q5: Maximum simultaneously-visible progression clocks?

**Locked: Moderate fork — 4 max** (active expedition, route-state/evidence target, companion bond readiness, optional overlay/drill); rest collapses into return card or planner drawer [author commitment, not in report]. **Locked by:** 0.38. **Basis:** Report warns dashboard overload; old content should be relevant by context, not all-at-once visibility.

| fork | cap | tradeoff |
| --- | ---: | --- |
| Conservative | 3 | Cleanest cozy UI; hides too much midgame planning state. |
| Moderate (recommended) | 4 | Enough for expedition/evidence/bond/overlay without dashboard. |
| Aggressive | 5 | Better optimizer visibility; risks onboarding cliff + visual anxiety. |

### Q6: Route family "content-complete" rule?

**Locked: Moderate fork** — 4 branch states, 2 weather states, 8 evidence beats, 2 relic provenance hooks, 2 companion interactions, 1 routine/planner affordance, 1 optional drill variant [author commitment, not in report]. **Locked by:** 0.24. **Basis:** Report's Phase 1 quote "3–5 conditional branches and 2–3 weather states" — moderate fork centers that range while adding evidence/provenance/bond/routine/optional density.

| fork | rule | tradeoff |
| --- | --- | --- |
| Conservative | 3 branches / 2 weather / 6 evidence / 1 provenance / 1 companion / no drill | Faster ship, safer readability, less long-tail revisit. |
| Moderate (recommended) | 4 / 2 / 8 / 2 / 2 / 1 routine / 1 drill | Strong density without exhausting player or pipeline. |
| Aggressive | 5 / 3 / 12 / 3 / 3 / — / 2 drills | Highest replay density; risks sameness + balance debt. |

### Q7: Seasonal content split?

**Locked: Moderate fork — 40% cosmetic / 30% codex / 25% narrative / 5% mechanical** (mechanical share capped, nonessential, never calendar-exclusive power) [author commitment, not in report]. **Locked by:** 0.37. **Basis:** Report says seasonals enrich fiction with "weather tables, temporary evidence variants, limited decorations, pair banter—not mandatory power keys."

| fork | split | tradeoff |
| --- | --- | --- |
| Conservative | 50/30/20/0 | Safest cozy posture; too decorative for deep idle players. |
| Moderate (recommended) | 40/30/25/5 | Adds small systems reason to care without power FOMO. |
| Aggressive | 30/30/25/15 | More retention pressure; risks attendance chores. |

### Q8: Hard line on optional challenge content?

**Locked:** Challenge content is permanently optional. No story beat, baseline route unlock, core resource source, companion acquisition, evidence completion tier, or required economy accelerator may depend on Storm Drill completion. Drills may grant badges, cosmetics, alternate evidence interpretations, capped comfort rewards only [author commitment, not in report]. **Locked by:** 0.35. **Basis:** Report says optional challenge ladders retain experts; "sadistic" modes become wrong when mandatory for narrative or basic economy.

---

## Sequencing constraint statement

The content-density queue fires only after the current visual `/goal` is fully complete and recorded cleanly in `docs/INDEX.md`. Explicit prerequisite for **0.24**: visual goal completion (V12 Postcard art mounting shipped, V11 already shipped) **+** green +49% aggregate-cap simulator harness on the current v22 save surface. Audio workstream **0.8** can ship before or parallel to 0.24 within its locked non-hybrid scope. **0.8b** waits for the hybrid event map from 0.39, with earlier hook anchors supplied by 0.30, 0.33, 0.37. No content-density slice fires before its listed prerequisite ships. No modifier-bearing slice fires unless the cap harness proves composition inside the existing finite ceiling.

---

## Codex execution contract

### Iteration floor

Every acceptance criterion in every authored slice spec (`SLICE_0_24` through `SLICE_0_39`) is green. **Floor = ceiling.** Per `reference_codex_goal_feature.md`: codex treats floor as ceiling, so this is the actual depth wanted.

### Spec-author-then-implement pattern

For each slice in dependency order:

1. **Author** `docs/slices/SLICE_0_X_NAME.md` mirroring `SLICE_0_23_SISTER_RECOGNITION_CHAIN.md` structure exactly:
   - Status line, position, reference docs, execution model
   - Objective (single paragraph + non-goals)
   - `/goal directive` block (paste-ready single command)
   - Iteration floor binding ("floor = ceiling")
   - In-scope leverage areas (numbered list)
   - Out-of-scope (bulleted list)
   - Asset-path contract (how text-only placeholders expose stable replacement contracts)
   - Sub-tasks **S1..Sn** with **Spec** prose + **Acceptance criteria** as checkboxes (`- [ ]`)
   - Forbidden stops (specific to this slice)
   - Verification rigor (targeted Vitest + full suite + build + balance:sim + browser boot)
   - Completion self-evaluation template (10 numbered prompts)
2. **Implement** against the spec.
3. **Verify** every iteration: targeted tests + `npm.cmd run test` + `npm.cmd run build` + `npm.cmd run balance:sim` + browser boot at `http://127.0.0.1:5173/` (console error count zero).
4. **Update** `docs/INDEX.md` with shipped status + commit SHA.
5. **Commit** with subject `SLICE_0_X_NAME implement [slice]` (mirror existing commit message format).
6. **Move** to next slice.

### Slice spec naming

Mirror `slices/SLICE_0_24_ROUTE_STATE_GRAMMAR.md`, `slices/SLICE_0_25_ROUTE_STATE_CONTENT_WAVE_A.md`, etc. Use slice names from §"Slice queue table" condensed to `UPPER_SNAKE_CASE`.

### Save schema migration discipline

Eight schema bumps (v23 → v30). Each bump requires:

- `SAVE_VERSION` constant updated.
- Old-save round-trip test (legacy v22 save → load → re-save → load again, all values intact).
- Corrupted-save test (malformed payload normalizes without throwing).
- Migration test verifying old saves get safe defaults (per §"Save schema ladder").
- Import/export round-trip test.

Progressive-fill slices (0.28 on v25, 0.34 on v28) do NOT bump version; they extend an existing namespace lazily on qualifying events. Verify by loading a save written before the progressive fill and confirming no migration is triggered.

### Forbidden stops (bundle-wide)

- "Visual `/goal` not yet complete." Halt the run on prerequisite check; do not proceed to 0.24. Re-check `docs/INDEX.md` for V12 shipped status.
- "Save schema bump feels risky." No. Each bump has a documented migration obligation. Implement per §"Save schema ladder".
- "Aggregate modifier ceiling might exceed +49%." No. Convert offending rewards to cosmetics, evidence, badges, non-stacking comfort. Cap is non-negotiable.
- "Existing test coverage is too thin." No. Add coverage in the same iteration. Do not stop on test infra concerns.
- "Spec format feels too verbose." No. Mirror `SLICE_0_23` structure exactly. Sub-tasks must be testable.
- "Slice 0.39 audio handoff requires real audio files." No. Ship hookable cue keys + deferred wording; audio masters land in 0.8b.
- "Player-facing text needs human-authored polish." Author it text-first using existing Miri/Sister voice patterns; flag for human narrative review at 0.33 gate.
- "Asset for new surface is missing." Use text-only placeholders with stable replacement contracts (mirror SLICE_0_22 / 0.23 patterns). Visual lane ships replacement art later.
- "Anti-pattern fence blocks the cleanest implementation." Re-read §"Anti-pattern guardrail list". Anti-patterns are non-negotiable. Choose a different implementation.
- "Roster size 36 companions / 24 drops feels artificial." Cap is locked per Q2. Do not exceed.
- "Codex-week estimate is too tight." Estimates are bounds, not budgets. Implement to the spec; if the estimate slips, document it in the slice's self-evaluation block. Do not cut acceptance criteria to fit estimate.

### Out-of-scope (bundle-wide)

- Endgame design (post-Phase-3 content). Per gameplan constraint.
- Visual asset generation (visual `/goal` lane).
- Audio masters (audio workstream 0.8 / 0.8b).
- Playable Greenline / second colony / cross-village travel.
- New first-class probabilistic family beyond Drops + Companions.
- Hub zone expansion beyond canonical six.
- Modding / community export / shareable planning.
- Player-authored base layout / decoration mode.
- Steam page assets / store screenshots / desktop packaging.
- Human playtest scheduling.

### Iteration cadence

Sequential per the `depends on` chain in §"Slice queue table". Ship 0.24 fully (spec + impl + verify + INDEX update + commit) before starting 0.25. No parallel slice authoring within this `/goal` run.

### Self-evaluation report (at end of bundle)

After all 16 slices ship (or run halts early), produce:

1. **Iterations used.**
2. **Slices shipped.** (count + list)
3. **Distinct leverage areas across queue.**
4. **Forks encountered.** (decisions where multiple paths viable; note path taken)
5. **Save schema integrity.** (migration test count, corrupted-save results, round-trip proofs)
6. **Aggregate modifier ceiling.** (final balance:sim output, must be <= +49%)
7. **Anti-pattern fence near-misses.** (any time a fence almost fired, what stopped it)
8. **Pre-existing breakage encountered.** (separate from this queue's work)
9. **Final acceptance count across all shipped slices.**
10. **Placeholder surfaces awaiting visual lane.**
11. **Honesty check on pattern fit.** (does implementation match the gameplan, or did codex drift?)
12. **Stop point.** (slice where run ended; confirm 0.39 reached or document why halted earlier)

### Capacity expectation

Per `feedback_codex_capability_calibration.md` and Run 4 (2026-05-08, 9 slices in one autonomous fire): write at full scope, no size hedge. 38 codex-weeks across 16 slices is bundled-megagoal territory; codex with rigorous acceptance criteria + spec-author-then-implement pattern handles this cleanly. If codex stops early, the self-eval block documents where; the next `/goal` fire resumes from the next unshipped slice.

---

## Provenance footer

Source spine: `docs/research/content_density_audit/gpt55_pro_47k.md` (2026-05-08).
Synthesis: GPT 5.5 Pro Extended standard mode, 2026-05-09, two passes (initial + 6-fix revision).
Reconciliation: all content-density slice IDs cited in this document are present in §"Slice queue table"; external workstream labels `audio 0.8` / `audio 0.8b` are sequencing references, not §"Slice queue table" content-density slices.
Author commitments are explicitly tagged `[author commitment, not in report]` where the report did not supply a value.
Fix history: severity column relabeled "author estimate"; Q2 "36" untag (report-derived); author-split percentages flagged as estimates; 10 schema bumps reduced to 8 via 0.27/0.28 and 0.33/0.34 progressive-fill sharing; Phase 2 300h re-anchored to report §"Open questions"; TL;DR sequencing rephrased "then 0.25, then 0.26".
