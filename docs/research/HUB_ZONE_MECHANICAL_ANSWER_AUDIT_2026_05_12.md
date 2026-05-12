# Hub-Zone Mechanical-Answer Audit

Status: live gate for hub-zone art. More zone art should wait until playtest evidence proves the zone changes a player decision.

## Verdict

Rainline Commons has six hub zones. Four zones route to an existing panel that owns a live resource decision, but the walk into the zone is not yet proven to change that decision by itself because the quickbar can reach the same panels. Commons Plaza is navigation and orientation, not resource control. Rainline Dock is currently locked/payoff flavor with Sister/Postcard context, not a resource decision. Unsupported zones should not receive more commissioned art before first-session evidence.

## Zone Answers

| Zone | Resource decision changed by visiting | Owning panel/system/action | Mechanical status | More art before playtest evidence? |
|---|---|---|---|---|
| Commons Plaza | No direct resource decision. It routes the player toward buildings, Miri, and first-session orientation. | Hub movement, quickbar, `getRunObjective`, Miri prompt, building transitions. | Partially live: navigation/orientation, not resource control. | No. Use current Commons scaffold and playtest it before adding more. |
| Glowhouse Interior | Visiting is the place-path to biomass, growth upgrades, and later companion display decisions; quickbar can still reach the same panel. | `GreenhousePanel`, `pressGlowhouseBiomass`, upgrades, `CompanionHabitatPanel`. | Partially live: panel decision is live; zone movement value is unproven. | No. More art waits for evidence that biomass and companion display decisions are understood and that the zone path helps. |
| Solder Nook Interior | Visiting is the place-path to conversion and supply automation decisions; quickbar can still reach the same panel. | `WorkshopPanel`, `convertBiomassToParts`, `convertPartsToSupplies`, `RememberedRoutinesPanel`. | Partially live: panel decision is live; zone movement value is unproven. | No. Current mechanical question is conversion clarity, not more art. |
| Project Board Archive | Visiting is the place-path to project spending decisions; quickbar can still reach the same panel. | `ProjectBoardPanel`, project completion, visual-state derivation. | Partially live: panel decision is live; zone movement value is unproven. | No. More archive art waits for evidence that project choice changes player intent. |
| Lantern Gate Plaza | Visiting is the place-path to route choice, drop equip, and Major Expedition decisions; quickbar can still reach the same panel. | `ExpeditionPanel`, `DispatchLockerPanel`, route preview/start, `PrestigePanel` handoff. | Partially live: panel decision is live; zone movement value is unproven. | No. Fix route/drop comprehension first if playtest fails. |
| Rainline Dock | No current resource decision. It is gated by first Watershed and carries Sister/Postcard/Greenline payoff context. | Watershed gate, Atlas evidence/postcards, Sister recognition chain. | Blocked/flavor-only for first-session resource decisions. | No. Treat as decoration until testers reach Watershed and report it creates desire or clarity. |

## Commission Gate

Commission more zone art only when all are true:

- The zone has a named resource or progression decision.
- The owning panel/system/action is already implemented.
- At least one playtest quote shows the zone helped a player decide what to do.
- Telemetry and observer notes do not show the zone as repeated aimless panel archaeology.

Until then, the art answer is: do not commission more hub-zone art yet.
