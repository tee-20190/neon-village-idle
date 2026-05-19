# Path B Reconsult — GPT 5.5 Pro Extended — 2026-05-19

**Date:** 2026-05-19
**Subject:** Re-evaluation of the Path B NGU-depth promise after the B1 + B2 + B3 + B3-cleanup stack shipped on `origin/main` at `6892671`.
**Mode:** Regular GPT 5.5 Pro Extended chat (unbounded back-and-forth). Not deep research mode.
**Inputs read on `main` at `6892671`:** `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/research/CREATIVE_DIRECTION_GPT_ADVERSARIAL_2026_05_17.md`, `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`, `docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`, `docs/slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`, `docs/research/INTERLOCK_PROOF_2026_05_18.md`, `docs/slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`, `docs/research/B3_CURVE_REVIEW_2026_05_19.md`, `docs/slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`.
**Verdict:** REVISE / PROVE NEXT, confidence 8/10.
**Outcome:** B4 scope locked as B4a (Soft-cap Escape Proof) then B4b (Charge Interlock Proof). Turn-4 spec-adversarial review framework defined. Hero-art commissioning gate moved: narrow Tier-1 / The Works hero composition exploration unblocked after B4a PASS; capsule master and broad marketing claims still gated.

> Archived verbatim for trail preservation. All four GPT turns reproduced as given; Claude-side framing summarized between turns.

---

## Turn 1 — Claude prompt summary

Opened the consult with GPT's own 2026-05-17 vector #9 critique ("NGU vocabulary without NGU density") as the anchor. Asked one question: does the shipped B1 + B2 + B3 + B3-cleanup stack honestly back the v1.2 §North Star, §The Promise, and §Mechanical Depth Commitment (Path B)? Three sub-questions: (a) is the one-resource Light soft-cap bridge credible or cosmetic, (b) does `Time-to-next-prestige: deferred` recreate vector #9, (c) is the 8-resource economy tracking toward 10–14 or re-collapsing to capped-hybrid. Held B4 candidate ranking and hero-art timing for follow-up turns.

## Turn 1 — GPT verdict (verbatim)

**Verdict: no — the gap is still there.** More precisely: the shipped B1+B2+B3+B3-cleanup stack is a **credible Path B proof sequence**, but it does **not yet honestly back the full v1.2 North Star / Promise claim** of "NGU-tier endless-ascension" mechanical depth. **REVISE / PROVE NEXT, confidence 8/10**, not "mechanically proven."

The v1.2 lock still promises true NGU-tier depth: equipment/loadouts, automation scripting, deep challenges, BigNumber-scale resources, 10+ parallel resources, and a 200-hour optimizer surface. That is much broader than what B1–B3 have shipped.

**1. Is the one-resource Light soft-cap bridge credible, or cosmetic?** It is a credible proof of concept for Option B number-scale bridging. It is not yet credible proof of NGU-depth. B3 is not cosmetic — soft-cap math lives in sim code (50m threshold, 500m storage limit, 0.375 excess factor, deferred prestige preview constant). Production uses `lightSoftCap.effectivePerSecond` as `biomassPerSecond` while exposing raw rate separately, so the bridge affects growth, not just display. Curve review tested runtime probe values 25m → 500m with no immediate dead zone. The B3 cleanup fixed the worst "fake math" legibility risks. An NGU/AD/Trimps veteran would still see through it if presented as "NGU-tier depth" rather than "first bridge proof": one resource, one curve, one wall, one placeholder escape, no new reset-layer reward. The number-scale decision itself warned Option B is a bridge to test higher-ceiling behavior before deciding whether BigNumber is earned.

**2. Does `Time-to-next-prestige: deferred` recreate the "NGU vocabulary without NGU density" failure?** Yes, partially. Not quietly — docs are honest — but mechanically yes. `LIGHT_PRESTIGE_ESCAPE_PREVIEW` is literally `"deferred"`. The UI now adds the storage-wall warning, but the next row still says `Time-to-next-prestige` is deferred. The player can see the wall honestly, but the system still does not answer the real NGU question: what reset should I do, when, why, and what permanent optimization object changes my next run? Using the existing prestige loop is not automatically a failure. The failure is that the existing prestige loop has not yet been re-wired into the soft-cap bridge as a calculable, rewarded, repeatable escape valve. Until that happens, B3 is a throttle with good UX, not yet an ascension system.

**3. Is the 8-resource economy tracking toward 10–14, or re-collapsing?** Tracking better than v1.0, but weakly. Not silently re-collapsed, but still mostly capped-hybrid with one soft-cap exception. ResourceId union is exactly 8 (`biomass`, `parts`, `supplies`, `scrap`, `routeData`, `blueprints`, `routeMemory`, `steam`). Charge and Lore remain future-only. Finite caps still govern except biomass. Steam is a real advance — first-class resource, route returns, spend/save branch — passed B1/B2 review as a real interlock. "8 resources, one new since v1.0, Charge/Lore deferred" does not yet substantiate the 10–14 commitment, but shows the track is not abandoned.

**Smallest proof that would close the honesty gap** is not BigNumber. It is a **B4 Long-count / Soft-cap Escape Proof** that turns the current Light wall into a real reset optimization loop. Minimum bar: (1) replace `Time-to-next-prestige: deferred` with a real numerical preview at 200m/480m/500m; (2) use existing prestige loop, but make it mechanically specific — projected reward, reset cost, next-run delta, reason to choose now vs wait; (3) add at least one new save-backed ResourceId, preferably `charge`; (4) prove a two-or-three-run ladder in the simulator; (5) make at least two optimizer choices matter to the prestige outcome; (6) keep the UI honest.

