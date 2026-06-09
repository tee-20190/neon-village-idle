> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V19 - Title Rain Ambience Mount

**Status:** SHIPPED 2026-05-11.
**Spec ID:** `SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT`
**Depends on:** `SLICE_V18_FINAL_HOUSEKEEPING` and the current title screen.
**Reference docs:** `docs/INDEX.md`, `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`, `visuals/ASSET_REGISTRY.md`, `docs/HUB_VISUAL_DESIGN_DIRECTION.md`, `src/ui/TitleScreen.tsx`, `src/ui/TitleScreen.css`.
**Execution model:** Existing-asset utilization slice on `main`. No save schema, sim math, content balance, audio manifest, or art generation changes.

---

## Objective

Mount the approved `visuals/generated/video/vid_rain_ambience.webm` loop where it improves first impression without making the title screen depend on video playback.

The loop is a mood layer, not a replacement for the existing title plate, logo, or SVG ambient fallback.

---

## /goal Directive

```
/goal Implement Slice V19 (Title Rain Ambience Mount) per docs/slices/SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT.md. Verify the video is still unused before editing, mount visuals/generated/video/vid_rain_ambience.webm as a title-screen ambience layer with reduced-motion and failure fallbacks, run targeted TitleScreen tests, npm.cmd run test, npm.cmd run build, and in-app browser proof on a fresh Vite port, then update docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md and docs/INDEX.md before committing and pushing to main. Do not touch sim files, save schema, balance, audio manifest, or generate new art.
```

---

## In Scope

1. Add a runtime URL for `vid_rain_ambience.webm`.
2. Render the loop on the title screen as a low-priority ambience layer.
3. Do not render or load the video when the user has reduced motion enabled.
4. Keep the existing static plate, logo, SVG ambience, and CSS fallback working.
5. Add focused tests for asset wiring and reduced-motion fallback.
6. Update the unused-asset audit and docs index after verification.

## Out Of Scope

- New visual generation or prompt authorship.
- Audio manifest changes or new audio IDs.
- Sim, save, economy, route, drop, companion, prestige, or balance changes.
- Replacing the title screen layout.
- Promoting rejected capsule, hero, parking-lot, chrome, master, raw, or screenshot assets.

---

## Acceptance Criteria

- [x] `vid_rain_ambience.webm` is mounted only through `TitleScreen`.
- [x] The title screen still renders if the video fails or is unsupported.
- [x] Reduced motion removes the video element and leaves static/SVG fallback ambience.
- [x] Targeted `TitleScreen` tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser proof confirms title `Neon Village Idle`, one `#root`, the rain ambience asset rendered when motion is allowed, no video element when reduced motion is forced, and zero fresh current-port console errors.

---

## Verification Rigor

Run in order:

1. `npm.cmd run test -- src/ui/TitleScreen.test.tsx`
2. `npm.cmd run test`
3. `npm.cmd run build`
4. Browser smoke on a fresh Vite port.

`npm.cmd run balance:sim` is not required unless this slice unexpectedly touches sim, economy, progression, content balance, route tables, drop tables, or prestige files.

---

## Self-Evaluation - 2026-05-11

Files changed:
- `src/ui/TitleScreen.tsx`
- `src/ui/TitleScreen.css`
- `src/ui/TitleScreen.test.tsx`
- `docs/slices/SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT.md`
- `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`
- `docs/INDEX.md`

Commands run:
- `npm.cmd run test -- src/ui/TitleScreen.test.tsx`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke at `http://127.0.0.1:5184/?v19Smoke=1`

Results:
- Targeted tests passed: 1 file, 7 tests.
- Full suite passed: 86 files, 563 tests.
- Build passed.
- Browser smoke passed: title `Neon Village Idle`, one `#root`, title screen mounted, `vid_rain_ambience.webm` present in the title DOM with zero current-port console errors, and Reduced Motion toggling removed the video element while keeping the title screen alive.
- `npm.cmd run balance:sim` was not run because this slice did not touch sim, economy, progression, route tables, drop tables, prestige, or content-balance files.

Known risks:
- The video is a mood overlay on top of the existing title plate, not a replacement for authored title art.
- Browser verification proves DOM mount and console cleanliness; it does not measure video decode performance on lower-end machines.

Next target:
- Evaluate state-specific building alternates, starting with `visuals/generated/buildings/project_board_t3_switchyard_active.png`, and mount only if a narrow existing surface benefits after runtime-safe derivative generation.
