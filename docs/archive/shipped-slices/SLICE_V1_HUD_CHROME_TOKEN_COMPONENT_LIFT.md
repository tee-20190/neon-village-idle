> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V1 - HUD Chrome Token + Component Lift

**Status:** SHIPPED 2026-05-09. Spec committed first in `d6a77d2`; implementation committed as the V1 follow-up.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `src/village/hubZones.ts`, `src/audio/audioAssetManifest.ts`, `visuals/generated/claude-ai/hud_ui_chrome_styleboard_v1_raw.html`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author spec first, commit spec, then implement. No save schema changes. No sim math or balance changes.

---

## Objective

Extract the flagship HUD/UI chrome styleboard into reusable live-game primitives and replace the current ad hoc top bar, quickbar, active panel frame, save failure, loading, error, tooltip, and notification surfaces where they land in the existing app shell. Preserve the state vocabulary exactly: `data-state="rest|hover|pressed|focus|active|disabled|capped|locked"`. The output is a shared chrome foundation for the visual codex queue, not a redesign of panel contents.

---

## /goal directive

```
/goal Implement Slice V1 (HUD Chrome Token + Component Lift) per docs/slices/SLICE_V1_HUD_CHROME_TOKEN_COMPONENT_LIFT.md. Implement every acceptance criterion green, keep the slice visual/chrome-only, commit the spec first, then commit implementation with V1 in the subject. Do not stop on missing spec, missing audio masters, or imperfect animation recreation. Use the styleboard CSS/SVG structure directly where practical. Verification: targeted component tests, full npm test, npm build, dev boot browser check with no console errors or React warnings.
```

---

## In Scope

1. Extract chrome variables and key timing/easing tokens into `src/styles/chromeTokens.css`.
2. Add reusable chrome components under `src/ui/chrome/`.
3. Replace live top bar, quickbar, panel frame/header, loading fallback, error/save failure surfaces, and reveal notification hooks where those surfaces already exist.
4. Wire reveal notification toasts/cards to existing drop and companion reveal event callbacks without adding audio manifest entries.
5. Add focused component/render tests and reduced-motion assertions for V1 primitives.

## Out of Scope

- Save schema bumps or cosmetic save fields.
- New generated art, audio masters, or new audio manifest IDs.
- Redesigning panel contents such as Dispatch Locker, Habitat, Atlas Evidence, or Sister scenelets.
- Hub zone plate work (V2/V3), reveal frame lift (V7), drop icon size pass (V11), or global perf gates (V15).
- Refactoring the simulation core or changing resource/balance numbers.

---

## Sub-Tasks

### S1. Chrome Token Extraction

**Spec:** Create `src/styles/chromeTokens.css` and import it once from the app entry path. Include tokens from the styleboard: `--t-toast-entry`, `--t-toast-dismiss`, `--t-panel-open`, `--t-panel-close`, `--t-tooltip-show-delay`, `--t-tooltip-dismiss`, `--t-loading-spinner`, `--t-brass-pulse`, `--t-bloom-drift`, `--t-ease-out`, `--t-ease-in`, and the palette variables needed by the extracted chrome.

**Acceptance criteria:**
- [x] `chromeTokens.css` exists and is imported before component chrome CSS.
- [x] The required timing and easing tokens are present with styleboard-equivalent values.
- [x] Reduced-motion overrides are available through `.reduced-motion` and `prefers-reduced-motion`.
- [x] No existing CSS variable consumers break.

### S2. Reusable Chrome Components

**Spec:** Add typed React components: `TopBar`, `Quickbar`, `PanelFrame`, `NotificationToast`, `Button`, `NavChrome`, `Tooltip`, `LoadingTransition`, `ErrorToast`, and `SaveFailedBanner`. `PanelFrame` includes four brass corner caps. `NotificationToast` supports exactly `drop`, `companion`, `codex`, `evidence`, and `sister`. `Tooltip` supports exactly `tiny`, `standard`, and `rich`. `Button` supports the live states and at least the four live variants used by the app.

**Acceptance criteria:**
- [x] Components live under `src/ui/chrome/` and export typed props without `any`.
- [x] Components preserve `data-region`, `data-state`, and type/size attributes where the styleboard defines them.
- [x] `PanelFrame` renders exactly four `data-region="brass-corner-cap"` elements.
- [x] `NotificationToast` renders `role="status"` and `aria-live="polite"`.
- [x] `LoadingTransition` reduces spinner motion to static loading text under reduced motion.

### S3. Live App Replacement

**Spec:** Replace the existing top bar, quickbar, active panel frame/header, Suspense fallback, save failure message surfaces, and generic error surfaces where they already exist. Keep current layout and panel content ownership intact.

