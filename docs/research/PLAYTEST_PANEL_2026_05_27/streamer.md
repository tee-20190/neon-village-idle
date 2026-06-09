# Playtest Verdict — Twitch/YouTube Streamer
**What Turns Above (2026-05-27)**

I am a variety streamer. I play idle games 3-4 hours a week, usually weekend long-sessions or when a new release drops. I quit when nothing happens on screen for more than 2-3 minutes, when the UI is unreadable at 720p, or when there's no personality to react to. My audience is 13-25. I judge by: is this STREAMABLE?

---

## 1. Verdict

**Bounce — after ~25 minutes.**

Phase 1+2 remediation added Expedition Readiness tracking, Route Memory primer warnings, and Works Posture dial — all meaningful progression clarity improvements. None of them move the streamability needle. The core problem from 2026-05-26 is unchanged: ascension ceremony is text-modal, audio is entirely placeholder, and the only true clip moment (route return stamp) is still a 368×236px overlay in a shared SVG. A viewer at 720p is still watching cards update between route returns.

---

## 2. Honeymoon (first 5 min)

Title screen still delivers. `TitleOverlay.tsx:10-36` has the hero image (`gearwell_works_title_1280.webp`), tight tagline "Climb the deeps.", and the world-flavor pitch: "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning." I read that aloud; chat asks questions. Strong camera personality, sponsor-safe world tone, zero red flags.

Stage fires immediately: gear spin, teal-amber-violet reservoirs, fixer dots wobbling. `Stage.tsx:54-61` ties `machineSpeed` to `workIntensity * 58 + refineryIntensity * 28` — visually responsive to game state. The topbar at `style.css:32-44` now shows "What Turns Above / Cycle N - The Works" with a `wta-rate-summary` strip. Readable at 720p during these first minutes.

Problems start at minute 4. The topbar shows up to 3 primary resources; everything else folds into a "Ledger" drawer (`ResourceBar.tsx:47-57`). At 720p, resource rates (delta strings) are visible on desktop but `style.css:75` hides `wta-resource-delta` below 920px. Chat can't read the production numbers.

---

## 3. Day 1 (first session, ~60-90 min)

**Most clippable moment:** Route return stamp event. `Stage.tsx:1142-1179` renders a hex-edged overlay at `translate(202, 280)` with "ROUTE RETURN / FIRST CLEAR" header, route name, reward rows, and a gold circle stamp. The route spine flashes `#fff2c0` stroke-width-4, teal secondary streak fires, token bundle animates down the handoff rail. I can point at screen and tell chat exactly what happened. This is still the best clip in the first hour and it's unchanged from 2026-05-26.

**New Phase 1+2 surfaces — streaming value assessment:**

Expedition Readiness (`AscendPanel.tsx:157-176`) adds a progress bar showing readiness percent with colored badge ("X% / Ready"). That's genuinely readable at 720p — a progress bar is camera-friendly. But it's on the right-side panel, competing for screen space. Chat won't notice unless I frame it. Still: better than raw requirement numbers.

Works Posture dial (`AscendPanel.tsx:653-716`) adds a `wta-posture-dial` radio group with arrow indicator. The dial responds to `--wta-posture-index` CSS custom property. Visually it's a horizontal button strip with an arrow — readable at stream resolution. My reaction hook: "I'm picking my posture for next cycle — do I go Surge or stay Balanced? Chat, vote." That's one interactive segment per ascension. Weak clip, decent engagement hook.

Route Memory primer warning (`AscendPanel.tsx:519-527`) fires a `wta-warning-card` in the confirm overlay when primer isn't authored. Good UX, invisible to viewers.

**What bores me:**

Between route returns: gear spin + slow reservoir fills + tiny fixer dot wobble. Cathedral Route takes 35 seconds (`content.ts` line ~80: `durationMs: 35000`). During that window the Stage shows no new information. The `wta-charge-particles` animation (`Stage.tsx:934-952`) — 5 circles drifting up a 52×150px column — is the liveliest thing active. Chat will ask if the game froze.

**Ascension ceremony — unchanged:**

`AscendPanel.tsx:80-92, 496-578` — the ceremony steps at 520ms intervals through `majorExpeditionCeremonyPlan` cards inside `wta-confirm-overlay`. Each step is label + detail text + a "Filed / Now / Next" list. The Stage is hidden behind the dark overlay. The diorama — the game's strongest visual surface — goes dark precisely when the viewer most expects spectacle. No particle burst, no tier-expand animation, no full-screen cascade. After the ceremony the cycle resets and I'm back at fresh Stage. The `ascending` phase in `StageVisualPhase` exists as a type but the ceremony overlay covers it.

**Watershed (`AscendPanel.tsx:254-314`):**

Watershed section renders a card with readiness rows, a `<details>` reset contract, and a "Hold Watershed" button. When ready, the button gets `is-primary-action` class. No Stage event fires. `Stage.tsx` has no `watershed` phase in its visual model. Same as 2026-05-26.

