# Electron Transparent Window Hit-Testing Addon Spec

## Scope and gate status

As of May 2026, the Windows side is materially clearer than it was when older Electron transparency guidance was written. Electron still documents that transparent windows do **not** allow click-through in transparent areas and that `setIgnoreMouseEvents` is whole-window only, but Electron 41 now also documents an **experimental** `win.setShape(rects)` API on Windows/Linux whose semantics are exactly the desired ones: outside the supplied region, no pixels are drawn, no mouse events are registered, and clicks fall through to what is behind the window. On the native side, Microsoft documents the same top-level behavior for classic window regions via `SetWindowRgn`. On macOS, Apple publicly documents whole-window `ignoresMouseEvents`, current-pointer queries, and intra-window view hit testing, but this research did **not** find a public AppKit API that documents per-region top-level window click-through in the same way. The practical consequence is that the gate is **clear on Windows with region shaping**, and **conditionally clear on macOS only with a public-API, pointer-tracked `ignoresMouseEvents` backend that still needs product-specific prototype validation under Electron 41 + macOS 14**. citeturn5view0turn6view0turn7view0turn10view0turn16search0turn18search0turn30search0

A second platform-level implication matters for the Electron-vs-Tauri decision. Official Tauri docs say transparent macOS windows require `macOSPrivateApi`, and explicitly warn that this uses private APIs and prevents App Store acceptance. That flag is about transparent window/webview creation on macOS, not about the hit-testing logic itself. For the addon specified here, no private Apple API is recommended or required. citeturn21search0

## Recommended approach per OS

### Windows

**Recommendation:** implement the Windows backend as a **rect-region window shaper** on the top-level `HWND`, using a `SetWindowRgn`-style path and a rect-set descriptor as the production input. This is the most robust 2026 choice for Electron because it changes the **top-level window’s drawable and interactive region** without taking ownership of Chromium’s rendered surface. Microsoft documents that `SetWindowRgn` sets the area where the system permits drawing and that anything outside the region is not displayed. Electron 41’s experimental `setShape(rects)` documents the same semantics at the framework level: outside the region, nothing is drawn, no mouse events are registered, and clicks fall through. That combination is the strongest primary-source evidence that **region shaping**, not alpha-driven layered-window ownership, is the right Windows model for this app class. citeturn10view0turn7view0turn8search1

**Why not layered alpha as the primary path?** Microsoft’s layered-window docs do say that alpha-zero or color-keyed pixels let mouse messages through, which sounds attractive on paper. The problem is that Microsoft also documents `UpdateLayeredWindow` as the API you use when the application must **directly supply the shape and content** of the layered window; it always updates the **entire** window, and the docs explicitly say layered windows should be recreated when display color depth changes. Microsoft also notes that after `SetLayeredWindowAttributes`, subsequent `UpdateLayeredWindow` calls fail until the layering style bit is reset. For an Electron `BrowserWindow`, that means fighting Chromium’s compositor and taking over responsibilities Electron is already handling. For a bottom-strip companion app, that is a worse integration point than shaping the existing `HWND`. citeturn9view0turn12view0turn11search8

**Why not DirectComposition / Windows.UI.Composition as the primary path?** Microsoft’s composition docs describe a visual-composition target for an `HWND`, per-visual opacity, and per-visual hit-test visibility, but those are composition-tree concepts, not a documented public recipe for changing the top-level input shape of an existing Electron `BrowserWindow` based on rendered alpha. In contrast, `SetWindowRgn` and layered-window docs are explicit about top-level drawing and mouse behavior. The inference from the primary sources is that composition APIs add complexity without providing a better documented top-level hit-testing contract for this Electron use case. citeturn14search0turn13search0turn13search4turn10view0turn12view0

### macOS

**Recommendation:** implement the macOS backend as a **native, region-aware `NSWindow.ignoresMouseEvents` toggler**, driven by **native pointer location tracking** and a stored rect-set region. Do **not** attempt to make `NSView.hitTest(_:)` or `CALayer` masks the primary solution for cross-app click-through. Apple documents `NSWindow.ignoresMouseEvents` as making the window transparent to mouse events, and documents `NSEvent.mouseLocation` plus `NSWindow.mouseLocationOutsideOfEventStream` as current-pointer queries independent of the current event. Those are the public APIs that let a native backend decide, at any instant, whether the pointer is over an opaque region and whether the entire window should currently accept or ignore mouse input. citeturn18search5turn18search0turn16search3turn16search4

