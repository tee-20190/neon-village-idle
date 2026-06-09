> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V13 - Reduced-Motion Verification Pass

**Status:** SHIPPED 2026-05-09. Spec committed before implementation in `ad2d696`; implementation shipped after targeted tests, full suite, build, and browser smoke.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `visuals/generated/claude-ai/hud_ui_chrome_styleboard_v1_raw.html`, `src/styles/chromeTokens.css`, `src/ui/chrome/chrome.css`, `src/App.css`, `src/ui/TitleScreen.css`, `src/village/HubZonePlate.css`, `src/ui/DispatchLockerPanel.css`, `src/ui/CompanionHabitatPanel.css`, `src/ui/AtlasEvidenceLedger.css`, `src/ui/RevealCards.css`, `src/ui/RarityFrame.css`, `src/ui/scenelets/SisterChainScenelet.css`.
**Execution model:** Visual verification/hardening slice on `main`. Commit this spec first, then implement. No save schema changes, sim changes, balance changes, new assets, audio work, or panel redesigns.

---

## Objective

Make the shipped visual-lift surfaces auditable for reduced motion before EA.

V13 does not add new visual content. It verifies and tightens fallbacks so every animated visual/chrome surface has an explicit reduced-motion equivalent, matching flagship #10's reduced-motion strip:

| Animation ID | Reduced-motion equivalent |
|---|---|
| `toast-slide` | opacity fade only |
| `panel-open` | opacity fade or no transform animation |
| `tile-hover` | stroke/border shift only |
| `button-hover` | stroke/border shift only |
| `tooltip-fade` | instant show/hide |
| `toast-emanation` | static composite |
| `brass-pulse` | static high-alpha caps |
| `loading-spinner` | static loading text, no spin |

The verification must catch transform-bearing `translate`, `scale`, and spinner/rotation animations that are still active under either `.reduced-motion` or `prefers-reduced-motion: reduce`.

---

## /goal directive

```
/goal Implement Slice V13 (Reduced-Motion Verification Pass) per docs/slices/SLICE_V13_REDUCED_MOTION_VERIFICATION_PASS.md. Commit the spec first. Harden the existing visual/chrome CSS so the flagship #10 reduced-motion matrix is explicit across chrome, title, hub plates, locker, habitat, evidence ledger, reveal cards, rarity frames, and sister scenelet. Add a focused reduced-motion verification test that covers the matrix and asserts transform/translate/scale/spinner animations cannot remain active under reduced motion. Preserve all visual data-state vocabulary, save schema v22, sim behavior, audio contracts, and existing panels. Verify with targeted reduced-motion tests, full npm test, npm build, and browser smoke on a reduced-motion QA path with zero console warnings/errors.
```

---

## In Scope

1. Add or tighten CSS reduced-motion selectors for visual-lift components where the fallback is incomplete or only works through one pathway.
2. Preserve existing component APIs and data attributes.
3. Add a focused test for the flagship #10 matrix and the transform-animation prohibition.
4. Ensure `LoadingTransition` exposes static loading text and no spinner animation under reduced motion.
5. Verify App/user reduced-motion class propagation still reaches chrome, panels, hub plates, reveals, and scenelets.

## Out of Scope

- Replacing animations with new effects.
- Changing timing tokens outside reduced-motion overrides.
- New settings UI, new localStorage keys, save schema changes, or sim changes.
- Browser-only visual diffs or brittle screenshot tests.
- Asset optimization; V15 owns final perf/payload analysis.

---

## Sub-Tasks

### S1. Spec and Matrix Lock

**Acceptance criteria:**
- [x] This spec is committed before implementation.
- [x] `docs/INDEX.md` lists V13 as active.
- [x] The eight flagship #10 reduced-motion rows are represented in a testable source contract.

### S2. CSS Fallback Hardening

**Acceptance criteria:**
- [x] Toast slide swaps to opacity-only fade under `.reduced-motion`, `[data-reduced-motion="true"]`, and `prefers-reduced-motion: reduce`.
- [x] Panel/reveal/title/hub/locker/habitat/ledger/scenelet transform-bearing entrance or drift animations are disabled or opacity-only under reduced motion.
- [x] Tile and button hover transforms are disabled under reduced motion while border/stroke/focus feedback remains.
- [x] Tooltip timing tokens become instant under reduced motion.
- [x] Brass pulse becomes static high-alpha caps under reduced motion.
- [x] Loading spinner stops and renders static loading text under reduced motion.

### S3. Reduced-Motion Verification Test

