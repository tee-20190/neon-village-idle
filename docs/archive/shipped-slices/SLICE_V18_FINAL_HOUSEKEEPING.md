> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V18 - Final Housekeeping And Screenshot Capture

**Status:** SHIPPED 2026-05-11.
**Spec ID:** `SLICE_V18_FINAL_HOUSEKEEPING`
**Depends on:** `SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO`, `SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION`, and the current hub zone plate system.
**Reference docs:** `docs/INDEX.md`, `docs/MEGAGOAL_HUB_REDO_DIRECTIVE.md`, `src/village/hubZones.ts`, `src/village/hubZonePlateArtifact.ts`, `src/village/PhaserVillage.tsx`, `src/App.tsx`.
**Execution model:** Reviewability/housekeeping slice on `main`. No save schema, sim math, content balance, audio manifest, or art generation changes.

---

## Objective

Close the hub-redo megagoal by making the shipped V16/V17 state easy to review: reconcile the live docs queue, add a repeatable screenshot-capture script, capture each hub zone across the five shared plate states, and run a test-stability sweep.

V18 does not improve gameplay directly. Its value is evidence: a reviewer can inspect the exact hub-zone visual states without manually navigating the game.

---

## /goal Directive

```
/goal Implement Slice V18 (Final Housekeeping And Screenshot Capture) per docs/slices/SLICE_V18_FINAL_HOUSEKEEPING.md. Keep the slice reviewability-only. Add a dev-only hub screenshot query override, add scripts/capture-hub-screenshots.ts plus npm.cmd run screenshots:hub, capture all six hub zones across idle/active/event-trigger/condition-applied/reduced-motion into visuals/generated/screenshots/, run targeted tests, full npm.cmd run test, two additional full-suite stability runs, npm.cmd run build, browser smoke if UI code changed, then update docs and commit/push to main. Do not touch sim files, save schema, audio manifest, balance, content tables, or generate new art.
```

---

## In Scope

1. Add dev-only query parameters for deterministic hub screenshot capture.
2. Add `scripts/capture-hub-screenshots.ts`.
3. Add `npm` script `screenshots:hub`.
4. Capture screenshots for all six hub zones and all five plate states:
   - `idle`
   - `active`
   - `event-trigger`
   - `condition-applied`
   - `reduced-motion`
5. Reconcile `docs/INDEX.md` with the screenshot paths and remaining queue.
6. Run a test-stability sweep after implementation.

## Out Of Scope

- Creating, generating, or requesting new visual assets.
- Changing the Commons raster plane placeholders.
- Changing gameplay, sim, balance, route tables, drop tables, prestige, save schema, or audio assets.
- Broad UI redesign.
- Steamworks, desktop packaging, accounts, cloud saves, or store setup.

---

## Sub-Tasks

### S1. Dev-Only Screenshot State Injection

**Acceptance criteria:**
- [x] Query params can force a hub zone and hub plate state only in dev builds.
- [x] The override does not persist to save data or localStorage.
- [x] `reduced-motion` screenshot state passes `reducedMotion=true` to the hub stack.
- [x] Focused tests prove valid params are accepted and invalid params are ignored.

### S2. Screenshot Capture Script

**Acceptance criteria:**
- [x] `scripts/capture-hub-screenshots.ts` boots a local Vite dev server.
- [x] The script captures all `6 zones x 5 states = 30` screenshots.
- [x] Output path is `visuals/generated/screenshots/{zoneId}_{state}.png`.
- [x] The script waits for the expected `[data-region="zone-backdrop"]` zone/state before capture.
- [x] The script fails non-zero if any target cannot render.

### S3. Package Script And Dependency

**Acceptance criteria:**
- [x] `package.json` has `screenshots:hub`.
- [x] Any new dev dependency is limited to screenshot automation and documented here.
- [x] `npm.cmd run screenshots:hub` passes and writes the screenshot set.

New dev dependency: `playwright`, limited to `scripts/capture-hub-screenshots.ts`.

### S4. Verification Sweep

**Acceptance criteria:**
- [x] Targeted tests for screenshot QA helpers and touched UI pass.
- [x] `npm.cmd run test` passes.
- [x] Two additional full-suite stability runs pass without flakes.
- [x] `npm.cmd run build` passes.
- [x] Browser smoke confirms Neon Village Idle boots, renders one `#root`, mounts a forced hub zone/state, and has no fresh current-port console errors.
- [x] `npm.cmd run balance:sim` is not required unless this slice unexpectedly touches sim, economy, route, drop table, prestige, or content-balance files.

### S5. Docs And Self-Evaluation

**Acceptance criteria:**
- [x] `docs/INDEX.md` marks V18 shipped only after screenshot capture and verification pass.
- [x] `docs/INDEX.md` lists the screenshot directory and the exact remaining manual/external blockers.
- [x] Self-evaluation below records files changed, commands run, test/build/browser result, screenshot count, risks, and next target.

---

## Forbidden Stops

- "No browser automation dependency exists." Add the smallest dev-only dependency needed for the capture script.
- "Screenshots are review artifacts, not gameplay." Correct; that is the point of V18.
- "The five Commons raster planes are missing." Keep the V16 fallback visible and still capture the state matrix.
- "Run one test and call it stable." No. Run the full suite plus the extra stability passes.
- "Use save data for screenshot state." No. This is dev-only URL state.

---

## Verification Rigor

Run in order:

1. Targeted tests for screenshot query helpers and any touched UI components.
2. `npm.cmd run screenshots:hub`.
3. `npm.cmd run test`.
4. Two additional `npm.cmd run test` stability passes.
5. `npm.cmd run build`.
6. Browser smoke on a fresh Vite port with current-port console logs only.

`npm.cmd run balance:sim` is not required unless the implementation touches sim, economy, progression, route tables, drop tables, prestige, or content-balance files.

---

## Self-Evaluation - 2026-05-11

Files changed:
- `package.json`, `package-lock.json`
- `scripts/capture-hub-screenshots.ts`
- `src/App.tsx`
- `src/ui/qaState.ts`
- `src/ui/qaState.test.ts`
- `src/village/PhaserVillage.tsx`
- `docs/INDEX.md`
- `docs/slices/SLICE_V18_FINAL_HOUSEKEEPING.md`
- `visuals/generated/screenshots/*.png`

Commands run:
- `npm.cmd run test -- src/ui/qaState.test.ts src/village/PhaserVillage.test.tsx src/village/HubZonePlate.test.tsx`
- `npm.cmd run screenshots:hub`
- `npm.cmd run test`
- `npm.cmd run test`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke at `http://127.0.0.1:5179/?qaHubZone=rainline-dock&qaHubState=event-trigger&v18Smoke=1`

Results:
- Targeted tests passed: 3 files, 12 tests.
- Screenshot capture passed: 30 screenshots.
- Full suite passed three times: 86 files, 562 tests each run.
- Build passed.
- Browser smoke passed: title `Neon Village Idle`, one `#root`, one canvas, forced `rainline-dock` / `event-trigger` hub backdrop, zero current-port console issues.
- `npm.cmd run balance:sim` was not run because this slice did not touch sim, economy, progression, route tables, drop tables, prestige, or content-balance files.

Known risks:
- The screenshot matrix still captures the V16 Commons v1 fallback because the five external Commons raster planes are not present.
- Screenshot artifacts are review evidence, not a substitute for the human Commons playtest verdict.

Next target:
- No autonomous Codex implementation slice remains queued in `docs/INDEX.md`. The next unlock is external/manual: Commons raster planes, human Commons playtest verdict, audio masters / 0.8b hybrid earcons, Steamworks/store/desktop packaging, or content approval.
