# Hub-Zone Mechanical-Answer Audit

Status: live gate for hub-zone art. More zone art should wait until playtest evidence proves the zone changes a player decision.

## Verdict

Rainline Commons has six hub zones. Four zones have a live resource decision through an existing panel. Commons Plaza is a navigation and orientation zone, not a resource decision by itself. Rainline Dock is currently locked/payoff flavor with Sister/Postcard context, not a resource decision. Unsupported zones should not receive more commissioned art before first-session evidence.

## Zone Answers

| Zone | Resource decision changed by visiting | Owning panel/system/action | Mechanical status | More art before playtest evidence? |
|---|---|---|---|---|
| Commons Plaza | No direct resource decision. It routes the player toward buildings, Miri, and first-session orientation. | Hub movement, quickbar, `getRunObjective`, Miri prompt, building transitions. | Partially live: navigation/orientation, not resource control. | No. Use current Commons scaffold and playtest it before adding more. |
| Glowhouse Interior | Decide when to generate/check biomass, buy growth upgrades, and later display companions that affect route modifiers. | `GreenhousePanel`, `pressGlowhouseBiomass`, upgrades, `CompanionHabitatPanel`. | Live. | No. More art waits for evidence that biomass and companion display decisions are understood. |
| Solder Nook Interior | Convert biomass to parts and parts to supplies; later configure supply automation. | `WorkshopPanel`, `convertBiomassToParts`, `convertPartsToSupplies`, `RememberedRoutinesPanel`. | Live. | No. Current mechanical question is conversion clarity, not more art. |
| Project Board Archive | Spend resources on projects that unlock routes, improve production, and create village visual reactions. | `ProjectBoardPanel`, project completion, visual-state derivation. | Live. | No. More archive art waits for evidence that project choice changes player intent. |
| Lantern Gate Plaza | Pick routes, start expeditions, inspect route cost/time/rewards, equip drops, and launch Major Expeditions. | `ExpeditionPanel`, `DispatchLockerPanel`, route preview/start, `PrestigePanel` handoff. | Live. | No. Fix route/drop comprehension first if playtest fails. |
| Rainline Dock | No current resource decision. It is gated by first Watershed and carries Sister/Postcard/Greenline payoff context. | Watershed gate, Atlas evidence/postcards, Sister recognition chain. | Blocked/flavor-only for first-session resource decisions. | No. Treat as decoration until testers reach Watershed and report it creates desire or clarity. |

## Commission Gate

Commission more zone art only when all are true:

- The zone has a named resource or progression decision.
- The owning panel/system/action is already implemented.
- At least one playtest quote shows the zone helped a player decide what to do.
- Telemetry does not show the zone as repeated aimless panel archaeology.

Until then, the art answer is: do not commission more hub-zone art yet.
