# Playtest Verdict — Tutorial Skipper
# What Turns Above (2026-05-27)

I've played 200 idle games. Cookie Clicker. NGU. Antimatter Dimensions. Melvor. Idle Skilling. Realm Grinder. The genre has conventions I don't need explained. I skip every tutorial. I dismiss every modal. I read tooltips. I infer systems. The only onboarding I respect is the kind you don't notice.

---

## 1. Verdict

**Stay — concern count drops from three to one.**

The critical tab-hiding issue from 2026-05-26 is resolved: all tabs now render at boot, locked tabs show their reason, no content is hidden. The remaining concern is the "Next action" kicker label, which is patronizing but not a blocker.

---

## 2. Honeymoon (first 5 min)

Boot path unchanged: `App.tsx:313` gates on `!state.hasSeenTitle && <TitleOverlay onEnter={enter} />`. Single overlay, single button, game running underneath. `TitleOverlay.tsx:30`: "Enter The Works." No modal chain. Click once, done. Cookie Clicker-grade.

After entering, Stage renders immediately. Tier labels visible: THE WORKS at bottom (highlighted, full opacity), The Gears, The Risers, Rainline/Horizon, The Crown, The Veil fading upward. `Stage.tsx:317-328`. Six-tier world structure is legible in the first five seconds without reading a word of copy. I know the aspiration: climb.

The Crank button (`Stage.tsx:234-246`) shows `+N scrap` inline. Rate data in stage overlay: scrap/s, power/s, charge/s, height, insight — all live. `Stage.tsx:200-205`. I can read a rate bar.

Tab bar at boot — this is where the build changed. All 10 tabs now render. Locked ones show `disabled` with `unlockReason` as their `title` attribute (`Tabs.tsx:175-179`). Works and Stats are immediately accessible. Routes shows "Reach 4 Power or return a route." Workbench shows "Launch or return any route." I can see the full system map in the first five seconds. The game tells me what exists. I can plan around it. This is the correct model.

`NextActionBar.tsx:19` still shows "Next action" as the kicker. Persistent, not modal. I can ignore it and explore freely. Annoying, not fatal.

---

## 3. Day 1 — system inference without explanation

**Tab visibility — the primary fix:**

Current tab unlock thresholds in `Tabs.tsx:10-97`:

| Tab | Unlock condition |
|---|---|
| Works | Always — always available |
| Routes | `power >= 4 OR height > 0 OR routes > 0` |
| Workbench | `activeRoute OR routes > 0` |
| Refinery | `routes > 0 OR height > 0 OR any refinery line enabled` |
| Workshop | `insight >= 4 OR height > 0 OR routes > 0 OR any project` |
| Light | `light > 0 OR power >= 30` |
| Loadout | `inventory.length > 0 OR any fixer has loadout item` |
| Charge | `charge > 0 OR light >= 50` |
| Ascend | `charge >= 100 OR ascension.count > 0` |
| Stats | Always — always available |

None hidden. All visible. Locked tabs render with unlock reason as tooltip. I know from session start that Loadout, Charge, and Ascend exist as systems. I know Loadout requires finding gear. I know Ascend requires 100 Charge. I can plan around that without being told. NGU-grade system visibility.

**What I infer from the interface:**

- Crank = manual scrap source. Rate preview on button. ✓
- Stage reservoirs (LIGHT, HEIGHT, CHARGE) visible with fill levels. ✓
- Tier labels = six-tier ascension target. No explanation needed. ✓
- Checklist marks on stage = route/project/reset progress. `Stage.tsx:521-597`, each with `<title>` tooltip. Hover = learn. ✓
- Locked tabs with tooltips = future system map. ✓
- NextActionBar = a bottleneck pointer I can ignore. ✓

**What I still can't infer cleanly:**

- What the Workbench does vs the Workshop — both locked, tooltips only say unlock condition, not function. This is acceptable; the names are distinct enough that I'll figure it out on first access.
- The difference between Height and Insight resources at a mechanical level — visible in rate bar but no tooltip on the stage overlay labels. Minor friction, not a complaint.

