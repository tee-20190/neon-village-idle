# Slice B4b - Charge Interlock Proof

Status: SHIPPED / PASS 2026-05-19. Charge is now a first-class save-backed resource with deterministic v26 -> v27 migration, single-direction Light -> Charge minting through the existing Major Expedition path, Workshop/Gearwell bank-vs-spend projection, and a focused two-run simulator ladder with counterfactual + save/load proof. B4b remains the first real Charge slice, not a Charge-preview slice.

`/goal` Implement Slice B4b - Charge Interlock Proof per `docs/slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md`. Start from repo truth. Preserve unrelated dirty files. Add `charge` as a first-class `ResourceId`, `ResourceBag` member, finite-cap entry, and formatter label. Bump save schema v26 → v27 with deterministic migration and save/load round-trip tests. Mint Charge from Light soft-cap pressure via the existing Major Expedition completion path; do not add a new reset verb. Surface Charge in the existing Workshop/Gearwell ledger with a bank-vs-spend choice that observably changes the prestige preview ETA, the projected reward, or a named post-reset metric. Add a focused `b4bChargeInterlock.ts` simulator helper that runs a two-run ladder with a deterministic counterfactual mirroring B4a; assert save/load persistence of Charge across the ladder. Do not add Lore, multi-slot equipment, automation, deep challenges, BigNumber, a new station, or a symmetric Light↔Charge recursive loop. Run targeted tests, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, browser proof at `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge`, and `git diff --check`.

