# Slice B2 - Pumphouse Steam Interlock

Status: Implemented 2026-05-17. Final proof artifacts: `src/sim/pumphouse.ts`, `src/sim/works.ts`, save v25, route-return Steam rewards, and the command-console Pumphouse ledger inside `?commandConsole=1`.

`/goal` Implement Slice B2 (Pumphouse Steam Interlock) per `docs/slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`. Start from repo truth. Preserve unrelated dirty files. Build only the two-surface proof: Lantern Gate route returns feed The Pumphouse, and stored Steam gates a Workshop conversion decision. Run targeted tests, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, browser proof for `/?commandConsole=1`, and `git diff --check`.

## Reference Docs

Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`, `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`, and `docs/LIVE_LINK_PLAYTEST_GATE.md`.

## Purpose

Prove that The Works can support adjacent NGU-style surfaces with a real mechanical interlock. B1 proved the Workshop ledger, resource labels, and one equipment slot. B2 adds The Pumphouse as the first sibling surface and tests whether one surface's output changes another surface's optimizer choice without final art or broad systems.

## Acceptance Criteria

### B2.1 Steam Resource And Save v25

- Add `steam` as a first-class `ResourceId`.
- Bump save v24 to v25.
- Add an additive `works.pumphouse` namespace with unlock state, pressure valve level, lifetime Steam spent, and last pressure source.
- Do not add Charge, Lore, scripts, challenges, extra gear slots, or BigNumber/Decimal payloads in this slice.

### B2.2 Route Return Feeds The Pumphouse

- Route returns grant a small Steam amount.
- The first Steam-producing return unlocks The Pumphouse.
- The route return notification/ledger must make Steam visible.
- Pumphouse state must persist through save/load.

### B2.3 Workshop Pressure-Assisted Press

- The Workshop ledger shows a Pressure-Assisted Press row.
- It is locked until The Pumphouse is unlocked and Steam is available.
- It shows Steam source, current Steam, Steam spend, baseline Light cost, effective Light cost, and why locked.
- Spending Steam performs a discounted Light -> Salvage conversion and records the spend in Pumphouse state.

### B2.4 Save-Versus-Spend Branch

- The same Pumphouse panel shows a pressure valve upgrade.
- Saving enough Steam lets the player spend on the valve instead of the assisted press.
- Valve level improves future route-return Steam yield.
- The panel must make this tradeoff visible without relying on final art.

### B2.5 Proof

- Targeted tests cover route-return Steam reward, Pumphouse unlock, pressure-assisted conversion, valve upgrade, and save/load persistence.
- Save/load tests cover v24 -> v25 migration.
- Command-console UI tests cover the Pumphouse ledger rows and buttons.
- `npm.cmd run build` passes.
- `npm.cmd run balance:sim` passes because this touches economy resources and route returns.
- Browser proof opens `http://127.0.0.1:5173/?commandConsole=1` and verifies no console errors.

## In Scope

- Steam as the only new resource.
- One Pumphouse state namespace.
- One discounted Workshop conversion button.
- One pressure valve upgrade.
- Deliberately plain command-console UI.
- Focused tests and docs/index update.

## Out Of Scope

- Charge, Lore, scripts, challenges, BigNumber migration, sockets, affixes, Slag Yard, Solder Nook expansion, final Pumphouse art, Phaser interactions, new generated assets, audio, Steamworks, backend, accounts, or live-link deployment proof.

## Stop Rules

- If Steam destabilizes old save loading, stop and re-scope pressure as temporary `works.pumphouse.pressure`.
- If the player cannot tell what Steam changed in the Workshop ledger, B2 fails.
- If the Steam choice is only a passive multiplier with no spend/save branch, B2 fails.
- If the command-console workspace cannot show source -> gate -> decision -> effect, the B1 ledger pattern fails its first interlock test.

## Implementation Notes

- `src/sim/pumphouse.ts` owns Steam route rewards, Pumphouse unlock, valve preview, and valve upgrade.
- `src/sim/production.ts` owns the pressure-assisted Light -> Salvage conversion preview and spend action.
- `src/sim/works.ts` owns additive Works/Pumphouse save normalization.
- `src/sim/saveVersion.ts` is v25; v24 remains supported.
- The command-console Workshop greybox now has eight glance gauges: Light, Salvage, Slag, Provisions, Intel, Schematics, Time, and Steam.
