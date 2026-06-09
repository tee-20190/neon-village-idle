# Steam Page Readiness P0

Date: 2026-05-10
Source spec: `docs/archive/STEAM_PROFITABILITY_OPERATING_PLAN_2026_05_10.md`
Primary criterion: Steam-page-ready and June 2027 Next-Fest-anchored, not feature-complete.

## Verdict

P0 is a page packet and capture plan. It does not add systems, routes, resources,
NPCs, backend, cloud saves, new visual assets, or new progression layers.

Done for this packet means:

- Steam-facing copy is ready for a page mock.
- The first six screenshot slots are mapped to current build surfaces or explicit capture gaps.
- The 30-second trailer has a timed beat plan.
- Capsule directions preserve three candidates instead of collapsing to one.
- The June 2027 Steam Next Fest plan replaces older September-2026-marketing and floating-Next-Fest language.
- Public-copy lint has a repeatable recipe.

## S1 - Steam Identity And Copy

### Working Title

Primary working Steam title: **Neon Village Idle**

Status: use as the page title unless brand testing disproves it.

Candidate rationale:

| Candidate | Use | Rationale |
|---|---|---|
| Neon Village Idle | Working Steam title | Clear genre signal, short, page-readable, and aligned with the project name. |
| Neon Village | Backup brand title | Cleaner brand, but weaker genre signal in Steam browse surfaces. |
| Rainline Commons | World/subtitle candidate | Strong setting name, but unclear as the main title for cold Steam traffic. |

### Public Tagline

> Rebuild a rain-soaked neon village, one expedition at a time.

Alternate:

> Send crews beyond the rainline and rebuild a neon village that remembers every return.

### Short Description

> A cozy expedition idle where your rainline village changes as crews return with strange finds. Grow supplies, plan routes, collect drops and companions, and make every reset leave memory on the world.

### Long Description

```text
Neon Village Idle is a cozy expedition idle about rebuilding a rain-soaked neon village after every journey beyond the rainline.

Grow supplies, prepare crews, and send them through flooded routes in search of useful scraps, strange drops, route memories, and tiny companions. When they return, your village changes: lights come on, civic projects take shape, habitats fill, and the map of the world slowly becomes less blank.

Every reset is a departure, not an erasure. Major expeditions leave permanent memory behind, making later runs smoother and revealing more of the rainline.

Build the village. Send the crews. Bring the world back home.
```

### Candidate Steam Tags

- Idler
- Cozy
- Casual
- Resource Management
- Automation
- Simulation
- Singleplayer
- Atmospheric
- Relaxing
- Strategy

### Price Assumption

Working price assumption: **$7.99 Early Access**, with a planned 1.0 bump to
the $9.99-$12.99 range if content depth and review quality support it.

This is an assumption for page planning, not a final price lock.

## S2 - Public-Copy Lint Checklist

Steam-facing copy must not use the banned genre descriptor in:

- [ ] Steam title
- [ ] short description
- [ ] long description
- [ ] capsule text
- [ ] trailer title cards
- [ ] screenshot captions
- [ ] public devlog headlines
- [ ] YouTube or Steam upload metadata

Use these phrases instead:

- rain-soaked neon village
- rainline village
- flooded neon village
- cozy neon expedition idle
- near-future rain village

Repeatable lint recipe:

```powershell
rg -n -i "cyber[p]unk" docs\STEAM_PAGE_READINESS_P0.md docs\STEAM_VISION.md src\ui\TitleScreen.tsx src\ui\TitleScreen.css src\ui\CreditsModal.tsx
```

Expected result for Steam-facing copy blocks: no matches. If the command finds
an internal-only design note, confirm it cannot be copied into public store copy
before accepting it.

## S3 - June 2027 Next Fest Backward Plan

Primary festival anchor: **June 2027 Steam Next Fest**.

