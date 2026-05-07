> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.11.2 - Tune Causeway Wind Chimes

## Design intent

Slice 0.11.2 is the first content-density project sub-slice: one optional village project chains from the 0.11.1 Signal Lantern Causeway route, applies a bounded sim effect, and ships with a deterministic village reaction at the same time.

## Project table

| id | name | unlock | cost | effect | balance intent |
|---|---|---|---|---|---|
| tune-causeway-wind-chimes | Tune Causeway Wind Chimes | Clear Signal Lantern Causeway once | 110 scrap, 14 route data | Expedition route data rewards are multiplied by 1.05 and rounded down per reward grant | Optional route-density payoff; not part of first Major Expedition or first Watershed requirements. |

## Visual reaction

| visual key | asset id | manifest path | fallback | anchor | justification |
|---|---|---|---|---|---|
| causewayChimes | building_overlay_causeway_wind_chimes | new | tint_only | 526,382 | Anchored between the Lantern Gate overlay at 480,326/390 and the route-pin row at y=456, slightly east toward the Signal Lantern Causeway pin at 594,456. |

## Effect wiring

The project effect is defined in `src/sim/projects.ts:92` as `getProjectAdjustedRouteRewardAmount`, using the 1.05 multiplier at `src/sim/projects.ts:101`. The single route-completion accrual hook is `finishExpedition` in `src/sim/expeditions.ts`, where guaranteed rewards call that helper at `src/sim/expeditions.ts:182` and chance rewards call it at `src/sim/expeditions.ts:196` before `addReward`.

## Balance guardrails

The 0.11.2 validation suite asserts first Major Expedition eligibility remains inside the 75-105 minute window, first Watershed remains inside the 3-20 hour window, and `finiteCapReport.anyResourceHitCap` stays false.

## Save behavior

No save version bump is required. `normalizeVillageProjectId` accepts `tune-causeway-wind-chimes`, while the saved authoritative project state remains `villageProjects.completedProjectIds`. Old saves missing the new id load with the project incomplete and preserve existing route completion state.

## Deferrals to 0.11.3+

- Remaining three routes.
- Remaining three village projects.
- Five Memory Primers or equivalent carryover choices.
- Four Signal Archive records.
- Three Rainline Conditions.
- One or two upgrade tiers only if they fit existing systems.
- Final Causeway Wind Chimes overlay art.

## Open questions / notes

- A `docs/SLICE_0_10_5_PROMPT*` equivalent was not present in repo during implementation.
- No exact `wind_chime`, `causeway_chime`, or `signal_chime` overlay asset was found under `visuals/generated/`; the manifest uses `path: "new"` and `fallback: "tint_only"`.
- The route-data accrual hook lives in `src/sim/expeditions.ts`, not `src/sim/projects.ts`, so the project helper is defined in `projects.ts` and called from `finishExpedition`.