**Deferred Path B vector ranking:** (1) long-tail prestige depth — blocking; (2) Charge/Lore as real ResourceIds — Charge first; (3) equipment depth — multi-slot or multi-stat; (4) automation scripting — after the prestige/resource/loadout loop has something worth automating; (5) deep challenges — after axes exist; (6) BigNumber / Decimal — earned by the model, not used as a credibility costume.

---

## Turn 2 — Claude pushback summary

Accepted verdict and ranking. Pushed back on B4 scoping: GPT's six-point bar bundles roughly three B2-sized proofs into one Codex `/goal` (prestige preview + reset reward math + new Charge ResourceId + multi-run simulator ladder). Proposed split: B4a (escape valve proof, no new ResourceId) then B4b (Charge interlock). Asked three direct questions: (1) which scoping closes the gap with the least slip risk, (2) what is the minimum simulator-ladder run count, (3) are Steam-valve-vs-press and equipment-slot already wired enough to be optimizer-choice inputs without new wiring.

## Turn 2 — GPT response (verbatim)

**Call: B-Split, with B4a first.** Pushback right. The six-point bar is valid as the proof package that closes the gap, but too bundled as a single Codex `/goal`. **B4a — Soft-cap escape valve proof. Then B4b — Charge interlock proof.** Reason: the load-bearing dishonesty gap is not "only 8 resources." It is that the Light wall currently says "prestige is the escape" while `Time-to-next-prestige` is still a placeholder. B4a attacks that exact failure mode without also asking Codex to introduce a new ResourceId, save schema migration, new resource UI, new formatter cases, and new balance-sim assertions in the same diff. B-Bundle would close more vectors in one cycle, but increases failure ambiguity — if it slips, you cannot tell whether the failure came from prestige math, Charge save migration, Light/Steam/Charge interlock tuning, simulator contract churn, or UI legibility. That is exactly the kind of bundled diff the B-series has avoided. B2 isolated Steam; B3 isolated the soft-cap; B3 cleanup isolated legibility. B4 should preserve that discipline.

**Adjusted B4a bar:** (1) replace `Time-to-next-prestige: deferred` with a numerical preview; (2) use the existing Major Expedition / prestige loop, not a new reset action; (3) project reward against Light soft-cap state; (4) prove the reward changes the next run; (5) make two existing optimizer choices affect either ETA or reward; (6) no new ResourceId; no save bump unless a persisted result is absolutely necessary. Then B4b can isolate `charge` as the next ResourceId following the B2 template.

**Multi-run simulator ladder: 2-run minimum is sufficient, but only with a counterfactual.** A naked two-run demo is not enough. A two-run ladder with a paired counterfactual is. Minimum floor: Run 1 from a staged soft-cap state (200m / 480m / 500m), show numerical prestige ETA, projected reward, and the optimizer choices that affect projection. Reset via the existing Major Expedition / prestige loop. Run 2 from the post-reset state — measure a concrete next-run delta (faster time to 50m / 200m Light, faster prestige readiness, higher effective Light/sec at the same timestamp, or improved routeMemory-per-minute). Counterfactual: same start state, same strategy, same RNG fixture where possible, with new soft-cap prestige reward disabled or with one optimizer choice changed. That is what proves causality. A three-run ladder is only necessary if B4a designs the reward so that the first reset merely unlocks something that only pays off after a second reset — that would be a worse B4a design. N-run convergence is not needed for the proof gate.

**Simulator acceptance floor:** probe states 200m, 480m, 500m Light; 2-run minimum; counterfactual required; metrics = ETA to prestige + projected reward + post-reset delta; pass condition = post-reset run must improve a named metric vs counterfactual; optional 5-run smoke guard for NaN / runaway / negative reward only, not as proof.

**Are Steam valve / press and equipment already wired enough?** Equipment: mostly yes. The B1 equipment slot already affects `getRates()` through `getGearwellEquipmentBiomassMultiplier`, which feeds raw Light/sec → soft-cap view → effective Light/sec. If B4a's projection reads Light amount, raw Light/sec, effective Light/sec, or soft-cap penalty, the equipped rig can affect projection without a new equipment system. But the slot is still a debug/prototype roster — acceptable as a B4a input, not as proof equipment depth is solved. Steam valve vs pressure-assisted press: partially wired but not yet prestige-wired. The B2 branch is real (route returns grant Steam, valve upgrades spend Steam and increase future yield, pressure-assisted press spends Steam plus discounted Light). However, prestige outcome math does **not** currently read Pumphouse state — current Major Expedition reward is routeMemory based on route data / blueprints / route completions / archive / primer / signal bonuses / Watershed multiplier. Scripted sim strategy runs through `applyRunObjectiveAction` for craft parts / craft supplies / Major Expedition but does not use pressure-assisted press or valve upgrade as part of global objective strategy.

So B4a is **labelling + math + limited prestige-outcome wiring + targeted simulator branch**, not merely labelling + math. It should not become a full new strategy AI. The low-risk approach: add a focused B4a simulator helper that explicitly compares branches — branch A spends Steam on pressure-assisted press, branch B saves / upgrades valve — and compares projected prestige ETA or reward outcome. That avoids rewriting the main run objective system while still proving the optimizer choice matters.

**B4a should add:** `getLightSoftCapPrestigePreview(state)` or equivalent; numerical ETA replacing the deferred row; soft-cap-derived reward projection into the existing prestige preview; a completion path where the existing Major Expedition consumes / pays out that reward; a two-run simulator proof with counterfactual; tests proving equipment and Pumphouse choices change the preview or outcome. **B4a should not add:** `charge`, `lore`, a new reset button, multi-slot equipment, a broad automation layer, a save bump unless the reward must persist outside already-persisted prestige / routeMemory state. Cleanest shape: derive the soft-cap prestige pressure from current Light state and pay it out through existing `routeMemory` reward math or an existing prestige reward preview path.

