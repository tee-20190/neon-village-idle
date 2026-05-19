# Slice B4a - Soft-Cap Escape Proof

Status: SHIPPED / PASS 2026-05-19. Authored from `docs/research/PATH_B_RECONSULT_2026_05_19.md` locked B4a contract. The four-turn GPT 5.5 Pro Extended reconsult locked B4 as a split: this is the load-bearing first half. B4b (Charge Interlock Proof) is sequenced after this slice passes.

`/goal` Implement Slice B4a - Soft-Cap Escape Proof per `docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md`. Start from repo truth. Preserve unrelated dirty files. Replace the `LIGHT_PRESTIGE_ESCAPE_PREVIEW = "deferred"` placeholder with a real numerical prestige preview derived from Light soft-cap state. Project a soft-cap-derived reward and pay it out through the existing Major Expedition / `routeMemory` channel — no new reset action. Wire two existing optimizer choices into the projection: the B1 equipment-slot biomass multiplier and the B2 Pumphouse Steam-valve-vs-pressure-assist-press branch state. Add a focused B4a simulator helper that runs a two-run ladder with a named deterministic counterfactual at probe states 200m / 480m / 500m Light. Do not add Charge or Lore as ResourceIds. Do not add a new reset action. Do not add multi-slot equipment, automation, or deep challenges. Do not bump the save schema unless absolutely unavoidable; stop and amend the spec if required. Do not rewrite `runStrategy`, `getRunObjective`, or the main balance-sim objective loop. Run targeted tests, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, browser proof at `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge`, and `git diff --check`.

