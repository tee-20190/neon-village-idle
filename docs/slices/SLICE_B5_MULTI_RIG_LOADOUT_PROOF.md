# Slice B5 - Multi-Rig Loadout Proof

Status: DRAFT 2026-05-19. Authored from GPT 5.5 Pro Extended Deep Research synthesis in `docs/research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md`. B5 is the next recommended Path B proof after B4b Charge Interlock Proof shipped/pass.

`/goal` Implement Slice B5 - Multi-Rig Loadout Proof per `docs/slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md`. Start from repo truth. Preserve unrelated dirty files. Convert the one-slot Gearwell equipment proof into a real non-combat loadout system with four rig slots, two saved frames, route-specific manifest drops, compare-to-equipped UI, manifest filtering/salvage floor, and preview integration. From one fixed state, prove one frame is best for rebuild speed and another frame is best for departure reward. Do not add Lore/Findings as a ResourceId, automation scripting, mandates/challenges, a new reset verb, combat, weapons, BigNumber/Decimal migration, final art, or a broad strategy AI. Run targeted tests, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, browser proof at `http://127.0.0.1:5173/?commandConsole=1`, and `git diff --check`.

## Reference Docs

Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`, `docs/research/PATH_B_RECONSULT_2026_05_19.md`, `docs/research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md`, and B1-B4b slice docs before implementation.

## Purpose

B1-B4b proved honest seams: Gearwell ledger, one equipment slot, Steam, Light soft-cap escape, and Charge. They do not yet create NGU/FAPI-class build pressure. The current system has too few knobs and too little horizontal interaction density.

B5 turns equipment from a single-multiplier proof into the first real optimizer surface. The player should be able to compare frames, keep route-specific parts, and choose different frames for different objectives from the same save state.

B5 is not a full equipment game. It is a proof slice. It must demonstrate frame divergence, save-backed loadouts, and honest previews without opening later Path B systems.

## Design Target

From one fixed state, the player must be able to assemble one frame that is best for rebuild speed and another that is best for departure reward, and the UI must prove the difference honestly.

## Acceptance Criteria

### B5.1 Four Non-Combat Rig Slots

- Replace the single `workshop_rig` proof slot with four initial slots:
  - `intake`: raw Light growth.
  - `lens`: soft-cap threshold/compression handling.
  - `compressor`: Light-to-Salvage efficiency and Steam interactions.
  - `capacitor`: Charge mint, retention, or catalyst efficiency.
- Preserve existing B1 debug equipment through migration or deterministic normalization.
- Keep all slots non-combat. No weapons, armor, enemies, bosses, damage, HP, or faux-combat stat names.

### B5.2 Stat Families

Add three to four stat families that affect existing sim outputs through existing or newly focused helpers:

- Light rebuild speed.
- Soft-cap/departure reward pressure.
- Steam/Salvage conversion efficiency.
- Charge mint/catalyst/retention efficiency.

Stats must not be generic "+x% everything." Each stat must have a named preview effect.

### B5.3 Saved Frames

- Add exactly two saved rig frames for this slice.
- A frame stores one equipped item per slot.
- The player can swap frames instantly outside explicit lock windows.
- Frame state persists through save/load.
- Frame state survives Major Expedition unless the current save/reset rules explicitly say otherwise.
- Do not add more than two frames in B5.

### B5.4 Route-Specific Manifests

- Add route-return manifest drops as the B5 source of new rig pieces.
- At least two routes must have differentiated manifest tables or tag weights.
- At least one route-specific tag/stat packet must matter for a tested frame objective.
- Do not add a large roster. Use a tight deterministic/testable B5 manifest set.
- Manifest names must fit The Works/Gearwell fiction and must not copy NGU/FAPI item naming.

### B5.5 Filtering And Salvage Floor

- Add a basic manifest filter or salvage floor so obvious junk does not clog the inventory.
- The floor must be player-visible.
- The floor must be deterministic and save-backed if it has state.
- B5 may auto-salvage below-floor pieces into an existing resource only if the payout is bounded and tested.
- Do not add a separate salvage economy or shop in B5.

### B5.6 Compare Preview

- Add a dedicated loadout comparison surface reachable from the command console.
- The surface must show:
  - Current frame.
  - Other saved frame.
  - Slot-by-slot differences.
  - Projected rebuild-speed metric.
  - Projected departure-reward metric.
  - Route/manifest hint when a route is a better source for an objective.
- The command-console Gearwell ledger remains a gateway/glance surface, not the entire loadout UI.

### B5.7 Frame Divergence Proof

Add a focused B5 simulator helper with sibling tests.

From the same staged save state:

- Frame A must beat Frame B on rebuild speed.
- Frame B must beat Frame A on departure reward.
- The measured metrics must use real sim helpers, not UI-only approximations.
- Equality is a fail unless the test is explicitly a no-op guard.

Recommended metrics:

- Rebuild speed: effective Light/sec after a fixed short post-reset window, or simulated time to reach a named Light threshold.
- Departure reward: projected `routeMemory` + Charge-relevant departure value from existing Major Expedition preview paths.

### B5.8 Integration With B4a/B4b

- Existing B4a soft-cap reward and B4b Charge projection must read the active frame where relevant.
- No symmetric Charge -> Light -> Charge loop may be introduced.
- Charge spend still must not alter raw Light amount, effective Light amount, raw Light/sec, or effective Light/sec values used to calculate future Charge mint.
- Existing B4a/B4b ladder tests must continue to pass or be amended with clear B5-equivalent expectations.

### B5.9 Proof

Targeted tests must cover:

- Slot normalization and save migration.
- Frame save/load persistence.
- Existing one-slot save compatibility.
- Manifest drop routing by route.
- Filter/salvage floor behavior.
- Compare preview correctness.
- Frame divergence counterfactual.
- B4a/B4b projection compatibility.
- No `NaN`, no `Infinity`, no negative resource or reward growth.

Run:

- Targeted B5 tests.
- `npm.cmd run test`.
- `npm.cmd run build`.
- `npm.cmd run balance:sim`.
- Browser proof at `http://127.0.0.1:5173/?commandConsole=1`.
- `git diff --check`.