**Acceptance criteria:**
- [x] Live shell uses `<TopBar />` instead of the old brand/save cluster block.
- [x] Live quickbar uses chrome tiles with icon size prepared for the later V11 bump.
- [x] Active panels render inside `<PanelFrame />` with `NavChrome` close affordance.
- [x] Suspense fallback uses `<LoadingTransition />`.
- [x] Save/import/export errors and error boundary output use V1 error/banner chrome.
- [x] Existing keyboard and click behavior is preserved.

### S4. Reveal Toast Wiring

**Spec:** Convert the current silent drop and companion reveal event stubs into live toast/card mount points. Audio stays silent for `sfx_drop_reveal` and `sfx_companion_reveal` until the audio lane ships those IDs. Use existing manifest keys only for toast categories that already have cues.

**Acceptance criteria:**
- [x] Drop reveal callback shows a `drop` toast and does not throw if the audio cue ID is absent.
- [x] Companion reveal callback shows a `companion` toast and does not throw if the audio cue ID is absent.
- [x] Toasts dismiss manually and auto-dismiss only through CSS/timeouts that respect reduced motion.
- [x] No new audio manifest IDs are added.

### S5. Verification and Self-Evaluation

**Spec:** Add focused tests for chrome components, app shell replacement, reveal toast mount, and reduced-motion fallback. Run targeted tests, full suite, build, and dev boot browser check.

**Acceptance criteria:**
- [x] Targeted V1 tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Dev boot at `http://127.0.0.1:5173/` renders without console errors or React hydration warnings.
- [x] Self-evaluation block records shipped surfaces, skipped/deferred surfaces, risks, and next slice.

---

## Forbidden Stops

- "The styleboard is only static HTML." Port the relevant CSS/SVG/DOM patterns directly.
- "Audio cue does not exist." Keep the visual toast/card path live and audio silent.
- "State vocabulary would be cleaner renamed." Preserve it exactly.
- "Existing panel layout is awkward." Replace chrome additively without redesigning panel contents.
- "Reduced-motion is later." V1 ships explicit reduced-motion fallbacks for the primitives it introduces.

---

## Verification Rigor

Run in order:

1. Targeted component tests for V1 files.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. `npm.cmd run dev` boot check in the Codex in-app browser at `http://127.0.0.1:5173/`, checking DOM/screenshot/console as appropriate.

Record any failures already present on main. Baseline before V1 edits: full test suite and production build passed on 2026-05-09.

---

## Self-Evaluation Report Requirement

Before declaring V1 done, report:

- Files changed.
- Components lifted.
- Live surfaces replaced.
- Reveal/audio behavior.
- Reduced-motion coverage.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.

---

## Self-Evaluation Result

**Files changed:** `src/styles/chromeTokens.css`, `src/ui/chrome/Chrome.tsx`, `src/ui/chrome/chrome.css`, `src/ui/chrome/index.ts`, `src/ui/chrome/Chrome.test.tsx`, `src/main.tsx`, `src/App.tsx`, `src/App.css`, `src/ui/ErrorBoundary.tsx`, `docs/INDEX.md`, and this spec.

**Components lifted:** `TopBar`, `Quickbar`, `PanelFrame`, `NotificationToast`, `Button`, `NavChrome`, `Tooltip`, `LoadingTransition`, `ErrorToast`, and `SaveFailedBanner`.

**Live surfaces replaced:** app shell top bar, quickbar, active panel frame/header, Suspense loading fallback, save failure banner, error boundary fallback, and drop/companion reveal notification mount points.

**Reveal/audio behavior:** drop and companion reveal callbacks now mount visual toasts. No audio manifest IDs were added; absent reveal cues remain silent.

**Reduced-motion coverage:** toast entry/dismiss falls back to opacity, panel open/brass pulse and tile/button lift drop transform motion, tooltip timing is instant, and loading spinner becomes static `loading...` text.

**Commands run:** targeted V1 Vitest passed, full `npm.cmd run test` passed, `npm.cmd run build` passed, and the Vite dev app at `http://127.0.0.1:5173/` booted in the in-app browser with no console errors or React hydration warnings.

**Known risks or limitations:** V1 only lifts shared chrome and reveal toasts. Dispatch Locker, Habitat, Atlas Evidence Ledger, Sister Chain, reveal frame/card art, hub zone plates, drop icons, postcards, and V13/V15 global reduced-motion/perf gates remain in the visual queue.

**Recommended next slice:** V2 hub zone plate lift for the five non-Commons hub zones.