**Audio — unchanged (`audioHooks.ts:23-64`):**

All four hooks (`manual_crank`, `route_return`, `project_complete`, `major_expedition`) have `assetStatus: "Procedural Web Audio bridge; no final [X] asset is claimed."` The hook architecture is correct. The assets don't exist. On stream, when a route returns or ascension fires, my mic catches silence. That kills the reaction clip.

---

## 4. Day 7 / long-arc

I don't return. The Posture dial gives me one new decision per cycle — that's a genuine mid-game engagement hook — but it doesn't generate visual content. The Expedition Readiness bar is a progress surface I could show chat ("we need 72% more Insight") but it's not a clip.

The world tone is strong enough I'd mention the game in an outro and my audience would "drop link" during a route return flash. Sustained stream hours don't happen without a visual climax state at ascension.

---

## 5. Cross-archetype conflicts

The Expedition Readiness and Works Posture additions are high value for the incremental-vet and theorycrafter archetypes — more legible decision surfaces, better planning hooks. They cost zero streamability value but also add zero. The Posture dial's CSS (`style.css` implied via `--wta-posture-index`) may render as a subtle arrow that reads as a button strip at 720p — I'd need to verify but it's not a visual liability.

Sponsor safety: no issues detected. Content language throughout — "Fixer," "The Works," "Gearwell," "Major Expedition" — is clean. No adult themes, no violence, no flagged terminology. The C-word ban is respected everywhere I read. Green baseline for brand-safe sponsors.

---

## 6. Recommended next move

One change that flips the verdict: give ascension a Stage-filling visual transition rather than a card overlay.

When `ceremonyStepIndex` is active, suppress the `wta-confirm-overlay` and instead transition Stage to a dedicated `ascending` phase: tier labels (`Stage.tsx:317-328`, `TierLabel` components) animate upward at CSS, the `ascentHalo` radial gradient (`Stage.tsx:125-129`) expands to full coverage, the route spine (`Stage.tsx:330-409`) traces white from base to top, and charge particles burst at full opacity. Duration 4-5 seconds. The existing `ascentHalo` and `wta-route-spine-lit` animation surfaces prove the capability is there. This is one clip per ascension cycle, every session.

Secondary: route return stamp is already the best clip moment — hold it longer. Currently it dismisses on state change. Extend to 4-6 seconds minimum hold before clearing `model.phase === "routeReturned"`. Use `gearwell_route_return_backplate_1280.webp` (already loaded at `Stage.tsx:30-33`) as a full-bleed backdrop during return events rather than the current clipped rect at `34, 80, 368, 236`.

Third: one audio earcon for route return. The hook is wired at `audioHooks.ts:37-44`. Any procedural Web Audio sting — even a single sine-wave chord — gives me something to react to on mic.

Works Posture dial is a free engagement win as-is. Keep it.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict line: **"Bounce — after ~25 minutes."**

**Held. No shift.**

Phase 1+2 delivered real improvements to player panel legibility: Expedition Readiness progress bar (`AscendPanel.tsx:157-176`), Works Posture dial (`AscendPanel.tsx:653-716`), Route Memory primer gate (`AscendPanel.tsx:519-527`). These are correctness fixes and planning surfaces. They helped the incremental-vet and theorycrafter archetypes. They did not address the three streamability blockers I named in 2026-05-26:

1. Ascension ceremony text-modal — unchanged. `AscendPanel.tsx:496-578` is identical in structure to prior panel's lines 489-522.
2. Dead air between route returns — unchanged. No new Stage animation phase added for mid-route intervals.
3. Audio assets missing — unchanged. `audioHooks.ts` asset status strings are identical to 2026-05-26: "Procedural Web Audio bridge; no final [X] asset is claimed."

The file:line change that would have moved me: a new `ascending` phase in `Stage.tsx`'s `StageVisualPhase` union type with a full-SVG visual sequence replacing the confirm overlay during ceremony steps. That did not land. Verdict stays Bounce.

---

| Claim | File | Lines |
|---|---|---|
| Ceremony text modal — unchanged | `AscendPanel.tsx` | 496-578 |
| Audio placeholder — unchanged | `audioHooks.ts` | 27-45 |
| Route return stamp dimensions | `Stage.tsx` | 1142-1179 |
| Expedition Readiness bar (new) | `AscendPanel.tsx` | 157-176 |
| Works Posture dial (new) | `AscendPanel.tsx` | 653-716 |
| Route Memory primer warning (new) | `AscendPanel.tsx` | 519-527 |
| Ascend halo — exists, capped | `Stage.tsx` | 125-129, 152-161 |
| Rate delta hidden at 920px | `style.css` | 75 |
| Title screen personality | `TitleOverlay.tsx` | 10-36 |
| Route backplate asset loaded | `Stage.tsx` | 30-33 |