| Date / window | Role | Commitment |
|---|---|---|
| 2026-05-24 | P0 readiness | Steam-page packet complete: copy, capsule directions, screenshot targets, trailer storyboard, first devlog draft, capture plan. |
| 2026-06-24 | P1 traction gate | Steam page live with at least 250 wishlists, 3 cozy-streamer or idle-creator cold reactions to 60-second capture, and 1 public devlog with engagement signal. |
| 2026-08-08 | P2 demo-shape gate | Repeatable demo arc: new game -> first civic project -> route return -> visible village reaction -> retention hook preview. |
| October 2026 | Quiet wishlist seeding | Page already live; devlog and capture cadence active; no Next Fest target. |
| February 2027 | Demo rehearsal / beta gate | Controlled or public demo rehearsal, feedback synthesis, bug-surge plan, trailer/screenshot dry run. Not the primary Next Fest. |
| June 2027 | Primary Steam Next Fest | Polished demo, trailer, screenshots, page, streamer outreach, and launch-funnel campaign active. |
| 4-8 weeks after June 2027 Next Fest | EA launch window | Launch only if demo/page traction clears thresholds; otherwise slip launch instead of lowering demo quality. |

## S4 - Six Screenshot Targets And Capture Mapping

| Priority | Screenshot target | Current support | Capture route | Gap status |
|---:|---|---|---|---|
| 1 | Living village hero | Partially wired | `TitleScreen` is live, Rainline Plate/hub surfaces are live, and default new-game boot reaches the living village. | **Capture gap:** add or use a clean `steam-living-village` QA state with no panel open and several visible project/world reactions. Current QA states usually open a panel over the scene. |
| 2 | Atlas / world reveal | Wired | `http://127.0.0.1:5173/?qaState=visual-evidence-ledger` opens Atlas with the evidence ledger/postcard state. | No code gap for page mock; final art/content acceptance still needed. |
| 3 | Expedition route choice | Wired | `http://127.0.0.1:5173/?qaState=first-route-return` opens Lantern Gate with route choice context and selected route state. | No code gap for page mock. |
| 4 | Return reward | Wired | `http://127.0.0.1:5173/?qaState=visual-reveal-cards` opens a route-return/reveal-card surface with drops and companion reveal data. | No code gap for page mock; final icon art quality remains a content polish issue. |
| 5 | Civic project completion | Partially wired | `http://127.0.0.1:5173/?qaState=first-project-ready` opens Project Board with a build-ready state. | **Capture gap:** for the ideal before/after screenshot, add a capture-only project-completed state or manually capture before clicking and after visible village reaction. |
| 6 | Cozy collection / habitat | Wired | `http://127.0.0.1:5173/?qaState=visual-companion-habitat` opens Companion Habitat with displayed companion/codex state. | No code gap for page mock; final companion art acceptance remains a polish issue. |

## S5 - First Three Capture Surfaces

The first capture/wire-up priority is locked:

1. **Title / home / living hub presentation**
   - Status: wired, but the best store screenshot still needs a clean living-village QA state with no panel occlusion.
   - Why first: it proves the page fantasy in one glance.

2. **Atlas / world reveal**
   - Status: wired through `AtlasPanel`, `AtlasEvidenceLedger`, and `?qaState=visual-evidence-ledger`.
   - Why second: it makes "beyond the rainline" concrete without overpromising playable villages.

3. **Habitat / companion**
   - Status: wired through `CompanionHabitatPanel` and `?qaState=visual-companion-habitat`.
   - Why third: it is the strongest cozy retention surface and the clearest collection hook.

Dispatch Locker follows after those three unless capture tests prove it outperforms Atlas or Habitat.

## S6 - Thirty-Second Trailer Storyboard

| Time | Visual beat | Public-copy-safe title card |
|---:|---|---|
| 0-4s | Rainy painted village, warm windows, lantern lines, rain motion. | A cozy neon idle village. |
| 4-8s | Grow/craft/prepare loop: supplies, parts, project readiness. | Build supplies. Plan routes. |
| 8-13s | Lantern Gate dispatch and route choice. | Send crews beyond the rainline. |
| 13-18s | Return/reveal card: strange find, companion, or route memory. | Bring back strange finds. |
| 18-23s | Project Board action visibly changes the village. | Turn discoveries into civic upgrades. |
| 23-27s | Atlas/world memory/reset preview. | Every departure leaves memory behind. |
| 27-30s | Title/capsule composition and platform CTA. | Wishlist Neon Village Idle on Steam. |

Trailer upload lint: title, subtitles, captions, title cards, voiceover, and metadata use the S2 checklist.

## S7 - Capsule-Art Directions

All three directions remain valid test candidates. Do not collapse this to one
winner until thumbnail tests or cold reactions say so.

