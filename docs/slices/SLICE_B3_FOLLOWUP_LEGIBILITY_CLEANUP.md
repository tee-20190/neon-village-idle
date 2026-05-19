# Slice B3 Follow-up - Legibility Cleanup

Status: IMPLEMENTED 2026-05-19. Authored from `docs/research/B3_CURVE_REVIEW_2026_05_19.md` Outstanding Risks #1, #2, #3 and shipped as the focused B3 follow-up cleanup. Risk #4 (legacy HUB `isResourceAtCap`) and Risk #5 (below-threshold soft-cap section visibility) remain explicitly excluded; reopen only via separate slice.

`/goal` Implement Slice B3 Follow-up - Legibility Cleanup per `docs/slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`. Start from repo truth. Preserve unrelated dirty files. Execute only as a focused secondary-surface cleanup for the B3 Light soft-cap bridge proof. Land exactly three fixes: (1) Greenhouse/top-bar effective Light rate labels expose raw-rate context when the soft-cap is active; (2) the Workshop B3 ledger gains a storage-wall reached indicator at `LIGHT_SOFT_STORAGE_LIMIT`; (3) Memory Primer + Glowhouse upgrade comparison labels make effective-rate semantics explicit. Do not commission art. Do not add Charge/Lore ResourceIds. Do not start BigNumber migration. Do not open B4 scope. Do not add a new prestige action. Run targeted tests, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, browser proof at `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge`, and `git diff --check`.

## Reference Docs

Read `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/CREATIVE_DIRECTION_2026_05_17.md`, `docs/slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`, and `docs/research/B3_CURVE_REVIEW_2026_05_19.md`.

## Purpose

B3 PASSED WITH FOLLOW-UP 2026-05-19. The Workshop B3 ledger reads cleanly, but three secondary surfaces silently show effective Light rate without saying so, and the storage wall at 500m has no inflection signal. These are legibility costs for non-Workshop time, not correctness bugs. This slice closes them so B4, hero art, and any rate-comparison-heavy slice are not blocked. Scope is intentionally narrow: relabel and add one ledger row. Math, save schema, and prestige mechanics are untouched.

## Acceptance Criteria

### B3F.1 Greenhouse / App Effective Light Rate Labeling

- `src/App.tsx:2170` ("Growth" top-bar metric) and the Greenhouse panel summary at `src/App.tsx:3056-3066` must surface the effective/raw rate split when the Light soft-cap is active (`rawAmount > LIGHT_SOFT_CAP_THRESHOLD`).
- Below threshold: behavior is unchanged or the label still reads as a single rate; do not introduce new visual chrome below threshold.
- Above threshold: the surfaces must either (a) relabel to "Effective Light/sec" with a "raw X.XX/sec" subtitle, or (b) hide the soft-cap differentiation entirely below threshold and surface a two-row split above threshold. Pick one; apply consistently across both top-bar and Greenhouse panel.
- The displayed effective number must equal `getRates(game).biomassPerSecond` (which `src/sim/production.ts:99` already returns as effective). The raw number must equal the pre-soft-cap rate exposed via the existing `lightSoftCap.rawPerSecond` view.
- No new save payload. No new sim formulas. Labels and presentation only.

### B3F.2 Storage-wall Reached Indicator

- The Workshop B3 ledger at `src/ui/CommandConsole.tsx:976-1015` gains a storage-wall reached indicator when `lightSoftCap.rawAmount >= LIGHT_SOFT_STORAGE_LIMIT` (500m).
- Indicator copy: "Raw Light at storage wall - only prestige unlocks further growth." Exact wording is flexible; the indicator must name the storage wall and point at prestige as the escape. Must not name a new prestige action; the existing prestige loop is the escape valve.
- Indicator is hidden below the wall and shown only when raw Light has clamped to `LIGHT_SOFT_STORAGE_LIMIT`.
- The `Time-to-next-prestige: deferred` row stays as-is; no behavior change to that placeholder.
- No new prestige action. No new ResourceId. No new save payload.

### B3F.3 Memory Primer / Upgrade Comparison Labels