**B4 candidate ranking confirmed.** Long-count Escape Proof beats everything else for the next slot. Equipment multi-slot before B4a would be premature — more knobs pointed at a fake wall recreates the vector #9 problem. Next-slot order: (1) B4a Long-count / soft-cap escape proof; (2) B4b Charge interlock proof; (3) B5 equipment depth beyond one slot; (4) Automation scripting; (5) Deep challenges; (6) BigNumber / Decimal only after the 50–100 hour model earns it.

**Hero-art timing.** Wait for B4a PASS before commissioning flagship hero art. If B4a ships with a real numerical prestige preview, reset reward, two-run simulator proof, and at least two existing optimizer choices affecting outcome, the mechanical honesty gate is cleared enough to commission **one constrained Tier-1 / The Works hero composition**. Do not wait for B4b / Charge before starting that art — Charge is the next resource-expansion proof, not the load-bearing false-advertising fix. Keep art scope narrow: no Steam capsule master, no broad store-page "NGU-tier" claim, no tier-4 vista campaign. B4a PASS clears hero composition exploration, not public marketing lock. If B4a only replaces the placeholder with a prettier ETA but does not prove post-reset improvement, hero art stays gated.

---

## Turn 3 — Claude close summary

Spot-verified GPT's three load-bearing code reads against `origin/main` at `6892671`: `getGearwellEquipmentBiomassMultiplier` in `src/sim/gearwellEquipment.ts` is consumed by `src/sim/production.ts`; `applyPumphouseRouteReturn` in `src/sim/pumphouse.ts` is called from `src/sim/expeditions.ts`; `src/sim/majorExpedition.ts` has zero soft-cap / biomass / Steam / Pumphouse references — confirming the prestige-outcome wiring is the missing piece. Confirmed B4a scope as "labelling + math + limited prestige-outcome wiring + targeted simulator branch." Asked one yes/no: turn-4 spec-review pass before Codex `/goal`?

## Turn 3 — GPT response (verbatim)

Yes — do one turn-4 review pass before handing B4a to Codex `/goal`. Turn-3 is sufficient as the design contract. It is not quite sufficient as the execution spec, because B4a is the first slice where three sensitive things touch at once: soft-cap state, prestige reward math, and a simulator proof. That is exactly where a narrowly scoped helper can accidentally become a main-strategy AI rewrite, a new hidden prestige system, or a save-schema creep.

Review should be fast and adversarial, not a new research cycle. Redlines:

| Review target | Pass bar |
|---|---|
| Simulator helper scope | Focused B4a helper only. No rewrite of `runStrategy`, `getRunObjective`, or the main balance-sim objective loop unless the spec explicitly justifies one tiny hook. |
| Reset action | Existing Major Expedition / prestige loop only. No new "Soft-cap Prestige," ceremony button, or parallel reset verb. |
| Reward channel | Soft-cap-derived reward pays through existing `routeMemory` / prestige reward preview unless the spec proves a save bump is unavoidable. |
| Counterfactual | Named and deterministic: same probe state, same branch conditions, reward disabled or optimizer choice changed. No vague "felt faster" proof. |
| Optimizer choices | Equipment affects projection through raw/effective Light; Steam branch affects projection through valve-vs-press state. If either does not affect the preview or payout, B4a fails. |
| Pass metric | One named metric must improve post-reset versus counterfactual: time-to-50m, time-to-200m, effective Light/sec at fixed timestamp, or routeMemory-per-minute. |
| Out-of-scope firewall | Charge, Lore, new ResourceIds, multi-slot equipment, automation, deep challenges, BigNumber, and broad strategy AI remain out. |

The highest-risk sentence in the draft will be anything like "extend the balance simulator to choose the best strategy." That should be rejected. B4a does not need an optimizer AI. It needs a deterministic comparison harness.

**Scope-armor handoff sentence:**

> *B4a may add a focused soft-cap escape simulator helper that constructs staged probe states, applies explicit branch choices, completes the existing Major Expedition loop, and compares post-reset outcomes against a counterfactual. It must not teach the global run-objective strategy to optimize Steam, equipment, or prestige timing.*

That one sentence is probably the difference between a clean B4a and a multi-week simulator detour. Turn-4 review pass recommended — not because the concept is unsettled, but because the Codex spec needs scope armor before execution. B4a is the slice that clears the hero-art honesty gate if it passes; worth one final spec review before `/goal`.

---

## Turn 4 — Claude acknowledgment summary

Accepted the seven-redline checklist and committed to landing GPT's scope-armor handoff sentence verbatim in the B4a spec's §Stop Rules. Confirmed Claude authors the spec next, then returns to the consult thread with the draft as turn 4 for adversarial review. After PASS, the spec hands to Codex `/goal`.

## Turn 4 — GPT response (verbatim)

Confirmed. I'll treat turn 4 as a **spec-adversarial review**, not a redesign.

When Claude returns with `docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md`, I'll grade it against the seven redlines and especially look for these failure patterns:

1. **Simulator creep** — any move from a focused B4a helper into `runStrategy`, `getRunObjective`, or global strategy optimization.
2. **Prestige verb creep** — any new reset action instead of existing Major Expedition.
3. **Reward-channel creep** — any new persisted reward namespace or save bump not proven necessary.
4. **Counterfactual weakness** — any proof that lacks same-state / same-conditions comparison.
5. **Optimizer-choice fakeout** — equipment or Steam branch appears in UI but does not affect preview or payout.
6. **Metric ambiguity** — no named post-reset improvement metric.
7. **Path B vector creep** — Charge, Lore, automation, multi-slot equipment, challenges, BigNumber, or broad AI strategy entering B4a.