For each direction, use the locked painterly preamble and palette guidance from
`visuals/prompts/imagen.md` / `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`, then append
the direction-specific subject text below. Public text overlays must use only the
text angles listed here.

### Direction A - Living Rainline Village

Public text angle:

> Build the village beyond the rain.

Prompt-ready subject:

```text
Steam capsule key art for Neon Village Idle. A rain-soaked neon village at night, wide readable composition, Lantern Gate and the warm hub buildings visible as the emotional center. Wet cobblestone, patched glass, mint lantern cables, amber windows, sky-blue rain reflections, and violet relay lights in the far distance. Include one small Miri-like silhouette or tiny companion silhouette near the foreground for scale, but keep the village itself as the hero. The title lockup area must remain readable at capsule size; leave a darker rain-sky pocket for the logo without painting any final text into the art. No weapons, no combat, no clean corporate tech, no hot-pink/red-magenta palette, no pure white surfaces, no readable background signage.
```

Rejection criteria:

- Reads as generic city skyline instead of a maintained village.
- Title/logo space is too busy at capsule size.
- Palette drifts into red-magenta or clean corporate sci-fi.
- No visible cozy maintenance details.

TOOL: NB2 Pro
SELF-GRADE: 14/15 predicted
PREDICTED FAILURE MODE: The output may become a skyline instead of a lived-in village.
NEGATIVE INSURANCE: "Lantern Gate and warm hub buildings visible as the emotional center; the village itself as the hero."

### Direction B - Beyond The Rainline

Public text angle:

> Send crews beyond the rainline.

Prompt-ready subject:

```text
Steam capsule key art for Neon Village Idle. Foreground: the Lantern Gate at the edge of the rainline, strung mint and amber lanterns glowing through heavy rain. Midground: two or three small crew silhouettes crossing from the village threshold into flooded neon streets, carrying packs and a covered lantern. Background: distant pylons and a strange glowing find barely visible beyond the rain curtain. The mood is hopeful expedition mystery, not danger. Keep the composition readable at thumbnail size: one gate shape, one crew crossing shape, one strange-find glow. Reserve a darker upper-left or upper-right pocket for the title lockup; do not render final text inside the art. No weapons, no chase scene, no monsters, no hot-pink/red-magenta palette, no pure white surfaces, no readable background signage.
```

Rejection criteria:

- Looks hostile or combat-forward.
- Crew silhouettes overpower the village identity.
- Strange find becomes a generic magic orb instead of a found-object promise.
- Gate silhouette is unreadable at small size.

TOOL: NB2 Pro
SELF-GRADE: 13/15 predicted
PREDICTED FAILURE MODE: The image may over-index on danger and undercut cozy idle tone.
NEGATIVE INSURANCE: "The mood is hopeful expedition mystery, not danger."

### Direction C - Cozy Collection Hook

Public text angle:

> Every return brings something home.

Prompt-ready subject:

```text
Steam capsule key art for Neon Village Idle. A cozy habitat/window-shelf scene inside the rainline village: three small companion silhouettes perched among patched glass, mossy cups, tiny repaired drone parts, and a rare glowing charm/drop on a cloth mat. Through the wet window behind them, the neon village and Lantern Gate are visible in soft focus. The companion shapes must be readable as charming collected friends without becoming cartoon mascots. Keep one rare find as the focal sparkle, with amber window light, mint moss glow, sky-blue rain reflections, and violet pylon pinlights outside. Reserve a calm dark pocket for the title lockup; do not paint final text into the image. No cute overload, no toy-store palette, no hot-pink/red-magenta palette, no pure white surfaces, no readable background signage.
```

Rejection criteria:

- Reads as a pet game instead of an idle village with expeditions.
- Companions look too mascot-like or childish.
- The village is not visible enough to carry the core fantasy.
- Rare drop becomes jewelry advertising instead of a game reward.

TOOL: NB2 Pro
SELF-GRADE: 12/15 predicted
PREDICTED FAILURE MODE: The output may sell companion collection but lose the expedition-idle identity.
NEGATIVE INSURANCE: "Through the wet window behind them, the neon village and Lantern Gate are visible in soft focus."

Recommended first A/B test: Direction A vs Direction B. Direction C becomes a secondary/social asset unless companion feedback is clearly strongest.

