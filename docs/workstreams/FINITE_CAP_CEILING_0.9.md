# Finite-cap ceiling - Slice 0.9

## Decision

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

Finite caps: worst headroom 75%; highest peak routeMemory at 25% of cap; cap hits none.

## Post-EA escape hatch

If actual post-EA player behavior proves that endless escalation is core to the product, BigNumber can be revisited as a later fork. Slice 0.9 intentionally avoids arbitrary precision so Phase 1 can ship with readable resources, calmer saves, and strategically legible progression.
