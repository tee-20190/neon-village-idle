# Colorblind Accessibility Audit — What Turns Above

**Auditor archetype:** Deuteranopia (red-green colorblindness). I play idle games 10+ hours/week. I quit games where "resource is low" is red text only, "action ready" is green glow only, or status dots use color as their sole signal.

---

## Verdict

**Stay — with reservations.** The palette avoids the classic red-green disaster. No pure green anywhere in the UI. The primary accent pair is mint (#84f7d5) vs amber (#ffca7a), which survives a deuteranopia filter reasonably well — those two diverge enough in luminance and hue that I can distinguish them. The worst failures are isolated and fixable. A deuteranope can play this game. A deuteranope will notice two specific surfaces where color carries meaning alone.

---

## Palette Assessment

Source: `src/reimagined/style.css` lines 3–23.

The root palette:

| Variable | Hex | Role |
|---|---|---|
| `--wta-mint` | #84f7d5 | Primary accent, "online/active/good" |
| `--wta-amber` | #ffca7a | Secondary accent, "ready/reward/urgent" |
| `--wta-coral` | #ff8c8c | Error/missing/danger |
| `--wta-violet` | #b9a8ff | Drop events, route progress |
| `--wta-sky` | #79d9ff | Light resource |
| `--wta-charge` | #f8d97a | Charge resource (near-identical to amber) |

**Red-green pair usage: NONE found.** This is the most important colorblind test and WTA passes it. There is no green/red pairing for good/bad states. The good state is mint (blue-green), the bad/missing state is coral (#ff8c8c, a pink-red). In a deuteranopia simulation, mint reads as a mid-blue-green and coral reads as a washed-out pink. They are distinguishable but not by much — both are light and desaturated under deuteranopia simulation. However, they are never used as a direct binary pair for the same data point, which is the critical failure mode.

**Grayscale filter mental test:**

- Mint vs amber: mint (#84f7d5, luminance ~0.71) vs amber (#ffca7a, luminance ~0.64). Close in grayscale but still distinguishable by hue angle.
- Mint vs coral (#ff8c8c, luminance ~0.48): coral is darker in grayscale, providing some differentiation.
- The UI does not rely on color to be the primary distinguisher — text labels and position carry most information weight.

---

## Failure Enumeration

### FAILURE 1 (Medium) — Requirement readiness uses coral/mint color change with no icon

**File:** `src/reimagined/style.css` lines 1735–1740
**File:** `src/reimagined/components/AscendPanel.tsx` lines 562–572

The `Requirement` component in `AscendPanel.tsx` renders a `<small>` element that says either "Ready" or "Missing X". The CSS applies:

```css
.wta-requirement small { color: var(--wta-coral); }        /* not-ready state */
.wta-requirement.is-ready small { color: var(--wta-mint); } /* ready state */
```

The text changes ("Ready" vs "Missing X") — this is partially redundant. The text is the primary signal, not the color. **This passes** because the label text itself differs. A deuteranope reads "Ready" or "Missing 14.2" regardless of color. However, the border/background of the parent `.wta-requirement` row does NOT change state — only the color of the `<small>` child changes. The text label saves this from being a pure failure, but it is the weakest pass in the codebase.

**Verdict on this item:** Marginal pass. Text carries the signal. Color is supplementary.

---

### FAILURE 2 (Medium) — Ticker event kinds are color-only with no shape/icon supplement

**File:** `src/reimagined/style.css` lines 1813–1815
**File:** `src/reimagined/components/Ticker.tsx` lines 20–22

```css
.wta-ticker-item.is-drop      { color: var(--wta-violet); }
.wta-ticker-item.is-milestone { color: var(--wta-mint); }
.wta-ticker-item.is-ascend    { color: var(--wta-amber); }
```

The ticker log (expandable recent-event list) uses CSS classes `is-drop`, `is-milestone`, `is-ascend` to color-code event types. There is no icon, no prefix text, no badge, no shape supplement. A colorblind player reading the expanded ticker log cannot distinguish a drop event from a milestone event by anything other than color.

Under deuteranopia: violet (#b9a8ff) shifts toward a grey-blue. Mint (#84f7d5) shifts toward a muted teal. Amber (#ffca7a) stays warm yellow. The violet/mint pair is the most dangerous — they may be difficult to distinguish. The expanded log's primary utility is reading the text of each event (which is event-specific), so the color-coding is a navigational convenience, not a functional requirement. A deuteranope can still read the text.

**Verdict on this item:** Soft failure. The ticker text content is self-describing, so a deuteranope can read event meaning from the text. But if a player wants to "scan for drops only" or "see all milestones," that scan requires color discrimination. No icon prefix (e.g., a small glyph or text tag like `[DROP]`) exists.

**Recommended fix:** Prepend a short text tag to each ticker item: `[Drop]`, `[Milestone]`, `[Climb]`. One line of JSX per item. No new color needed.

---

### FAILURE 3 (Low) — `.wta-card-badge.is-ready` vs `.wta-card-badge.is-online` color change

**File:** `src/reimagined/style.css` lines 958–969

```css
.wta-card-badge.is-ready,
.wta-card-badge.is-reward {
  color: var(--wta-amber);
  border-color: rgba(255, 202, 122, 0.46);
  background: rgba(255, 202, 122, 0.07);
}
.wta-card-badge.is-online {
  color: var(--wta-mint);
  border-color: rgba(132, 247, 213, 0.44);
  background: rgba(132, 247, 213, 0.07);
}
```

Badges display text ("Ready", "Charging", "Active", "N complete") — the text label is the primary signal. Color is supplementary. **This passes** because the badge text itself conveys state. However, under a grayscale filter, the amber and mint badges become nearly identical in appearance, making the badge color distinction invisible. The text content still works.

**Verdict on this item:** Pass with note. Text-primary, color-secondary. Grayscale-safe only because of the text.

---

### FAILURE 4 (Low) — NextActionBar tone system is color + text, but "default" vs "urgent" vs "reward" relies on background color shift

**File:** `src/reimagined/style.css` lines 2101–2122
**File:** `src/reimagined/components/NextActionBar.tsx` lines 8–21

```css
.wta-nextaction                          { background: rgba(132, 247, 213, 0.04); }
.wta-nextaction[data-tone="urgent"]      { background: rgba(248, 217, 122, 0.075); }
.wta-nextaction[data-tone="reward"]      { background: rgba(185, 168, 255, 0.065); }
.wta-nextaction-text                     { color: var(--wta-mint); }
.wta-nextaction[data-tone="urgent"]  .wta-nextaction-text,
.wta-nextaction[data-tone="reward"]  .wta-nextaction-text { color: var(--wta-amber); }
```

The "Next action" bar text color changes from mint to amber, and the background changes shade, based on tone. The `wta-nextaction-kicker` is always "Next action" — no tone label is exposed in text. The `objective.text` and `objective.cta` strings are the actual content.

Under deuteranopia: mint vs amber text is the key distinction. A deuteranope may perceive both as a similar warm-or-neutral hue depending on severity of their condition. The action text content itself ("Dispatch a fixer", "Ascend now") is self-describing, so the tone shift is an enhancement, not the signal.

**Verdict on this item:** Pass. The action instruction is in plain text. Tone is a redundant visual enhancement. A deuteranope loses the tonal urgency cue but not the instruction.

---

### FAILURE 5 (Low) — Resource values color-coded by resource type with no icon

**File:** `src/reimagined/style.css` lines 179–185

```css
.wta-resource.is-scrap  .wta-resource-val { color: var(--wta-mint); }
.wta-resource.is-power  .wta-resource-val { color: var(--wta-amber); }
.wta-resource.is-light  .wta-resource-val { color: var(--wta-sky); }
.wta-resource.is-charge .wta-resource-val { color: var(--wta-charge); }
.wta-resource.is-height .wta-resource-val { color: var(--wta-violet); }
.wta-resource.is-insight .wta-resource-val { color: var(--wta-coral); }
.wta-resource.is-cogs   .wta-resource-val { color: var(--wta-cog); }
```

Each resource in the topbar ResourceBar has its value colored by resource type. The resource label text ("SCRAP", "POWER", "LIGHT", etc.) is present in each widget — `src/reimagined/components/ResourceBar.tsx` lines 129–133 render `wta-resource-label` with the text label. **This passes** because the text label is always visible and always identifies the resource. Color is purely decorative/organizational, not informational.

**Verdict on this item:** Pass. Labels carry the identity signal.

---

### FAILURE 6 (Medium) — Rarity system in LoadoutPanel is color-only with no icon or text badge

**File:** `src/reimagined/style.css` lines 1535–1538
**File:** `src/reimagined/components/LoadoutPanel.tsx` lines 175–176

```css
.wta-rarity-common   { color: var(--wta-text); }
.wta-rarity-uncommon { color: var(--wta-mint); }
.wta-rarity-rare     { color: var(--wta-violet); }
.wta-rarity-exotic   { color: var(--wta-amber); }
```

Inventory items show rarity via color on the item name. In `LoadoutPanel.tsx` line 175–176:

```tsx
<strong className={`wta-rarity-${eq.rarity}`}>{equipmentLabel(eq)}</strong>
<span className="wta-card-meta">
  {eq.rarity} {eq.kind} - x{eq.strength.toFixed(2)} strength
</span>
```

The rarity word is repeated in the `wta-card-meta` span as text ("common", "uncommon", "rare", "exotic"). **This passes** because the rarity text appears in the card meta. However, the primary visual emphasis is the colored name — a deuteranope will not perceive the mint (uncommon) vs violet (rare) distinction, as both shift toward similar blue-grey tones under deuteranopia. Since the text label is present, this is a pass with a weak implementation.

**Verdict on this item:** Pass due to text redundancy, but the visual hierarchy is wrong — the colored name is prominent, the text label is small/dim. A deuteranope gets the information but from the secondary, smaller element.

---

### FAILURE 7 (Medium) — `.wta-missing-costs` coral-only error surface

**File:** `src/reimagined/style.css` lines 1002–1012

```css
.wta-missing-costs {
  border: 1px solid rgba(255, 140, 140, 0.22);
  border-radius: var(--wta-radius-sm);
  background: rgba(255, 140, 140, 0.045);
  color: var(--wta-coral);
  font-size: 12px;
}
```

The missing-costs block in `WorksPanel.tsx` (locked jobs) and `RefineryPanel.tsx` (locked recipes) renders the shortfall in coral with a coral-tinted border. Under deuteranopia, coral (#ff8c8c) appears as a desaturated pink-grey. The background tint is nearly invisible under any filter.

**However:** the text content rendered inside this block describes the shortage explicitly ("Need 20 power, have 8") via `formatMissingLine`. Text carries the signal. No icon prefixes the block, but the text is self-describing.

**Verdict on this item:** Pass due to text content. The coral background and border are not load-bearing. A deuteranope loses the "warning zone" visual but reads the shortage numbers.

---

## Questions Answered

**Is any UI state conveyed by color ALONE?**

One partial case: Ticker event kind (`is-drop`, `is-milestone`, `is-ascend`) uses color-only to categorize events in the expanded ticker log. The individual event text is self-describing, but category scanning requires color discrimination. No other state is conveyed by color alone.

**What is the red-green pair usage?**

None. The palette explicitly avoids green. There is no red/green binary pair anywhere in the codebase. The closest is coral (error) vs mint (success) in the requirement rows, but they are accompanied by text labels that differ in content.

**Does the palette work in grayscale?**

Marginally. Mint and amber are close in luminance (0.71 vs 0.64), making them difficult to distinguish in grayscale. Violet is darker. The coral/mint pair for requirement rows is the most problematic grayscale case, but text labels compensate. The game's primary information delivery is through text, not color-coded graphics, which saves the grayscale case.

**Are status indicators icon+color or color-only?**

Color + text label throughout. The `.wta-card-badge` pattern shows text inside the badge ("Ready", "Charging", "Online", "Active"). No color-only dots are present.

**Are charts (if any) accessible without color discrimination?**

No charts found. The `wta-progress` bars in `WorksPanel.tsx` (fixer job progress) and `AscendPanel.tsx` (ascend meter) are single-value bars, no color comparison required.

The route progress bar (`.wta-progress.is-route-threshold`) uses a linear gradient (violet → amber) as its fill, `src/reimagined/style.css` line 1330. The milestone marker is a mint-colored vertical line. Under deuteranopia the violet shifts to blue-grey, amber stays warm — they remain visually distinct as endpoints of a gradient. The mint threshold marker is supported by the `aria-label` attribute on the progress element (`RoutePanel.tsx` line 857) which encodes the percentage as text.

**Has the dev considered colorblind users?**

Yes — two explicit signals:

1. `workbenchContent.ts` lines 53–143: multiple workbench puzzle definitions include `accessibilitySettings` arrays containing entries like `"no color-only signal"` (line 99), `"numeric target readout"`, `"text choices"`, `"clear selected state"`. This is dev-authored content spec, indicating intent.

2. `SettingsMenu.tsx` offers "Reduced Motion" setting (`src/reimagined/sim/types.ts` line 650 references `accessibilitySettings: string[]` in the game state type). Reduced motion awareness suggests accessibility has been considered at a system level.

No "colorblind mode" toggle was found. No simulated-colorblind testing comments were found.

**Would a deuteranope be able to play this without barriers?**

Yes. The game is text-primary throughout. Every critical state (resource amounts, job status, requirement readiness, action availability) is communicated via text labels. Color is used as a redundant layer for visual organization, not as the sole channel for any decision-critical information. The one partial exception (ticker event categorization) is a convenience feature, not a blocking issue.

---

## Top Concerns

1. **Ticker log event categorization** (`Ticker.tsx:21`, `style.css:1813-1815`): color-only distinguishes drop/milestone/ascend events in the expanded log. Low severity because text content is self-describing, but "scan for all drops" is a common idle-game behavior that requires color vision here. Fix: prepend a `[Drop]` / `[Milestone]` / `[Climb]` text tag to each item, or add a CSS class-driven icon glyph (`::before`).

2. **Rarity visual hierarchy inverted** (`LoadoutPanel.tsx:175-176`, `style.css:1535-1538`): the colored name is the prominent element; the text label confirming rarity is small and dim. Under deuteranopia, uncommon (mint) and rare (violet) names look similar. Text backup exists but is visually subordinate. Fix: move rarity to a badge (`.wta-card-badge`) with the word, consistent with how other status information is rendered.

3. **Requirement state relies on coral/mint text color** (`AscendPanel.tsx:562-572`, `style.css:1735-1740`): the `<small>` element color switches between coral (not-ready) and mint (ready). The text content differs ("Ready" vs "Missing X"), so a deuteranope can still read state — but the color shift is the prominent visual cue, and the text change is small and secondary. Under a severe deuteranopia simulation this is recoverable. Under protanopia (which also collapses red-green), coral becomes even less distinct from background. Fix: add a checkmark symbol or brief Unicode prefix to the ready state `<small>` element.

---

## What Would Convert a Deuteranope to an Evangelist

These three fixes, in order of effort:

1. **Ticker text tags** (10 minutes): add `[Drop] `, `[Milestone] `, `[Climb] ` as text prefixes inside `Ticker.tsx`. No CSS changes needed.

2. **Requirement checkmark** (15 minutes): in `AscendPanel.tsx` `Requirement` component, render `{ready ? "✓ Ready" : "Missing " + ...}` — the checkmark survives any colorblind simulation.

3. **Rarity badge** (30 minutes): replace `wta-rarity-*` colored name with a neutral name + a `.wta-card-badge` showing the rarity word. This matches the pattern already used for "Best available", "Safe duplicate", "Protected" elsewhere in `LoadoutPanel.tsx`.

None of these are architectural changes. The core palette is sound — the mint/amber primary pair is a good accessibility-aware choice relative to the idle-game industry norm of red/green.

---

## No Colorblind Mode Required

A dedicated colorblind mode would be overkill for this palette. The work needed is copy/icon augmentation on three surfaces, not palette replacement. The game already does more than most idle titles by making text the primary information channel.

*Audit date: 2026-05-26. Based on source reads of `style.css` (2868 lines), `ResourceBar.tsx`, `StatsPanel.tsx`, `Ticker.tsx`, `NextActionBar.tsx`, `AscendPanel.tsx`, `InfrastructureForecastCard.tsx`, `WorksPanel.tsx`, `LoadoutPanel.tsx`, `RefineryPanel.tsx`, and `workbenchContent.ts`.*