The accepted anchor sentence is exactly the right firewall. The most important review question will be: **does B4a prove a player-facing prestige escape, or did it build a simulator research platform?** If it's the former, PASS candidate. If it's the latter, HOLD / rescope before Codex.

---

## Locked Decisions

- **Verdict on shipped B1+B2+B3+cleanup stack:** REVISE / PROVE NEXT, confidence 8/10. Path B trajectory is alive and worth continuing; the v1.2 NGU-depth promise is not yet mechanically backed.
- **B4 scope split:** B4a (Soft-cap Escape Proof) first, then B4b (Charge Interlock Proof). B-Bundle rejected.
- **B4a contract:** numerical prestige preview replacing the deferred placeholder; soft-cap-derived reward paid through existing Major Expedition / `routeMemory` channel; two-run simulator ladder with named counterfactual; equipment slot + Steam-valve-vs-press as the two optimizer-choice inputs; pass condition = post-reset run improves a named metric vs counterfactual; no new ResourceId; no save bump unless required.
- **B4a simulator floor:** probe states 200m / 480m / 500m Light; 2-run minimum + paired counterfactual; metrics = ETA + projected reward + post-reset delta; optional 5-run smoke guard for NaN / runaway / negative reward only.
- **B4a out of scope:** Charge, Lore, new ResourceIds, multi-slot equipment, automation, deep challenges, BigNumber, broad strategy AI, new reset action, save bump unless unavoidable.
- **Scope-armor sentence:** lands verbatim in the B4a spec §Stop Rules as the simulator-helper firewall.
- **Next-slot ranking:** B4a → B4b → B5 (equipment multi-slot) → automation → challenges → BigNumber.
- **Hero-art gate:** B4a PASS clears narrow Tier-1 / The Works hero composition exploration. Does NOT clear Steam capsule master, broad "NGU-tier" public claim, or tier-4 vista campaign.
- **Turn-4 spec-adversarial review:** required before Codex `/goal`. Will grade against the seven-redline checklist and the seven failure patterns above. Pass test = "does B4a prove a player-facing prestige escape, or did it build a simulator research platform?"

## Claude triage

Verified GPT's three load-bearing code claims directly against `origin/main` at `6892671` — equipment multiplier wiring, Pumphouse route-return wiring, and absence of soft-cap / Steam references in Major Expedition reward math all confirmed. GPT pushback-receptivity: turn 2 cleanly accepted the B-Split framing on principled reasoning rather than defending the original six-point bundle. Pattern worth noting for future consults.

Next move: Claude authors `docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md` against the locked contract. Returns to this consult thread as turn 5 with the draft for GPT's spec-adversarial review. After PASS, slice hands to Codex `/goal`. Hero-art briefing is queued for the same window — narrow Tier-1 exploration only, public-facing marketing claims remain gated.

---

## Addendum 2026-05-19 — Turn-5 spec-adversarial review SKIPPED by user decision

After Claude drafted [`docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md`](../slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md) (155 lines, status DRAFT) and self-checked it against GPT's seven-redline checklist, the user elected to ship the spec directly to Codex `/goal` without running the turn-5 GPT spec-adversarial review pass.

The seven redlines GPT committed to grade against are not abandoned — Claude's self-check coverage is:

- Simulator helper scope: B4a.6 names a focused new module (`b4aEscapeProof.ts`); §Out of Scope + §Stop Rules forbid rewriting `runStrategy` / `getRunObjective` / main balance-sim loop.
- Reset action: B4a.3 + §Stop Rules require existing Major Expedition only.
- Reward channel: B4a.2 specifies `routeMemory` through existing Major Expedition completion; §Stop Rules block save bump.
- Counterfactual: B4a.6 requires identical probe state + RNG seed with one named difference.
- Optimizer-choice fakeout: B4a.4 (equipment) and B4a.5 (Pumphouse branch) demand observable ETA/reward effect; equality is a fail.
- Metric ambiguity: B4a.7 lists four acceptable metrics; spec requires picking exactly one (recommended default: time-to-200m post-reset).
- Out-of-scope firewall: §Out of Scope lists Charge, Lore, multi-slot equipment, automation, challenges, BigNumber, broad strategy AI, save bump, hero art, capsule master.

GPT's scope-armor sentence lands verbatim in the spec's §Stop Rules per the original consult commitment.

**Residual risk:** any scope-leak the turn-5 review would have caught now lands in the Codex diff. The `/postcodex` review on the resulting branch is the backstop. If `/postcodex` flags a scope leak that the seven-redline checklist would have caught pre-execution, that informs whether to re-introduce the GPT turn-5 step on future B-series slices (B4b onward).

Trail of override: this addendum records the user's explicit decision. Future B-series slices should not assume turn-5 review is skipped by default; surface the trade-off once per slice and follow user direction.

---

## Turn 6 — Claude prompt summary

Post-ship continuation after B4a shipped at `30453d6`. Framed as the spec-adversarial review that the skipped turn-5 owed the consult, executed against the actual shipped diff rather than the pre-Codex draft. Asked four questions: (1) grade B4a as shipped against the turn-3 seven-redline table and the turn-4 seven failure patterns with the pass test "does B4a prove a player-facing prestige escape, or did it build a simulator research platform?"; (2) lock the B4b Charge Interlock Proof load-bearing contract mirroring the turn-3 redline structure with sub-questions on save schema, player-facing surface, interlock direction, and simulator floor; (3) confirm the hero-art commissioning gate from turn 2, including minimum brief shape and the highest-risk scope leak; (4) surface the turn-5 trade-off for B4b per the addendum convention. Held deeper Path B vector reranking, BigNumber timing, automation, and multi-slot equipment for a later turn.

## Turn 6 — GPT response (verbatim)

