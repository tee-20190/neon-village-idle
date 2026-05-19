# B3 Soft-Cap Bridge — Curve / Legibility Review Packet — 2026-05-19

**Status: PASS WITH FOLLOW-UP 2026-05-19 — user-surrogate verdict (Claude Code, browser-preview probe). B3 cleared for the next gate; a focused legibility cleanup slice is required before B4 scope. Hero art still gated.**

Commits under review:
- `46e6fc4` — Record interlock proof pass and approve B3
- `86e0ac6` — Implement B3 soft-cap bridge proof

This packet stages the B3 curve/legibility review. It does not commission hero art, approve Charge/Lore, authorize BigNumber migration, or open B4 scope. Those remain gated.

## Review Method

Booted `http://127.0.0.1:5173/?commandConsole=1&qaState=interlock-soft-cap-bridge` at desktop-1280×720 via Vite dev preview. Used the React fiber dispatch hook to force raw `biomass` to 25m, 50m, 50.00001m, 52.4m (fixture default), 200m, 480m, and 999m (clamped to 500m storage limit). Captured browser snapshots, inspected the top-bar resource chip and the Workshop B3 ledger at each step. Also opened the Greenhouse panel at 200m to audit the secondary-surface ambiguity Codex flagged in commit 86e0ac6.

## Review Question 1 — Does the raw/effective/penalty story read at instant glance, or is it a math chore?

Evidence (DOM text captured at each level):

| Raw Light | Effective | Penalty | Raw/sec | Effective/sec |
|---|---|---|---|---|
| `25m` | `25m` | `0% soft-cap` | `5.45/sec` | `5.45/sec` |
| `50m` | `50m` | `0% soft-cap` | `5.45/sec` | `5.45/sec` |
| `50m + ε` | `50m` (rounded) | `0% soft-cap` (rounded) | `5.45/sec` | `5.45/sec` |
| `52.4m` (fixture) | `50.9m` | `-3% soft-cap` | `5.45/sec` | `5.29/sec` |
| `200m` | `106m` | `-47% soft-cap` | `5.45/sec` | `2.9/sec` |
| `480m` | `211m` | `-56% soft-cap` | `5.45/sec` | `2.4/sec` |
| `999m → clamped 500m` | `219m` | `-56% soft-cap` | `5.45/sec` | `2.38/sec` |

Math sanity: every cell matches `effective = 50m + (raw − 50m) × 0.375` and `penalty = 1 − effective/raw`. No discontinuity at the threshold. The 50m + ε case shows 0%-rounded penalty, confirming no immediate dead zone above the old cap territory (B3.5 stop-rule satisfied at runtime, not just in unit tests).

Reviewer verdict:

`PASS. The penalty number is the load-bearing legibility surface. At -3% it reads as a gentle "system has engaged"; at -47% it forces a planning thought ("half my Light/sec is gone — prestige or optimize?"); at -56% it reads as an asymptotic ceiling. The story compresses without being a chore. The penalty percent + the visible raw vs effective rate split is enough to plan without needing a tooltip. Workshop rig magnitude readout already differentiates (e.g. "2.9/sec ... x1.09 raw 5.45/sec") which doubles the legibility for engaged players.`

## Review Question 2 — Is `Time-to-next-prestige: deferred` acceptable, or does it make the system feel unfinished?

Evidence:
- At every probe value (25m, 50m, 200m, 480m, storage-wall 500m) the ledger row reads `Time-to-next-prestige  deferred`.
- The B3 spec at §B3.4 deliberately defers this until human review verdict amends the spec.

Reviewer verdict:

`PASS WITH FOLLOW-UP. Acceptable at 25m–480m where the player is still on the diminishing-returns curve and the penalty number carries the planning signal. At the 500m storage wall, "deferred" reads as a gap, not a placeholder — the player sees that raw stopped growing but the UI does not say "you've hit the storage limit; prestige to continue." This is acceptable for the B3 gate because the spec explicitly defers the escape valve, but a wall-reached indicator should land in the follow-up cleanup slice, not in B4. See Outstanding Risks #2.`

## Review Question 3 — Do secondary surfaces drift from the B3 panel by silently showing effective rate without saying so?

