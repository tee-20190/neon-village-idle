> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V4 - Title Screen and Loading Lift Reconciliation

**Status:** SKIPPED / ALREADY SHIPPED 2026-05-09. No implementation required in this run.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/archive/prompts/artifacts/title_screen_v1_patched.html`, `src/ui/TitleScreen.tsx`, `src/ui/TitleScreen.css`, `src/ui/titleScreenAmbient.ts`, `src/ui/chrome/Chrome.tsx`.
**Execution model:** Visual/chrome-only reconciliation on `main`. Skip is allowed because git history plus visual smoke shows this slice is already lifted.

---

## Objective

Confirm whether the V4 queue item is already shipped:

- Title Screen v1 flagship -> live React title route.
- Placeholder title replaced by the locked plate/logo/menu/tagline surface.
- Loading transition wired for village chunk gaps.

The title flagship file named in the visual queue is not present under `visuals/generated/claude-ai/`; the matching tracked artifacts are `docs/archive/prompts/artifacts/title_screen_v1_raw.html` and `docs/archive/prompts/artifacts/title_screen_v1_patched.html`. This reconciliation uses the patched artifact because it is the version reflected in the existing React implementation.

---

## Evidence

### Git History

`ac9d2c5 Wire Claude.ai flagship surfaces` added the title implementation:

- `src/ui/TitleScreen.tsx`
- `src/ui/TitleScreen.css`
- `src/ui/titleScreenAmbient.ts`
- `src/ui/TitleScreen.test.tsx`
- App title routing in `src/App.tsx`

The same commit also wired the title screen to Vite asset URLs for `visuals/generated/capsule/cap_header.png` and `visuals/generated/capsule/cap_logo.png`.

### Current Code Contract

`TitleScreen` renders:

- `data-region="root"` on `.title-screen`
- `data-region="background-plate"` with the capsule plate image
- `data-region="ambient-svg"` with the rain SVG
- `data-region="logo"` with the Neon Village logo image
- locked copy: `Beyond the rainline, the world keeps going.`
- locked genre line: `An Expedition Idle`
- `New Village`, `Continue`, `Settings`, `Credits`, and desktop-only `Quit`
- reduced-motion data attribute

`LoadingTransition` is already implemented in `src/ui/chrome/Chrome.tsx`. V3 also mounted `HubZonePlate` in the App Suspense fallback so loading gaps paint the Commons backdrop instead of a blank shell.

---

## Acceptance Criteria

- [x] Git history shows the title flagship surface was already wired.
- [x] Current `TitleScreen` imports and uses the capsule plate/logo assets.
- [x] Current `TitleScreen` preserves flagship `data-region` structure and visible menu/copy contract.
- [x] Current title tests cover plate/logo/copy, continue state, reduced motion, and ambient rain cleanup.
- [x] Browser smoke at `http://127.0.0.1:5173/` shows title root, background plate, logo, ambient rain SVG, menu controls, tagline, and genre copy.
- [x] Browser smoke reports zero console warnings/errors.
- [x] Loading fallback is covered by V1 `LoadingTransition` and V3 plate-backed Suspense fallback.

---

## Verification

Commands/proofs used:

- `git show --stat --oneline ac9d2c5`
- `git show --name-only --oneline ac9d2c5`
- `npm.cmd run test` passed in the V3 final verification pass with 75 files and 515 tests, including `src/ui/TitleScreen.test.tsx`.
- `npm.cmd run build` passed in the V3 final verification pass.
- Browser smoke verified: title root count 1, background plate count 1, logo count 1, menu count 1, ambient SVG count 1, each expected menu control count 1, tagline count 1, genre count 1, console warning/error count 0.

---

## Decision

Skip V4 implementation. The title screen and loading lift are already shipped. Continue the visual queue at V5 Atlas World Map reconciliation.

