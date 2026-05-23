# Route Return Visual Pass - 2026-05-22

## Salvage Update

A later Gearwell salvage pass promoted a text-safe crop derivative from the same
Gemini reference:
`visuals/generated/runtime/gearwell_route_return_backplate_1280.webp`. The
direct square source remains rejected for direct mount because the manifest
paper contains generated scribble text. The derivative is mounted only as a
Stage backplate behind the existing route-return flash, handoff, stamp, reward
bundle, and route-memory grammar.

## Verdict

Route return now reads as a physical Stage event in the existing React/SVG
Gearwell grammar.

The reviewed Gemini route-return image remains reference material only. It is a
square opaque PNG with generated scribble text, so mounting it would weaken the
living Stage surface and add a new crop/asset-risk path. This pass instead
keeps the runtime route return as derived SVG/CSS: shaft flash, manifest/stamp
card, reward handoff rail with bundles, highlighted persistent route-memory
mark, and reduced-motion-safe still visibility.

## Reference Inputs

- Gemini review: `docs/research/GEMINI_3_5_FLASH_VISUAL_ASSET_REVIEW_2026_05_22.md`
- Contact sheet: `test-results/visual-asset-review/gemini_3_5_flash_collab_2026_05_22/contact_sheet_all_4x8.jpg`
- Tiny contact sheet: `test-results/visual-asset-review/gemini_3_5_flash_collab_2026_05_22/contact_sheet_tiny_128.jpg`
- Reference image used for direction only: `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_route_return_postcard_reference.png`

## Implementation Notes

- `src/reimagined/stageVisualModel.ts` now derives route-return handoff items,
  first-clear/completion status, and the newest route-memory mark index from
  `lastRouteReturn`.
- `src/reimagined/components/Stage.tsx` renders the event through SVG layers:
  route spine flash, handoff rail, physical reward bundle/tokens, manifest card,
  and route-memory tabs.
- `src/reimagined/style.css` gives the route-return phase its own amber/mint
  posture and animation hooks while existing reduced-motion rules leave all
  SVG elements visible as a still state.
- No Phaser surface, generated text, sim rule, resource, or backend was added.
- The later salvage pass exported
  `visuals/generated/runtime/gearwell_route_return_backplate_1280.webp` from a
  crop that removes the generated-text manifest paper.

## Visual Evidence

- Latest route-return desktop capture:
  `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-route-returned.png`
- Latest route-return mobile capture:
  `test-results/visual-qa/reimagined-latest/screenshots/mobile__combined-route-returned.png`
- Latest reduced-motion capture:
  `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-reduced-motion.png`
- Latest visual QA summary:
  `test-results/visual-qa/reimagined-latest/summary.md`

Manual screenshot inspection caught and fixed two layout issues the harness did
not flag: the return card originally crowded the Crank hotspot on desktop, then
still overlapped it on mobile. The final placement moves the event into the
upper route-spine band.

## Proof

- `npm.cmd run test -- src/reimagined/stageVisualModel.test.ts --run`: passed,
  1 file / 4 tests.
- `npm.cmd run test -- src/reimagined --run`: passed, 3 files / 43 tests.
- `npm.cmd run build`: passed.
- `npm.cmd run visual:qa:reimagined`: passed, 50 captures, 0 errors, 0 warnings,
  0 console errors, 0 page errors.
- Browser smoke at `http://127.0.0.1:5173/`: passed for `fresh`,
  `route-active`, `route-returned`, `ascension-ready`, `post-ascension`, and
  reduced-motion route-return still state. The route-return state exposed
  `route-return-stamp`, `route-return-handoff`, `route-return-flash`, and one
  new memory mark; reduced-motion smoke had 0 animated Stage SVG elements.
- `git diff --check`: passed.

## Remaining Risks

- The manifest card is intentionally compact on mobile. It clears the Crank
  control and reads as a physical event, but human playtest should decide
  whether the mini card should become a larger panel-side celebration instead.
- This is proof art, not final route postcard art. A future raster should be a
  newly generated, text-safe, landscape derivative mounted behind the existing
  handoff, not a replacement for the Stage grammar.
- The event is instantaneous once `lastRouteReturn` exists. A fuller timed
  ceremony remains deferred until after first-cycle playtest feedback.
