# Playtest Verdict — Tutorial Skipper

I am a Tutorial Skipper. I play idle games 15+ hours a week. I quit games that force me through onboarding rails, gate tabs behind tutorial completion, or treat me like I've never seen a resource loop before.

---

## 1. Verdict

**Stay — with one named concern.**

WTA does not force a tutorial. The boot path respects me. The tab gating is the only friction worth flagging, and it is a design question not a blocker.

---

## 2. Honeymoon (first 5 min)

The title screen (`src/reimagined/components/TitleOverlay.tsx`) is a single overlay: art, tagline, one flavor line ("You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning. Scrap, refine, brighten, charge, ascend."), and a single button "Enter The Works." No modal chain. No "press this button" arrow. No skip required because there is nothing to skip. Click once, done.

The gate in `App.tsx:185` is `!state.hasSeenTitle && <TitleOverlay onEnter={enter} />` — it renders *over* the already-mounted game UI. The game is running behind it. Dismiss once, never see it again. That is Cookie Clicker-grade onboarding.

After entering: the Stage (`Stage.tsx`) shows a live diorama — gear trains spinning, tier labels ("THE WORKS" glowing at bottom, higher tiers fading up), reservoir fills, a Crank button with scrap yield preview. The stage overlay line reads `The Works - Tier 1 | X scrap/s / Y power/s / Z charge/s / N m / M insight`. Rate data is visible immediately. No explanation needed — I can read a rate bar.

The Crank button (`Stage.tsx:194-206`) shows `+N scrap` inline. I know what it does before I click. Good.

`NextActionBar.tsx` renders one button with three fields: a kicker ("Next action"), a bold text, and a CTA label. It is persistent but not modal. It does not block anything. I can ignore it and explore freely. It is an affordance, not a wall.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

The stage is information-dense without being noisy. Gear speed scales with work intensity. Reservoir fills are visual progress. Route spine lights up when active. These are genre-standard affordances executed with enough visual craft that I want to learn the systems, not because I'm told to — because the interface invites inspection.

The checklist marks in `Stage.tsx` (`GearwellStateChecklistMarks`) render colored dots on the diorama — dark, ready, active, lit — each with a `<title>` tooltip showing label and source text. These tooltips ARE the tutorial. Stellaris-model: hover to learn. No pop-up lecture.

**The tab gating — my main friction:**

`Tabs.tsx` locks and *hides* most tabs at boot:

| Tab | Unlock condition | Hidden when locked |
|---|---|---|
| Works | Always | No — always visible |
| Routes | `power >= 4 OR height > 0 OR routes > 0` | No — visible locked |
| Workbench | `activeRoute OR routes > 0` | **Yes** |
| Refinery | `routes > 0 OR height > 0 OR refinery enabled` | **Yes** |
| Workshop | `insight >= 4 OR height > 0 OR routes > 0 OR any project` | **Yes** |
| Light | `light > 0 OR power >= 30` | **Yes** |
| Loadout | `inventory.length > 0 OR any fixer has loadout item` | **Yes** |
| Charge | `charge > 0 OR light >= 50` | **Yes** |
| Ascend | `charge >= 100 OR ascension.count > 0` | **Yes** |
| Stats | `timePlayedMs > 30s OR routes > 0` | **Yes** |

Routes is visible but disabled at boot (no power yet). Everything else except Works is hidden entirely. As a tutorial skipper I cannot browse-ahead. I cannot see what Loadout does until I find an item. I cannot see the Ascend tab until I accumulate 100 charge. That is eight tabs worth of content that I cannot even read the label of until the game decides I'm ready.

This is not a blocker — the unlock thresholds are light and the game moves fast. Routes unlocks once I hit 4 power (minutes). Workshop unlocks at 4 insight or after one route. The pace is fast enough that I'll have most tabs inside 20 minutes. But the *philosophy* is "reveal-on-milestones," not "show everything, gate the action." That is the idle game equivalent of a soft tutorial rail.

For this archetype, the correct implementation is: show all tabs always, disable the action if not yet unlocked, show a tooltip saying why. NGU does this. Antimatter Dimensions does this. Cookie Clicker's upgrade panel shows locked upgrades grayed. Hidden tabs mean I don't know what systems exist, which means I can't plan around them, which means I'm being led by the game's reveal cadence rather than my own curiosity.

**What I infer from the interface without being told:**

- Crank = manual scrap source. Rate preview on button. ✓
- Stage reservoirs = LIGHT, HEIGHT, CHARGE visible with fill level. ✓
- Tier labels on stage = the six-tier world structure. Readable without a guide. ✓
- Checklist marks = route/project/reset progress. Tooltips explain each. ✓
- NextActionBar = a suggestion I can ignore. ✓

**What I cannot infer:**

- What Loadout does until I find my first item. Tab hidden.
- What Charge means for progression (100 charge = ascend threshold) until I open a tab that doesn't exist yet.
- What the difference between routes, workbench, and refinery is at a system level — these are all behind the first route completion.

None of this causes me to refund. It slows down my "I understand this game" clock from 5 minutes to probably 15-20.