1. **B4a post-ship grade: CLEAN PASS, with one named non-blocking QA tooling follow-up.** B4a proves a player-facing prestige escape rather than merely building a simulator research platform.

2. **B4b contract: lock a minimal B2-style, save-backed Charge interlock in B4b itself.** Charge should enter the save schema in B4b, surface in the existing Workshop/Gearwell ledger, run asymmetric Light → Charge generation, and prove itself with a B4a-style two-run deterministic counterfactual plus save/load proof.

3. **Hero-art gate: confirm, do not expand.** B4a PASS clears two contrasting Tier-1 / The Works hero composition variants; it still does not clear capsule master, broad "NGU-tier" marketing, tier-4 vistas, or Charge/Lore canon art.

4. **Turn-5 trade-off: restore the fast GPT spec-adversarial review for B4b.** `/postcodex` worked as a B4a backstop, but B4b touches ResourceId/save/schema/player-surface risk, so pre-Codex scope armor is load-bearing again.

---

### 1. B4a post-ship grade

**Verdict: CLEAN PASS.** The diff answers the player-facing question: *what reset should I do, what reward do I get, and how does it improve the next run?* It does not merely stage internal research.

| Turn-3 redline         |    Grade | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------- | -------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Simulator helper scope | **PASS** | The proof lives in the focused `src/sim/b4aEscapeProof.ts` helper with explicit probe states, branch choices, counterfactual, and metric constants, not a global strategy rewrite (`src/sim/b4aEscapeProof.ts:17-68`). `balanceSimulation.ts` only imports/runs/summarizes the report (`src/sim/balanceSimulation.ts:31-35`, `:480-492`, `:522-550`, `:2062-2089`).                                                                                                       |
| Reset action           | **PASS** | The ladder invokes the existing `completeMajorExpedition` path (`src/sim/b4aEscapeProof.ts:82-88`). The production completion path still runs through Major Expedition and calls `calculateRouteMemoryReward` before resetting run-scoped state (`src/sim/majorExpedition.ts:576-655`). No new reset verb appears in the B4a spec or code.                                                                                                                                |
| Reward channel         | **PASS** | Soft-cap reward is added to existing `routeMemory` reward math (`src/sim/majorExpedition.ts:549-555`) and paid by setting `routeMemory: state.resources.routeMemory + gainedMemory` in the existing reset flow (`src/sim/majorExpedition.ts:628-638`). No Charge/Lore/new resource namespace is introduced.                                                                                                                                                               |
| Counterfactual         | **PASS** | The helper names the counterfactual `"soft-cap routeMemory reward disabled"` and subtracts only the projected soft-cap reward after completing the same Major Expedition path (`src/sim/b4aEscapeProof.ts:22-24`, `:165-181`). Determinism is test-covered by comparing two identical ladder runs (`src/sim/b4aEscapeProof.test.ts:32-38`).                                                                                                                               |
| Optimizer choices      | **PASS** | Equipment affects the preview through `getGearwellEquipmentBiomassMultiplier` and raw/effective Light rate (`src/sim/lightSoftCap.ts:109-147`, `:215-249`; `src/sim/gearwellEquipment.ts:115-123`). Pumphouse state affects preview through valve level, banked Steam, and lifetime spent Steam (`src/sim/lightSoftCap.ts:250-263`). Tests assert both equipment and valve-vs-press change preview outputs (`src/sim/lightSoftCap.test.ts:86-139`).                       |
| Pass metric            | **PASS** | The helper names one metric: "effective Light/sec after five simulated post-reset minutes" (`src/sim/b4aEscapeProof.ts:22-31`). Tests require Run 2 to beat the counterfactual at 200m, 480m, and 500m (`src/sim/b4aEscapeProof.test.ts:8-30`).                                                                                                                                                                                                                           |
| Out-of-scope firewall  | **PASS** | Current `ResourceId` still has only eight resources and no Charge/Lore (`src/sim/types.ts:3-11`). Save remains v26, with v26 described as Light soft-cap bridge "without adding save payload" (`src/sim/saveVersion.ts:1-10`). The B4a spec explicitly gates Charge, Lore, multi-slot equipment, automation, challenges, BigNumber, hero art, capsule master, broad NGU claims, and tier-4 vista out of scope (`docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md:113-126`). |

**Seven failure-pattern check:** all seven are clear. There is no simulator creep, prestige verb creep, reward-channel creep, counterfactual weakness, optimizer-choice fakeout, metric ambiguity, or Path B vector creep. The player-facing surfaces are real: Workshop shows numerical `Time-to-next-prestige`, projected route memory, and projection inputs (`src/ui/CommandConsole.tsx:914-920`, `:1019-1045`), while the Prestige panel shows the soft-cap reward inside the Major Expedition reward preview (`src/ui/PrestigePanel.tsx:270-278`, `:789-811`; test at `src/ui/PrestigePanel.test.ts:136-165`).

**Named follow-up, not a HOLD:** the React fiber dispatch-hook regression is correctly parked as QA tooling only. The accepted fallback is dev-only URL params `qaLight`, `qaRig`, and `qaPumphouse`, test-covered in `qaState`, and documented as non-blocking (`docs/research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md:3-15`; `src/ui/qaState.ts:842-887`; `src/ui/qaState.test.ts:112-168`). The docs also record B4a as shipped/pass with F1/F3/S2 resolved and B4b next (`docs/INDEX.md:184-186`, `:230`).

---

### 2. B4b Charge Interlock Proof — load-bearing contract

**Verdict: B4b should be the first real Charge slice, not a Charge-preview slice.** The current repo still lists Charge as future-only (`src/sim/gearwellEconomy.ts:75-91`) and current saved resources have no Charge (`src/sim/types.ts:3-11`; `src/sim/state.ts:38-55`). B4b's job is to move Charge from future vocabulary into repo-truth mechanics.

