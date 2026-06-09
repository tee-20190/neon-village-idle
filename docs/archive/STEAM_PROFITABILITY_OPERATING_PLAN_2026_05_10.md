> **ARCHIVED 2026-06-09** — Drafted late-night 2026-05-10, walked back next day; never an active commitment.

# NEON VILLAGE IDLE — Steam Profitability Operating Plan v2

Date: 2026-05-10
Primary criterion: profitable Steam Early Access launch, not merely a shippable build.
Status: corrected after public-copy lock, real traction gates, and Next Fest schedule anchor. Saved to repo 2026-05-10 with lint-pass patches applied.

---

## Verdict

The build path is credible. The commercial path is the critical risk.

The project already has production momentum: a working core loop, sim authority, saves/offline systems, prestige layers, Electron/Steam plumbing work, painted-hub pivot, and recent test/performance discipline. The existential risk is whether the game accumulates demand early enough, proves its hook to real players, and reaches Steam Next Fest with a demo that converts.

Therefore, from this point forward:

> Feature work is subordinate to demand creation, Steam-page readiness, demo conversion, and player validation.

Marketing does not start in September 2026. Marketing starts now.

---

## Hard public-copy lock

The banned public descriptor (the "c-word" referring to the genre ancestor — see `MEMORY.md → feedback_public_copy_no_cyberpunk.md`) must not appear in any Steam-facing asset:

- Steam title
- Steam short description
- Steam long description
- Capsule art text
- Trailer text
- Screenshot captions
- Devlog headlines intended for public Steam use

Use one of these instead:

- rain-soaked neon village
- rainline village
- flooded neon village
- cozy neon expedition idle
- near-future rain village

Internal design docs may still discuss genre ancestry, but public copy must not ship with the banned term. **Critically: existing internal docs that contain the banned descriptor in pitch-test or copy-source form must be patched, because devs copy from them when writing store copy.** Known instance: `docs/STEAM_VISION.md` line ~17, the "Pitch test (locked)" string. The codex goal below patches this in S11.

### Corrected first-fold promise

> Rebuild a rain-soaked neon village, one expedition at a time.

Alternate tighter variant:

> Send crews beyond the rainline and rebuild a neon village that remembers every return.

### Corrected short description

> A cozy expedition idle where your rainline village changes as crews return with strange finds. Grow supplies, plan routes, collect drops and companions, and make every reset leave memory on the world.

---

## Operating change

Replace the old marketing timing with this:

> Steam page readiness begins now. Store-page, capsule, screenshot, trailer, demo-capture, wishlist, devlog, and external cold-reaction work are Phase P0 and block non-critical feature expansion.

Every future feature slice must answer:

> What store-page screenshot, GIF, trailer beat, demo beat, wishlist signal, or review-safety risk did this improve?

If the answer is "none," the slice is not profit-critical.

---

## Schedule anchor: June 2027 Steam Next Fest

Primary Next Fest target: **June 2027**.

This is the forcing function. Mid-2027 EA is not the actual deadline; the demo festival is.

### Milestone roles

| Date / window | Role | Commitment |
|---|---|---|
| 2026-05-24 | P0 readiness | Steam-page packet complete: copy, capsule briefs, screenshot targets, trailer storyboard, devlog draft, capture plan. |
| 2026-06-24 | P1 traction gate | Steam page live with at least 250 wishlists, 3 cozy-streamer cold reactions to 60s capture, and 1 public devlog with engagement signal. |
| 2026-08-08 | P2 demo-shape gate | Repeatable demo arc: new game → first project → route return → visible village reaction → retention hook preview. |
| October 2026 | Quiet wishlist seeding | Steam page already live; devlog/capture cadence active; no Next Fest target. Use this window to build runway. |
| February 2027 | Demo rehearsal / beta gate | Public or controlled demo rehearsal, feedback synthesis, bug-surge plan, trailer/screenshot dry run. Not the primary Next Fest. |
| June 2027 | Primary Steam Next Fest | Polished demo, trailer, screenshots, page, streamer outreach, and launch-funnel campaign active. |
| 4–8 weeks after June 2027 Next Fest | EA launch window | Launch only if demo/page traction clears thresholds; otherwise slip launch, not demo quality. |