**"Optimal in 10 minutes" test:** Pass. The full system map is visible at boot. I can see the ascension target. I can see what unlocks what. A veteran can build a mental model in under 5 minutes.

---

## 4. Day 7 / long-arc

The gearwellStateChecklist (`gearwellStateChecklist.ts:42-55`) is advisory. It populates the diorama marks — dark, ready, active, lit — with tooltips. It does not force order. Routes have their own unlock dependencies (`isRouteUnlockedFromState`, `Tabs.tsx:119-134` indirectly via route logic) based on prior completions, not tutorial gates. Action gating is separate from UI gating. Correct architecture.

The Watershed mark (`gearwellStateChecklist.ts:112-122`) shows progress toward second prestige with a tooltip: "Second prestige proof waits on route families, Seals, and Major Expeditions." That's a roadmap, not hand-holding. I can plan a long session arc from the diorama alone.

`SettingsMenu.tsx` offers Quiet Hours to suppress route-return popups. No guidance-disable toggle (there is no guidance system to disable — the NextActionBar is always on). That's acceptable given the bar is non-blocking.

---

## 5. Cross-archetype conflicts (me vs the hand-holder)

The hand-holder archetype will want NextActionBar to be more prescriptive. I want it to be less so or removed. The current implementation — a persistent non-modal button with a "Next action" kicker — is a compromise that satisfies neither archetype fully: it's too instructional for me, probably too sparse for them.

The tab visibility change sharpens the conflict. Hand-holders likely preferred the reveal-on-milestone cadence because it paced discovery. Now that all tabs are visible at boot, a hand-holder who opens Ascend at session start will see a tab they can't interact with yet and may read it as confusing rather than informative. For me it's signal; for them it may be noise.

This is an acceptable tradeoff. WTA is an idle game targeting veterans. The 2026-05-26 panel was wrong to hide tabs. This build is right.

---

## 6. Recommended next move

**One remaining fixable concern:**

`NextActionBar.tsx:19` — kicker is hardcoded `"Next action"`. This is instructional framing where informational framing would serve better. The `objective.panel` value is already available in the component (`objective: NextActionTarget`). Changing the kicker from "Next action" to `objective.panel` (e.g., "Works" / "Routes" / "Workshop") costs one line and reads as a tab navigator rather than a tutorial prompt. Change it or remove the kicker entirely; either is better than the current string.

No other UI-trust issues warrant immediate action. The tab fix was the high-leverage change; it landed correctly.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (`docs/research/PLAYTEST_PANEL_2026_05_26/tutorial-skipper.md`):
> **Stay — with one named concern.** ... The tab gating is the only friction worth flagging, and it is a design question not a blocker.

That panel listed three concerns:
1. Eight hidden tabs — `hideWhenLocked: true` on Workbench, Refinery, Workshop, Light, Loadout, Charge, Ascend, Stats.
2. NextActionBar "Next action" kicker — instructional framing.
3. Stats tab hidden for 30 seconds.

**What moved the verdict:**

Concern 1 (primary): Resolved. `Tabs.tsx` no longer contains a `hideWhenLocked` field anywhere. The current implementation renders all tabs, shows `disabled` on locked ones, and surfaces unlock reason as `title` attribute (`Tabs.tsx:159-200`). The eight-tab hide is gone. The system map is visible from session start. This was the fix I asked for explicitly in §6 of the 2026-05-26 report ("Remove `hideWhenLocked: true` from all tabs... a 10-line change in `Tabs.tsx`"). It landed.

Concern 3: Resolved by corollary. Stats is now always visible (`unlock: () => true`, `Tabs.tsx:91-96`). The 30-second hide and route-completion gate are gone.

Concern 2: Unchanged. `NextActionBar.tsx:19` still reads `"Next action"`. The kicker was not renamed. This remains my only open complaint.

**Verdict shift:** Three concerns → one. Trust-of-player rating moves from 7/10 to **9/10**. The game now treats me as competent from session start. The one remaining issue is a single string in a single file; it does not change the verdict category.

Verdict held at **Stay**. Confidence increased.