| Review target             | B4b pass bar                                                                                                                                                                                                                                 | HOLD trigger                                                                                   |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Simulator helper scope    | Add a focused `b4bChargeInterlock.ts` helper, or equivalent, that constructs staged probe states, applies explicit Charge branch choices, completes existing sim actions, and compares outcomes. `balance:sim` may report the helper result. | Rewriting `runStrategy`, `getRunObjective`, or the global objective loop to "optimize Charge." |
| Reset action              | Existing Major Expedition / prestige loop only if Charge is minted from Light escape. No new "Charge Prestige," ceremony, reset button, or parallel reset path.                                                                              | Any new reset verb or Charge-only prestige layer.                                              |
| Reward / resource channel | Add `charge` as a first-class `ResourceId`, `ResourceBag` member, finite-cap/storage entry, formatter label, save v27 migration, and save/load normalization. Charge payout goes through `resources.charge`, not a hidden namespace.         | Charge is UI-only, transient-only, hidden in `works.*`, or lacks migration/save/load tests.    |
| Counterfactual            | Same staged probe, same RNG where relevant, one named difference: Charge disabled/zeroed, or bank-vs-spend branch inverted.                                                                                                                  | "Feels faster" proof, non-identical setup, or no deterministic comparison.                     |
| Optimizer choices         | At minimum: Light soft-cap pressure changes projected Charge, and a bank-vs-spend Charge choice changes preview/payout/metric. Prefer one existing B4a input — equipment or Pumphouse branch — also influencing Charge projection.           | Charge exists but no player choice changes ETA, reward, or next-run metric.                    |
| Pass metric               | One named next-run metric improves vs counterfactual: time-to-200m Light, time-to-next-escape, effective Light/sec at fixed timestamp, or routeMemory/min. Also assert Charge persists across save/load.                                     | Only proving "Charge amount > 0."                                                              |
| Out-of-scope firewall     | Lore, BigNumber, multi-slot equipment, automation scripting, deep challenges, new station/final art, symmetric recursive Light↔Charge loop, broad strategy AI, capsule/public marketing.                                                     | Any of those enter the diff.                                                                   |

Sub-answers:

**(a) Charge enters the save schema in B4b.** That is the point of the slice. B2's template made Steam first-class with a save bump and persistence (`docs/slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md:21-27`, `:68-76`); the Path B consult explicitly queued B4b to isolate Charge as the next ResourceId after B4a. B4b should bump v26 → v27 and update `types.ts`, `state.ts`, `finiteCap.ts`, `format.ts`, save migration/normalization, tests, and the balance sim. Deferring save-backed Charge would make B4b another vocabulary slice.

**(b) Player-facing surface: new Workshop/Gearwell ledger row, not a new station and not hidden.** Move Charge from `GEARWELL_FUTURE_RESOURCE_MAPPINGS` into the implemented resource mapping, add it to the greybox glance/ledger, and show source → current Charge → bank/spend choice → effect. A new station is too much surface area; hidden Charge repeats the old "NGU vocabulary without density" failure.

**(c) Charge-Light interlock: single-direction generation, bounded spend.** Let Light soft-cap pressure / escape mint Charge. Charge may then affect one bounded existing outcome, but B4b should forbid a symmetric recursive Light ↔ Charge loop. In practical terms: Light can produce Charge; Charge can be spent or banked for a named non-recursive advantage; Charge should not directly inflate raw Light production in the same slice such that the proof becomes a tuning loop instead of an interlock proof.

**(d) Simulator floor: B4a-style two-run with counterfactual, plus save/load proof.** One-run discovery is insufficient because it only proves resource appearance. Three-plus-run convergence is unnecessary. Use staged probes, likely 200m / 480m / 500m Light again if Charge derives from soft-cap pressure; Run 1 captures projected Charge and branch inputs, reset/action applies Charge, Run 2 measures the named metric, and the counterfactual disables Charge or inverts bank/spend. Add a small save/load assertion that Charge survives migration and round-trip.

---

### 3. Hero-art commissioning gate

**Verdict: confirm the turn-2 gate, but use two contrasting variants.** B4a PASS clears narrow Tier-1 / The Works composition exploration; it does not clear capsule master, broad NGU-tier public claim, or tier-4 vista (`docs/INDEX.md:5`, `:184-186`; `docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md:21`, `:123-126`).

Minimum brief shape: **two contrasting Tier-1 / The Works variants**.

One variant should emphasize **inside-the-Works mechanical intimacy**: Solder Nook / Gearwell / Pumphouse / Light pressure / route-memory ledger energy. The other should emphasize **the vertical Works premise**: the bottom industrial layer under the larger world, without implying upper-tier vistas are production-ready.

The highest-risk scope leak to exclude is **marketing-grade capsule/key-art language that claims NGU-tier endless depth is fully proven**. Also explicitly exclude Charge/Lore visuals, tier-4 vistas, Steam capsule master, store-page hero lock, and any broad "200-hour NGU-tier" claim. B4a proves the escape-valve honesty gate; it does not prove the full public promise.

---

### 4. Turn-5 trade-off for B4b

**Verdict: restore the fast GPT spec-adversarial review for B4b.** B4a shipping cleanly proves `/postcodex` + Claude self-check can recover, but it does not prove the pre-Codex review is obsolete. The skipped-review addendum explicitly says future B-series slices should surface this trade-off per slice and that `/postcodex` was only the backstop for residual risk (`docs/research/PATH_B_RECONSULT_2026_05_19.md:134-152`).

For B4b, the pre-review is load-bearing because the slice crosses more brittle boundaries than B4a: `ResourceId`, save migration, finite caps, formatter labels, resource mapping, UI ledger, simulator proof, and balance reporting. B4a avoided a save bump; B4b should not. That makes "small spec leak before Codex" more expensive than it was for B4a.

