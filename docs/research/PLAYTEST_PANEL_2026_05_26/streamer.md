# Playtest Verdict — Streamer Archetype
**Date:** 2026-05-26
**Agent:** playtest-streamer
**Persona frame:** I am a variety streamer. I play idle games maybe 4 hours a week, usually on weekend long-sessions or when a new release drops. I quit when nothing happens on screen for more than 2-3 minutes, when the UI is unreadable at 720p, or when there's no personality for me to react to. My audience is 13-25.

---

## 1. Verdict

**Bounce — after ~25 minutes.**

The visual diorama is genuinely strong and the ceremony flow exists, but the ceremony itself is text-driven not visual-driven, audio is entirely placeholder, and the most clippable loops (route returns, ascension) produce stamp overlays and a modal sequence — not screen-filling celebration states. For the first hour, a viewer at 720p is watching a panel of small cards update and a scrolling log. Dead air risk is high between route returns. The world tone is compelling enough to recommend the game, but the current implementation doesn't produce the clip moments needed to hold a stream audience.

---

## 2. Honeymoon (first 5 min)

The title screen lands well. `TitleOverlay.tsx` has a hero image (`gearwell_works_title_1280.webp`), a tight tagline ("Climb the deeps."), and a world-flavor paragraph ("You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning."). The button says "Enter The Works." That's strong camera personality. On stream, I'm reading that aloud and chat is already asking about the lore.

The Stage diorama fires immediately: animated gears (CSS `wta-spin` / `wta-spin-rev`), teal-amber-violet color language, live reservoir fills for Light, Charge, Height. The gear speed responds to work intensity (`machineSpeed` = `0.5 + workIntensity * 58 + refineryIntensity * 28`). The visual is alive. This is the best 3 minutes of the stream.

Problems start at minute 4. The player's first action is clicking "Crank" and watching Scrap tick up by 6. The clicker hotspot (`wta-clicker-hotspot`) shows `+N scrap` but that number is small. At 720p, resource chips in the topbar are `min-width: 110px` with `font-size: 14px` for the label and the value — readable, barely. The rate delta (`+0.2 scrap/s`) is visible on desktop but hidden at `max-width: 480px`.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

The Stage state machine is the best hook. `Stage.tsx` derives `visualPhase` from `stageVisualModel` and surfaces distinct states: `fresh`, `working`, `refining`, `routeActive`, `routeReturned`, `routeReady`, `ascendReady`, `ascending`, `cycleMemory`. When ascend is ready, a gold halo (`ascentHalo` radial gradient, `wta-stage-ascent-halo` rect) fills the diorama and the charge battery shifts to hardglow filter with glowing particles. `overlayTitle` reads "Major Expedition charged." That's a readable moment. I can point at the screen and tell chat "we're about to ascend."

The Route Return stamp event is also clippable: a full overlay card appears on the SVG at `translate(202, 280)` showing "ROUTE RETURN / FIRST CLEAR / [route name] / [reward]". The route spine flashes white (`#fff2c0` stroke, width 4), a teal secondary streak fires, and a handoff bundle animates tokens down the rail. This is the best recurring clip in the first hour.

**What bores me:**

Between route returns, the Stage mostly shows: gear spin, fixer dots bobbing, reservoir fills rising slowly. The fixer dot animation wobble (`Math.sin(state.t / 220 + i) * 18`) is subtle at 720p. A viewer can't read that something is happening. Dead air window = 35–35 seconds for Deep Haul, up to 35 seconds for Cathedral Route. That's long for stream.

The panel side is fully text. `AscendPanel.tsx` renders cards with `wta-card-title`, `wta-card-desc`, `wta-card-meta`, `wta-requirement-list` — all small 14px text. The Watershed section expands a `<details>` element. The perk grid is cards with "Buy" buttons. Nothing in the panels fires visually. At 720p, this reads as a mobile browser form, not a game.

The Ticker is a `<details>` element showing the last 6 log entries in `12px`-equivalent spans — invisible to viewers at 720p. The log text is good ("Vent Run returned with 14 scrap, 10 power") but it's displayed in a collapsed drawer that most viewers won't see.

**Ascension ceremony:**

`AscendPanel.tsx` lines 48-86 and 489-522 define the ceremony. It's a stepped modal overlay: `confirmOpen` → confirm card → `ceremonyStepIndex` stepping through `majorExpeditionCeremonyPlan(state)` at 520ms intervals (or 80ms reduced motion). Each step shows `activeCeremonyStep.label` + `.detail` in a card with a list of "Filed / Now / Next" steps.

This is narrative, not visual. The overlay is `wta-confirm-card` inside `wta-confirm-overlay` — it covers the diorama with a dark card. The ascension reward (`+N Cogs / +N Turns Above`) is displayed as text. No particle burst, no tier-unlock animation, no world-expansion reveal. At second 1 of the ceremony I have something to read to chat. By second 4 I'm reading more text cards. By second 8, the cycle resets and I'm back at the diorama. The ceremony window is too text-heavy to clip.