- `src/ui/PrestigePanel.tsx:130` (`remembered_rows`) and `:149` (`skylight_seed_cache`) labels must make effective-rate semantics explicit when the soft-cap is active. Acceptable forms: prefix with "Effective", suffix with "(effective)", or relabel to "Effective Light/sec". Comparisons remain pre vs post; no formula change.
- The Glowhouse upgrade preview text at `src/sim/production.ts:137-138` (`+${level} biomass/sec` / `+${level + 1} biomass/sec`) is the same silent-effective drift; relabel so the displayed gain is identified as effective when relevant. Below-threshold display may stay as-is if `lightSoftCap.status === "below-threshold"`.
- The upgrade description at `src/content/upgrades.ts:15` (`better_grow_lights` - "Adds 1 biomass/sec.") is descriptive copy and may stay as-is or be relabeled; relabel only if doing so is one-touch and does not require new content-pipeline work.
- Comparison math is honest today (pre and post both effective). The fix is label clarity, not math correctness.

### B3F.4 Proof

- Targeted unit / component tests cover: Greenhouse and top-bar above-threshold split rendering, Greenhouse and top-bar below-threshold single-rate rendering, Workshop ledger storage-wall indicator presence at 500m and absence at 480m, PrestigePanel `remembered_rows` and `skylight_seed_cache` labels above and below threshold, and Glowhouse upgrade preview label above and below threshold.
- `npm.cmd run test` passes.
- `npm.cmd run build` passes.
- `npm.cmd run balance:sim` passes (no balance regression expected; this is presentation only).
- Browser proof: open `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge`, verify (a) Greenhouse panel shows effective/raw split or chosen relabel at fixture 52.4m, (b) storage-wall indicator renders after forcing `biomass` to 500m via React fiber dispatch per the B3 review method, (c) PrestigePanel Memory Primer rows read as "Effective" or "(effective)" once raw is above 50m, (d) no console errors.
- `git diff --check` is clean.

## In Scope

- Label / presentation changes to four surfaces: top-bar Growth metric, Greenhouse panel Production metric, Workshop B3 ledger storage-wall row, PrestigePanel Memory Primer `remembered_rows` / `skylight_seed_cache` comparison labels, and Glowhouse upgrade preview label.
- Targeted tests proving each surface renders correctly above and below threshold and at the storage wall.
- Browser proof at the same `?commandConsole=1&qaState=interlock-soft-cap-bridge` fixture the curve review used.

## Out of Scope

