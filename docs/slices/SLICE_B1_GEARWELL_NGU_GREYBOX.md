# Slice B1 - Gearwell NGU Greybox

Status: Implemented 2026-05-17. Final proof artifacts: `src/sim/gearwellEconomy.ts`, `src/sim/gearwellEquipment.ts`, command-console Workshop greybox, and `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`.

`/goal` Implement Slice B1 (Gearwell NGU Greybox) per `docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`. Start from repo truth. Preserve unrelated dirty files. Do not commission or mount new art. Build a deliberately ugly proof of the Path B thesis: current sim economy live, Gearwell fiction labels visible, dual-layer gauges plus optimizer ledger, one non-combat equipment slot with rolled stats and swap behavior, and a number-scale decision report. Run targeted tests, `npm.cmd run test` if shared sim behavior changes, `npm.cmd run build`, `npm.cmd run balance:sim` for economy changes, browser proof for UI, and `git diff --check`.

## Reference Docs

Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/research/CREATIVE_DIRECTION_GPT_ADVERSARIAL_2026_05_17.md`, `docs/workstreams/FINITE_CAP_CEILING_0.9.md`, and `docs/research/NGU_MENU_UI_RESEARCH_2026_05_12.md`.

## Purpose

Prove or falsify the reopened Path B promise before spending more visual-production cycles. The greybox must answer whether Neon Village can support NGU-tier optimizer depth while preserving the Gearwell / cozy / cosmic composition.

## Acceptance Criteria

### B1.1 Current Economy Mapping

- Surface the current resource table with Gearwell fiction labels from `docs/CREATIVE_DIRECTION_2026_05_17.md`.
- Mark each label as `rename`, `provisional`, or `new/not implemented`.
- Do not silently add Steam, Charge, Lore, or other new ResourceIds unless a later subtask explicitly does so.

### B1.2 Dual-Layer UI

- Add a command-console or Workshop greybox state with two layers:
  - glance layer: 6-8 max always-visible gauge readouts;
  - ledger layer: explicit dense React panel for rates, caps, conversion math, and next optimizer actions.
- No decorative final art. Use boxes, labels, and existing tokens only.
- Main-loop information must be scannable without vertical hunting on desktop.

### B1.3 Minimal Equipment Slot

- Add one non-combat optimizer equipment slot wired end-to-end.
- A test route/drop/debug source may create rolled stats deterministically.
- Player can equip/swap one item and see the stat affect a real calculation or preview.
- Save/load preserves the item and active slot.
- This is not combat gear, armor, weapons, or character fantasy.

### B1.4 Number-Scale Decision Report

- Produce a short report under `docs/research/` comparing three paths:
  - keep finite caps but materially raise ceilings;
  - soft-cap bridge above current finite caps;
  - full BigNumber adoption.
- Include save-schema impact, formatting impact, balance-sim impact, and implementation risk.
- Do not migrate to BigNumber in this slice unless the spec is amended.

### B1.5 Proof

- Targeted sim/UI tests cover equipment equip/swap and save/load.
- `npm.cmd run build` passes.
- `npm.cmd run balance:sim` runs if any real economy math changes.
- Browser proof captures the greybox screen and verifies no console errors.

## In Scope

- Greybox UI only.
- One equipment slot only.
- Deterministic rolled stat prototype.
- Fiction-label mapping for existing resources.
- Number-scale research/report.

## Out of Scope

- Final Gearwell art, hero compositions, generated assets, audio, Steam copy.
- Combat, weapons, armor fantasy, enemies, bosses.
- Large world map or explorable far-reaches.
- Multiple equipment slots, item roster expansion, rarity economy, set bonuses.
- Full automation scripting or challenge layer implementation.
- BigNumber migration unless a later explicit slice amends this spec.

## Stop Rules

Stop only when the greybox can be opened, one equipment slot works end-to-end, the current resources are mapped, and the number-scale report exists. If the greybox proves the Path B thesis is too large, report that directly instead of hiding the scope failure behind visual work.

## Implementation Notes

- B1.1: Current resources are mapped in `src/sim/gearwellEconomy.ts`; Steam, Charge, and Lore remain `new/not implemented`.
- B1.2: `?commandConsole=1` Workshop view renders a deliberately plain Gearwell NGU greybox with seven glance gauges and an explicit optimizer ledger.
- B1.3: One prototype `Workshop rig` slot is save-backed in save v24; deterministic debug items can equip/swap and affect `getRates().biomassPerSecond`.
- B1.4: Number-scale report recommends a soft-cap bridge proof before any full BigNumber migration.
- B1.5: Browser proof opened the Workshop greybox at `http://127.0.0.1:5173/?commandConsole=1`, verified seven gauges, one ledger, equip/swap to `Lantern Load Governor`, zero console errors, and captured the ignored local artifact `test-results/b1-gearwell-greybox.png`.