## In Scope

- Four non-combat rig slots.
- Two saved frames.
- Tight B5 manifest roster and route-specific manifest source.
- Basic manifest filter/salvage floor.
- Dedicated compare/loadout surface.
- Frame divergence simulator helper.
- Save migration for equipment/frame state if required.
- Docs/INDEX update.

## Out Of Scope

- Lore/Findings as a new `ResourceId`.
- Works Doctrines.
- Automation scripting or Work Orders.
- Mandates/challenges.
- BigNumber/Decimal migration.
- New reset verb.
- Tier Lift.
- Broad route/content expansion.
- Final art, audio, or Phaser integration.
- Combat, weapons, armor, bosses, enemy stats, damage, HP, market simulation, backend, accounts, cloud saves, multiplayer.
- More than four slots or more than two saved frames.
- A global strategy AI that auto-optimizes frames.

## Stop Rules

Stop and rescope if:

- One frame dominates all tested objectives.
- Compare preview is calculated independently from the real sim path.
- B5 requires Lore, automation, challenges, Decimal, or a new reset verb to feel meaningful.
- Inventory pressure appears without a filter/salvage floor.
- Any stat is just "+x% everything."
- Slot or item naming drifts into combat.
- The design copies NGU/FAPI slot structures, formulas, UI layout, content order, or tone instead of translating principles.
- The command console becomes the entire loadout UI rather than a gateway to a focused pane.

## Implementation Notes

Likely touched files:

- `src/sim/types.ts`
- `src/sim/state.ts`
- `src/sim/gearwellEquipment.ts`
- `src/sim/production.ts`
- `src/sim/lightSoftCap.ts`
- `src/sim/majorExpedition.ts`
- `src/sim/expeditions.ts`
- `src/sim/save.ts`
- `src/sim/saveVersion.ts`
- `src/ui/CommandConsole.tsx`
- `src/ui/CommandConsole.css`
- New focused loadout UI component.
- New B5 simulator helper and tests.

Numeric backend note: B5 may add numeric helper seams for future Decimal prep, but it must not migrate the runtime numeric representation.

Review note: after drafting or implementing B5, ask Claude/Opus to review whether the slot identities and resonance tags are original, and whether B5 stayed narrow instead of becoming B5+B6.