Recommendation: **do one narrow GPT spec-adversarial pass before Codex `/goal`, using the B4b table above as the redline checklist.** Keep it fast; do not reopen Path B reranking, BigNumber, automation, or multi-slot equipment.

---

## Locked Decisions (turn 6 additions)

- **B4a post-ship grade:** CLEAN PASS across all seven redlines and seven failure patterns. Player-facing prestige escape proven, not a simulator research platform. The React fiber dispatch-hook regression is correctly parked as non-blocking QA tooling follow-up.
- **B4b contract — first real Charge slice, not Charge-preview:** Charge enters the save schema in B4b (v26 → v27) as a first-class `ResourceId`, `ResourceBag` member, finite-cap entry, formatter label, and saved resource. Surface = existing Workshop/Gearwell ledger row, not a new station and not hidden. Generation = single-direction Light → Charge via soft-cap pressure through existing Major Expedition. Spend = at least one named non-recursive Charge spend action with observable preview effect. Optimizer carryover = at least one B4a input (equipment slot recommended) also affects Charge projection. Simulator floor = B4a-style two-run ladder + deterministic counterfactual at 200m / 480m / 500m probe states + save/load round-trip assertion.
- **B4b out of scope:** Lore, multi-slot equipment, automation scripting, deep challenges, BigNumber, broad strategy AI, new reset action, new station/panel/page, symmetric Light ↔ Charge recursive loop, hero art expansion beyond B4a's two-variant unlock, capsule/marketing claims.
- **B4b scope-armor sentence:** lands verbatim in `docs/slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md` §Stop Rules: *"B4b may add a focused Charge interlock simulator helper that constructs staged probe states, applies explicit Charge branch choices, completes the existing Major Expedition loop, applies save/load round-trips, and compares post-reset outcomes against a counterfactual. It must not teach the global run-objective strategy to optimize Charge spend timing, and it must not introduce a symmetric Light ↔ Charge recursive loop."*
- **Hero-art gate (confirmed):** B4a PASS unlocks exactly two contrasting Tier-1 / The Works hero composition variants — one emphasizing inside-the-Works mechanical intimacy (Solder Nook / Gearwell / Pumphouse / Light pressure / route-memory ledger), one emphasizing the vertical Works premise (bottom industrial layer under the larger world without upper-tier vistas). Excluded: capsule master, broad "NGU-tier" public marketing, tier-4 vistas, store-page hero lock, "200-hour NGU-tier" claims, Charge/Lore canon art.
- **Turn-5 spec-adversarial review for B4b:** RESTORED. GPT explicitly recommends a fast pre-Codex spec-adversarial pass using the B4b redline table above, because B4b crosses ResourceId / save migration / finite-cap / formatter / mapping / UI ledger / simulator / balance boundaries that B4a avoided. `/postcodex` is the backstop, not the replacement. Keep the review narrow; do not reopen Path B reranking, BigNumber, automation, or multi-slot equipment.

---

## Addendum 2026-05-19 evening — Turn-5 spec-adversarial review RESTORED for B4b

The turn-5 review skipped for B4a is RESTORED for B4b on GPT 5.5 Pro Extended's turn-6 recommendation. The skipped-review addendum (lines 134-152) committed that future B-series slices would surface this trade-off once per slice and follow user direction. GPT surfaced it explicitly in turn 6 §4 and recommended RESTORE because B4b crosses more brittle boundaries than B4a: `ResourceId` union expansion, save schema v26 → v27 with deterministic migration, finite-cap entry, formatter wiring, resource-mapping move, UI ledger row, simulator helper, and balance-sim coverage.

Default for B4b: paste the B4b spec at `docs/slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md` into GPT 5.5 Pro Extended as turn 7 of this consult, graded against the turn-6 B4b redline table. After PASS, hand to Codex `/goal`. After HOLD, amend the spec and re-grade.

If the user elects to skip turn 7 again, this addendum is the per-slice trade-off surfacing referenced at line 152. Record any override here.

---

## Turn 7 — Claude prompt summary

After turn 6 RESTORED the spec-adversarial review, the B4b draft spec was committed to `main` at `1b5bdac` (`docs/slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md`, 171 lines) so GPT's repo-backed connector could read it. First grade attempt 2026-05-19 returned NO-GRADE / ACCESS HOLD because the spec was still in the dirty tree on the prior request and GPT refused to invent file:line citations against an unindexed file. After commit + push, second attempt handed GPT the spec for grading against the turn-6 B4b redline table / seven adapted failure patterns / three B4b-specific risk checks. No new redlines added; same lists.

## Turn 7 — GPT response (verbatim)

## Verdict: **HOLD with named amendments**

The B4b spec is structurally sound and nearly Codex-ready, but **one blocker remains**: the "one-time post-reset Light-floor bonus" candidate leaves a loophole for a bounded but still real **Light → Charge → Light** feedback loop. Also fix the formatter path typo before `/goal`.

---

### Turn-6 B4b redline table grade

