# Desktop Hit-Testing Addon — Acceptance Gauntlet

Acceptance contract for slice 0.12 (per-region click-through native node addon). Lifted from `docs/research/DESKTOP_HITTEST_RESEARCH_2026_05.md`. Every must-pass check is required before the gate is considered cleared. Must-characterize checks are empirical and their results must be recorded in this doc when run.

The current region generation must be logged on every region-apply, in every check.

## Must-pass

1. **Per-pixel click-through baseline.** A frameless transparent bottom-strip window receives clicks on opaque pixels and passes clicks through on transparent pixels, with no whole-window fallback except when explicitly disabled for debugging.
2. **Replace-protocol throughput.** Repeated region replaces under content reflow stay within the `<16ms` end-to-end product budget for a 1920×150 strip, and stale generations are ignored.
3. **Windows DPI changes.** On Windows, the current region re-applies correctly when the window moves between monitors with different DPI or when monitor DPI changes (`WM_DPICHANGED`).
4. **Display topology changes.** On Windows and macOS, the current region re-applies after Electron `display-added`, `display-removed`, and `display-metrics-changed` events, including primary-display changes.
5. **Power transitions.** On Windows and macOS, the controller survives `powerMonitor` `suspend` and `resume` without requiring a renderer reload.
6. **macOS pointer-boundary correctness.** The region-aware ignore-toggle backend correctly flips between interactive and pass-through states when the pointer crosses the region boundary, including fast pointer movement along the strip edge.
7. **macOS shadow artifacts.** If shadows are enabled at all, silhouette-changing updates do not leave visible artifacts; if artifacts appear, host code calls `win.invalidateShadow()`.
8. **macOS Spaces and fullscreen.** If the product requires it, the window behaves correctly across Spaces and fullscreen spaces using `setVisibleOnAllWorkspaces(..., { visibleOnFullScreen: true })`. (No-op on Windows by Electron design.)
9. **DevTools-open documented limitation.** Electron explicitly states a transparent window will not remain transparent when DevTools is opened. This is documented behavior, not an addon failure. The product's QA path must avoid asserting transparency with DevTools open.

## Must-characterize (empirical, no primary-source guarantee)

10. **Fullscreen-game coexistence on Windows.** Borderless-fullscreen game overlay coexistence is the minimum bar. True exclusive-fullscreen coexistence is only required if the product fantasy demands it; if it does, the gate stays closed until a prototype proves it on the actual target titles and GPUs.
11. **Windows compositor-reset scenarios.** No primary-source notification path exists for a distinct "compositor reset" event on Windows 11 (`WM_DWMCOMPOSITIONCHANGED` is not sent on Windows 8+). Empirical validation: display-driver restart, display sleep/wake, and monitor topology churn must not leave the addon in a broken state.

## Recording results

Each run produces a row appended below. Format:

```
date | os | electron | gpu/driver | check# | pass/fail | notes
```

(empty until first run)