### Why June 2027 over February 2027

February 2027 is too tight once non-feature load is counted. It should become the rehearsal milestone, not the public festival anchor. June 2027 gives the project one extra iteration cycle after beta feedback while still preserving a mid-2027 EA target.

October 2026 is too early for demo polish, but ideal for quiet wishlist seeding if the Steam page is live.

---

## Schedule reality: treat the plan as overcommitted

The apparent buffer is fragile.

Feature implementation alone may fit on paper, but non-feature work is not optional:

| Non-feature load | Budget |
|---|---:|
| Demo build and demo-specific polish | ~4 weeks |
| Beta and bug surge | ~6 weeks |
| Trailer and screenshot capture pass | ~3 weeks |
| Next Fest prep | ~2 weeks |
| External pulse-check and iteration | ~4 weeks |
| Wishlist/devlog campaign cadence | Ongoing drag, not a one-time slice |

Total non-feature load: **~19 weeks plus ongoing campaign drag**.

The project should be managed as already near capacity:

- Best case: roughly 6 weeks slack.
- Worst case: roughly 7 weeks overcommitted.

This means profitability work cannot wait until after feature work. It must run now and must block lower-value feature expansion.

---

## Non-negotiable profit gates

### Gate P0 — 14-day Steam-page readiness gate

Deadline: **2026-05-24**.

Done means the project has all of the following, even if the public Steam page is not submitted yet:

1. Working Steam title (Neon Village Idle, pending brand-test confirmation).
2. Public-copy-safe tagline, short description, and long description.
3. Candidate Steam tags and price assumption.
4. Capsule-art brief with three candidate directions.
5. Six screenshot targets mapped to actual build states, QA states, or capture-only fallback states.
6. Thirty-second trailer storyboard.
7. One capture vertical-slice route.
8. First public-facing devlog draft.
9. A public-copy lint checklist that prevents the banned descriptor from entering Steam-facing copy.
10. Backward plan from June 2027 Next Fest.

Failure response: pause non-essential new systems and finish P0.

### Gate P1 — 45-day traction gate

Deadline: **2026-06-24**.

This gate replaces the weak N=10 stated-intent test.

Done means:

1. Steam page is live.
2. Steam page has at least **250 wishlists**.
3. At least **3 cozy-streamer or cozy/idle creator cold reactions** have been collected from a 60-second capture or page mock.
4. At least **1 public devlog** has been published.
5. That devlog has an engagement signal: meaningful comments, replies, repost/share, wishlist lift, inbound streamer interest, or non-dev discussion.

Stated intent from cold readers may be collected as auxiliary data, but it is not a gate and cannot substitute for wishlists, creator reactions, or public engagement.

Failure response: do not add content density until the first screenshot, page copy, trailer beat, and capture clarity are corrected.

### Gate P2 — 90-day demo-shape gate

Deadline: **2026-08-08**.

Done means the project has a short, repeatable Steam demo arc:

1. New game → first civic project → route return → visible village reaction.
2. First major expedition/reset is either playable or represented by a polished preview beat.
3. Drop or companion retention hook is visible, even if the full systems are not complete.
4. Build can be captured cleanly without debug artifacts.
5. External testers can finish the intended demo arc without developer narration.
6. The capture route can produce at least four of the six planned Steam screenshots.

Failure response: reduce roadmap scope before increasing systems.

---

## Steam identity decision

Use **Neon Village Idle** as the working Steam-facing title unless a brand test strongly disproves it. "Final" is post-test.

"Rainline Commons" remains useful as a world name, subtitle candidate, internal setting name, or lore identity, but "Neon Village Idle" tells Steam users the genre immediately.

### Public copy draft

Tagline:

> Rebuild a rain-soaked neon village, one expedition at a time.