## Reference Docs

Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`, `docs/slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`, `docs/slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`, `docs/slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`, `docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md`, `docs/research/B3_CURVE_REVIEW_2026_05_19.md`, `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`, `docs/research/INTERLOCK_PROOF_2026_05_18.md`, and `docs/research/PATH_B_RECONSULT_2026_05_19.md` (especially turn 6 B4b contract redline table).

## Purpose

B4a closed the player-facing escape-valve honesty gap for one resource: the Light wall now pays out a numerical, soft-cap-derived `routeMemory` reward through existing Major Expedition completion, with equipment-slot and Pumphouse Steam-valve-vs-press state observably affecting the preview. The seven-redline checklist passed clean post-ship 2026-05-19 (`docs/research/PATH_B_RECONSULT_2026_05_19.md` turn 6).

GPT 5.5 Pro Extended's turn 6 verdict names B4b as "the first real Charge slice, not a Charge-preview slice." The current repo lists Charge in `GEARWELL_FUTURE_RESOURCE_MAPPINGS` and excludes it from the `ResourceId` union — vocabulary without density. B4b moves Charge into repo-truth mechanics with the minimum specific proof: save-backed first-class resource, single-direction Light → Charge generation, player-facing bank-vs-spend surface, B4a-style simulator ladder with save/load persistence.

B4b does not introduce Lore, multi-slot equipment, automation, deep challenges, BigNumber, a new station, or a symmetric Light↔Charge recursive loop. Those are queued per the consult ranking (B5 equipment multi-slot, then automation, then challenges, then BigNumber only after the 50–100 hour model earns it).

This slice is the second of two load-bearing B4 proofs. B4a PASS unlocked narrow Tier-1 / The Works hero composition exploration (two contrasting variants per turn 6); B4b PASS does not expand that gate. Capsule master, broad "NGU-tier" public marketing, and tier-4 vistas remain gated regardless of B4b outcome.

## Acceptance Criteria

### B4b.1 Charge As First-Class ResourceId

- Add `charge` to the `ResourceId` union in `src/sim/types.ts`.
- Add `charge` to `ResourceBag` and the default `state.resources` initializer in `src/sim/state.ts`.
- Add a finite-cap entry for `charge` in `src/sim/finiteCap.ts` mirroring the B2 Steam pattern. Cap value selected by Codex based on the projected per-run mint range; document the choice in the implementation notes or the finite-cap entry comment.
- Add a formatter label for `charge` in `src/ui/format.ts` and any other formatter surfaces (e.g., the resource ledger).
- Move `charge` out of `GEARWELL_FUTURE_RESOURCE_MAPPINGS` in `src/sim/gearwellEconomy.ts` and into the implemented resource mapping alongside Light, Steam, etc.

### B4b.2 Save Schema v26 → v27 Migration

- Bump `SAVE_VERSION` in `src/sim/saveVersion.ts` from 26 to 27 with the upgrade description noting Charge introduction.
- Add a deterministic migration: v26 saves load with `resources.charge = 0`. v27 saves load whatever Charge value was persisted.
- Add save/load round-trip tests covering: fresh game starts with Charge = 0, v26 → v27 migration produces Charge = 0, v27 save with positive Charge round-trips correctly, and Charge persists across simulated session breaks.
- Do not bump beyond v27 in this slice. If a behavior forces a further bump, stop and amend the spec.

### B4b.3 Light → Charge Generation (Single-Direction, Asymmetric)

- Charge is minted exclusively from Light soft-cap pressure. Recommended derivation: extend `getLightSoftCapPrestigePreview` (or add a sibling `getChargeProjection`) to compute a projected Charge amount at the current soft-cap state, mirroring the soft-cap-derived `routeMemory` reward shape from B4a.
- Charge payout occurs at the existing Major Expedition completion path in `src/sim/majorExpedition.ts`, adjacent to the soft-cap `routeMemory` reward. No new reset verb, no new ceremony, no parallel reset path.
- Charge generation must be monotonically increasing in soft-cap pressure: higher raw biomass (and/or higher penalty percent) at reset yields more Charge, capped at the storage wall.
- Below the soft-cap threshold (raw biomass <= 50m), Charge mint may be zero. Above threshold (raw > 50m), Charge mint must be positive. At the storage wall (raw == 500m), Charge mint must be defined and finite (zero is acceptable only if the projection caps at the wall; spec the cap explicitly if used).

### B4b.4 Player-Facing Surface — Workshop/Gearwell Ledger

- Add a Charge row to the existing Workshop/Gearwell command-console ledger in `src/ui/CommandConsole.tsx` showing: current Charge amount, projected Charge mint from current soft-cap state, and the bank-vs-spend choice surface.
- Do not add a new station, panel, or page. The new ledger row mirrors the B3/B4a row pattern (label + value + projection + optimizer-choice hint).
- The Major Expedition reward preview in `src/ui/PrestigePanel.tsx` shows projected Charge mint alongside the existing soft-cap-derived `routeMemory` reward and other reward rows.
- Charge surfaces nowhere else in this slice: no new HUD chip, no new panel, no Phaser layer integration, no notification system, no audio cue.

### B4b.5 Bank-vs-Spend Charge Choice

- Add at least one named non-recursive Charge spend action that observably changes either the prestige preview ETA, the projected reward, or a named post-reset metric. Recommended candidates (Codex picks one and documents the choice): a Charge spend that adjusts the projected `routeMemory` reward multiplier, or a Charge spend that adjusts the equipment-multiplier ceiling read by the projection. Both are single-direction effects that do not feed into raw or effective Light values used to calculate future Charge mint. **Forbidden candidate (per GPT 5.5 Pro Extended turn 7 amendment):** a Charge-funded post-reset Light-floor bonus, or any spend that alters raw Light amount, effective Light amount, raw Light/sec, or effective Light/sec values feeding the next Charge mint. That spend would close the Light → Charge → Light recursion loop the slice is designed to forbid.
- The bank-vs-spend choice must be a player-visible binary or scalar surface: at minimum a button or slider in the Workshop/Gearwell ledger that locks in the spend amount before the next Major Expedition.
- The choice's effect must be observable at preview time — banked Charge shows one ETA/reward; spent Charge shows a different ETA/reward. Equality is a fail.
- Out of scope: an automatically optimized spend, a script that picks the spend, or any global strategy AI that schedules Charge spend. See §Stop Rules scope-armor sentence.

### B4b.6 Optimizer-Choice Carryover From B4a

- At least one B4a optimizer-choice input (the equipment-slot biomass multiplier from `src/sim/gearwellEquipment.ts` or the Pumphouse Steam-valve-vs-press branch from `src/sim/pumphouse.ts`) must also affect the Charge projection. Recommended default: equipment slot, because it already flows through raw Light/sec → soft-cap view, the same chain that mints Charge.
- Targeted test: with the soft-cap active (raw biomass = 200m), the Charge projection must differ between (a) no rig equipped and (b) the highest-multiplier rig equipped. Equality is a fail.
- The carryover is read-only consumption of existing state. No new equipment system, no new Pumphouse mechanic, no rework of B1 or B2 wiring.

### B4b.7 Two-Run Simulator Ladder With Counterfactual + Save/Load Proof

- Add a focused B4b simulator helper at `src/sim/b4bChargeInterlock.ts` with sibling `.test.ts`. Helper constructs staged probe states at raw biomass = 200_000_000, 480_000_000, and 500_000_000, applies explicit Charge bank-vs-spend choices, completes the existing Major Expedition loop, and compares post-reset outcomes against a counterfactual.
- Run structure for each probe state:
  - Run 1: start from staged probe state with chosen Charge branch (bank or spend) and chosen optimizer input. Capture projected Charge mint, projected `routeMemory` reward, and projected ETA.
  - Reset: invoke the existing `completeMajorExpedition` path (no new verb). Apply projected Charge through `resources.charge` and projected `routeMemory` through the existing channel.
  - Run 2: from the post-reset state, advance the simulator until a named pass metric can be measured. Capture that metric.
- Counterfactual: identical probe state, identical RNG seed where applicable, with one of (a) Charge minting disabled/zeroed, or (b) the bank-vs-spend choice inverted. The counterfactual must be deterministic and named in the test.
- Save/load assertion: at the end of Run 1 and at the start of Run 2, run a save round-trip through `src/sim/save.ts` and assert Charge persists exactly (including any persisted bank-vs-spend choice state). At least one ladder iteration must exercise the v26 → v27 migration path (load a v26 fixture, assert Charge = 0, complete Run 1, save, reload, assert v27 with Charge preserved).
- Pass condition: the post-reset Run 2 metric must improve versus the counterfactual at all three probe states. "Improve" is defined per-test against one of the named pass metrics in B4b.8.
- Optional 5-run smoke guard: a single test that runs the ladder five times and asserts no `NaN`, no `Infinity`, no negative Charge, no negative `routeMemory`, no runaway resource growth. Guard, not proof.

### B4b.8 Proof

- Pick exactly one named pass metric and apply it consistently across the simulator-ladder tests. Acceptable metrics:
  - Time (sim ticks or simulated seconds) to reach raw biomass = 200_000_000 from post-reset state.
  - Effective Light per second at a fixed post-reset timestamp (e.g., 5 simulated minutes).
  - `routeMemory` accumulated per simulated minute over the first 10 simulated minutes post-reset.
  - Charge accumulated over the next prestige cycle from post-reset state.
- Targeted tests cover: Charge ResourceId/ResourceBag/finite-cap/formatter wiring (B4b.1), v26 → v27 save migration and round-trip (B4b.2), Light → Charge generation monotonicity at the three probe states (B4b.3), Workshop/Gearwell ledger Charge row rendering and bank-vs-spend surface (B4b.4), bank-vs-spend observable effect on preview (B4b.5), optimizer-choice carryover (B4b.6), two-run ladder pass + counterfactual determinism + save/load persistence (B4b.7), and the optional 5-run smoke guard if added.
- `npm.cmd run test` passes.
- `npm.cmd run build` passes.
- `npm.cmd run balance:sim` passes with the B4b Charge mint and Charge spend paths exercised.
- Browser proof: open `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge`. Use the dev-only `qaLight`, `qaRig`, and `qaPumphouse` URL params (existing B4a fallback; the React fiber dispatch-hook regression at `docs/research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md` remains parked and is not a B4b blocker) to force probe values 200m / 480m / 500m. At each probe value, verify the Workshop/Gearwell ledger shows: current Charge, projected Charge mint > 0 (above threshold), and the bank-vs-spend choice surface. Exercise the bank-vs-spend choice and verify the projected ETA or reward observably changes. No console errors.
- `git diff --check` is clean.

## In Scope

- `charge` as the only new ResourceId.
- v26 → v27 save bump with deterministic migration.
- Single-direction Light → Charge generation through soft-cap pressure.
- One Workshop/Gearwell ledger row + Major Expedition reward preview surface.
- One named non-recursive Charge spend action with observable preview effect.
- One B4a optimizer-choice input carrying through to Charge projection.
- Focused B4b simulator helper for two-run ladder + deterministic counterfactual + save/load proof.
- Targeted tests for each acceptance criterion.
- Docs/INDEX update.

## Out of Scope

- `lore` as a new ResourceId. Queued post-B4b per the consult ranking.
- New reset action, verb, button, ceremony, or parallel reset path. Existing Major Expedition only.
- Multi-slot equipment, additional equipment stat axes, or any rework of the B1 equipment system. Queued for B5.
- Automation scripting language. Queued post-B5.
- Deep challenges. Queued post-automation.
- BigNumber / Decimal migration. Queued behind the 50–100 hour model.
- A new station, panel, or page. Charge is a Workshop/Gearwell ledger row.
- Symmetric Light ↔ Charge recursive loop. **Charge spend must not alter raw Light amount, effective Light amount, raw Light/sec, or effective Light/sec values that are used to calculate future Charge mint.** Charge may affect `routeMemory` reward projection, Charge spend efficiency, or other bounded non-Light outputs only. The narrower "directly inflating raw Light/sec" framing from earlier drafts is insufficient — any path that feeds Light values into the next Charge mint is forbidden, regardless of whether the immediate effect is on raw Light/sec specifically.
- Broad strategy AI. Do not teach `applyRunObjectiveAction`, `runStrategy`, `getRunObjective`, or the main balance-sim objective loop to optimize Charge spend timing. See §Stop Rules.
- Hero art commissioning. The narrow Tier-1 / The Works two-contrasting-variants exploration unlocked by B4a PASS is unchanged by B4b outcome.
- Steam capsule master, broad "NGU-tier" public marketing claims, tier-4 vista campaign. All gated regardless of B4b outcome.
- Charge canon art, Charge habitat / station illustration, or any visual Charge surface beyond the ledger row.
- Lore UI surfacing or any pre-emptive UI wiring for deferred resources.
- HUD chip for Charge, notification system for Charge gain, or audio cue for Charge events.

## Stop Rules

- Stop if the Charge spend alters raw Light amount, effective Light amount, raw Light/sec, or effective Light/sec values that are used to calculate future Charge mint. Charge may affect `routeMemory` reward projection, Charge spend efficiency, or other bounded non-Light outputs only. (Per GPT 5.5 Pro Extended turn 7 amendment: the earlier "directly inflates raw Light/sec" wording was narrower than the risk and left a loophole through bounded Light-floor bonuses. The Light → Charge → Light closure must be forbidden at any Light-value entry point feeding the next Charge mint, not only at the raw Light/sec multiplier.)
- Stop if the bank-vs-spend choice appears in the Workshop/Gearwell ledger but does not observably change the projected ETA, the projected reward, or a named post-reset metric. That is an optimizer-choice fakeout and fails B4b.5.
- Stop if the simulator counterfactual in B4b.7 is not deterministic (same probe state, same RNG, same conditions modulo the named difference).
- Stop if no named post-reset improvement metric is defined per B4b.8.
- Stop if Charge migration breaks v26 save loading. Amend the spec.
- Stop if any of `lore`, automation scripting, multi-slot equipment, deep challenges, BigNumber migration, or a broad strategy AI rewrite appears in the diff.
- Stop if Charge is introduced as a UI-only / transient / hidden / `works.*`-nested resource instead of a first-class save-backed `ResourceId`. That repeats the "NGU vocabulary without density" failure mode B4b is designed to close.
- **Scope-armor sentence (mirrors `docs/research/PATH_B_RECONSULT_2026_05_19.md` turn 3 scope-armor sentence, adapted for B4b):**

> *B4b may add a focused Charge interlock simulator helper that constructs staged probe states, applies explicit Charge branch choices, completes the existing Major Expedition loop, applies save/load round-trips, and compares post-reset outcomes against a counterfactual. It must not teach the global run-objective strategy to optimize Charge spend timing, and it must not introduce a symmetric Light ↔ Charge recursive loop.*

- Reject any phrasing in implementation comments, helper-function names, test names, or commit messages that suggests "extend the balance simulator to choose the best Charge strategy," "auto-optimize Charge spend timing," "Charge-driven Light multiplier," or equivalent feedback-loop framings. B4b is a deterministic interlock harness, not an optimizer AI and not a tuning loop.

## Implementation Notes

Files likely touched:

- `src/sim/types.ts` — add `charge` to `ResourceId` union.
- `src/sim/state.ts` — add `charge: 0` to default `state.resources` initializer.
- `src/sim/finiteCap.ts` — add finite-cap entry for `charge`. Cap value chosen by Codex; document the choice.
- `src/ui/format.ts` — add formatter label for `charge`.
- `src/sim/gearwellEconomy.ts` — remove `charge` from `GEARWELL_FUTURE_RESOURCE_MAPPINGS` and add it to the implemented mapping.
- `src/sim/saveVersion.ts` — bump `SAVE_VERSION` from 26 to 27. Document the bump as "Charge introduction; deterministic v26 → v27 migration."
- `src/sim/save.ts` — add v26 → v27 migration. v26 loads with `resources.charge = 0`. v27 round-trips Charge.
- `src/sim/lightSoftCap.ts` — extend `getLightSoftCapPrestigePreview` or add a sibling `getChargeProjection` that derives projected Charge mint from current soft-cap state.
- `src/sim/majorExpedition.ts` — read the Charge projection in `getMajorExpeditionReadiness`, `getMajorExpeditionPreview`, and `completeMajorExpedition`. Apply the projected Charge through `resources.charge` adjacent to the soft-cap-derived `routeMemory` reward.
- `src/ui/CommandConsole.tsx` — add the Workshop/Gearwell ledger Charge row (current, projected mint, bank-vs-spend surface). Mirrors B3/B4a row patterns.
- `src/ui/PrestigePanel.tsx` — Major Expedition reward preview surfaces projected Charge mint alongside existing reward rows.
- `src/sim/b4bChargeInterlock.ts` (new) and `src/sim/b4bChargeInterlock.test.ts` (new) — focused two-run ladder helper + counterfactual + save/load round-trip + assertions. Only new sim module B4b should add.
- `src/sim/lightSoftCap.test.ts` — extend with Charge-projection correctness assertions at the three probe states.
- `src/sim/balanceSimulation.ts` — extend with B4b Charge-mint and Charge-spend path coverage so `npm.cmd run balance:sim` exercises the new branches.
- `src/sim/save.test.ts` — add v26 → v27 migration and round-trip tests for Charge.
- `src/ui/qaState.ts` — extend the existing `interlock-soft-cap-bridge` fixture or its dev-only handlers if needed for Charge bank-vs-spend probe exercise. Reuse the accepted `qaLight` / `qaRig` / `qaPumphouse` URL params.

Pass-metric selection guidance: time-to-200m post-reset is the recommended default, mirroring B4a. Pick a different metric only if there is a concrete reason; document the choice in the helper.

Probe-state forcing for browser proof: use the dev-only `qaLight` / `qaRig` / `qaPumphouse` URL params on `interlock-soft-cap-bridge` (the accepted B4a fallback). The React fiber dispatch-hook regression remains parked at `docs/research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md` and is not a B4b blocker.

Charge cap-value guidance: select a cap that is comfortably above the maximum Charge mint a player could accumulate across the soft-cap bridge probe range over a reasonable session length (e.g., 10× the expected per-prestige mint at the 500m storage wall). Document the choice in the finite-cap entry comment. The cap should not be load-bearing for the proof; it should prevent integer overflow / runaway state.

Verification ladder (mirrors `SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md` B4a.7):

- Targeted tests covering each acceptance criterion.
- `npm.cmd run test`.
- `npm.cmd run build`.
- `npm.cmd run balance:sim`.
- Browser proof at `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge` with dev-only `qaLight` / `qaRig` / `qaPumphouse` URL params at 200m / 480m / 500m.
- `git diff --check`.

Hero art: unchanged by B4b outcome. The narrow Tier-1 / The Works two-contrasting-variants exploration is unlocked by B4a PASS. Steam capsule master, broad "NGU-tier" public marketing, and tier-4 vistas remain gated.