- B4 mechanics. B4 scope stays closed.
- New hero art for Gearwell, The Works, or any tier. Hero art remains gated until this slice ships.
- New `Charge` or `Lore` ResourceIds.
- BigNumber / Decimal migration.
- New prestige action. The existing prestige loop is the escape valve. The `Time-to-next-prestige: deferred` placeholder stays.
- Broad formatter rewrites beyond the five named surfaces.
- Legacy HUB cleanup (Risk #4 from `B3_CURVE_REVIEW_2026_05_19.md`) unless strictly required to make one of the three fixes consistent. The legacy `?` HUB is not the B3 playtest gate surface; defer to a future legacy-HUB deprecation slice.
- Below-threshold soft-cap section visibility (Risk #5). The `LIGHT SOFT-CAP BRIDGE` region rendering at `0% soft-cap` is acceptable; do not hide or restyle it in this slice.
- Save schema changes. No v27 bump. If anything in this slice requires a schema change, stop and amend the spec.
- Visual reactivity binding rework, Phaser changes, or audio activation.

## Stop Rules

- Stop if any required fix forces a save schema bump. The fixes are presentation; if a schema change is needed, stop and amend.
- Stop if any required fix forces a new ResourceId.
- Stop if the storage-wall indicator copy starts naming a specific prestige action ("Prestige now," "Ceremony," etc.). The existing prestige loop is the escape valve, not a new action.
- Stop if the relabel pattern picked for B3F.1 cannot be applied consistently to both the top-bar Growth metric and the Greenhouse panel. Consistency is load-bearing.
- Stop if `npm.cmd run balance:sim` regresses; this slice is presentation-only and must not move balance numbers.
- Stop if the slice grows to touch more than five distinct UI/text surfaces. Out-of-scope creep is the main risk.
- Stop if hero art, B4 mechanics, BigNumber, or Charge/Lore appear in the diff.

## Implementation Notes

Implementation result:

- B3F.1 shipped: the Greenhouse summary and exported top ResourceStrip metric relabel soft-capped production as `Effective Light/sec` and show a raw-rate hint only while the Light soft-cap is active.
- B3F.2 shipped: the Workshop Light soft-cap bridge ledger shows `Storage wall` plus `Raw Light at storage wall - only prestige unlocks further growth.` only when raw Light reaches `LIGHT_SOFT_STORAGE_LIMIT`.
- B3F.3 shipped: Memory Primer Light comparisons switch to `Visible value: effective Light ...` when either side of the comparison is soft-capped, and Glowhouse upgrade previews relabel current/next values as effective Light above the threshold.
- Dev QA fixtures added only for proof surfaces: `b3-followup-greenhouse-softcap`, `b3-followup-memory-primer-softcap`, and `interlock-soft-cap-wall`.
- No save schema bump, new ResourceIds, new prestige action, art commissioning, B4 mechanics, Charge/Lore, or BigNumber work.

Verification completed 2026-05-19:

- `npm.cmd run test -- src/App.test.tsx src/sim/production.test.ts src/ui/CommandConsole.test.tsx src/ui/PrestigePanel.test.ts`
- `npm.cmd run test -- src/App.test.tsx src/sim/production.test.ts src/ui/CommandConsole.test.tsx src/ui/PrestigePanel.test.ts src/ui/qaState.test.ts`
- `npm.cmd run test` - 96 files / 687 tests passed.
- `npm.cmd run build` - passed.
- `npm.cmd run balance:sim` - passed; first Major Expedition and Watershed windows still PASS.
- In-app browser proof passed with zero console errors on `?qaState=b3-followup-greenhouse-softcap`, `?commandConsole=1&qaState=interlock-soft-cap-bridge`, `?commandConsole=1&qaState=interlock-soft-cap-wall`, and `?qaState=b3-followup-memory-primer-softcap`.

Required files likely touched:

- `src/App.tsx` - lines `2170` (top-bar "Growth" metric) and `3056-3066` (Greenhouse panel summary). Both currently render `formatRate(rates.biomassPerSecond, 1)` with no soft-cap-aware label. Consume `lightSoftCap.rawPerSecond` from the existing view (already derived in the command-console path; lift the same derivation into the legacy / non-console App if needed).
- `src/ui/CommandConsole.tsx` - lines `976-1015`. Add a new `<div>` row inside the `<dl className="command-gearwell-math">` that renders only when `lightSoftCap.rawAmount >= LIGHT_SOFT_STORAGE_LIMIT`. Pull the constant from `src/sim/lightSoftCap.ts`.
- `src/ui/PrestigePanel.tsx` - lines `130` and `149`. Relabel the `remembered_rows` and `skylight_seed_cache` Visible-value strings to flag effective-rate semantics. `getRates(game).biomassPerSecond` is already effective per `src/sim/production.ts:99`; the math is fine.
- `src/sim/production.ts` - lines `137-138`. The Glowhouse upgrade preview composes `+${level} biomass/sec` / `+${level + 1} biomass/sec`. Relabel to flag effective-rate semantics, or thread a soft-cap-active flag through and switch label conditionally.
- `src/content/upgrades.ts` - line `15`. Optional relabel of the `better_grow_lights` description if one-touch.

Constants to read but not modify:

- `LIGHT_SOFT_CAP_THRESHOLD` (`50_000_000`) and `LIGHT_SOFT_STORAGE_LIMIT` (`500_000_000`) from `src/sim/lightSoftCap.ts:1-2`.
- `lightSoftCap.status` from `getLightSoftCapView` to gate above/below-threshold label switches.

Tests likely added or extended:

- `src/App.test.tsx` - rendering tests for top-bar Growth and Greenhouse Production metric above and below threshold.
- `src/ui/CommandConsole.test.tsx` - already covers B3 ledger row presence; add a case asserting the storage-wall indicator is present at raw == `LIGHT_SOFT_STORAGE_LIMIT` and absent at raw == `LIGHT_SOFT_STORAGE_LIMIT - 1`.
- New or extended PrestigePanel test asserting Memory Primer `remembered_rows` and `skylight_seed_cache` labels above and below threshold.

Verification ladder (mirrors `SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md` B3.7):

- Targeted tests for the five surfaces.
- `npm.cmd run test`.
- `npm.cmd run build`.
- `npm.cmd run balance:sim`.
- Browser proof at `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge`. Use the React fiber dispatch hook documented in `reference_react_fiber_state_injection_for_qa.md` to force `biomass` to 52.4m (label above-threshold proof), 200m (mid-curve, top-bar + Greenhouse + Memory Primer proof), and 500m (storage-wall indicator proof).
- `git diff --check`.

Save schema: no impact expected. This is presentation only. If a schema change becomes necessary, stop per Stop Rules and amend the spec.

Hero art: stays gated until this slice ships. Do not commission Gearwell hero or any new raster work in this slice.
