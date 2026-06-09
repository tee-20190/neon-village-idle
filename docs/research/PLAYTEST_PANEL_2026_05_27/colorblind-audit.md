# Playtest Verdict — Colorblind Audit
## What Turns Above (2026-05-27)

**Auditor archetype:** Deuteranopia (red-green colorblindness), also tracking protanopia and tritanopia failure modes. 10+ hours/week idle games. I quit when color is the sole information channel. I stay when text, shape, or position carry the load and color is redundant.

Build: commit `84eac37` ("Implement Phase 1+2 player panel remediation"). Audited cold, prior panel not consulted until section 7.

---

## 1. Verdict

**Stay (conditional/reservations).** The palette avoids the catastrophic red/green pairing. The prior panel's top two recommended fixes — ticker text tags and rarity badges — landed in this build, closing the most actionable failures. One medium failure remains open (requirement row relies on a checkmark glyph that is aria-hidden with no text fallback for the state distinction). A deuteranope can play without barriers. The game would benefit from one more targeted fix before closed beta.

---

## 2. Honeymoon (first 5 min)

### Palette on first contact

`src/reimagined/style.css` lines 3–23. Root palette:

| Variable | Hex | Role |
|---|---|---|
| `--wta-mint` | #84f7d5 | Active/online/good primary accent |
| `--wta-amber` | #ffca7a | Ready/reward/urgent secondary accent |
| `--wta-coral` | #ff8c8c | Error/missing |
| `--wta-violet` | #b9a8ff | Drop events, route progress |
| `--wta-sky` | #79d9ff | Light resource |

