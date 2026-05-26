# Playtest Substrate — What Turns Above (2026-05-26)

This is the shared brief for all `playtest-*` agents under `.claude/agents/`. Each agent reads this file first, then applies its archetype lens to the WTA prototype.

## What you are playtesting

- **Title:** What Turns Above (LOCKED 2026-05-17 evening)
- **Genre:** Idle/sim with NGU-depth exponential ascension. Menu-heavy interface. **No walkable hub layer** (killed 2026-05-17 evening — do not critique against that framing).
- **World shell:** 6-tier vertical ascension inside an unnamed colossal mechanism. Player starts at **The Works** (tier 1, the Gearwell slums) and ascends through **The Gears → Risers/Vents → Horizon/Rainline/Mist → Reaches/Crown/Veil → Beyond**. World OPENS UP as you ascend.
- **Direction lock:** Coruscant + Elysium + Kowloon Walled City hybrid; NGU + cozy + C2S audience fusion. Path B (NGU-depth scope reopened 2026-05-17).
- **Steam EA target:** Late 2027 minimum.

## Active gate

Per `docs/INDEX.md` (2026-05-25): **Run public/live-link proof on a deployed URL; localhost proof is not enough.**

## What to read

### Sim core (deterministic TypeScript, no React/Phaser)

- `src/reimagined/sim/engine.ts` — main tick loop, state transitions
- `src/reimagined/sim/aboveEngineSpike.ts` — ascension spike mechanics
- `src/reimagined/sim/aboveNumbers.ts` — number scaling / BigNumber surface
- `src/reimagined/sim/watershed.ts` — Watershed Echo reward proof (just landed `ee8321d`)
- `src/reimagined/sim/workbench.ts` + `workbenchContent.ts` — crafting/refinery posture
- `src/reimagined/sim/infrastructure.ts` — building/upgrade backbone
- `src/reimagined/sim/routeConditions.ts`, `routeNodeRegistry.ts`, `routeFeeds.ts`, `routeBreakpoints.ts` — expedition/route topology
- `src/reimagined/sim/automationComposer.ts` — automation scripting hooks (Path B)
- `src/reimagined/sim/content.ts` — content config
- `src/reimagined/sim/save.ts` — save schema
- `src/reimagined/sim/types.ts` — type contracts
- `src/reimagined/sim/balanceProof.ts` — balance numerics
- `src/reimagined/sim/firstCycleTelemetry.ts` — first-cycle proof
- `src/reimagined/sim/gearwellStateChecklist.ts` — tier-1 state contract
- `src/reimagined/sim/inventoryPressure.ts` — inventory cap mechanics
- `src/reimagined/sim/trust.ts` — trust system
- `src/reimagined/sim/operatorIdentity.ts` — operator identity
- `src/reimagined/sim/progressionMuseum.ts` — progression visibility
- `src/reimagined/sim/worksLedger.ts` + `worksPosture.ts` — works system
- `src/reimagined/sim/offline.ts` — offline progress
- `src/reimagined/sim/darkPatternAudit.ts` — anti-pattern check
- `src/reimagined/sim/activeTexture.ts` — active-play feel layer
- `src/reimagined/sim/qaInstrumentation.ts` — QA hooks
- `src/reimagined/sim/closedBetaReadiness.ts` — beta-gate signal
- `src/reimagined/sim/audioHooks.ts` — audio surface
- `src/reimagined/sim/diagnostics.ts` — diagnostics
- `src/reimagined/sim/routeExpansion.test.ts`, `routeNodeRegistry.test.ts` — route topology contracts

### UI surfaces (React)

- `src/reimagined/App.tsx` — root
- `src/reimagined/components/Stage.tsx` + `Tabs.tsx` — shell
- Primary panels: `AscendPanel.tsx`, `RoutePanel.tsx`, `WorkbenchPanel.tsx`, `RefineryPanel.tsx`, `LoadoutPanel.tsx`, `WorksPanel.tsx`, `WorkshopPanel.tsx`, `ChargePanel.tsx`, `LightPanel.tsx`, `StatsPanel.tsx`
- HUD: `NextActionBar.tsx`, `ResourceBar.tsx`, `Ticker.tsx`
- Meta: `SettingsMenu.tsx`, `OfflineModal.tsx`, `TitleOverlay.tsx`
- Forecast: `InfrastructureForecastCard.tsx`

### Recent Codex commits (read for what's new)

- `798e832` Implement WTA full-map roadmap proof (2026-05-26)
- `ee8321d` Implement Watershed Echo reward proof (2026-05-26)

### Tests for behavior contract

- `src/reimagined/sim/*.test.ts` (each module has a test)
- `src/reimagined/components/firstCycleCleanup.test.tsx`
- `src/reimagined/components/WorksPosture.test.tsx`
- `src/reimagined/components/WorkbenchPanel.test.tsx`

### Docs for direction context

- `docs/INDEX.md` — orientation
- `docs/CREATIVE_DIRECTION_2026_05_17.md` — locked direction (v1.2)
- `docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` — current roadmap
- `docs/research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md` — idle autopsy

## What you can't do

- You cannot literally tap buttons or play in real time. You read code + reason about what playing would feel like for your archetype.
- You cannot run the dev server or take screenshots — you read tests + source.
- You cannot critique against superseded framings (no "walkable village hub"; no "cozy as primary spine" — Path B reopened NGU-depth as co-primary).

## How to format your verdict

**One-line frame at top:** "I am [archetype]. I play idle games [N hours/week]. I quit games that [conditions]."

**Then sections:**

1. **Verdict** — Stay / Bounce / Refund — one line.
2. **Honeymoon (first 5 min)** — what your archetype feels.
3. **Day 1 (first session, ~60 min)** — what hooks you, what bores you.
4. **Day 7** — what makes you come back / drop it.
5. **Top 3 concerns** — specific files / numbers / surfaces that fail your archetype's bar. Cite paths + line ranges where you can.
6. **What would convert you** — concrete change that flips your verdict.

**Evidence rule:** Cite file paths and (where possible) function names or test cases. Vibes verdicts with no file pointers get rejected.

## Banned framings (hard rules)

- Do not use the word **"cyberpunk"** in any public-facing framing. Internal pitches only.
- Do not invoke "walkable village hub" — that layer is killed.
- Do not critique against "cozy as primary spine" — Path B reopened NGU depth as co-primary on 2026-05-17.
- Do not propose new scope creep (combat, multiplayer, accounts, cloud saves, Steam integration — all hard-banned unless user explicitly reopens).
- Do not reference Star Wars by name, imagery, palette, or proper noun. Coruscant is a principle reference, not a public touchstone (per legal hard rule).

## Output destination

When fired, write your verdict to the file path the orchestrator specifies, OR return inline. Default: inline.
