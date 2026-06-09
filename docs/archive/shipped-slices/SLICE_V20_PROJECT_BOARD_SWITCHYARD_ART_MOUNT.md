> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V20 - Project Board Switchyard Art Mount

**Status:** SHIPPED 2026-05-11.
**Spec ID:** `SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT`
**Depends on:** `SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT` and the current Project Board panel.
**Reference docs:** `docs/INDEX.md`, `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`, `visuals/ASSET_REGISTRY.md`, `src/ui/ProjectBoardPanel.tsx`, `src/content/villageProjects.ts`.
**Execution model:** Existing-asset utilization slice on `main`. No save schema, sim math, content balance, audio manifest, or art generation changes.

---

## Objective

Use the approved `visuals/generated/buildings/project_board_t3_switchyard_active.png` only where it strengthens an existing player-facing state: the Project Board after `map-the-switchyard` is completed.

The source PNG stays a master. Runtime imports must use a small derivative.

---

## /goal Directive

```
/goal Implement Slice V20 (Project Board Switchyard Art Mount) per docs/slices/SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT.md. Verify the source art is still unused, create a runtime-safe derivative for visuals/generated/buildings/project_board_t3_switchyard_active.png, mount it narrowly inside ProjectBoardPanel only after map-the-switchyard is completed, retain fallback behavior, run targeted ProjectBoardPanel tests, npm.cmd run test, npm.cmd run build, browser proof on a fresh Vite port, then update docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md and docs/INDEX.md before committing and pushing to main. Do not touch sim files, save schema, balance, audio manifest, or generate new art.
```

---

## In Scope

1. Create a downscaled runtime derivative of `project_board_t3_switchyard_active.png`.
2. Import the derivative from `ProjectBoardPanel`.
3. Render it only when `map-the-switchyard` is completed.
4. Keep the existing project list, icon grid, objective markers, and button behavior intact.
5. Add focused tests for the locked/completed visibility contract and runtime derivative path.
6. Update the unused-asset audit and docs index after verification.

## Out Of Scope

- Mounting `lantern_gate_t3_beacon_lit.png` or `glowhouse_t3_skylights.png`.
- Replacing the hub plate, Phaser building sprites, or Project Board architecture.
- New visual generation or prompt authorship.
- Sim, save, economy, route, drop, companion, prestige, or balance changes.
- Audio manifest changes or new audio IDs.

---

## Acceptance Criteria

- [x] Runtime derivative exists under `visuals/generated/runtime/`.
- [x] `ProjectBoardPanel` renders the Switchyard feature art only when `map-the-switchyard` is completed.
- [x] Image failure leaves a designed text/card fallback instead of breaking the panel.
- [x] Targeted ProjectBoardPanel tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser proof confirms title `Neon Village Idle`, one `#root`, Project Board state art rendered in a QA state where the Switchyard is mapped, and zero fresh current-port console errors.

---

## Verification Rigor

Run in order:

1. `npm.cmd run test -- src/ui/ProjectBoardPanel.test.tsx`
2. `npm.cmd run test`
3. `npm.cmd run build`
4. Browser smoke on a fresh Vite port.

`npm.cmd run balance:sim` is not required unless this slice unexpectedly touches sim, economy, progression, content balance, route tables, drop tables, or prestige files.

---

## Self-Evaluation - 2026-05-11

Files changed:
- `visuals/generated/runtime/project_board_switchyard_active_512.webp`
- `src/ui/ProjectBoardPanel.tsx`
- `src/ui/ProjectBoardPanel.test.tsx`
- `src/App.css`
- `docs/slices/SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT.md`
- `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`
- `docs/INDEX.md`

Commands run:
- `py -3 -` image derivative script
- `npm.cmd run test -- src/ui/ProjectBoardPanel.test.tsx`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke at `http://127.0.0.1:5185/?qaState=first-major-ready&v20Smoke=1`
- Re-run after CSS layer fix: `npm.cmd run test -- src/ui/ProjectBoardPanel.test.tsx`, `npm.cmd run test`, `npm.cmd run build`

Results:
- Runtime derivative generated: `project_board_t3_switchyard_active.png` 1254x1254 / 2,498,763 bytes -> `project_board_switchyard_active_512.webp` 512x512 / 46,434 bytes.
- Targeted tests passed: 1 file, 3 tests.
- Full suite passed after final CSS fix: 87 files, 566 tests.
- Build passed after final CSS fix.
- Browser smoke passed: title `Neon Village Idle`, one `#root`, QA Project Board opened from the first-major-ready state, `data-project-art="map-the-switchyard"` visible, derivative image URL mounted, and zero current-port console errors.
- `npm.cmd run balance:sim` was not run because this slice did not touch sim, economy, progression, route tables, drop tables, prestige, or content-balance files.

Known risks:
- The feature card is only visible after `map-the-switchyard` is completed; it does not improve the first Project Board visit.
- The card uses a single static derivative. It is not a Phaser building replacement and does not alter the hub plate state machine.

Next target:
- Evaluate `visuals/generated/buildings/lantern_gate_t3_beacon_lit.png` and `visuals/generated/buildings/glowhouse_t3_skylights.png`; mount only if a narrow existing state surface benefits after runtime-safe derivative generation.