**Why not `contentView.hitTest:` as the primary path?** Apple documents `NSView.hitTest(_:)` as the mechanism an `NSWindow` uses to determine which descendant view should receive a mouse-down event. Apple also documents that `NSApplication` receives events from the window server, forwards mouse and keyboard events to the affected `NSWindow`, and then the window distributes them into its view hierarchy. The inference is straightforward: `hitTest` is an **intra-window dispatch** tool, not a documented cross-application pass-through mechanism. It can decide which view in your app gets the click; it does not document that the click goes to the app behind your window. citeturn16search0turn20search4turn30search0

**Why not CALayer hit-test masking as the primary path?** This research did not find a primary Apple source tying CALayer masking or layer-tree hit testing to cross-app click-through for a top-level `NSWindow`. Because the requirement is desktop pass-through, not just internal view behavior, the least private-API-dependent public path is whole-window ignore toggling, owned natively, against a region cache. This is the correct place in the spec to be explicit: the macOS backend is the weaker leg of the design, and the gate should remain conditional until this backend is validated in a prototype on macOS 14 with Electron 41. citeturn16search0turn18search0turn30search0

For Electron integration, the addon should attach to `BrowserWindow.getNativeWindowHandle()`. Electron documents that this returns an `HWND` on Windows and an `NSView*` on macOS. Apple documents that an `NSView` exposes its containing `NSWindow` through the `window` property, so the addon can start from the Electron-provided `NSView*` and derive the owning `NSWindow` without private API. citeturn6view1turn29search0

## Native addon API surface

The addon should be **main-process only**. Electron documents `BrowserWindow` as a main-process module, and `getNativeWindowHandle()` lives there. The renderer should send only a narrow region-update message to main; main should call the addon. Keeping the native surface that small is the best fit for “single-purpose addon” and for a maintainer who can read generated native code but does not want a sprawling native subsystem. citeturn5view1turn6view1

```ts
export type Backend = 'win32-region' | 'macos-ignore-toggle';

export interface RectDip {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AttachOptions {
  nativeWindowHandle: Buffer;
  debug?: boolean;
}

export interface ApplyRegionOptions {
  generation: number;
  coordinateSpace?: 'window-dip';
}

export interface ApplyRegionResult {
  generation: number;
  backend: Backend;
  rectCount: number;
  applyMs: number;
}

export interface BackendInfo {
  backend: Backend;
  platform: NodeJS.Platform;
}

export interface ClickThroughController {
  applyRects(rects: readonly RectDip[], options: ApplyRegionOptions): ApplyRegionResult;
  clear(options?: Partial<ApplyRegionOptions>): ApplyRegionResult;
  reapplyLastRegion(): ApplyRegionResult;
  setEnabled(enabled: boolean): void;
  suspend(): void;
  resume(): void;
  backendInfo(): BackendInfo;
  dispose(): void;
}

export function attach(options: AttachOptions): ClickThroughController;

export interface HitRegionBridge {
  setRects(rects: readonly RectDip[], generation: number): Promise<ApplyRegionResult>;
  clear(): Promise<ApplyRegionResult>;
  reapply(): Promise<ApplyRegionResult>;
  setEnabled(enabled: boolean): Promise<void>;
}
```

This API is intentionally **rect-set only**. The native addon should not accept alpha bitmaps or polygons as first-class production inputs. Those conversions belong in TypeScript, where they are easier to inspect, test, and replace. The native side should do only what must be native: bind to the platform window, apply a region, cache the last region, and handle platform-specific input behavior. That is especially important on macOS, where the native value is not region math but owning the whole-window ignore toggle without renderer timing races. citeturn10view0turn7view0turn18search0turn18search5

## Region update protocol

