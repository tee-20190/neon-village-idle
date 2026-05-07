> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.6 Implementation Brief: Watershed Layer

Date: 2026-05-04
Slice: 0.6
Chosen move: second prestige layer, Watershed / Rainline Generation

## 1. Why

Rainline Commons needed a structural retention layer, not more route or village content. Watershed turns repeated Major Expeditions into a generation loop: every ten Major Expeditions can close the current generation, wipe route memory and Memory Primer habits, grant a permanent Watershed Mark, and make the next loop stronger.

## 2. Success Criterion

`npm.cmd run balance:sim` must complete one Watershed reset after the tenth Major Expedition in a generation, spend the first Watershed Mark, and report at least 10% better route memory per minute in the next post-Watershed Major Expedition cycle than a zero-Mark clone. First Major Expedition eligibility must remain inside 60-120 minutes.

## 3. Player Contract

The player sees Watershed only late enough to feel like a reveal. It is not a new map, route set, combat layer, or content tree. It is a ceremonial generation reset that says: the commons can outgrow the current Major Expedition loop, but the cost is losing route memory and relearning Memory Primer habits.

## 4. Scope

Included:

- Watershed state under `prestige`.
- A ten-Major-Expedition generation counter.
- Watershed reset action.
- First Watershed Mark spend.
- Memory Primer effect compounding.
- Route-memory reward comparison in `balance:sim`.
- Save migration for old saves.
- Prestige panel display and action buttons.

Excluded:

- New routes.
- New buildings.
- Larger Rainline Map.
- Combat, equipment, accounts, backend, cloud saves, or narrative trees.

## 5. State Model

`prestige.watershed` tracks:

- `generation`
- `majorExpeditionsThisGeneration`
- `availableMarks`
- `spentMarks`
- `totalMarksEarned`
- `resets`

`prestige.runs` remains lifetime Major Expedition count. Generation progress is separate so older Signal Archive and route-intel logic can keep reading lifetime prestige safely.

## 6. Reset Contract

Watershed reset wipes:

- route memory
- Memory Primer purchases
- current run resources
- current run route discoveries
- Project Board builds
- normal upgrades
- active expedition

Watershed reset preserves:

- Watershed Mark progress
- blueprints
- lifetime route stats
- Signal Archive records and completed conditions
- visited-building quick access
- first-clear intel

## 7. Mark Spend And Compounding

The first Watershed Mark purchases `Primer Confluence`. This compounds future Memory Primer effects by 20% and Major Expedition route-memory returns by 12%. The first slice intentionally gives only one spend target; later slices can add additional Mark sinks once the economy has real evidence.

## 8. Objective And UI Integration

`getRunObjective` remains the single guidance source. Watershed adds two objective ids:

- `reset_watershed`
- `spend_watershed_mark`

React displays those objectives in the existing Prestige panel. The objective strip opens the panel; the player still confirms the major reset from the panel button.

## 9. Balance Proof

The proof lives in `balance:sim`, not in copy. The report now includes:

- first Watershed reset timestamp
- first Watershed Mark spend timestamp
- Watershed event log
- zero-Mark clone comparison
- spent-Mark post-Watershed cycle comparison
- pass/fail route-memory-per-minute lift

Current proof: first Major Expedition remains at about 1h 44m, first Watershed reset and first Mark spend happen around 4h 20m, and the post-Watershed cycle lift reports above the 10% target.

## 10. Risks And Follow-Ups

Risks:

- A single Mark sink is enough for this slice but not enough for a long-term meta layer.
- Repeated later Watershed resets now accumulate unspent Marks until more sinks exist.
- UI copy is functional; a later pass should make the Watershed ceremony more emotionally distinct.

Recommended next step: add the second Watershed Mark sink only after another balance sim target defines what the second generation should improve.

## Codex Execution Appendix

Implementation surfaces:

- `src/sim/types.ts`
- `src/content/prestige.ts`
- `src/sim/state.ts`
- `src/sim/save.ts`
- `src/sim/majorExpedition.ts`
- `src/sim/objectives.ts`
- `src/sim/core.ts`
- `src/sim/production.ts`
- `src/sim/balanceSimulation.ts`
- `src/ui/PrestigePanel.tsx`
- `src/ui/gameController.ts`
- `src/App.tsx`

Proof commands:

```powershell
npm.cmd test -- src/sim/watershed.test.ts src/sim/balanceSimulation.test.ts src/sim/memoryPrimer.test.ts src/sim/saveLoad.test.ts src/ui/PrestigePanel.test.ts
npm.cmd run balance:sim
npm.cmd test
npm.cmd run build
```