Short description:

> A cozy expedition idle where your rainline village changes as crews return with strange finds. Grow supplies, plan routes, collect drops and companions, and make every reset leave memory on the world.

Long-description skeleton:

```text
Neon Village Idle is a cozy expedition idle about rebuilding a rain-soaked neon village after every journey beyond the rainline.

Grow supplies, prepare crews, and send them through flooded routes in search of useful scraps, strange drops, route memories, and tiny companions. When they return, your village changes: lights come on, civic projects take shape, habitats fill, and the map of the world slowly becomes less blank.

Every reset is a departure, not an erasure. Major expeditions leave permanent memory behind, making later runs smoother and revealing more of the rainline.

Build the village. Send the crews. Bring the world back home.
```

Candidate Steam tags:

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

Avoid public tags/copy using the banned descriptor.

---

## First-fold Steam promise

The first page fold must communicate four things in under 10 seconds:

1. It is an idle game.
2. It is cozy, rain-soaked, and neon without being grimdark.
3. The village visibly changes because of player progress.
4. Expeditions return with discoveries, drops, companions, and permanent memory.

Do not lead with raw management UI. The UI supports the fantasy; it is not the fantasy.

---

## Screenshot set

1. **Living village hero** — rain, hub, Miri, buildings, warm neon contrast.
2. **Atlas / world reveal** — paper map or evidence surface filling in as the world beyond the rainline becomes legible.
3. **Expedition route choice** — Lantern Gate / route dispatch / beyond-rainline promise.
4. **Return reward** — route return with drop/reveal card or equivalent reward moment.
5. **Civic project completion** — Project Board action visibly changes the village.
6. **Cozy collection / habitat** — companion or habitat surface, even if staged from the first implemented version.

Top-three screenshot loudness priority:

1. Living village hero.
2. Atlas / world reveal.
3. Habitat / companion surface.

Dispatch Locker remains mechanically central, but it is visually less screenshot-loud than Atlas. It should still appear in trailer flow or route-return/reveal capture once the first three surfaces are wired.

---

## Capsule directions

### Direction A — Living Rainline Village

Painted hub at night, rain trails, warm windows, Miri or small companion silhouette, lanterns, readable title. This is the safest capsule because it sells cozy identity.

Public text angle:

> Build the village beyond the rain.

### Direction B — Beyond the Rainline

Foreground village lantern gate, crew silhouettes crossing into neon rain/flooded skyline, one strange glowing find. This sells expedition mystery and long-term world promise.

Public text angle:

> Send crews beyond the rainline.

### Direction C — Cozy Collection Hook

Habitat/window shelf with small companion silhouettes, one rare glowing charm/drop, village backdrop behind. This sells collection anticipation, but may be too soft unless the title clearly signals idle.

Public text angle:

> Every return brings something home.

Recommended first test: A vs B. C becomes a secondary/social asset unless companion collection becomes the strongest feedback signal.

---

## Trailer storyboard, 30 seconds

0–4s: Rainy painted village.
Text: "A cozy neon idle village."

4–8s: Grow/craft/prepare loop.
Text: "Build supplies. Plan routes."

8–13s: Lantern Gate dispatch and route choice.
Text: "Send crews beyond the rainline."

13–18s: Return/reveal card.
Text: "Bring back strange finds."

18–23s: Project Board → visible village change.
Text: "Turn discoveries into civic upgrades."

23–27s: Atlas / memory / reset preview.
Text: "Every departure leaves memory behind."

27–30s: Title, capsule composition, "Wishlist on Steam."

Public-copy lint: no banned descriptor in title cards, captions, subtitles, voiceover, or YouTube/Steam upload metadata.

---

## Immediate wire-up rule

No new flagship design surface should be approved until three existing flagship surfaces are wired into the build or converted into capture-ready implementation specs.

Priority order:

1. **Title / home / living-hub presentation** — the first screenshot and first trailer beat.
2. **Atlas / world-reveal surface** — top-three Steam screenshot; makes "beyond the rainline" legible.
3. **Habitat / companion surface** — top retention surface; makes cozy collection visible.