**Watershed:**

`watershed.ts` has the right mechanical architecture — echo compression multiplier, proof marks, the "Above Engine" gate — but the UI surface in `AscendPanel.tsx` lines 212-272 renders it as a card with a `<details>` reset contract and a "Hold Watershed" button. `watershedReport.ready` flips the button to `is-primary-action` style. No visual event fires on the Stage when Watershed completes. The `completeWatershed` action dispatches to engine, but `deriveStageVisualModel` would need to reflect a watershed phase to animate anything. I don't see that phase in `Stage.tsx`'s `StageVisualPhase` type.

---

## 4. Day 7

I don't come back. The game doesn't generate content I can thumbnail. The clip candidates — route return stamp, ascend halo — are embedded in an SVG panel that competes for screen space with the right-side text panels. On a standard stream layout, the diorama occupies roughly half the screen. The other half is small-text cards. Viewers who followed stream 1 might look up the game on Steam. They won't rewatch VODs.

The world tone is strong enough that I'd genuinely recommend the game in an outro, and my audience would probably "drop link" if they'd been watching during a route return flash. But sustained stream hours won't happen without visual climax states.

---

## 5. Top 3 Concerns

**Concern 1 — Ascension ceremony is text, not spectacle.**
Files: `src/reimagined/components/AscendPanel.tsx` lines 489-522, `src/reimagined/sim/diagnostics.ts` (implied by `majorExpeditionCeremonyPlan`).
The stepped modal replaces the diorama with a dark card. At the moment my viewers most expect a big visual — the ascension itself — the screen goes card-UI. No particle system, no tier-reveal, no full-screen animation. The ceremony text is good writing but it's not clip content. A 720p viewer sees: dark overlay → text → text → text → reset. Compare: NGU Idle plays a banner; Idle Heroes shows a full-screen gacha pull. WTA shows a bulleted list.

**Concern 2 — Dead air between route returns, no interval visual.**
Files: `src/reimagined/components/Stage.tsx` (fixer dot wobble amplitude too small), `src/reimagined/sim/content.ts` (durationMs: 35000 for Cathedral Route).
Cathedral Route takes 35 seconds. Deep Haul 22 seconds. During those windows the Stage shows slow gear spin and tiny dots. The `wta-charge-particles` animation (5 circles moving up the charge battery) is the liveliest thing happening and it's confined to a 52×150px column. Chat will ask if the game froze.

**Concern 3 — Audio is completely unimplemented.**
File: `src/reimagined/sim/audioHooks.ts` lines 1-64.
All three hooks (`route_return`, `project_complete`, `major_expedition`) have `assetStatus: "Hook only; no [X] audio asset is claimed."` Audio hooks are defined but no sounds exist. On stream I need audio events my mic can react to — a sting when a route returns, a bigger sound for ascension. Without audio, the streamer's emotional reaction has to come from reading small text. That doesn't create clip moments. The hook architecture is correct; the assets are missing.

---

## 6. What Would Convert Me

**Single change that most improves streamability:** Give ascension a full-screen visual state on the Stage, not a card overlay.

When `ceremonyStepIndex` is active, instead of covering the diorama, transition the Stage to a dedicated `ascending` phase that fills the SVG: the tier labels (`TierLabels`) animate upward, the charge battery overflows, the route spine lights up white and traces toward "The Gears" label, and a brief particle burst runs at the top. The existing `ascentHalo` radial gradient shows the capability is already there — the amber halo fires at `ascendReady`. Push that to a full-screen cascade on confirm. Duration 3-4 seconds. That's one clip per ascension cycle, every hour of play.

Secondary: route return stamp is already clippable — make it bigger. Currently `translate(202, 280)` within the 480×640 SVG at roughly 368×236 visible width. Bump the stamp to fill more of the upper-third and hold for 4-6 seconds instead of dismissing on the next tick. The `wta-route-return-backplate` image is already loaded — use it as a full-bleed backdrop during return events.

Audio earcons for route return and ascension would complete the package. The hooks exist in `audioHooks.ts` — the game just needs the assets wired.

---

## Evidence Index

| Claim | File | Lines |
|---|---|---|
| Ceremony is text modal | `AscendPanel.tsx` | 449-522 |
| Ascend halo exists but limited | `Stage.tsx` | 139-148 |
| Audio all placeholder | `audioHooks.ts` | 19-45 |
| Route return stamp dimensions | `Stage.tsx` | 1026-1049 |
| Ticker is collapsed details | `Ticker.tsx` | 7-29 |
| Dead air duration | `content.ts` | 59-83 |
| Watershed has no stage event | `watershed.ts` + `Stage.tsx` | — |
| Resource chip readability | `style.css` | 146-157 |
| Title screen personality | `TitleOverlay.tsx` | 10-36 |