## S8 - P1 Real Traction Gate

The old 45-day stated-intent gate is replaced by real traction.

Deadline: 2026-06-24

Done means:

1. Steam page is live.
2. Steam page has at least **250 wishlists**.
3. At least **3 cozy-streamer or idle-creator cold reactions** have been collected from a 60-second capture or page mock.
4. At least **1 public devlog** has been published.
5. That devlog has an engagement signal: meaningful comments, replies, repost/share, wishlist lift, inbound creator interest, or non-dev discussion.

Stated intent from cold readers may be auxiliary evidence, but it does not satisfy the gate.

## S9 - P2 Demo-Shape Gate

Deadline: 2026-08-08

Done means the project has a short, repeatable Steam demo arc:

1. New game -> first civic project -> route return -> visible village reaction.
2. First major expedition/reset is playable or represented by a polished preview beat.
3. Drop or companion retention hook is visible.
4. Build can be captured cleanly without debug artifacts.
5. External testers can finish the intended demo arc without developer narration.
6. The capture route can produce at least four of the six planned Steam screenshots.

Failure response: reduce roadmap scope before adding systems.

## S10 - Profitability Risk Register

| Risk | Likelihood (H/M/L) | Impact (H/M/L) | Mitigation | Owner |
|---|---|---|---|---|
| Schedule overcommit from feature work continuing ahead of page validation | H | H | Treat P0/P1/P2 gates as blockers for non-critical feature expansion. | Dev |
| Marketing capacity competes with implementation capacity | H | H | Batch weekly capture/devlog work; keep copy packet reusable; avoid bespoke posts every time. | Dev |
| Wishlist runway starts too late | M | H | Steam page live by P1; October 2026 is seeding, not page creation. | Dev |
| Demo conversion unclear without narration | M | H | P2 external tester gate requires finishing the demo arc without developer narration. | Dev + testers |
| Content density still feels thin by page launch | M | H | Keep screenshots focused on living world, Atlas, Habitat, route return, and civic change; content multiplication remains scoped to demo proof. | Dev + Codex |
| Store-page coherence drifts across capsule, screenshots, trailer, and devlogs | M | H | Use this packet as copy/capture source of truth; public-copy lint before every outward asset. | Dev |
| External pulse-checks are hard to recruit | M | M | Start with small creator/cold-reaction list; reuse 60-second capture; log refusals as signal, not silence. | Dev |
| Reviewer-bait from overpromising multiple villages or huge world scope | M | H | Follow `docs/WORLD_ASCENSION_SPINE.md`: one future-village preview beat, not playable N villages. | Dev + Codex |
| Capsule direction A/B/C fails thumbnail clarity | M | H | Test A vs B first; reserve C for social unless companion feedback wins; reject red-magenta/corporate drift. | Dev + external reviewers |
| 250-wishlist P1 target proves unrealistic | M | H | Log concern, do not lower gate without dev sign-off; improve page/capture before lowering traction bar. | Dev |

## S11 - STEAM_VISION Update Requirement

`docs/STEAM_VISION.md` must reflect:

- marketing/page readiness starts now, not around September 2026;
- June 2027 Steam Next Fest is the primary launch-funnel anchor;
- the old locked pitch line no longer includes the banned public descriptor.

Patch status: completed in this goal run.

## S12 - Schedule Conflict Scan

Scanned files:

- `docs/STEAM_VISION.md`: stale marketing and Next Fest schedule language found and patched.
- `docs/archive/PHASE_1_PLAN.md`: no direct conflict found; it describes Phase 1 product priorities and already says Steam EA appeal is judged by screenshots, short clips, and idle readability.
- `docs/archive/STEAM_PROFITABILITY_OPERATING_PLAN_2026_05_10.md`: source of truth for this P0 packet.

## S13 - Scope Control

No new game systems, routes, resources, NPCs, progression layers, backend,
accounts, cloud saves, or flagship art requests are introduced by this packet.

## S14 - Verification Policy

No code changes were made for this packet. Therefore `npm.cmd run test` and
`npm.cmd run build` are not required by S14.

Required verification for this doc pass:

- public-copy lint against the new Steam-facing packet and patched Steam vision;
- inspect `git diff` to confirm only intended docs changed;
- completion audit against S1-S14.

## First Public Devlog Draft

Working headline:

