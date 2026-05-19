# Interlock Proof Review Packet - 2026-05-18

**AMENDED 2026-05-18 - magnitude probe re-stage; HOLD fixes applied; review passed.**

Status: PASSED 2026-05-18 — proceed to B3.

Commits under review:
- `571ebf1` - Implement Gearwell NGU greybox
- `5675d95` - Implement Pumphouse Steam interlock

This packet stages the B1/B2 proof for human verdict. It does not approve B3, commission art, or change the next gate by itself.

## Review Question 1 - Does the greybox plus ledger pattern read as NGU-tier optimizer depth, or as a complicated calculator?

Evidence:
- The command-console Gearwell greybox now exposes 8 glance gauges: Light, Salvage, Slag, Provisions, Intel, Schematics, Time, and Steam.
- The Pumphouse ledger exposes 6 explicit rows for the B2 stop rule: Steam source, Current Steam, Pressure spend, Baseline Light cost, Effective Light cost, and Why locked.
- Snapshot export at `../../test-results/interlock-proof/ledger-15m.json` captures a 15-minute state with raw Light/sec, effective Light/sec, Steam balance, Pumphouse state, equipped rig state, and normal versus pressure-assisted conversion previews.
- Snapshot export at `../../test-results/interlock-proof/ledger-60m.json` captures a 60-minute state with Lantern Load Governor equipped: raw Light/sec before rig = `5`, effective Light/sec = `5.45`, rig multiplier = `1.09`, and Pumphouse valve level = `1`.
- Magnitude ladder screenshots now stage visible Light/sec deltas at desktop-720p:
  - `../../test-results/visual-qa/latest/screenshots/interlock-04-equip-none.png` - no rig, `5/sec`.
  - `../../test-results/visual-qa/latest/screenshots/interlock-05a-equip-mid.png` - Counterweight Cradle, `17.5/sec`.
  - `../../test-results/visual-qa/latest/screenshots/interlock-05b-equip-max.png` - Slag-Lit Conduit Bus, `125/sec`.
  - `../../test-results/visual-qa/latest/screenshots/interlock-05-equip-after.png` - alias of the max capture for old packet references.

Reviewer verdict:

`SUPERSEDED — see fresh Question 1 verdict below after magnitude probe re-stage.`

## Review Question 2 - Does the Pumphouse interlock change a Workshop decision meaningfully, or did Steam end up as a passive multiplier?

Evidence:
- Stop-rule test: `src/ui/CommandConsole.test.tsx:389` - `shows locked Pressure-Assisted Press ledger rows with Steam fields and lock reason`.
- Stop-rule test: `src/sim/pumphouse.test.ts:71` - `spends Steam on the discounted Light to Salvage press and increments the lifetime spend counter`.
- Stop-rule test: `src/ui/CommandConsole.test.tsx:498` - `shows the press option and valve option together with projected post-valve Steam yield`.
- Stop-rule test: `src/sim/pumphouse.test.ts:133` - `applies the valve upgrade to the next deterministic route-return Steam yield`.
- Tradeoff screenshot: `../../test-results/visual-qa/latest/screenshots/interlock-03-pumphouse-tradeoff.png`.
- Magnitude gauge screenshots: `../../test-results/visual-qa/latest/screenshots/interlock-04-equip-none.png`, `../../test-results/visual-qa/latest/screenshots/interlock-05a-equip-mid.png`, and `../../test-results/visual-qa/latest/screenshots/interlock-05b-equip-max.png`.
- Representative mobile captures are mirrored under `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-*.png`.

Reviewer verdict:

`PASS. Press-vs-valve tradeoff is a real spend decision per pumphouse.test.ts:71 and :133; gearwellEquipment.test.ts:101 confirms probe-rig multipliers do not contaminate press math. Steam is not a passive multiplier.`

## Review Question 3 - Does the Gearwell/cozy/cosmic fiction survive the dense ledger?

Evidence:
- Ledger screenshots for reviewer judgment:
  - `../../test-results/visual-qa/latest/screenshots/interlock-01-workshop-no-steam.png`
  - `../../test-results/visual-qa/latest/screenshots/interlock-02-workshop-steam-available.png`
  - `../../test-results/visual-qa/latest/screenshots/interlock-03-pumphouse-tradeoff.png`
  - `../../test-results/visual-qa/latest/screenshots/interlock-06-gauges.png`
- Duplicate review copies are staged under `../../visuals/generated/screenshots/interlock_proof_2026_05_18/`.
- This question has no automated pass bar. The reviewer decides whether the ledger still feels like The Works and the Gearwell, or whether the interface has drifted into dry math.

Reviewer verdict:

`ACCEPTED AS GREYBOX-CORRECT. Left-stage fiction (lanterns, painted plate, cyan) survives across all captures; right-panel "Ugly proof panel" is by-design ugly per B1 §B1.2. B3 must re-test fiction survival under non-greybox ledger math — that question is NOT answered here.`

## Outstanding Risks

- RESOLVED 2026-05-18: `works.pumphouse.totalSteamSpent` is renamed to `works.pumphouse.lifetimeSteamSpent`; new saves write only the new key, v25 legacy saves forward-read the old key in `src/sim/works.ts:52`, and the focused migration test is `src/sim/saveLoad.test.ts:153`. The debug snapshot now emits only `lifetimeSteamSpent` at `src/ui/interlockProofSnapshot.ts:50` and `src/ui/interlockProofSnapshot.ts:125`.
- The greybox proves more explicit optimizer information, but it may still read as a calculator instead of a satisfying progression surface.
- Desktop screenshots are the strict legibility proof. Mobile captures prove the compact Pumphouse state renders without console errors, but the compact layout hides some dense ledger sections by design.
- B1/B2 are still greybox proof layers. They do not prove long-run 50-100 hour pacing, B3 soft-cap feel, automation, or challenge depth.
- No new art, audio, ResourceIds, save-schema bump, BigNumber migration, or formatter changes were executed here.