**Recommended descriptor:** a **non-overlapping rect-set in window-local DIP coordinates**, sorted by `y` then `x`, representing the opaque hit region after thresholding. This is the best production descriptor because both the Win32 region path and Electron’s Windows/Linux `setShape(rects)` semantics are geometric-region APIs, not bitmap APIs. A polygon is too coarse for text, sprite silhouettes, antialiasing edges, and disjoint UI islands. An alpha bitmap is easy to derive, but it is the wrong steady-state IPC payload because the native side would still have to threshold and re-segment it into a region before applying it. citeturn10view0turn7view0turn12view0

The renderer should therefore do one of two things after each reflow. If the scene graph already knows its clickable islands, it should emit rectangles directly. If the scene graph does **not** know them, it should threshold its rendered alpha into row spans and coalesce adjacent spans into rectangles **before IPC**. That keeps the addon single-purpose and prevents the native side from becoming a bitmap-processing engine. The only acceptable bitmap path is a **debug-only** adapter in TypeScript used to validate region extraction during development. It should not be the production protocol. citeturn12view0turn23search0turn22search5

The external protocol should stay in **window-local DIP coordinates**. Electron’s `screen` docs explicitly distinguish physical pixels from DIP points and expose conversion helpers plus display-metrics events. Using DIP in the external contract keeps renderer/main IPC stable across monitor moves and scale changes; either main or the native backend can perform the final conversion when applying a region. The main process must retain the last successful region packet and call `reapplyLastRegion()` on display topology changes and after sleep/wake. citeturn26view0turn27view0

**Design budget:** treat `<16 ms` end-to-end for a 1920×150 strip as a **hard product requirement**, not as a claim established by vendor documentation. The protocol should therefore be **replace-only and generation-numbered** first, with optional diffing only if profiling proves it is needed. A replace-only protocol is simpler, safer after topology changes, and easier for AI-generated native code to get right.

## Test gauntlet

Before the Electron-vs-Tauri gate is considered cleared, the addon should pass the following **must-pass** checks in an automated or semi-automated harness, with the current region generation logged on every apply. Electron’s screen and power-monitor docs provide the host-visible events for display and power transitions; Windows documents `WM_DPICHANGED` as the DPI-change signal for a window; and Electron documents Windows/macOS transparent-window limitations that must be treated as real constraints, not incidental bugs. citeturn26view0turn27view0turn15search6turn5view0

- A frameless transparent bottom-strip window receives clicks on opaque pixels and passes clicks through on transparent pixels, with no whole-window fallback except when explicitly disabled for debugging.
- Repeated region replaces under content reflow stay within the product budget target, and stale generations are ignored.
- On Windows, the current region re-applies correctly when the window moves between monitors with different DPI or when monitor DPI changes, which Microsoft documents under `WM_DPICHANGED`. citeturn15search6
- On Windows and macOS, the current region re-applies after Electron `display-added`, `display-removed`, and `display-metrics-changed` events, including primary-display changes. citeturn26view0
- On Windows and macOS, the controller survives `powerMonitor` `suspend` and `resume` without requiring a renderer reload. citeturn27view0
- On macOS, the region-aware ignore-toggle backend correctly flips between interactive and pass-through states when the pointer crosses the region boundary, including fast pointer movement along the strip edge.
- On macOS, if shadows are enabled at all, silhouette-changing updates do not leave visible artifacts; if artifacts appear, host code must call `win.invalidateShadow()`, which Electron documents specifically for transparent macOS windows. citeturn7view0
- On macOS, the window behaves correctly across Spaces and fullscreen spaces if the product requires that behavior; Electron documents `setVisibleOnAllWorkspaces(..., { visibleOnFullScreen: true })` for macOS and also documents that the API does nothing on Windows. citeturn25view0
- DevTools-open behavior is treated as a documented unsupported case for transparency, not as an addon failure, because Electron explicitly says a transparent window will not remain transparent when DevTools is opened. citeturn5view0

Two **must-characterize** checks should be run even though the primary sources here do not provide a clean guarantee:

