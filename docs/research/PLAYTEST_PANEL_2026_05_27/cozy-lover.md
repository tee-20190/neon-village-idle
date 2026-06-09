# Playtest Verdict — Cozy Lover
## What Turns Above (2026-05-27)

**I am a cozy-first player. I play idle games 4–6 hours a week in short sessions, usually at night. I quit games that have no names, no faces, no music, and nothing that feels like returning to a place. Stardew Valley and Spiritfarer are the bar — not the aesthetic, the emotional contract.**

---

## 1. Verdict

**Stay (conditional) — held from prior Bounce, moved one notch.**

The Phase 1+2 panel remediation added expedition readiness structure and second-run comparison, but the cozy thread deficit is unchanged: still one named entity, still no audio assets, still no authored first-clear strings. The cozy skeleton remains sound and the surface warmth gap remains open. My verdict shifts from Bounce to conditional Stay only because the ceremony infrastructure (already present in the prior build) has become more legible, giving me more faith the authored strings could slot in without redesign.

---

## 2. Honeymoon (first 5 min)

`src/reimagined/components/TitleOverlay.tsx:27–30` delivers the same strong opening: "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning." The tagline "Climb the deeps" is evocative. The Gearwell hero art (`gearwell_works_title_1280.webp`) implies something painterly.

`src/reimagined/components/Stage.tsx:69–76` produces the overlay title "The Works - Tier 1" on load, and the tier-label fog (The Veil, Crown, Rainline, Risers, Gears, Works) fading from top to bottom remains the single strongest cozy moment in the build — it reads as a place, not a level selector.

No music. `src/reimagined/sim/audioHooks.ts:33,43,51,58` — all four cues carry `assetStatus: "Procedural Web Audio bridge; no final ... asset is claimed."` The silence at launch is still the wrong kind of quiet.

---

## 3. Day 1 (first session, ~60 min)

**What works.** The job descriptions in `src/reimagined/sim/content.ts:28,38,50` remain warm: "Scour the conveyor for usable scrap," "Pull metal from the slag pits. Slower, richer," "Chase the steam line. Risk gets you Power." The route descriptions say "crew" (`content.ts:271`). The word implies people.

The new `deriveExpeditionReadinessSummary` panel in `AscendPanel.tsx:157–200` adds a progress bar with percentage and per-resource rows. It is well-structured but entirely numeric in voice. "Expedition readiness 72%" is a dashboard read, not a story beat.

The `majorExpeditionCeremonyPlan` stepping sequence (`AscendPanel.tsx:53–91`) is the closest thing to a narrative moment — the overlay walks "Filed / Now / Next" through ceremony steps before the reset fires. The step labels and details come from `diagnostics.ts:1108–1110`, where the ceremony text is either the raw log entry text or the fallback "Turn N is remembered in The Works." That fallback has atmosphere. But no authored string per expedition tier, no voice attached.

**What is still absent.** Named characters: still one. `src/reimagined/sim/workbench.ts:101` hard-codes `callsign: "Kettle-9"`. That callsign appears in the WorkbenchPanel operator row (`WorkbenchPanel.tsx:490`) but nowhere in the main game flow — not in route returns, not in the ceremony, not in the stage overlay. The operator has a name and it is invisible to the first-session player.

`src/reimagined/sim/trust.ts` is confirmed to be a formula transparency tool, not a character relationship system. The label "trust" is a mechanical misnomer from a cozy lens — it means "player comprehension of engine math."

`src/reimagined/sim/progressionMuseum.ts` is unchanged: five exhibits, all numeric details. "14 route returns filed in The Works." The `stageCue` fields point to visual states, which is good structural groundwork, but no exhibit fires authored fiction.

---

## 4. Day 7 / long-arc

The roadmap (`docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md:73`) places "Companions/crew identities" at Band 6, 20–60 hours in. The route return stamp in `Stage.tsx` says "Crew returned" — the word is there, the face is not.

The `watershedReadinessReport` in `src/reimagined/sim/watershed.ts:94–95` still has the best ambient fiction: "The Gearwell can open a new face and file an Echo because Above Engine proof passes." Machine metaphysics, something alive. But it is a system status string, not a character speaking.

`secondRunComparisonReport` (`AscendPanel.tsx:239–252`) is new from Phase 1+2 remediation. It shows before/after rows for the second cycle. For an NGU player this is exactly right. For me — Day 7 cozy — I would engage with it if someone I knew was commenting on the comparison. Kettle-9 could be that voice. The infrastructure exists. The authored text is not there.

