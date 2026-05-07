> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.11.1 — Signal Lantern Causeway

## Design intent

Slice 0.11.1 is the first content-density sub-slice: one optional route enters the simulator end to end and ships with its deterministic village reaction at the same time. Signal Lantern Causeway proves the repeatable Phase 1 pattern without adding a resource, panel, project, primer, archive record, condition, upgrade tier, or balance retune.

## Route table

| id | name | unlock | duration | cost | guaranteed rewards | first-clear rewards | balance intent |
|---|---|---|---:|---|---|---|---|
| signal_lantern_causeway | Signal Lantern Causeway | Discover Old Arcology Door | 620,000 ms | 12 supplies | 84 scrap, 6 route data, 1 blueprint | 4 route data, 1 blueprint | Optional late route; not part of first Major Expedition script. |

## Visual reaction

| route order | visual key | asset id | manifest path | fallback | anchor |
|---:|---|---|---|---|---|
| 6 | route06 | route_marker_r06_signal_lantern_pin | new | vector_marker | 594,456 |

## Balance guardrails

First Major Expedition remains inside the 75-105 minute design window, first Watershed remains inside the 3-20 hour long-tail window, and the representative first-run balance simulation does not dispatch Signal Lantern Causeway before first Major Expedition eligibility. The route is unlocked by Old Arcology Door discovery but is not added to objective or simulator priority lists.

## Save behavior

No save version bump is required. `normalizeRouteId` accepts `signal_lantern_causeway`, while route-completion records continue to normalize through `createEmptyRouteCompletions`, which derives the current route keys from `ROUTE_ORDER`. Old saves missing the new completion key load with zero current-run and lifetime completions for Signal Lantern Causeway.

## Deferrals to 0.11.2+

- Remaining three routes.
- Four village projects.
- Five Memory Primers or equivalent carryover choices.
- Four Signal Archive records.
- Three Rainline Conditions.
- One or two upgrade tiers only if they fit existing systems.
- Final Signal Lantern Causeway route marker art.

## Open questions / notes

- A `docs/SLICE_0_10_5_PROMPT*` equivalent was not present in repo during implementation.
- No exact `signal_lantern_causeway`, `signal_lantern`, or `causeway` route marker PNG was found under `visuals/generated/`; the manifest uses `path: "new"` and `fallback: "vector_marker"`.
- `src/sim/core.test.ts` required a tiny adjacent update because it exhaustively asserts route completion shape and first-clear intel for every `RouteId`.