## Reference Docs

Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`, `docs/slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`, `docs/slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`, `docs/slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`, `docs/research/B3_CURVE_REVIEW_2026_05_19.md`, `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`, `docs/research/INTERLOCK_PROOF_2026_05_18.md`, and `docs/research/PATH_B_RECONSULT_2026_05_19.md`.

## Purpose

B3 closed the number-ceiling honesty gap: the Light soft-cap bridge crosses old cap territory with raw / effective / penalty math and a storage clamp at 500m. The B3 cleanup made the legibility honest. But the prestige escape seam is still hollow: `LIGHT_PRESTIGE_ESCAPE_PREVIEW` is literally the string `"deferred"`, the storage-wall indicator points at "prestige" generically, and the existing Major Expedition reward math does not read soft-cap state, Steam balance, valve level, or Pumphouse history.

GPT 5.5 Pro Extended's reconsult verdict (2026-05-19, confidence 8/10) names this exactly: "B3 is a throttle with good UX, not yet an ascension system." Until the existing prestige loop is re-wired into the soft-cap bridge as a calculable, rewarded, repeatable escape valve, the Path B NGU-depth promise is not mechanically backed.

B4a closes that gap with the minimum specific proof. It turns the Light wall into a real reset optimization loop using the existing Major Expedition / `routeMemory` channel as the payout vehicle. It does not add Charge, multi-slot equipment, automation, deep challenges, BigNumber, or a new reset verb. Those are queued — B4b is Charge, B5 is equipment depth, the rest follow per the consult ranking.

This slice is the gate that determines whether narrow Tier-1 / The Works hero composition exploration unlocks. Steam capsule master, broad "NGU-tier" public marketing, and tier-4 vista art remain gated regardless of B4a outcome.

## Acceptance Criteria

### B4a.1 Numerical Prestige Preview

- Replace the `LIGHT_PRESTIGE_ESCAPE_PREVIEW = "deferred"` constant in `src/sim/lightSoftCap.ts` with a numerical preview derived from current game state.
- Extend `LightSoftCapView.timeToNextPrestige` (or add a sibling field) so the Workshop B3 ledger row at `src/ui/CommandConsole.tsx:1011-1013` reports an actual ETA, not a placeholder, at every probe value above the soft-cap threshold.
- Provide an exported helper (recommended name: `getLightSoftCapPrestigePreview(state: GameState)`) that returns the ETA, projected reward, and the optimizer-choice inputs that affected the projection.
- Below the soft-cap threshold the preview may remain a sentinel value or hide; above threshold (raw > 50m) the preview must be a real number.
- At the storage wall (raw == `LIGHT_SOFT_STORAGE_LIMIT` = 500m), the preview must be defined and finite (zero or near-zero time-to-prestige is acceptable; `Infinity`, `NaN`, or string sentinels are not).

### B4a.2 Soft-Cap-Derived Reward Projection

- Project a reward against the current Light soft-cap state. Reward magnitude must scale monotonically with soft-cap pressure: higher raw Light (and/or higher penalty percent) yields a larger projected reward, up to the storage wall.
- Reward must be visible in the Workshop B3 ledger as a new row adjacent to `Time-to-next-prestige`, and in the Major Expedition reward preview surfaced through `src/ui/PrestigePanel.tsx` / `src/sim/majorExpedition.ts`.
- Reward payout channel: existing `routeMemory` reward through the Major Expedition completion path. Do not add a new ResourceId, do not add a new persisted reward namespace, do not bump the save schema unless the spec is amended to justify it.
- Reward at raw <= 50m (below threshold) may be zero. Reward must be greater than zero at 200m and at 500m. Reward at 480m must be less than reward at 500m. Reward at 500m may equal reward at 480m only if the projection caps at the storage wall; spec the cap explicitly if used.

### B4a.3 Major Expedition Pays Out the Reward

- `src/sim/majorExpedition.ts` `getMajorExpeditionReadiness`, `getMajorExpeditionPreview`, and `completeMajorExpedition` consume the soft-cap state and apply the projected reward when the existing Major Expedition path completes.
- Use the existing Major Expedition / prestige loop only. Do not add a new reset action, verb, button, ceremony, or parallel reset path.
- The soft-cap reward stacks with existing Major Expedition rewards (route data, blueprints, route completions, archive / primer / signal bonuses, Watershed multiplier). It does not replace them.
- Simulator coverage in `src/sim/balanceSimulation.ts` reflects the new reward path; `npm.cmd run balance:sim` must pass with the new pay-out branch exercised.

### B4a.4 Equipment Slot Affects the Projection

- The B1 equipment-slot biomass multiplier (currently surfaced via `getGearwellEquipmentBiomassMultiplier` in `src/sim/gearwellEquipment.ts`) must flow into the prestige preview such that changing the equipped rig observably changes either the ETA or the projected reward.
- The wiring path is allowed to be: equipment multiplier → raw Light/sec → soft-cap view → effective Light/sec → preview / reward. No new equipment slots, no new stat axes, no multi-slot loadout system.
- Targeted test: with the soft-cap active (e.g., biomass = 200m), the preview ETA or reward must differ between (a) no rig equipped, (b) the highest-multiplier rig from the current debug roster equipped. Equality is a fail.

### B4a.5 Steam-Valve-vs-Pressure-Press Affects the Projection

- The B2 Pumphouse branch state must flow into the prestige preview such that the choice between (a) banking Steam toward a valve upgrade and (b) spending Steam on pressure-assisted press observably changes either the ETA or the projected reward.
- Concrete wiring is at Codex discretion within these bounds: read `game.works.pumphouse` (valve level, recent press history, or equivalent state) into the preview math. The signal may flow through raw Light/sec (via press-discounted biomass) or through a direct projection adjustment. Either is acceptable as long as the choice is observably load-bearing.
- Targeted test: with the soft-cap active and equal starting Steam, the preview must differ between (a) Steam banked and valve upgraded, (b) Steam spent on pressure-assisted press one or more times. Equality is a fail.
- Post-Codex direction lock: banking Steam into the valve must be at least as valuable as the pressure-assisted press branch in the B4a projection. This preserves B2's long-game valve framing while keeping press history load-bearing.
- Out of scope: teaching `applyRunObjectiveAction` or the scripted balance-sim strategy to choose between the two branches. See B4a.6 and the §Stop Rules scope-armor sentence.

### B4a.6 Two-Run Simulator Ladder With Named Counterfactual

- Add a focused B4a simulator helper (recommended location: `src/sim/b4aEscapeProof.ts` with sibling `.test.ts`). The helper constructs staged probe states at raw biomass = 200_000_000, 480_000_000, and 500_000_000, applies explicit branch choices for equipment and Pumphouse, completes the existing Major Expedition loop, and compares post-reset outcomes against a counterfactual.
- Run structure for each probe state:
  - Run 1: start from staged probe state with chosen equipment and chosen Pumphouse branch. Capture ETA, projected reward, and applied optimizer-choice inputs.
  - Reset: invoke the existing `completeMajorExpedition` path (no new verb). Apply the projected reward through the existing routeMemory channel.
  - Run 2: from the post-reset state, advance the simulator until a named pass metric can be measured. Capture that metric.
- Counterfactual: identical probe state, identical RNG seed where applicable, with one of (a) the soft-cap-derived reward disabled, or (b) one optimizer choice (equipment or Pumphouse branch) inverted. The counterfactual must be deterministic and named in the test.
- Pass condition: the post-reset Run 2 metric must improve versus the counterfactual at all three probe states. "Improve" is defined per-test against one of the named pass metrics in B4a.7.
- Optional 5-run smoke guard: a single test that runs the ladder five times and asserts no `NaN`, no `Infinity`, no negative reward, and no runaway resource growth. This is a guard, not the proof of mechanic.

### B4a.7 Proof

- Pick exactly one named pass metric and apply it consistently across the simulator-ladder tests. Acceptable metrics:
  - Time (sim ticks or simulated seconds) to reach raw biomass = 50_000_000 from post-reset state.
  - Time (sim ticks or simulated seconds) to reach raw biomass = 200_000_000 from post-reset state.
  - Effective Light per second at a fixed post-reset timestamp (e.g., 5 simulated minutes).
  - `routeMemory` accumulated per simulated minute over the first 10 simulated minutes post-reset.
- Targeted tests cover: prestige preview numerical correctness at the three probe states, reward projection monotonicity vs soft-cap state, equipment-affects-projection (B4a.4), Pumphouse-branch-affects-projection (B4a.5), two-run ladder pass condition (B4a.6), counterfactual determinism (B4a.6), and the optional 5-run smoke guard if added.
- `npm.cmd run test` passes.
- `npm.cmd run build` passes.
- `npm.cmd run balance:sim` passes with the B4a reward path exercised.
- Browser proof: open `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge`. Preferred path: use the React fiber dispatch hook documented in `reference_react_fiber_state_injection_for_qa.md` to force biomass to 200m, 480m, and 500m. Post-Codex amendment: if the in-app browser runtime does not expose the React fiber dispatch hook, use the dev-only fixture query params on this same QA state (`qaLight`, `qaRig`, `qaPumphouse`) to force the same probe values and optimizer branches. At each probe value, verify the Workshop B3 ledger Time-to-next-prestige row shows a numerical ETA (not "deferred"), the projected reward row shows a value greater than zero, and the values change when an equipment rig is equipped or when the Pumphouse branch is exercised. No console errors. Track the fiber-hook regression separately; it is not a B4a blocker once the dev-gated URL-param proof passes.
- `git diff --check` is clean.

## In Scope

- Numerical prestige preview function + `LightSoftCapView` shape update.
- Soft-cap-derived reward projection (computed from existing state; not persisted unless absolutely required).
- Major Expedition reward path reads the projection and pays it through the existing `routeMemory` channel.
- Two existing optimizer-choice inputs wired into the projection: equipment-slot biomass multiplier and Pumphouse Steam-valve-vs-pressure-press state.
- Focused B4a simulator helper for the two-run ladder + deterministic counterfactual.
- Targeted tests for each acceptance criterion.
- Workshop B3 ledger row swap from "deferred" to numerical ETA + new reward row.

## Out of Scope

- `charge` as a new ResourceId. Queued for B4b.
- `lore` as a new ResourceId. Queued post-B4b per the consult ranking.
- New reset action, verb, button, or ceremony. The existing Major Expedition / prestige loop is the escape valve.
- Multi-slot equipment, additional equipment stat axes, or any rework of the B1 equipment system beyond reading the existing multiplier.
- Automation scripting language. Queued post-B5.
- Deep challenges. Queued post-automation.
- BigNumber / Decimal migration. Queued behind the 50–100 hour model.
- Save schema bump. Stop and amend the spec if any required behavior forces a bump.
- Broad strategy AI. Do not teach `applyRunObjectiveAction`, `runStrategy`, `getRunObjective`, or the main balance-sim objective loop to optimize for equipment, Steam branch, or prestige timing. See §Stop Rules.
- Hero art commissioning. B4a PASS conditionally unlocks narrow Tier-1 / The Works hero composition *exploration* only.
- Steam capsule master, broad "NGU-tier" public marketing claims, tier-4 vista campaign. All gated regardless of B4a outcome.
- Charge UI surfacing, Lore UI surfacing, or any pre-emptive UI wiring for deferred resources.
- Legacy HUB cleanup (Risk #4 from `B3_CURVE_REVIEW_2026_05_19.md`). Unchanged from B3 cleanup scope.

## Stop Rules

- Stop if any required behavior forces a save schema bump. Amend the spec.
- Stop if any required behavior forces a new `ResourceId`. Amend the spec.
- Stop if the projection requires a new reset action. The existing Major Expedition loop is the escape valve.
- Stop if equipment or the Pumphouse Steam branch appears in the prestige preview UI but does not observably affect the ETA or projected reward. That is an optimizer-choice fakeout and fails B4a.4 / B4a.5.
- Stop if the counterfactual in B4a.6 is not deterministic (same probe state, same RNG, same conditions modulo the named difference).
- Stop if no named post-reset improvement metric is defined per B4a.7.
- Stop if any of `charge`, `lore`, automation scripting, multi-slot equipment, deep challenges, BigNumber migration, or a broad strategy AI rewrite appears in the diff.
- **Scope-armor sentence (verbatim from `docs/research/PATH_B_RECONSULT_2026_05_19.md` turn 3):**

> *B4a may add a focused soft-cap escape simulator helper that constructs staged probe states, applies explicit branch choices, completes the existing Major Expedition loop, and compares post-reset outcomes against a counterfactual. It must not teach the global run-objective strategy to optimize Steam, equipment, or prestige timing.*

- Reject any phrasing in implementation comments, helper-function names, test names, or commit messages that suggests "extend the balance simulator to choose the best strategy," "auto-optimize prestige timing," or equivalent global-strategy framings. B4a is a deterministic comparison harness, not an optimizer AI.

## Implementation Notes

Files likely touched:

- `src/sim/lightSoftCap.ts` — replace the `LIGHT_PRESTIGE_ESCAPE_PREVIEW` constant with a derivation. Add `getLightSoftCapPrestigePreview(state: GameState)` returning `{ etaTicks: number; projectedReward: number; equipmentMultiplier: number; pumphouseBranchSignal: number }` or equivalent. Update `LightSoftCapView.timeToNextPrestige` typing.
- `src/sim/majorExpedition.ts` — read the projection in `getMajorExpeditionReadiness`, `getMajorExpeditionPreview`, and `completeMajorExpedition`. Apply the projected reward through the existing `routeMemory` channel inside the existing prestige completion path.
- `src/sim/pumphouse.ts` — expose enough of the valve / press / Steam-bank state for the preview math to read. Likely already exposed via `game.works.pumphouse`; this is a read-only consumption, not a state-shape change.
- `src/sim/gearwellEquipment.ts` — no behavior change; the equipment multiplier already flows into `getRates()`. The preview reads through the existing chain.
- `src/sim/production.ts` — no behavior change unless the projection needs a new derived rate. Prefer to consume `getRates(state)` and the existing `lightSoftCap` view.
- `src/ui/CommandConsole.tsx` — Workshop B3 ledger Time-to-next-prestige row at `:1011-1013` swaps from `lightSoftCap.timeToNextPrestige` placeholder rendering to a numerical formatter. Add the projected-reward row adjacent.
- `src/ui/PrestigePanel.tsx` — Major Expedition reward preview surfaces the soft-cap-derived reward alongside the existing reward rows.
- `src/sim/b4aEscapeProof.ts` (new) and `src/sim/b4aEscapeProof.test.ts` (new) — focused two-run ladder helper + counterfactual + assertions. This is the only new sim module B4a should add.
- `src/sim/lightSoftCap.test.ts` — extend with prestige-preview correctness assertions at the three probe states.
- `src/sim/balanceSimulation.ts` — extend with B4a reward-path coverage so `npm.cmd run balance:sim` exercises the new branch.
- `src/ui/qaState.ts` — optional: add interlock-soft-cap-escape probe fixtures at 200m / 480m / 500m if the existing interlock fixture is insufficient. Post-Codex amendment: the accepted dev-only browser-proof params on the existing `interlock-soft-cap-bridge` fixture are `qaLight`, `qaRig`, and `qaPumphouse`.

Save schema: NO bump expected. The prestige preview derives from existing state; the projected reward is computed at read time; payout flows through existing `routeMemory`. Stop and amend the spec if any required behavior forces a v27 bump.

Pass-metric selection guidance: time-to-200m post-reset is the recommended default. It exercises the full soft-cap re-entry curve and is comparable across probe states. Pick a different metric only if there is a concrete reason; document the choice in the helper.

Probe-state forcing for browser proof: prefer the React fiber dispatch hook from `reference_react_fiber_state_injection_for_qa.md` (the same method the B3 curve review used). If the hook is unavailable in the in-app browser runtime, use the dev-only `qaLight` / `qaRig` / `qaPumphouse` URL params on `interlock-soft-cap-bridge` and record the fiber-hook regression as a separate follow-up. For simulator tests, stage `biomass` directly in the `GameState` fixture.

Verification ladder (mirrors `SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md` B3.7):

- Targeted tests covering each acceptance criterion.
- `npm.cmd run test`.
- `npm.cmd run build`.
- `npm.cmd run balance:sim`.
- Browser proof at `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge` with React fiber dispatch at 200m / 480m / 500m, or with the amended dev-only `qaLight` / `qaRig` / `qaPumphouse` params if the fiber hook is unavailable.
- `git diff --check`.

Hero art: B4a PASS unlocks only narrow Tier-1 / The Works composition exploration. Steam capsule master, broad "NGU-tier" public marketing claims, and tier-4 vista art remain gated.