## Magnitude Probe Re-stage

The Workshop rig roster now includes deterministic debug-source magnitude probes only. These are not ship-balanced, are not route drops, and do not add slots or normal acquisition paths.

| Rig | Multiplier | Visible Light/sec from 5/sec baseline |
|---|---:|---:|
| Sump Pressure Dial | `1.04` | `5.2/sec` |
| Lantern Load Governor | `1.09` | `5.45/sec` |
| Pressure Regulator Cog | `1.50` | `7.5/sec` |
| Counterweight Cradle | `3.50` | `17.5/sec` |
| Resonance Coil Array | `10.00` | `50/sec` |
| Slag-Lit Conduit Bus | `25.00` | `125/sec` |

New screenshot ladder:
- `../../test-results/visual-qa/latest/screenshots/interlock-04-equip-none.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-05a-equip-mid.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-05b-equip-max.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-05-equip-after.png` (alias of max)
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-04-equip-none.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-05a-equip-mid.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-05b-equip-max.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-05-equip-after.png` (alias of max)

Re-opened Review Question 1:

With the magnitude ladder now showing `5/sec` -> `17.5/sec` -> `125/sec` in the visible Workshop rig readout at desktop-720p, does the greybox plus ledger pattern read as NGU-tier optimizer depth, or as a complicated calculator?

Fresh Question 1 verdict:

`PASS. Magnitude ladder 5/sec → 17.5/sec → 125/sec is legibly distinct at desktop-720p; digit-count alone signals OOM jumps. Ledger pattern proves it can register optimizer depth at OOM scale. Pattern proved; shipped-content depth is a B3+ question.`

## Verdict Slots

### PASS

Reviewer note:

`Pattern works at all three magnitude tiers; press/valve tradeoff is a real decision; greybox fiction survives within spec. Magnitude depth in shipped content remains a B3+ question, not B1/B2. Proceed to B3 soft-cap bridge proof.`

Follow-up action: execute `docs/slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md` as a narrow B3 implementation slice.

### HOLD-with-fixes

Reviewer note:

`________________________________________`

Follow-up action: enumerate required fixes here before B3:

`________________________________________`

### FAIL-rescope

Reviewer note:

`________________________________________`

Follow-up action: rescope back to Path A or finite-cap consolidation before any B3 mechanics or new hero art.

## Test Inventory

- `src/ui/CommandConsole.test.tsx:389` - `shows locked Pressure-Assisted Press ledger rows with Steam fields and lock reason`: covers locked Press rows for Steam source, current Steam, Steam spend, baseline Light, effective Light, and locked reason.
- `src/sim/pumphouse.test.ts:71` - `spends Steam on the discounted Light to Salvage press and increments the lifetime spend counter`: covers discounted Light -> Salvage conversion and Pumphouse spend accounting.
- `src/ui/CommandConsole.test.tsx:498` - `shows the press option and valve option together with projected post-valve Steam yield`: covers simultaneous press and valve options plus visible projected route-yield improvement.
- `src/sim/pumphouse.test.ts:133` - `applies the valve upgrade to the next deterministic route-return Steam yield`: covers deterministic route return after valve purchase.
- `src/sim/gearwellEquipment.test.ts:47` - `changes biomassPerSecond deterministically after Workshop rig equip and persists in v25 saves`: covers Workshop rig equip/swap rate effect and v25 save/load persistence.
- `src/sim/saveLoad.test.ts:113` - `migrates v24 saves into v25 without losing the pre-Steam resource set`: covers non-lossy v24 -> v25 migration for the pre-Steam resource set.
- `src/sim/saveLoad.test.ts:153` - `forward-reads legacy v25 Pumphouse totalSteamSpent as lifetimeSteamSpent`: covers the no-bump field rename compatibility path.
- `src/sim/gearwellEquipment.test.ts:62` - `applies the magnitude-probe rig biomassPerSecond multipliers deterministically`: covers the declared probe multipliers.
- `src/sim/gearwellEquipment.test.ts:88` - `preserves Slag-Lit Conduit Bus through v25 save/load and reapplies the high multiplier`: covers high-magnitude save/load persistence.
- `src/sim/gearwellEquipment.test.ts:101` - `keeps Pumphouse pressure-assisted press math unchanged for magnitude-probe rigs`: covers the B2 press discount remaining unscaled by rig multiplier.

## Screenshot Inventory

- `../../test-results/visual-qa/latest/screenshots/interlock-01-workshop-no-steam.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-02-workshop-steam-available.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-03-pumphouse-tradeoff.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-04-equip-none.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-05a-equip-mid.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-05b-equip-max.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-05-equip-after.png`
- `../../test-results/visual-qa/latest/screenshots/interlock-06-gauges.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-01-workshop-no-steam.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-02-workshop-steam-available.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-03-pumphouse-tradeoff.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-04-equip-none.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-05a-equip-mid.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-05b-equip-max.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-05-equip-after.png`
- `../../test-results/visual-qa/latest/screenshots/mobile-portrait__interlock-06-gauges.png`

The same screenshot set is mirrored under `../../visuals/generated/screenshots/interlock_proof_2026_05_18/`.