- **Borderless-fullscreen and true exclusive-fullscreen games on Windows.** If the product only requires borderless overlays, borderless must pass. If it requires overlay-above-true-exclusive-fullscreen, the gate should remain closed until a prototype proves it on the target games and GPUs.
- **Windows compositor-reset scenarios.** Because Microsoft documents that `WM_DWMCOMPOSITIONCHANGED` is not sent on Windows 8+ because DWM composition is always enabled, this research did not find a primary-source notification path for a distinct “compositor reset” event on Windows 11. The practical test should therefore be empirical: display-driver restart, display sleep/wake, and monitor topology churn. citeturn28search0turn28search2

## Known unknowns

The biggest unverified point is **macOS correctness under public APIs alone**. Apple’s public docs clearly document whole-window mouse transparency, current-pointer queries, and intra-window hit testing, but this research did **not** find a primary-source AppKit API for a per-region top-level desktop click-through contract equivalent to Win32 regions. The recommended macOS backend is therefore the best public-API design found, but not a doc-proven equivalent to the Windows path. citeturn16search0turn18search0turn18search5turn30search0

Electron 41’s `setShape(rects)` is promising, but Electron still marks it **Experimental** and only on Windows/Linux. That makes it useful as a Windows reference point and even as a prototype baseline, but not as the sole long-term abstraction for a cross-platform gate decision. citeturn7view0turn8search1

This research did not verify, from primary sources alone, that **exclusive-fullscreen Windows games** will reliably coexist with a topmost transparent Electron overlay. Microsoft’s linked material around DWM and fullscreen behavior is historically informative, but it does not provide the product-level guarantee needed here. If that requirement is non-negotiable, the gate stays conditional until a prototype proves it on the actual target titles and GPUs. citeturn28search1turn28search0

This research also did not verify that **CALayer-based hit-test masking** causes cross-app click-through on macOS, and did not verify a public, distinct **Windows 11 compositor-reset** hook beyond the documented display, DPI, and power transitions already listed. Both are intentionally excluded from the recommended implementation. citeturn13search4turn28search0turn26view0turn27view0

## Rejection list

- **`WS_EX_LAYERED` + `UpdateLayeredWindow` as the primary Electron path on Windows:** Microsoft documents this as the path where the application directly supplies layered-window content; it updates the whole window and carries additional lifecycle caveats, which is the wrong ownership model for Chromium-rendered Electron content. citeturn12view0turn9view0
- **DirectComposition / Windows.UI.Composition as the primary hit-testing solution:** the docs found here describe visual composition primitives, opacity, and per-visual hit-test visibility, but not a better documented top-level `HWND` click-through mechanism for an existing Electron window than region shaping. citeturn14search0turn13search0turn13search4
- **`NSView.hitTest(_:)` override alone on macOS:** Apple documents it as choosing the descendant view that receives a mouse-down after the window already has the event; it is not a documented desktop pass-through mechanism. citeturn16search0turn30search0
- **CALayer hit-test masks as the primary macOS backend:** no primary Apple source found here documents that they produce cross-app click-through for a top-level `NSWindow`. citeturn13search4
- **Whole-window `setIgnoreMouseEvents` / `ignoresMouseEvents` controlled from the renderer:** Electron documents it as whole-window only, and the timing-sensitive state change belongs in native code, not across renderer IPC. citeturn6view0turn18search0
- **Relying solely on Electron 41 `win.setShape(rects)` for the gate decision:** it is useful and semantically aligned, but Electron marks it Experimental and it has no macOS implementation. citeturn7view0
- **Multi-window or multi-WebView sharding to fake shaped hit-testing:** it violates the project constraint against N-WebView workarounds and creates more focus, z-order, and lifecycle surface area than a single shaped top-level window.
- **Alpha bitmap as the steady-state IPC protocol:** larger than needed for this specific problem, and it still has to be converted into a geometric region before the native backend can apply it. citeturn12view0turn10view0

A final practical note from real shipped overlay-style tools: official Rainmeter docs distinguish between transparency and mouse behavior, exposing a whole-skin “click through” mode separately and even noting that a skin can be effectively invisible yet still react to the mouse. Official OBS Browser Source docs similarly describe transparent browser pixels inside OBS’s composition, not desktop click-through. Those are useful primary-source reminders that **pixel transparency and OS hit-testing are separate systems**, which is exactly why this addon should own that boundary explicitly instead of trying to infer it from web rendering alone. citeturn22search2turn22search5turn23search0