| Redline                   | One-line verdict                                                                                                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Simulator helper scope    | **PASS** — B4b.7 confines the proof to `src/sim/b4bChargeInterlock.ts` + sibling test, with explicit probe states and counterfactual; the Stop Rules forbid global run-objective strategy optimization.             |
| Reset action              | **PASS** — B4b.3 and B4b.7 require existing `completeMajorExpedition` / Major Expedition completion only; no new reset verb, ceremony, or parallel path.                                                            |
| Resource / reward channel | **PASS** — B4b.1 requires `charge` as `ResourceId`, `ResourceBag`, finite-cap entry, formatter label, and Gearwell implemented mapping; B4b.2 requires v27 persistence.                                             |
| Counterfactual            | **PASS** — B4b.7 names identical probe state / RNG with Charge mint disabled or bank-vs-spend inverted, deterministic and named in tests.                                                                           |
| Optimizer choices         | **PASS** — B4b.5 requires bank-vs-spend observable preview effect with equality as fail; B4b.6 requires a B4a carryover input to observably affect Charge projection.                                               |
| Pass metric               | **PASS** — B4b.8 requires exactly one named metric applied consistently across ladder tests; implementation notes recommend time-to-200m as default.                                                                |
| Out-of-scope firewall     | **PASS** — Lore, reset verbs, multi-slot equipment, automation, challenges, BigNumber, new station/panel, broad strategy AI, hero/capsule claims, Charge art, HUD chip, notifications, and audio are all excluded.  |

---

### Seven adapted failure-pattern checks

| Failure pattern          | One-line verdict                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Simulator creep          | **PASS** — B4b.7 adds a focused helper, while Stop Rules forbid "best Charge strategy" / auto-optimization framings.         |
| Prestige verb creep      | **PASS** — existing Major Expedition completion is the only reset/completion path.                                           |
| Resource-channel creep   | **PASS** — Charge is specified as first-class `resources.charge`, not `works.*` or transient UI state.                       |
| Counterfactual weakness  | **PASS** — all three probe states are required, and the counterfactual is deterministic with one named difference.           |
| Optimizer-choice fakeout | **PASS** — both bank-vs-spend and B4a carryover are equality-fails.                                                          |
| Metric ambiguity         | **PASS** — implementation must choose exactly one metric and apply it consistently; no multi-metric cherry-pick is allowed.  |
| Path B vector creep      | **PASS** — the out-of-scope firewall is explicit and broad.                                                                  |

---

### B4b-specific risk checks

| Risk                     | One-line verdict                                                                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Save-migration leak      | **PASS** — v26→v27 migration, positive Charge round-trip, fresh Charge=0, simulated session breaks, ladder save round-trip, and at least one v26 fixture are all required.                                                     |
| Hidden-Charge leak       | **PASS** — B4b.4 forces current Charge, projected mint, and bank-vs-spend into the existing Workshop/Gearwell ledger, plus PrestigePanel reward preview.                                                                       |
| Symmetric recursion leak | **HOLD** — Stop Rules forbid direct raw-Light/sec feedback, but B4b.5 still recommends "a one-time post-reset Light-floor bonus," which can become a Light → Charge → Light loop unless explicitly excluded or constrained.    |

---

### Required amendments before Codex `/goal`

#### Amendment 1 — close the Light-floor recursion loophole

Edit **B4b.5** to remove "one-time post-reset Light-floor bonus" from recommended Charge spend candidates, or constrain it so it cannot affect any raw/effective Light amount or rate used by the next Charge mint calculation. The safer edit is to delete that candidate and leave the recommended spends as routeMemory reward multiplier or projection-only equipment-ceiling influence.

Also tighten **Out of Scope** and **Stop Rules** to forbid Charge spend from changing raw Light amount, effective Light amount, raw Light/sec, or effective Light/sec in any way that feeds the next Charge mint. Current wording only blocks direct raw-Light/sec multiplier feedback, which is narrower than the risk.

Suggested replacement sentence:

> Charge spend must not alter raw Light amount, effective Light amount, raw Light/sec, or effective Light/sec values that are used to calculate future Charge mint. Charge may affect routeMemory reward projection, Charge spend efficiency, or other bounded non-Light outputs only.

#### Amendment 2 — fix the formatter file path typo

The spec names `src/sim/format.ts`, but repo truth uses `src/ui/format.ts` for `RESOURCE_LABELS` and resource formatting. The path appears in B4b.1 and Implementation Notes. The actual formatter file is `src/ui/format.ts`.

Suggested edit: replace both `src/sim/format.ts` references with `src/ui/format.ts`.

---

### Final

**HOLD with named amendments.** After those two edits, this is a **PASS candidate** for Codex `/goal`; no structural rescope is needed.

---

## Turn 7 — Claude amendment application

GPT's two named amendments applied verbatim to `docs/slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md`:

1. **Amendment 1 — Light → Charge → Light recursion loophole closed.** The "one-time post-reset Light-floor bonus" candidate in B4b.5 was deleted; the section now lists exactly two allowed Charge spend candidates (`routeMemory` reward multiplier, equipment-multiplier ceiling read by the projection) and explicitly forbids the Light-floor bonus as a forbidden candidate. The Out of Scope recursion line and the Stop Rules recursion entry were both broadened from the narrower "Charge spend directly inflates raw Light/sec" framing to GPT's recommended sentence verbatim: *"Charge spend must not alter raw Light amount, effective Light amount, raw Light/sec, or effective Light/sec values that are used to calculate future Charge mint. Charge may affect `routeMemory` reward projection, Charge spend efficiency, or other bounded non-Light outputs only."* The narrower earlier framing is explicitly called out in §Out of Scope and §Stop Rules as insufficient and is replaced.

2. **Amendment 2 — formatter path typo fixed.** All `src/sim/format.ts` references in B4b.1 and Implementation Notes were replaced with `src/ui/format.ts`. Repo truth verified at amendment time: `src/sim/format.ts` does not exist; `src/ui/format.ts` exports `RESOURCE_LABELS`, `formatResourceAmount`, `formatResourceObject`, and `getMissingCosts`.

No structural rescope; no behavior change to the redline-grade PASS items. Spec status remains DRAFT pending one of: (a) turn-8 GPT confirmation grade on the amended spec, or (b) direct Codex `/goal` hand-off if the user accepts the named-amendment fix without re-grade. The two amendments are sufficiently narrow and verbatim-from-GPT that direct hand-off is defensible; the user decides.