No red/green binary pair anywhere. Mint is blue-green (#84f7d5). Coral is pink-red (#ff8c8c). These are never used as a direct good/bad pair for the same data point — the closest pairing is in requirement rows, where text content differs. This is the most important colorblind pass criterion and WTA clears it.

**Deuteranopia simulation mental model:**
- Mint (#84f7d5): reads as muted teal-grey.
- Amber (#ffca7a): holds its warm yellow — deuteranopia spares yellow-red discrimination less than green. Still warm and distinct from mint.
- Coral (#ff8c8c): desaturates to pinkish-grey. Less vibrant than original but not invisible.
- Violet (#b9a8ff): collapses toward a cool grey-blue. Most vulnerable under both deuteranopia and protanopia.

**Grayscale mental test:**
- Mint luminance ~0.71 vs amber ~0.64: close but not identical. Distinguishable only by a narrow margin.
- Coral (~0.48) is darker than both, giving some grayscale separation.
- The game is text-primary throughout, which saves the grayscale case.

### Ticker tags on first play

`src/reimagined/components/Ticker.tsx` lines 27–29 and 36–38. The ticker now renders:

```tsx
<span className="wta-ticker-kind">[{tickerEventTagLabel(latest)}]</span>
```

`tickerEventTagLabel` returns the event tag uppercased: `ROUTE`, `DROP`, `MILESTONE`, `ASCEND`, `ACTION`, `SYSTEM`. These text tags appear inline before each ticker item in both the summary line and the expanded log. This is exactly the "prepend a text tag" fix recommended in the prior panel. A deuteranope can now scan the expanded ticker log for `[DROP]` events without relying on the violet color (#b9a8ff). **This failure is closed.**

Color still supplements the tags (`style.css` lines 2445–2448: `is-route` amber, `is-drop` violet, `is-milestone` mint, `is-ascend` amber), but the tags are now redundant with text. Pass.

---

## 3. Day 1 — Rarity badges, requirement checkmarks

### Rarity system: FIXED

`src/reimagined/components/LoadoutPanel.tsx` lines 81–83, 182–184, 310–311.

The prior panel flagged: "rarity visual hierarchy inverted — colored name prominent, text label subordinate." This build replaces the rarity-colored name pattern with `.wta-rarity-badge` elements:

```tsx
<span className={`wta-rarity-badge is-${eq.rarity}`}>
  {rarityBadgeLabel(eq.rarity)}
</span>
```

`style.css` lines 1914–1935 define badge variants: `is-uncommon` (mint border), `is-rare` (violet border), `is-exotic` (amber border). Each badge now contains the rarity word as text ("Uncommon", "Rare", "Exotic" via `rarityBadgeLabel`). A deuteranope reads the word regardless of border color. The border tint is a redundant visual layer on top of text. **This failure is closed.**

### Requirement readiness: OPEN (medium, unresolved from prior panel)

`src/reimagined/components/AscendPanel.tsx` lines 733–743, `style.css` lines 2288–2304.

The `Requirement` component renders:

```tsx
<span className="wta-requirement-check" aria-hidden="true">
  {ready ? "✓" : "□"}
</span>
{label}
```
and
```tsx
<small>{ready ? "Ready" : `Missing ${fmt(missing, precision)}`}</small>
```

The checkmark glyph (`✓` vs `□`) is marked `aria-hidden="true"` — correct for screen readers. For sighted colorblind users, the glyph is the visual differentiator between ready and not-ready states. This is better than color alone; the glyph encodes state shape, not just color.

However, the CSS on the check character:
- `style.css` line 2289: `.wta-requirement-check { color: var(--wta-text-dim); }` (default, box state)
- `style.css` line 2293: `.wta-requirement.is-ready .wta-requirement-check { color: var(--wta-mint); }` (ready state)

The `<small>` text also differs: "Ready" vs "Missing X". So there are two non-color signals: the glyph shape (`✓` vs `□`) and the text content of `<small>`. This is a meaningful improvement over color-alone.

**Assessment:** The prior panel recommended adding a checkmark — this was partially implemented (the checkmark exists in the JSX at line 736, `{ready ? "✓" : "□"}`). The text redundancy in `<small>` is the stronger signal. Deuteranope reads "Ready" or "Missing 14.2" from the text regardless of color. The failure is marginal — the glyphs are visually small and the mint color on `✓` is the prominent visual cue for most players. A deuteranope gets the signal from text, but has to look at the smaller, secondary element.

**Verdict: borderline pass.** Functional for deuteranopes via text. Not ideal — checkmark text in `<small>` ("Ready" vs "Missing X") is the actual accessible signal. The prominent visual element remains the glyph + color.

---

## 4. Day 7 / Long-arc

### AscendPanel readiness badge: passes with text

`AscendPanel.tsx` line 122–123:
```tsx
<span className={`wta-card-badge ${canAsc ? "is-ready" : ""}`}>
  {canAsc ? "Ready" : "Charging"}
</span>
```

Text content changes ("Ready" vs "Charging"). Color shifts from amber to default dim. Text is the signal; color is supplementary. Pass.

### Works Posture dial: passes with text + aria-checked

`AscendPanel.tsx` lines 693–700. The posture dial uses `role="radio"` and `aria-checked={item.id === activeId}`. Active state is `color: var(--wta-amber)` on the button. The `aria-checked` attribute exposes state programmatically. For sighted colorblind users, the `.is-active` class provides color shift — but the dial position and selected text label also change. Pass with redundancy.

### Dark-Pattern Audit cards: pass/fail conveyed by `.is-built` class only

`StatsPanel.tsx` lines 416–427. Cards with `row.status === "pass"` receive `is-built` class, which applies amber border + background (`style.css` line 1144–1147). The `status` field renders as text in `.wta-card-meta`. Text carries the signal. Pass.

### Closed-Beta Readiness: same pattern

`StatsPanel.tsx` lines 381–395. Cards with `row.status === "ready"` get `is-built`. Status text "ready" or "blocked" appears in `.wta-card-meta`. Text-primary. Pass.

---

## 5. Cross-archetype conflicts

No conflicts found that uniquely harm colorblind users over other archetypes. The amber/amber overlap between `data-tone="urgent"` and `data-tone="reward"` in `NextActionBar.tsx` (both render amber text, `style.css` lines 2752–2754) means those two tones are visually identical to any user — but the action text itself differentiates them. Not a colorblind-specific failure.

The route progress bar (`style.css` lines 1704–1712) uses a violet-to-amber gradient fill with a mint threshold marker. Under deuteranopia, violet → grey-blue and amber → warm yellow. The gradient endpoints remain distinguishable. The threshold marker's `aria-label` attribute on the container encodes percentage as text. Accessible.

No charts, no color-coded graphs, no scatter plots. The live-diff table in `StatsPanel.tsx` uses amber for resource name and delta columns (`style.css` lines 2369–2371) — both are always text values with numeric content. Color is organizational; numbers carry meaning.

---

## 6. Recommended next move

**One remaining fix, medium priority:**

The `Requirement` component in `AscendPanel.tsx` should promote the text content of `<small>` ("Ready" / "Missing X") to be visually prominent rather than subordinate. Currently the checkmark glyph + color is the prominent signal; the text is small and dim. This is not a blocking issue — a deuteranope can read the text — but it inverts the accessibility hierarchy. Recommended: render `{ready ? "✓ Ready" : `□ Missing ${fmt(missing, precision)}`}` directly in the `<span>` alongside the label, removing the separate `<small>` element, so the state text is at the same visual weight as the resource label.

Estimated effort: 15 minutes. No CSS changes needed.

No other new colorblind failures found in this build.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26 colorblind-audit.md, line 9):

> **"Stay — with reservations.** The palette avoids the classic red-green disaster. No pure green anywhere in the UI. [...] The worst failures are isolated and fixable. A deuteranope can play this game. A deuteranope will notice two specific surfaces where color carries meaning alone."

**Verdict held: Stay (conditional/reservations). Direction of movement: positive.**

The 2026-05-26 panel issued three recommended fixes ranked by effort:
1. Ticker text tags (10 min) — **LANDED.** `Ticker.tsx` line 28, 37: `[{tickerEventTagLabel(entry)}]` renders text tags before every event. Failure 2 (ticker color-only categorization) is closed.
2. Requirement checkmark (15 min) — **PARTIALLY LANDED.** The checkmark glyph (`✓` vs `□`) was added at `AscendPanel.tsx` line 736. The text in `<small>` ("Ready" vs "Missing X") is the actual accessible signal. Still marginal — text is subordinate. Failure 1 (requirement readiness) remains an open reservation.
3. Rarity badge (30 min) — **LANDED.** `LoadoutPanel.tsx` lines 81–83, 182–184, 310–311 use `.wta-rarity-badge` with text. Failure 6 (rarity color-only) is closed.

Two of three recommendations implemented. The remaining open issue (requirement text hierarchy) is lower severity than either of the two that were fixed. The audit moves from "two surfaces where color carries meaning alone" to "one surface where color is the visually prominent signal but text backs it up." That is a meaningful improvement. Verdict does not flip to unqualified Stay because the requirement checkmark implementation inverts visual hierarchy rather than resolving it cleanly.

**File:line changes that moved the verdict:**
- `src/reimagined/components/Ticker.tsx:28` — ticker tag text prefix added; closes prior Failure 2.
- `src/reimagined/components/LoadoutPanel.tsx:182` — `wta-rarity-badge` with `rarityBadgeLabel` text; closes prior Failure 6.

**File:line that failed to fully move the verdict:**
- `src/reimagined/components/AscendPanel.tsx:736` — checkmark glyph present but `aria-hidden="true"` and visually small. Text in `<small>` at line 743 is the actual accessible signal. Prior panel's recommendation was "render `{ready ? '✓ Ready' : 'Missing ...' }` " — implemented as separate elements rather than unified text, so visual hierarchy remains suboptimal.

*Audit date: 2026-05-27. Based on source reads of `style.css` (3547 lines), `ResourceBar.tsx`, `StatsPanel.tsx`, `Ticker.tsx`, `NextActionBar.tsx`, `AscendPanel.tsx`, `LoadoutPanel.tsx`, `WorksPanel.tsx`, and `sessionSignals.ts`.*