By Day 7 I have no one to return to. The Fixers are colored dots. The expedition crew is unnamed. The machine is the character, and machines do not miss you.

---

## 5. Cross-archetype conflicts (cozy vs cyberpunk-lifer)

The Phase 1+2 remediation (expedition readiness percentage, second-run comparison, route memory primer warning) is correctly targeted at the NGU-depth optimizer. These additions are legible and trustworthy for the crunchy player. They add UI density and formula exposure. From a cozy lens, they push the first impression further toward dashboard and further from place.

The AscendPanel now has six distinct sections visible pre-ascension: Major Expedition, Completion Report, Second-Run Comparison, Watershed, Expedition Preview, and Perks. That is a lot of surface before the first character line. The NGU-lifer finds this rich. I find it cold.

The conflict is structural: NGU depth and cozy warmth share the same panel real estate. The warmth tokens — route descriptions, ceremony copy, operator callsign — are present but small. The depth tokens — formula rows, percentage bars, contract grids — dominate the visible surface. One authored first-clear line per route would cost zero screen space and shift the ratio.

---

## 6. Recommended next move

**One authored first-clear string per route, voiced through Kettle-9.** The hook exists: `content.ts` has `firstClearProjectHook` on every route def (`content.ts:283,309,332,361,378,405`). The `completionReport.ceremony` field in `diagnostics.ts:1108` is already rendered in `AscendPanel.tsx:224`. The `RouteReturnStamp` in `Stage.tsx` already displays route-return events. The authored text is the only missing piece.

Target: when Sump Salvage Dive first returns, one line appears in the stamp: "Kettle-9 filed the haul. First time down the Sump." For Major Expedition 1: "Kettle-9: Turn I remembered. The Works looks different from up here." Three sentences total across the first cycle would materially shift the cozy read.

Secondary: one warm ambient audio loop. Even a placeholder. `audioHooks.ts` has the trigger infrastructure. The silence at launch is a larger signal problem than the absent copy — it tells me I am in a menu, not a place.

These are hours of work, not weeks. They do not require new systems. The surface already knows where to put them.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (`docs/research/PLAYTEST_PANEL_2026_05_26/cozy-lover.md`, line 9):

> **Bounce — with a specific condition for conversion.**

Current verdict: **Stay (conditional).**

I moved one notch — from Bounce to conditional Stay. The Phase 1+2 remediation did not add any cozy content. Named characters: still Kettle-9 only (`workbench.ts:101`, confirmed unchanged). Audio: still hooks-only, no assets (`audioHooks.ts:33,43,51,58`). Progression museum: still numeric (`progressionMuseum.ts`, unchanged structure). First-clear authored strings: still absent.

What moved me is legibility of the ceremony infrastructure. The `majorExpeditionCeremonyPlan` stepwise overlay and the `completionReport.ceremony` render path in `AscendPanel.tsx:217–234` are now clearer in the code, and the `secondRunComparisonReport` section shows the dev is building authored milestone moments — they are just aimed at optimizer proof, not character voice. The scaffolding for cozy content is more obviously present than it was in the prior build. I now believe the authored strings could slot in without redesign in under a week.

The file:line that moved me: `diagnostics.ts:1108–1110` — the `ceremony` field already falls back to "Turn N is remembered in The Works," which is warm, ambient, atmospheric. That string is one sentence away from a character voice. In the prior report I called the ceremony "ritual, not narrative." I hold that — but the fallback string is closer to narrative than I gave it credit for. If that line were attributed to Kettle-9 and varied by expedition tier, I stay without caveat.

The file:line that failed to move me: `audioHooks.ts:33` — still `assetStatus: "Procedural Web Audio bridge; no final crank asset is claimed."` No change. The launch silence is unchanged. This is the harder ceiling: a warm audio loop is not a string edit, it requires an asset. Until that asset exists, the first-impression warmth gap is structural.

---

*Files read: `src/reimagined/sim/content.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/progressionMuseum.ts`, `src/reimagined/components/AscendPanel.tsx`, `src/reimagined/components/TitleOverlay.tsx`, `src/reimagined/components/Stage.tsx`, `src/reimagined/sim/audioHooks.ts`, `src/reimagined/sim/watershed.ts`, `src/reimagined/sim/diagnostics.ts`, `src/reimagined/sim/playerPanelPhase2.ts`, `src/reimagined/sim/workbench.ts`, `docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`, `docs/research/PLAYTEST_PANEL_2026_05_26/cozy-lover.md`*