**Acceptance criteria:**
- [x] A focused test covers every animation ID in the flagship #10 matrix.
- [x] The test reads real CSS/component source rather than duplicating expected behavior in a mock stylesheet.
- [x] The test asserts transform-bearing keyframes (`translate`, `scale`, or `rotate`) have reduced-motion coverage.
- [x] The test renders `LoadingTransition reducedMotion` and asserts the static loading copy is present.
- [x] The test fails if a new visual-lift CSS file adds transform animation without explicit reduced-motion coverage.

### S4. Verification and Self-Eval

**Acceptance criteria:**
- [x] Targeted V13 reduced-motion tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser smoke opens a reduced-motion QA path, confirms reduced-motion attributes/classes on live UI, and reports zero console warnings/errors.
- [x] Self-evaluation records files changed, matrix coverage, commands, risks, and next slice.

---

## Forbidden Stops

- "Most components already have reduced-motion CSS." No. V13 requires a matrix-backed verification test.
- "Browser CSS cannot inspect animations directly." No. Use source-backed tests plus browser smoke for live attributes.
- "It would be cleaner to redesign the motion system." No. Tighten existing selectors only.
- "A new setting/localStorage key is needed." No. Use the existing reduced-motion setting and class path.
- "Transform is harmless if the animation is paused." No. The test must prove transform-bearing animations are disabled or replaced under reduced motion.

---

## Verification Rigor

Run in order:

1. Targeted V13 reduced-motion tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser at a reduced-motion QA path, checking live reduced-motion attributes/classes plus console logs.

Baseline before V13 edits: V12 shipped in `9970e8e` with targeted tests, full suite, build, and live Atlas Evidence Ledger browser smoke. Unrelated working-tree dirt remains in `visuals/generated/drops/lantern_bead.png` and `docs/CONTENT_DENSITY_GAMEPLAN_2026_05_09.md`; do not stage or revert either unless explicitly asked.

---

## Self-Evaluation Report Requirement

Before declaring V13 done, report:

- Files changed.
- Reduced-motion matrix coverage by animation ID.
- Transform-animation coverage method.
- Commands run and pass/fail status.
- Browser smoke result.
- Known risks or limitations.
- Recommended next slice.

## Self-Evaluation - 2026-05-09

- Files changed: `src/ui/reducedMotionVisualContract.test.tsx`, `src/ui/chrome/chrome.css`, `src/App.css`, `docs/INDEX.md`, and this spec.
- Reduced-motion matrix coverage: `toast-slide`, `panel-open`, `tile-hover`, `button-hover`, `tooltip-fade`, `toast-emanation`, `brass-pulse`, and `loading-spinner` are asserted against live CSS/token files in `reducedMotionVisualContract.test.tsx`.
- Transform-animation coverage: the test parses real visual CSS keyframes and fails if a transform-bearing keyframe (`translate`, `scale`, or `rotate`) appears without explicit coverage in the reduced-motion contract list. Current covered files include App, TitleScreen, RainlinePlate, HubZonePlate, Dispatch Locker, Companion Habitat, Atlas Evidence Ledger, Reveal Cards, RarityFrame, Sister scenelet, and chrome CSS.
- Hardening shipped: chrome toast fade now targets standalone `data-reduced-motion="true"` toasts; brass corner caps stop at static high-alpha under reduced motion; App ambient cue breathing stops under system `prefers-reduced-motion: reduce`.
- Verification: targeted V13 suite passed (`src/ui/reducedMotionVisualContract.test.tsx`, `src/App.test.tsx`, `src/ui/chrome/Chrome.test.tsx`, `src/ui/TitleScreen.test.tsx`, `src/village/HubZonePlate.test.tsx`, `src/ui/scenelets/SisterChainScenelet.test.tsx`; 6 files, 35 tests); full `npm.cmd run test` passed (80 files, 532 tests); `npm.cmd run build` passed.
- Browser smoke: `http://127.0.0.1:5173/?qaState=visual-reveal-cards` with reduced-motion state active reported `.game-frame.reduced-motion` 1, reduced-motion notification toast 1, reduced-motion reveal cards 3, reduced-motion Dispatch Locker 1, and zero console warnings/errors.
- Bundle result: CSS gzip moved from the V12 baseline 29.96 kB to 30.06 kB (+0.10 kB); main JS gzip stayed 211.55 kB.
- Known risks: the committed test is source-backed rather than a browser-computed-style E2E assertion because this repo does not carry a Playwright E2E runtime. Browser smoke verifies live reduced-motion attributes/classes and console health; the source test enforces the actual transform-animation contract.
- Recommended next slice: V14 Visual reactivity binding audit.