---

## 4. Day 7

I'm back because the ascension loop is legible. The major expedition threshold (`gearwellStateChecklist.ts:96-110`) reads `charge >= ASCEND_CHARGE_THRESHOLD AND height >= ASCEND_HEIGHT_THRESHOLD AND insight >= ASCEND_INSIGHT_THRESHOLD`. The checklist mark goes dark → ready → lit. I can see this from the stage diorama. The game tells me what to aim for through the interface, not through a modal.

The `gearwellStateChecklist.ts` function is advisory. It does not gate actions. It does not block navigation. Routes have their own unlock conditions (`isRouteUnlockedFromState`) based on resources and prior route completions — these are progression gates on the action, not tutorial gates blocking the UI. That is the right architecture: lock the costly action, not the panel.

I stay for the prestige loop. I stay for the Watershed mark going from dark to ready. I stay because the stage diorama evolves visibly as I progress (project plates appear, cycle memory marks stack, anomaly cue fires). These are visual reward surfaces that work without explanation.

---

## 5. Top 3 Concerns

**Concern 1: Eight hidden tabs is a tutorial in disguise.**

`Tabs.tsx:15-85` — `hideWhenLocked: true` on Workbench, Refinery, Workshop, Light, Loadout, Charge, Ascend, Stats. An experienced idle player with 200 games knows there will be an ascension mechanic, a loadout system, an upgrade tree. Hiding these tabs until runtime milestones means I can't orient to the full system map at session start. The fix is cosmetically trivial: show locked tabs with a dim style and a tooltip, don't hide them. This matches how NGU, Antimatter Dimensions, and Melvor Idle handle pre-unlock systems.

**Concern 2: NextActionBar persistent "Next action" label is borderline patronizing.**

`NextActionBar.tsx:17` — the kicker text is hardcoded `"Next action"` on every objective state. For a tutorial skipper, a persistent instructional label in the primary action band reads as hand-holding. The band itself is fine — it surfaces the current bottleneck quickly. The "Next action" label reads as though the game doesn't trust me to know what a button does. Replacing the kicker with the panel name or objective category (e.g., "Routes" / "Workshop" / "Ascend") would be informational instead of instructional.

**Concern 3: Stats tab hidden for 30 seconds, then gated behind routes.**

`Tabs.tsx:81-84` — Stats unlocks after `timePlayedMs > 30_000 OR routes > 0`. For a playtester who wants to read rate data and resource totals immediately, the Stats tab being invisible for the first 30 seconds is a friction point. Stats panels in idle games are often the first thing a veteran opens. 30 seconds is short but the philosophy is wrong: this is the kind of tab that should always be visible.

---

## 6. What Would Convert Me (to 0 concerns)

**Change 1 (highest leverage):** Remove `hideWhenLocked: true` from all tabs. Show every tab from session start, dim/disable them, add tooltip text from the existing unlock condition (e.g., "Unlocks after first route return" from the `isRefineryTabUnlocked` logic). This is a 10-line change in `Tabs.tsx`. It transforms the UX from "tutorial rail with soft gates" to "full system map visible from minute 1."

**Change 2 (low effort):** Rename the `NextActionBar` kicker from `"Next action"` to the objective's panel or category. The data is already available in the `objective` prop (`objective.panel`). One line change.

**Change 3 (optional):** Always show Stats. It is a read-only panel. There is no game-logic reason to hide it. Remove its `hideWhenLocked` flag entirely.

None of these require new content, new sim logic, or scope expansion. They are presentation decisions that determine whether the game trusts its player or holds their hand.

---

## Evidence Summary

| Claim | File | Lines |
|---|---|---|
| Title overlay is single-click, no modal chain | `src/reimagined/components/TitleOverlay.tsx` | 10-36 |
| Boot gate is non-blocking overlay over live game | `src/reimagined/App.tsx` | 185 |
| NextActionBar is a suggestion, not a block | `src/reimagined/App.tsx` | 179 (conditional on `hasSeenTitle`) |
| 8 tabs hidden behind `hideWhenLocked: true` | `src/reimagined/components/Tabs.tsx` | 33, 44, 50, 61, 68, 75, 81 |
| Routes tab visible-but-disabled, not hidden | `src/reimagined/components/Tabs.tsx` | 26-28 (no `hideWhenLocked`) |
| Checklist is visual advisory, no forced order | `src/reimagined/sim/gearwellStateChecklist.ts` | 42-55 |
| Checklist marks have hover tooltips | `src/reimagined/components/Stage.tsx` | 443 (`<title>`) |
| Settings has no "disable guidance" toggle | `src/reimagined/components/SettingsMenu.tsx` | 55-170 |
| QA developer model: "works" state = first-session floor | `src/reimagined/sim/qaInstrumentation.ts` | 13-17 |
| Stats hidden for first 30s | `src/reimagined/components/Tabs.tsx` | 81-84 |

**Overall trust-of-player rating: 7/10.** The boot is clean. The checklist is advisory. The stage is information-rich. The tab hiding is the only systemic friction and it is fixable without touching the sim.