Evidence (Greenhouse panel opened at 200m raw biomass):
- `Biomass 200m at 2.9/sec.` — the rate (2.9/sec) is effective; the label says only "biomass."
- `Cost 25 biomass | Next +1 biomass/sec` — Glowhouse upgrade preview. Comparison is honest (pre and post both effective), but the label does not flag that the gain is effective gain, not raw.
- The Greenhouse panel does NOT show the soft-cap context. A player who spends most of their time in Greenhouse sees "200m at 2.9/sec" and may wonder why production feels throttled without realizing the soft-cap is taking 47%.

Evidence (top-bar resource chip in command-console layout):
- DOM className is `command-resource-chip` with no `capped` modifier across all probe values 25m → 500m. No "Village capacity reached" hint surfaced.
- The `isResourceAtCap` legacy-HUB risk Codex flagged at `src/sim/finiteCap.ts:78` is NOT visible in the command-console gate. It is bounded to the legacy `NEON_VILLAGE_LEGACY_HUB` rendering path, which is not the B3 playtest gate surface.

Reviewer verdict:

`PASS WITH FOLLOW-UP. The Workshop B3 ledger is the canonical proof surface and reads cleanly. Top-bar coherence is preserved in command-console. But the Greenhouse panel — where players spend Light — labels effective rate as plain "biomass/sec" and does not surface the soft-cap context. This is a real legibility cost for non-Workshop time, not a correctness bug. Memory Primer comparison labels in src/ui/PrestigePanel.tsx:130 and :149 carry the same silent-effective drift. Acceptable for the B3 gate (the proof surface is honest); required cleanup before any rate-comparison-heavy slice.`

## Outstanding Risks (Follow-up Cleanup Slice — NOT B4 scope)

1. **Greenhouse rate label disambiguation.** `src/App.tsx:2170` ("Growth" metric) and the Greenhouse panel summary at App.tsx:3056-3066 both surface `formatRate(rates.biomassPerSecond, 1)` — which is now the effective rate — labeled only as "Growth" or "biomass/sec." Either rename to "Effective Light/sec" with a "(raw X.XX/sec)" subtitle when the soft-cap is active, or hide the soft-cap differentiation entirely below threshold and surface a two-row split above threshold. Tiny code change, large legibility win.
2. **Storage-wall reached indicator.** At raw == `LIGHT_SOFT_STORAGE_LIMIT` (500m), the ledger should add a "Raw Light at storage wall — only prestige unlocks further growth" line. Currently the player sees the same `-56% soft-cap` value they saw at 480m with no inflection signal. The "Time-to-next-prestige: deferred" placeholder doubles as a non-answer at the wall.
3. **Memory Primer + Glowhouse upgrade comparison labels.** `src/ui/PrestigePanel.tsx:130, :149` and `src/App.tsx` Glowhouse "Next +1 biomass/sec" both label effective rate gains as plain "biomass/sec." Comparisons are mathematically honest; relabel for clarity. One-touch fix per surface.
4. **Legacy HUB `isResourceAtCap` for biomass.** `src/sim/finiteCap.ts:71-79` still reads `RESOURCE_HARD_CAPS[resource]` (50m for biomass), so the legacy `?` (non-command-console) HUB will show "capped" at 50m even though raw stretches to 500m. The B3 gate is command-console so this does NOT block; resolve as part of the eventual legacy-HUB deprecation, not as B3 follow-up unless the legacy HUB is being retained.
5. **Soft-cap section visibility below threshold.** The `LIGHT SOFT-CAP BRIDGE` region renders at 25m (showing `0% soft-cap`). Minor visual-noise nit; consider hiding the section until raw > threshold or marking it "inactive" pre-cap. Not a blocker.

## Magnitude Probe Ladder (runtime-observed)

| Probe | Raw set | Raw shown | Effective shown | Penalty shown | Effective/sec shown |
|---|---:|---:|---:|---:|---:|
| Below half | `25_000_000` | `25m` | `25m` | `0% soft-cap` | `5.45/sec` |
| At threshold | `50_000_000` | `50m` | `50m` | `0% soft-cap` | `5.45/sec` |
| Threshold + ε | `50_000_001` | `50m` (rounded) | `50m` | `0% soft-cap` | `5.45/sec` |
| Fixture (spec example) | `52_400_000` | `52.4m` | `50.9m` | `-3% soft-cap` | `5.29/sec` |
| Mid-curve | `200_000_000` | `200m` | `106m` | `-47% soft-cap` | `2.9/sec` |
| Near wall | `480_000_000` | `480m` | `211m` | `-56% soft-cap` | `2.4/sec` |
| Over-storage (clamped) | `999_999_999 → 500_000_000` | `500m` | `219m` | `-56% soft-cap` | `2.38/sec` |