Dispatch Locker + reveal cards move next. They are mechanically central, but the first wire-up wave should maximize screenshot impact.

---

## EA scope survival cut

If the schedule slips, keep the game profitable by preserving the systems that sell the hook, not the systems that complete the lore.

Must survive:

1. Living village with visible state reactions.
2. Expedition route loop.
3. Atlas/world-reveal surface that makes the world beyond the rainline legible.
4. Civic project upgrades that visibly change the village.
5. At least one prestige/memory reset that improves the next run.
6. Expedition Drops initial loop.
7. Companion Collection initial loop.
8. Enough content density to avoid "thin idle" reviews.
9. Steam page, trailer, demo, wishlist campaign, and external pulse checks.

Cut or defer before cutting the above:

1. Companion dock mode.
2. Mobile.
3. Full Sister Recognition Chain.
4. Postcard line accumulation beyond teaser form.
5. Upper-bound route/project counts.
6. Extra conditions.
7. Any third progression family.
8. Pure lore records with no mechanical consequence.

---

## 5-bundle profit-first roadmap

### Bundle 1 — Steam page and capture vertical

Create the public-facing promise, screenshot route, trailer storyboard, short/long copy, capsule briefs, devlog, and first wishlist plan. This starts immediately.

### Bundle 2 — Living village proof

Ensure project completions and key sim events visibly alter the hub. The village-as-living-world hook must be visible before content multiplication.

### Bundle 3 — Atlas / world reveal proof

Wire a screenshot-loud Atlas surface that shows the world filling in. This makes the long arc legible on the Steam page.

### Bundle 4 — Demo arc clarity

New game through first project and first route return must be impossible to misunderstand. Balance sim is necessary but not sufficient; external players must understand it without narration.

### Bundle 5 — Retention hooks: Drops + Companions

Ship Expedition Drops and Companion Collection in first-impression form: guaranteed early reveal, capped power, cozy language, habitat presence, and no casino framing.

---

## Marketing cadence

Minimum viable cadence from now until June 2027 Next Fest:

1. One devlog every two weeks.
2. One screenshot/GIF-worthy surface every week.
3. One external pulse-check every month.
4. One wishlist or page metric review every two weeks after the Steam page is live.
5. Every feature slice must map to a store-page screenshot, GIF, trailer beat, demo moment, or review-safety fix.

---

## Repo-ready Codex goal

