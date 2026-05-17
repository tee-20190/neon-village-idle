# Finite-cap ceiling - Slice 0.9

## Path B reopen 2026-05-17

This workstream is no longer the global future number-scale law. It remains the truthful description of the current shipped sim and the tests protecting the existing resource table. The user explicitly reopened NGU-depth scope in [`../CREATIVE_DIRECTION_2026_05_17.md`](../CREATIVE_DIRECTION_2026_05_17.md): BigNumber-scale progression, a soft-cap bridge, or another higher-ceiling architecture must now be investigated before claiming veteran-NGU depth.

Until a new slice changes the implementation, code still uses ordinary JavaScript numbers and these caps remain current-runtime guardrails. Do not delete cap tests; rebaseline them only in a slice that names the save/version impact.

## Hybrid pivot 2026-05-07

Workstream extended to cover Drops + Companions modifier caps. BigNumber was still rejected for that shipped hybrid arc, but Path B reopens it above. See [`../HYBRID_ROADMAP_2026_05_07.md`](../HYBRID_ROADMAP_2026_05_07.md).

## Current shipped decision

Phase 1 uses finite numeric caps for every resource. The BigNumber fork is rejected for this slice because Rainline Commons is aimed at a cozy idle lane where readable stores, expedition readiness, village capacity, and memory preservation matter more than endless suffix escalation. These caps are both implementation guardrails and design identity constraints: Steam Early Access should stay legible with normal JavaScript numbers.

## Cap table

| Resource | Cap | Unit label | Expected EA peak | Headroom multiplier | Notes |
| --- | ---: | --- | ---: | ---: | --- |
| biomass | 50,000,000 | biomass | 10,857,692 | 4.6x | Highest-throughput local store; 24h proof stays below one quarter of cap. |
| parts | 1,000 | parts | 24 | 41.7x | Transient crafted resource; low peak is expected because route prep spends it immediately. |
| supplies | 500 | supplies | 10 | 50.0x | Transient dispatch resource; low peak reflects immediate Lantern Gate consumption. |
| scrap | 1,500,000 | scrap | 341,277 | 4.4x | Recovered material grows after repeated Watershed cycles but remains readable. |
| routeData | 80,000 | route data | 17,883 | 4.5x | Readiness material consumed by archive and departure paths. |
| blueprints | 10,000 | blueprints | 2,045 | 4.9x | Rare progression find; cap gives EA headroom without billion-scale display. |
| routeMemory | 80,000 | route memory | 19,744 | 4.1x | Permanent memory resource is the tightest cap by design and still clears the 4x rule. |

## Why these caps

The caps keep resource readouts readable, save payloads serializable as ordinary numbers, and simulator peaks at least 4x below the ceiling. High-throughput resources land near 20-25% of cap because the hard 4x headroom rule conflicts with a 30-60% target; rare and transient resources sit lower because they are either spent immediately or intentionally scarce. This is not final balance certainty, only a bounded EA ceiling with a future escape hatch.

## Invalid values

Negative values, NaN, infinity, and malformed numeric fields normalize to 0. Missing fields use the existing save default when applicable. Values above cap clamp to the cap. Save load does not panic or show player-facing failure copy solely because a legacy resource exceeded the cap; a compact dev-only diagnostic would be acceptable if needed later.

## Approach-to-cap behavior

The UI shows a small resource-readout hint when a resource is exactly at village capacity. Production does not overflow, values clamp at cap, and this slice adds no soft slowdown, cap-driven throttle, storage mechanic, warning modal, progress bar, or new panel.

## Simulator proof

Latest V25 dirty-tree proof, 2026-05-15: finite caps have 79% worst headroom, highest peak is routeMemory at 21% of cap (16.5k), and cap hits are none. The route-memory compounding constant is now `ROUTE_MEMORY_BONUS_PER_MEMORY = 0.005`; the previous 0.05 value caused the 24-hour simulator to saturate biomass, scrap, routeData, and routeMemory after repeated Major Expeditions.

## Superseded escape hatch

Earlier wording pushed BigNumber reconsideration to post-EA. That is superseded. BigNumber or a higher-ceiling alternative is now a pre-EA Path B investigation, because the project chose to back its NGU-depth promise rather than downgrade it.

## Hybrid families — modifier caps (added 2026-05-07)

Drops and Companions modifier caps are part of the same finite-cap discipline. Aggregate ceiling stays inside the readable range; simulator assertions enforce.

### Expedition Drops (slice 0.14 → 0.17)

| Cap | Value | Notes |
| --- | ---: | --- |
| Per-item primary modifier | +8% | Hard cap at roll time. |
| Channel cap (sum of all item modifiers on one channel) | +20% | Computed across active 3 slots (Lens, Kit, Charm). |
| Set bonus per completed set | +6% | One per fully-equipped set. |
| Total active set-bonus cap | +12% | Sum across all completed sets currently active. |

### Companion Collection (slice 0.18 → 0.21)

| Cap | Value | Notes |
| --- | ---: | --- |
| Per-companion passive | +3% | Each of 3 displayed slots. |
| Active-display total | +9% | Sum across the 3 displayed slots. |
| Codex completion permanent bonus | +8% | Across all completion tiers (25% / 50% / 75% / 100%). |

### Aggregate ceiling

Stacked at EA-ship roster completion (48 drops / 30 companions), the theoretical maximum total active modifier is **~+49%**. Realistic mid-game stack is well below. This is comfortably inside finite-cap discipline — no resource cap from the table above is threatened by a +49% throughput modifier across reasonable EA playtimes.

### Simulator assertions (slice 0.14 + 0.18)

The balance simulator gains assertions in the Drops + Companions slices verifying:

1. No single channel ever exceeds its +20% cap, even with full-set + best-roll stacks.
2. Aggregate active modifier never exceeds the +49% theoretical ceiling.
3. Resource peaks under sustained max-modifier stacks remain under the existing per-resource cap-table headroom (4x rule preserved).
4. Roll-seed determinism: same seed reproduces same drop sequence (regression guard for save migration v20).
5. Bond progress per real-time window stays inside the cap (anti-AFK exploit guard, slice 0.18).