All math: `effective = 50m + (raw − 50m) × 0.375`; storage clamp at 500m via `RESOURCE_STORAGE_LIMITS.biomass = LIGHT_SOFT_STORAGE_LIMIT`. Verified against `src/sim/lightSoftCap.ts:1-78` constants and runtime DOM text.

## Verdict Slots

### PASS

Reviewer note:

`________________________________________`

Follow-up action:

`________________________________________`

### PASS WITH FOLLOW-UP

Reviewer note:

`Curve math is correct across the probe ladder; ledger reads cleanly at desktop-1280; penalty number does the planning work without becoming a chore; no immediate dead zone above the 50m threshold; storage clamp at 500m functions but lacks an inflection signal. Three secondary-surface ambiguities (Greenhouse rate label, storage-wall indicator, Memory Primer comparison labels) are real legibility costs for non-Workshop time. Approving as the curve/legibility gate result; a focused cleanup slice must land before B4 scope.`

Follow-up action: author `docs/slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md` covering Risks #1, #2, #3 (skip #4 unless legacy HUB is being retained; skip #5 unless visual-noise feedback persists). Do NOT bundle with B4. Hero art remains gated until the cleanup slice ships.

### HOLD

Reviewer note:

`________________________________________`

Follow-up action: enumerate required fixes here before any further B3+ work:

`________________________________________`

### FAIL — rescope

Reviewer note:

`________________________________________`

Follow-up action: rescope back to finite-cap or Path A before any B4 mechanics, hero art, or BigNumber.

## Test Inventory (already passed in Codex's local run)

- `src/sim/lightSoftCap.test.ts:1-87` — raw=effective below threshold, raw/effective/penalty above threshold, effective rate scaling, deferred prestige placeholder, dead-zone-avoidance.
- `src/sim/finiteCap.test.ts` — non-biomass hard caps unchanged; biomass clamps to 500m soft-storage.
- `src/sim/saveLoad.test.ts:113` — v24 → v25 → v26 forward migration preserves the pre-Steam resource set and the soft-cap state derives without new payload.
- `src/sim/production.ts` — effective rate drives sim growth (not display-only).
- `src/ui/CommandConsole.test.tsx` — B3 ledger row presence + glance gauge format.

Codex's headline run: 96 files, 677 tests passed; `npm.cmd run build` passed; `npm.cmd run balance:sim` passed; `npm.cmd run screenshots:interlock` produced 36 captures with `browserIssueCount: 0`. This review did not re-run those; it ran the runtime curve probe instead.

## Probe Inventory (this review)

Runtime DOM-text captures, performed via Vite dev server at `?commandConsole=1&qaState=interlock-soft-cap-bridge`, viewport 1280×720, biomass forced via React fiber dispatch:
- 25m baseline (below-threshold pre-curve)
- 50m at threshold (no penalty)
- 50m + ε just above threshold (no immediate dead zone)
- 52.4m fixture (spec example match)
- 200m mid-curve (-47% penalty visible)
- 480m near storage wall (-56% penalty visible)
- 999m forced — clamped to 500m storage-wall display

DOM evidence captured per probe in this packet's tables. No persistent screenshots were saved to `test-results/` because this is a curve/legibility review, not a screenshot proof; Codex's existing `interlock-07-soft-cap-bridge.png` desktop + mobile captures remain the canonical visual proof.

## Scope Stays Closed Per This Verdict

- NO BigNumber / Decimal migration.
- NO Charge or Lore ResourceIds.
- NO new prestige action; the existing prestige loop remains the escape valve.
- NO hero art commissioned for Gearwell or any other tier.
- NO B4 scope opening (deep challenges, automation scripting, optimizer equipment slots beyond the existing one).
- NO removal of the "Time-to-next-prestige: deferred" placeholder until the cleanup slice records a follow-up amendment.