> Building a Village That Remembers Every Expedition

Draft:

```text
Neon Village Idle is about rebuilding a rain-soaked neon village one expedition at a time.

The core loop is simple: grow supplies, prepare a crew, choose a route beyond the rainline, and bring something useful home. The part I care about most is what happens after the return. A good expedition should not only raise a number. It should leave the village different: lights on in a repaired building, a new mark on the Atlas, a strange find in the Dispatch Locker, a tiny companion settling into the Glowhouse, or a route memory that makes the next run smoother.

That is the current development focus. The village has to be readable in a screenshot before it can ask players for hundreds of hours. The next public milestone is the Steam page packet: short description, capsule directions, six screenshot targets, a trailer beat plan, and a capture route that proves the game in under a minute.

The target is June 2027 Steam Next Fest. February 2027 is the rehearsal milestone; October 2026 is for quiet wishlist seeding. That gives the game time to show its hook early, collect real reactions, and fix the page before the demo has to carry the launch funnel.

Next up: making the first three page surfaces impossible to miss - the living village, the Atlas/world reveal, and the companion habitat.
```

Devlog lint notes:

- No banned public descriptor.
- No promise of multiple playable villages.
- No claim that Steam page is already live.
- No claim that final store assets are accepted.

## Capture Gap List

Existing today:

- `?qaState=visual-evidence-ledger` for Atlas/world reveal.
- `?qaState=first-route-return` for expedition route choice.
- `?qaState=visual-reveal-cards` for return reward/reveal surface.
- `?qaState=first-project-ready` for Project Board readiness.
- `?qaState=visual-companion-habitat` for Habitat/companion surface.
- Title screen and default new-village boot for first impression.

Still needed:

- Clean living-village hero capture with no panel open and visible progress/reaction state.
- Civic project before/after capture state if a single image cannot show the completed-village change clearly.
- Final Steam upload asset acceptance for capsules, trailer, and screenshots.
- External cold-reaction feedback on 60-second capture.

## First Three Surface Status

| Surface | Status | Evidence |
|---|---|---|
| Title/Home/Living Hub | Partially wired | `src/ui/TitleScreen.tsx`, title assets, and hub scene exist. Clean no-panel progress capture is the main gap. |
| Atlas/World Reveal | Wired | `src/ui/AtlasPanel.tsx`, `src/ui/AtlasEvidenceLedger.tsx`, and `?qaState=visual-evidence-ledger`. |
| Habitat/Companion | Wired | `src/ui/CompanionHabitatPanel.tsx` and `?qaState=visual-companion-habitat`. |

## Banned Descriptor Patch Log

Found and patched:

| File | Location | Change |
|---|---|---|
| `docs/STEAM_VISION.md` | old `Pitch test (locked)` line near top of file | Replaced with Steam-facing rainline/neon wording that avoids the banned public descriptor. |

Not patched:

- Internal visual prompt files may still contain negative references or private style taxonomy. They are not Steam-facing copy blocks, but any text copied into public copy must pass S2.

## Single Next Implementation Slice

Highest-profit next implementation slice:

**Add a clean Steam capture QA state for the living village hero and civic before/after.**

Why:

- It directly improves screenshot slot 1, the highest-leverage first-fold asset.
- It avoids new systems.
- It lets trailer beat 0-4s and screenshot target 1 capture the hook without panel occlusion.
- It makes future page mock testing cheaper and more repeatable.

## Completion Checklist

- [x] S1 title, copy, tags, and price assumption documented.
- [x] S2 public-copy lint checklist and grep recipe documented.
- [x] S3 June 2027 Next Fest backward plan documented.
- [x] S4 six screenshot targets mapped to current states or capture gaps.
- [x] S5 first three capture surfaces prioritized.
- [x] S6 30-second trailer storyboard documented.
- [x] S7 three capsule-art directions preserved with prompt-ready briefs, rejection criteria, and handoff blocks.
- [x] S8 real P1 traction gate documented.
- [x] S9 P2 demo-shape gate documented.
- [x] S10 profitability risk register documented with at least 8 risks.
- [x] S11 `docs/STEAM_VISION.md` patch required and completed.
- [x] S12 schedule conflict scan documented.
- [x] S13 no implementation scope added.
- [x] S14 code test/build not required because this is a doc-only pass.
