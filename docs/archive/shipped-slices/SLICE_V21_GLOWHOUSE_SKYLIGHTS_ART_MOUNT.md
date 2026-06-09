> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V21 - Glowhouse Skylights Art Mount

**Status:** SHIPPED 2026-05-11.
**Spec ID:** `SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT`
**Depends on:** `SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT` and the current Greenhouse panel.
**Reference docs:** `docs/INDEX.md`, `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`, `visuals/ASSET_REGISTRY.md`, `src/App.tsx`, `src/content/villageProjects.ts`.
**Execution model:** Existing-asset utilization slice on `main`. No save schema, sim math, content balance, audio manifest, or art generation changes.

---

## Objective

Use the produced `visuals/generated/buildings/glowhouse_t3_skylights.png` only where it strengthens an existing player-facing state: the Glowhouse panel after `patch-glowhouse-skylights` is completed.

The source PNG stays a master. Runtime imports must use a transparent, downscaled WebP derivative because the source is 2.7 MB and has a baked checkerboard background.

---

## /goal Directive

```
/goal Implement Slice V21 (Glowhouse Skylights Art Mount) per docs/slices/SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT.md. Verify the source art is still unused, create a runtime-safe transparent derivative for visuals/generated/buildings/glowhouse_t3_skylights.png, mount it narrowly inside GreenhousePanel only after patch-glowhouse-skylights is completed, retain fallback behavior, run targeted Greenhouse/GameController tests, npm.cmd run test, npm.cmd run build, browser proof on a fresh Vite port, then update docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md and docs/INDEX.md before committing and pushing to main. Do not touch sim files, save schema, balance, audio manifest, or generate new art.
```

---

## In Scope

1. Create a runtime derivative of `glowhouse_t3_skylights.png`.
2. Import the derivative from the existing Greenhouse panel surface.
3. Render it only when `patch-glowhouse-skylights` is completed.
4. Keep Grow, rates, upgrades, companions, objective routing, and panel copy intact.
5. Add focused tests for the completed-project art swap and image-failure fallback.
6. Update the unused-asset audit and docs index after verification.

## Out Of Scope

- Mounting `lantern_gate_t3_beacon_lit.png`.
- Replacing Phaser village sprites, hub plates, or the visual reaction state machine.
- New visual generation or prompt authorship.
- Sim, save, economy, route, drop, companion, prestige, or balance changes.
- Audio manifest changes or new audio IDs.

---

## Acceptance Criteria

- [x] Runtime derivative exists under `visuals/generated/runtime/`.
- [x] `GreenhousePanel` renders the skylights art only when `patch-glowhouse-skylights` is completed.
- [x] Image failure leaves the existing designed frame/copy fallback instead of breaking the panel.
- [x] Targeted Greenhouse/GameController tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser proof confirms title `Neon Village Idle`, one `#root`, Greenhouse skylights art rendered in a QA state where the project is completed, and zero fresh current-port console errors.

---

## Verification Rigor

Run in order:

1. `npm.cmd run test -- src/ui/gameController.test.ts`
2. `npm.cmd run test`
3. `npm.cmd run build`
4. Browser smoke on a fresh Vite port.

`npm.cmd run balance:sim` is not required unless this slice unexpectedly touches sim, economy, progression, content balance, route tables, drop tables, or prestige files.

---

## Self-Evaluation - 2026-05-11

Files changed:
- `visuals/generated/runtime/glowhouse_skylights_512.webp`
- `src/App.tsx`
- `src/App.css`
- `src/ui/gameController.test.ts`
- `docs/slices/SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT.md`
- `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`
- `docs/INDEX.md`
- `visuals/ASSET_REGISTRY.md`

Commands run:
- `py -3 -` image derivative script
- `npm.cmd run test -- src/ui/gameController.test.ts`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke at `http://127.0.0.1:5186/?qaState=first-major-ready&v21Smoke=final`

Results:
- Runtime derivative generated: `glowhouse_t3_skylights.png` 1254x1254 / 2,735,776 bytes -> `glowhouse_skylights_512.webp` 512x512 / 36,262 bytes.
- Targeted tests passed: 1 file, 25 tests.
- Full suite passed after final WebP path: 87 files, 567 tests.
- Build passed after final WebP path; production bundle includes `glowhouse_skylights_512` at 36.26 KB.
- Browser smoke passed: title `Neon Village Idle`, one `#root`, QA Greenhouse opened from the first-major-ready state, `data-building-art-state="skylights-patched"` visible, derivative image URL mounted, and zero current-port console errors/warnings.
- `npm.cmd run balance:sim` was not run because this slice did not touch sim, economy, progression, route tables, drop tables, prestige, or content-balance files.

Known risks:
- The source art required alpha recovery from a baked checkerboard background. The runtime derivative is acceptable in the existing panel at UI scale, but it is not a clean Phaser sprite replacement.
- This improves the Glowhouse panel after the first project; it does not change the hub plate or village renderer reaction.

Next target:
- Evaluate `visuals/generated/buildings/lantern_gate_t3_beacon_lit.png`; mount only if a narrow existing Gate/dispatch surface benefits after palette/crop review and runtime-safe derivative generation.