```text
/goal STEAM_PAGE_READINESS_P0

Primary success criterion: make Neon Village Idle Steam-page-ready and Next-Fest-anchored, not feature-complete.

Create docs/STEAM_PAGE_READINESS_P0.md and any small supporting capture helpers/specs needed. Do not implement major new systems.

Source spec: docs/STEAM_PROFITABILITY_OPERATING_PLAN_2026_05_10.md. Re-read between iterations for screenshot details, capsule directions, trailer beats, schedule milestones, and capture priorities.

Context:
- Public Steam-facing copy must not use the banned genre descriptor (see MEMORY.md → feedback_public_copy_no_cyberpunk.md). Use "rain-soaked neon village," "rainline village," "cozy neon expedition idle," or equivalent instead.
- Primary festival anchor is June 2027 Steam Next Fest.
- February 2027 is the demo rehearsal / beta milestone.
- October 2026 is quiet wishlist seeding, not a Next Fest target.
- 45-day validation is not N=10 stated intent. It is page/wishlist/creator/devlog traction.

Budget: 2-4 codex-weeks. Stop and report progress if exceeding 4 codex-weeks without all S1-S14 passing. This goal is design/copy/spec work — there should be no large code surface area.

Fallbacks (use these instead of guessing):
- If a decision has multiple valid options (capsule directions A/B/C, title alternatives, screenshot order), preserve all candidates with rationale rather than collapsing to one.
- If existing build state cannot support a screenshot target, specify the lightweight QA-only capture state needed and add it to S4 as a "capture gap" rather than blocking.
- If the 250-wishlist target appears unrealistic given comp-set data found in repo, log the concern in the risk register but do NOT lower the gate without dev sign-off — the dev sets traction bars, not the agent.
- If a banned-descriptor instance is found in any internal doc, patch it with a public-copy-safe rewrite AND log the location in the report. Do not silently skip a "locked" tag if it shields the banned word from the lint.

Acceptance criteria:
S1. Document the working Steam title (Neon Village Idle, pending brand-test confirmation), public-copy-safe tagline, short description, long description, tags, and price assumption.
S2. Add a public-copy lint checklist (markdown checklist + a simple grep recipe) that blocks the banned descriptor from Steam title, capsule, trailer, screenshot captions, short description, long description, and public devlog headlines.
S3. Define the June 2027 Next Fest schedule anchor and backward plan, including October 2026 wishlist seeding and February 2027 demo rehearsal. Output as a milestone table with dates, role, and commitment columns.
S4. Define six screenshot targets and map each to either an existing QA state, existing route through the build, or a new lightweight capture-only QA state. Use "capture gap" markers where build state is missing.
S5. Prioritize the first three capture/wire-up surfaces as Title/Home/Living Hub, Atlas/World Reveal, and Habitat/Companion. Dispatch Locker follows after those unless capture testing proves otherwise.
S6. Add a 30-second trailer storyboard with exact beat timing and public-copy-safe title cards.
S7. Add three capsule-art directions with prompt-ready visual briefs, rejection criteria, and public-copy-safe text angles. Preserve all three directions; do not collapse to one.
S8. Replace the 45-day N=10 stated-intent gate with real traction gates: Steam page live with at least 250 wishlists, 3 cozy-streamer/idle-creator cold reactions to 60s capture, and 1 published devlog with engagement signal.
S9. Define the 90-day demo-shape gate: new game → first civic project → route return → visible village reaction → retention hook preview.
S10. Add a profitability risk register as a markdown table with columns: Risk | Likelihood (H/M/L) | Impact (H/M/L) | Mitigation | Owner. Minimum 8 risks covering schedule overcommit, marketing capacity, wishlist runway, demo conversion, content density, store-page coherence, external pulse-check feasibility, and reviewer-bait risk.
S11. Update docs/STEAM_VISION.md so:
    (a) marketing/page readiness starts now, not around September 2026, and
    (b) June 2027 Next Fest is the primary launch-funnel anchor, and
    (c) the banned descriptor is removed from the "Pitch test (locked)" line near line 17 — replace with a public-copy-safe pitch using "neon" or "rainline" framing, OR mark the existing pitch as INTERNAL-ONLY and add a separate Steam-facing pitch alongside it. The "LOCKED" tag does not exempt the banned word from the public-copy lint.
S12. If docs/PHASE_1_PLAN.md (or any other doc) has schedule language that conflicts with the June 2027 anchor or marketing-now override, update it in the same commit and list each updated file in the report.
S13. Do not add new game systems, routes, resources, NPCs, progression layers, or new flagship art requests.
S14. npm run test and npm run build must pass if code changes are made.

Stop criterion: all of S1-S14 deliverables exist as files at their listed paths, the public-copy lint passes on every Steam-facing copy block produced, and the report below is written. Do not continue iterating once stop criterion is met.

Report:
- Files changed (with paths).
- Public-copy-safe Steam tagline and short description (final wording).
- Any code changes made and why.
- What screenshot/capture states exist today vs. still need implementation (capture gap list).
- Whether the first three capture surfaces (Title/Home/Living Hub, Atlas/World Reveal, Habitat/Companion) are wired, partially wired, or only specified.
- Any banned-descriptor instances found in internal docs and how they were patched.
- The single next implementation slice that most improves Steam profitability.
```

---

## One-line command for execution

```text
/goal STEAM_PAGE_READINESS_P0
```

Fire this before opening any new non-critical feature slice.
