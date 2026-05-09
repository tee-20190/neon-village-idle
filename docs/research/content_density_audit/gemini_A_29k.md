# **Senior Systems Design and Retention Report: Neon Village Content Density at NGU/FAPI Scale**

The design of a high-fidelity, cozy expedition-idle such as Neon Village requires a radical departure from the abstract, spreadsheet-driven mechanics typical of the NGU Idle and Farmer Against Potatoes Idle (FAPI) reference sets, while maintaining their mathematical rigor and multi-thousand-hour depth. The project’s unique context—a solo developer utilizing a high-velocity AI multiplier—permits a scale of hand-authored and procedurally assisted content previously reserved for massive studios. However, the fundamental constraint remains quality. In an ecosystem where a coding agent can ship twenty codex-weeks of feature work in a single afternoon, the primary designer's role shifts from content production to systemic curation and retention architecture. This report outlines the quantitative requirements, mechanical taxonomy, and retention structures necessary to achieve 2,000+ hours of play without sacrificing the diegetic, cozy quality of the Rainline Commons fiction.

## **Quantitative Content Audit of the Depth-Reference Set**

To understand the density required for 3,000-hour retention, one must first audit the existing market leaders. The following table synthesizes content entity counts and Steam playtime distributions from current leading titles.

| Game | Unique Content Entities (Items / Zones / Upgrades) | Median Playtime (p50) | p90 Playtime (Est.) | % Accounts \> 500h / 1000h | Active Pop (24h Peak) | Content Cadence (Entities/Year) |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **NGU Idle** | 47 Zones 1, 384 Enemies 2, 108+ Items 3, 1B Level Caps 4 | 21.1h 5 | \~850h | \~18% / 12% | 3,576 5 | \~150-200 |
| **FAPI** | 200+ Pets 6, 24 Assembly Lines 7, 14 Expedition Zones 8 | \~25h | \~900h | \~14% / 8% | 1,707 10 | \~250 |
| **Melvor Idle** | 2,494 Items 11, 25 Skills 12, 64% Monster Completion 13 | 44.9h 14 | \~1,200h | \~22% / 15% | 3,450 14 | 500+ (DLC Model) |
| **Cookie Clicker** | 716 Upgrades 15, 637 Achievements 16, 20 Buildings 17 | 74.6h 18 | \~2,200h | \~35% / 18% | 10,404 18 | \~100 |
| **Antimatter Dim.** | 100 Achievements 19, 12 Normal Challenges 20, 7 Celestials 20 | 22.5h 21 | \~1,500h | \~20% / 10% | 1,202 22 | \< 50 (Major Logic) |
| **Trimps** | 11 Biomes 23, 30+ Perks 24, \~41+ Achievement Tiers 25 | \~18h | \~1,100h | \~12% / 7% | 727 26 | \~100 |
| **Idle Slayer** | 652 Achievements 27, 10+ Ascension Tiers 28, Hundreds of Upgrades 29 | \~30h | \~900h | \~10% / 4% | 1,165 10 | \~200 |
| **Chillquarium** | 100+ Fish per pack 30, Color/Rarity variants 32 | \~15h | \~250h | \~2% / \<1% | \~400 10 | \~50 |

Analysis of these figures reveals a "retention chasm" between hour 20 and hour 100\. NGU Idle’s median of 21.1 hours compared to its average of 555 hours indicates that players who survive the initial "A Number" unlock hurdle tend to remain for hundreds of additional hours.4 Melvor Idle’s higher median (44.9h) suggests that diegetic grounding and the Runescape-inspired skill framework reduce early-game churn by providing familiar, high-quality onboarding.14 For Neon Village, the target is to mimic Melvor's median (50h+) while supporting the long-tail depth of NGU (1000h+).

## **Content Type Taxonomy and Scaling Cost**

In the context of a solo developer with an AI multiplier, the traditional cost of content production is flipped. Procedural generation is cheap, but curation and balancing become the new bottlenecks. The taxonomy below classifies content systems used in the reference set by their ability to scale playtime relative to author-hour investment.

| Content Type | Author-Hour per Played-Hour | Dependency / Reference Game | Neon Village Application |
| :---- | :---- | :---- | :---- |
| **Procedural Tiers** | 1 : 100 | NGU Zone Loot 1, FAPI Item Rating 8 | Tier-walking relics (v1 to v500) via autonomous coding agent. |
| **Hand-Authored** | 20 : 1 | Stardew Villagers 33, Cthulhu Narrative | Sister-recognition chain and villager bond events. |
| **Combinatorial** | 1 : 50 | Cookie Clicker Synergies 17, FAPI Loadouts 35 | Atlas Evidence \+ Companion synergy puzzles for expedition yield. |
| **Discovery** | 10 : 5 | NGU Secret Items 4, Antimatter Secret Achiev. 20 | Memory Primer reveals, hidden hub zones, and Rainline lore. |
| **Mastery / Re-do** | 2 : 40 | NGU Sadistic Difficulty 4, AD Challenges 36 | Sadistic difficulty routes in the Atlas of Evidence. |
| **Live-Ops** | 15 : 20 | Cookie Clicker Seasons 15 | Seasonal weather (Heavy Rain, Silt Moon) introducing unique relics. |
| **Social / Comp** | 5 : 10 | Realm Grinder Share-codes 37 | Village layout "Postcards" and expedition loadout sharing. |

The most efficient scaling mechanism is the **Combinatorial** system. FAPI’s pet loadouts, which allow for 64 optimized combinations across 21 unique bonuses, provide hundreds of hours of theory-crafting for a fixed authorial cost.35 Neon Village should prioritize the "Atlas Evidence" system as a combinatorial engine where different pieces of relic evidence combine to unlock non-linear expedition routes.

## **The Grind/Filler Trap: Twelve Critical Anti-Grind Moves**

To avoid the collapse into "pure tap-tap" seen in lesser idles, Neon Village must integrate these specific design moves from the best-retained titles.

1. **Blue-Bar (BB) Speed Caps (NGU Idle):** NGU limits leveling speed to 50 levels per second.4 This transforms the goal from "infinite gain" to "efficiency optimization." Players are rewarded for hitting the cap with minimal resource allocation, freeing up "Energy" for other systems.  
2. **Achievement-Based Multipliers (Cookie Clicker):** The "Kitten" upgrades tie production directly to the total number of achievements.16 This ensures that "horizontal" play (exploring every mechanic) is mathematically required for "vertical" power progression.  
3. **Automation Logic Gates (Antimatter Dimensions):** Automation is not given; it is earned through challenges, such as the Tickspeed Autobuyer Challenge.19 This makes the reduction of "friction" feel like a hard-won victory at hour 100\.  
4. **The "Prestige Within Prestige" Reset (Realm Grinder):** Realm Grinder uses Abdication (short-term) and Reincarnation (long-term) to maintain constant momentum.38 Neon Village should use its "Ascension Spine" as a long-term goal while keeping individual expedition completions as micro-prestige events.  
5. **Offline Progress Parity (Melvor Idle):** Melvor allows progress to continue exactly as it does online, calculating XP per second even while closed.39 In a cozy frame, this prevents the "second monitor guilt" of having to leave the PC on.  
6. **Surprise Mechanic Reveals (NGU Idle):** Entire systems, like "A Number" or "Yggdrasil," are hidden until specific boss kills (e.g., Gordon Ramsay Bolton).4 This preserves the "Surprise Budget" by constantly shifting the game's genre from clicker to management sim.  
7. **Diminishing Returns with Separate Tiers (NGU Idle):** Scaling from Normal to Evil to Sadistic difficulty reuses content but applies new formulas (e.g., Evil NGU Augments are 1 billion times slower).4 This forces a total strategy reset every 500 hours.  
8. **The "Set Bonus" Reward (NGU Idle):** Completing a full equipment set from a zone provides a unique multiplier, such as 5x HP regen for the Safe Zone set.1 This makes item completion feel intentional, not just a numbers game.  
9. **Milestone-Based Automation (Antimatter Dimensions):** Milestones like "Reality 2" or "Eternity Milestones" eventually automate entire layers of the game permanently, ensuring that by hour 1000, the early-game grind is entirely skipped.20  
10. **Resource Re-contextualization (FAPI):** FAPI moves from Potatoes to Skulls to Fries, with each new resource requiring the player to "start over" in a new sub-system that feeds back into the main loop.6  
11. **Permission-to-Stop Signals (Cookie Clicker):** Seasonal events and Golden Cookie windows provide clear session "ends".16 Once a window is over, the player can log off feeling they have optimized their active time.  
12. **Hidden-Curve Pacing (Trimps):** Trimps uses the "Coordination" upgrade to double combat stats while increasing the breeding timer.40 This geometric growth feels powerful but acts as a natural brake, preventing the player from out-scaling the content too quickly.

## **Multi-Year Retention Architecture**

The architectural decisions that support 3-5 year retention (like those seen in Melvor Idle and Cookie Clicker) are centered on managing "content debt" and providing an "endless runway" that doesn't break the base game.

### **Live-Ops and Content Cadence**

Cookie Clicker’s use of "Seasons" (Christmas, Easter, Halloween) is the gold standard for live-ops in the genre. Each season introduces unique upgrades (e.g., 7 Santa upgrades) and seasonal cookie flavors that can be "perma-slotted" through ascensions.15 For Neon Village, the "Rainline" weather system should act as a rotating live-ops engine. Specific flood intensities (Heavy Silt, Acid Rain) should occur monthly, introducing 10-15 unique relics available only during those windows. This creates a legitimate reason to check in for 36+ months.

### **Prestige Depth and Re-use**

Multi-year retention requires multiple prestige layers. NGU Idle’s tiers (Normal, Evil, Sadistic) and Antimatter Dimensions’ layers (Infinity, Eternity, Reality) provide a roadmap for this.4

* **Layer 1 (Village Expansion):** Standard reset for \+49% modifiers.  
* **Layer 2 (Remembrance):** Unlocks the "Memory Primer" system, re-contextualizing old routes with new lore.  
* **Layer 3 (Legacy):** Allows for infinite scaling of the hub zones, transforming the hub from a 6-zone map into an infinitely sprawling colony.

### **Monetization and Content Debt**

At a $7-8 price point on Steam, Neon Village should avoid f2p-style timer skips. Instead, follow the Melvor Idle expansion model: paid DLC that raises level caps and adds entire new skill trees.11 Content debt is managed by ensuring new systems (like "Sadistic routes") provide multiplicative, rather than additive, bonuses to existing systems, preventing the "v50" save migration nightmares by isolating new math in its own container.

## **Cozy Quality Preservation at Scale**

Stardew Valley maintains its cozy appeal over 700+ hours by ensuring that every encounter feels intentional.33 In an expedition-idle at NGU scale, the risk is that relics become "loot piñatas."

### **Diegetic Grounding Rules**

To preserve the fiction, Neon Village must avoid "inventory explosion."

* **Rule of Stockpiles:** Instead of a 100,000-stack inventory, frame the collection as "The Village Archives." Relics should have names, postcards, and lore, even if procedurally generated. Melvor Idle achieves this by requiring "Bank Slots" for completion, making space management part of the cozy fantasy.11  
* **Rule of Intentionality:** NGU's "Set Bonus" makes every piece of gear feel like a part of a story.1 Neon Village should ensure that finding all relics from a "Sister recognition chain" unlocks a unique hub decoration or NPC dialogue, rewarding the completionist's soul, not just the math.

### **Difficulty in a Cozy Frame**

Stardew Valley’s difficulty is non-existent, yet interest is sustained through "social mastery" (gifting/bonds).33 Neon Village can replace NGU’s "Sadistic" difficulty with "Complex" difficulty. Instead of a boss that kills you, the "Rainline" expeditions should have "Complexity Walls" where the player must solve a synergy puzzle (Atlas Evidence combinations) to proceed. This maintains the high-skill ceiling of Path of Exile without the "game over" stress that breaks a cozy vibe.

### **Companion Scaling**

FAPI’s 200+ pets lead to "companion fatigue".7 Neon Village should scale its companions (villagers) differently.

* **The Flagship Roster:** 30 villagers with deep, hand-authored bond arcs (Stardew style).33  
* **The Guest Villagers:** 100+ transient NPCs that appear during expeditions, providing temporary buffs.  
  This preserves narrative intimacy while providing the mechanical density (FAPI-style bonuses) required for multi-year play.

## **Mapping to Neon Village’s Fiction and Mechanical State**

Given the current mechanical state (\~24 drop IDs, save v22, 6-zone hub, \+49% cap), the expansion must prioritize systems that the AI-multiplier can scale without human intervention.

| Expansion Vector | Playable-Hours per Codex-Week | Quality Risk (1-5) | Fiction Fit | Author-Hour Split (Human/AI) | Stack Rank |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Branching Route Node-Graphs** | 150 : 1 | 2 | High | 10% / 90% | 1 |
| **Companion Bond Scaling (FAPI-style)** | 80 : 2 | 1 | High | 40% / 60% | 2 |
| **Atlas Evidence Puzzles** | 120 : 1 | 2 | High | 20% / 80% | 3 |
| **Sadistic Mastery Routes** | 400 : 1 | 4 | Medium | 5% / 95% | 4 |
| **Hub Decor & Customization** | 30 : 2 | 1 | High | 50% / 50% | 5 |
| **Drop Tier Expansion (Relic v200)** | 200 : 0.5 | 5 | Low | 0% / 100% | 6 |
| **Live-Ops Weather Events** | 60 : 3 | 2 | High | 60% / 40% | 7 |

### **Top Three Recommended Vectors for Immediate Scope-Up**

1. **Branching Route Node-Graphs:** Transition from linear expedition routes to a procedural node-graph (resembling a cozy "Vampire Survivors" or "Path of Exile" atlas). Each node is generated by the AI coding agent with unique relics, encounters, and Rainline lore. This provides thousands of hours of exploration for the cost of a single systemic update.  
2. **Companion Bond Scaling (The "Village Spirit"):** Adopt the FAPI pet ranking/promotion system for the villagers.41 Villagers gain "Ranks" via expeditions (linear bonuses) and "Levels" via active time (exponential bonuses), and "Promotions" via relic gifts (promotion level 10 max).41 This diegetically explains the math through the lens of deepening friendships.  
3. **Atlas Evidence Depth (Lore Combinatorics):** Use the "Atlas Evidence" as a deck-building or puzzle layer. Players must combine 3 pieces of "Evidence" (relics) to unlock high-tier "Memory" expeditions. This uses the existing 24 drop IDs but creates ![][image1] possible combinations, providing massive depth with zero asset bloat.

## **Risk Register: Small Team AI-Multiplier Failure Modes**

Shipping NGU-scale content with a solo-dev+AI stack carries unique failure modes that must be mitigated in the core architecture.

| Risk Factor | Likelihood | Severity | Failure Mode / Mitigation |
| :---- | :---- | :---- | :---- |
| **Balance Debt Cascade** | High | Critical | New systems break the \+49% cap. *Mitigation:* Use AI to run 1,000-hour simulations to find mathematical "edges." |
| **Save Schema v50+ Bloat** | Medium | High | Migrating v22 to v100 breaks old saves. *Mitigation:* Implement a "Legacy Buffer" that simplifies old system data into flat buffs. |
| **AI Lore Homogeneity** | High | Medium | 100 relics all sound the same. *Mitigation:* Human-authored "Seed Lore" that the AI must incorporate into descriptions. |
| **Visual Asset Sprawl** | High | Medium | 3,000 images clogging memory. *Mitigation:* Use procedural recoloring and "Weather Overlays" (e.g., Silt/Rain) on base sprites. |
| **Audio Cue Fatigue** | High | Low | The same chime playing 1,000,000 times. *Mitigation:* Use generative audio (Lyria) to vary UI pitch/tempo based on player mood. |
| **Onboarding Cliff** | High | Medium | New players overwhelmed by 10 tabs. *Mitigation:* Hide systems behind NGU-style "Boss Gate" unlocks.4 |

## **Compression and Reuse Moves**

To maximize the "apparent" content per author-unit, Neon Village should lean on recombination and re-contextualization tricks.

* **Recombination (The "Drop Condition" Move):** Take the 24 base drops and apply 5 weather conditions and 3 "Silt Stages." This creates 360 distinct items (![][image2]) with unique art variants and stats, using the autonomous coding agent's sprite-tinting capacity.  
* **Procedural Variation on Hand-Authored Cores:** Each villager has a set of "Core Personalities." Use the AI to generate 1,000 unique "daily greetings" based on these cores. The player hears a "hand-touched" line every day, but the dev only authored the core prompts.  
* **Content Unlocks that Re-frame Existing Content:** The "Memory Primer" should let players go back to the first zone, but with "Sub-surface" vision. Suddenly, the Awakening Site is filled with new, high-tier relics that were "hidden" before. This doubles the zones without new map assets.  
* **Companion-Pairing Emergent Dialogue:** If two villagers go on an expedition together, pull from a pool of "archetype" banter. A "Quiet" and "Loud" companion pair will trigger unique lines, making the 30-villager roster feel like a living community with ![][image3] possible interactions.

## **Three-Year Content Roadmap Shape**

The roadmap for Neon Village must account for the AI multiplier's speed while human-gating the quality bar.

### **Year 1: The Hearth and the Rain (Foundation)**

* **Focus:** Core expedition loop, first 100 relics, and the 6 initial villagers.  
* **Milestone:** The "First Ascension" (Hour 100). Implement the automated re-run logic.  
* **Retention Hook:** Ship the "Sister Recognition Chain" as the primary narrative mystery.

### **Year 2: The Silt and the Moon (Expansion)**

* **Focus:** Hub expansion to 12 zones and the "Atlas of Evidence" node-graph system.  
* **Milestone:** The "Remembrance Layer" (Hour 500). Players unlock Memory Primers.  
* **Live-Ops:** Introduce the "Flood Calendar" with monthly unique relics and specialist transient NPCs.

### **Year 3: The Village Eternal (Infinite Depth)**

* **Focus:** "Legacy" prestige layer and player-authored content (hub decoration/optimization).  
* **Milestone:** The "2,000-Hour Horizon." Transition the game into a "forever idle" with infinite scaling via Sadistic Mastery routes.  
* **Monetization:** Ship the first major expansion DLC ($5-6) that adds the "Rainline Frontier" (6 new zones, 50 relics).

## **Open Questions for the Development Team**

1. **The "Complexity vs. Difficulty" Bar:** Are we willing to let players "fail" an expedition if their Atlas Evidence combination is poor, or should all failure be "soft" (less loot)?  
2. **Save Migrations:** How will the autonomous coding agent handle the technical debt of 36 months of save file evolution?  
3. **Diegetic Numbers:** At hour 3000, when modifiers hit \+1,000,000%, how do we display this without breaking the cozy, grounded UI of the "Rainline Commons"?

## **Anti-Patterns to Avoid**

* **Do NOT** use generic "Rebirth" popups. Frame it as "Resting at the Hearth" or "Planning for the Next Flood."  
* **Do NOT** implement PvP or leaderboards that incentivize P2W or script-cheating.  
* **Do NOT** allow the AI to generate loot icons without human approval; "Loot Homogeneity" is the fastest way to kill a cozy collection game.  
* **Do NOT** implement "Daily Login" rewards that feel like chores. Use FAPI-style "Perma-Events" that reward consistency, not a specific clock-time.6  
* **Do NOT** ignore the quantitative audit. If NGU has 384 enemies, Neon Village needs at least 200 unique "Encounters" to sustain the same interest.2

This report establishes the framework for Neon Village to become a 3,000-hour title by marrying the math of NGU/FAPI with the soul of Stardew Valley. By prioritizing combinatorial systems and diegetic grounding, the solo developer can leverage their AI multiplier to ship a world that feels hand-touched at every layer of depth.

#### **Works cited**

1. Adventure Mode | NGU Idle Wiki \- Fandom, accessed May 8, 2026, [https://ngu-idle.fandom.com/wiki/Adventure\_Mode](https://ngu-idle.fandom.com/wiki/Adventure_Mode)  
2. Bestiary | NGU Idle Wiki \- Fandom, accessed May 8, 2026, [https://ngu-idle.fandom.com/wiki/Bestiary](https://ngu-idle.fandom.com/wiki/Bestiary)  
3. Item List | NGU Idle Wiki \- Fandom, accessed May 8, 2026, [https://ngu-idle.fandom.com/wiki/Item\_List](https://ngu-idle.fandom.com/wiki/Item_List)  
4. NGU Idle Wiki | Fandom, accessed May 8, 2026, [https://ngu-idle.fandom.com/wiki/NGU](https://ngu-idle.fandom.com/wiki/NGU)  
5. NGU IDLE – Steam Stats – Video Game Insights \- Sensor Tower, accessed May 8, 2026, [https://app.sensortower.com/vgi/game/ngu-idle](https://app.sensortower.com/vgi/game/ngu-idle)  
6. Farmer Against Potatoes Idle Wiki | Fandom, accessed May 8, 2026, [https://farmer-against-potatoes-idle.fandom.com/wiki/Farmer\_Against\_Potatoes\_Idle\_Wiki](https://farmer-against-potatoes-idle.fandom.com/wiki/Farmer_Against_Potatoes_Idle_Wiki)  
7. Farming | Farmer Against Potatoes Idle Wiki \- Fandom, accessed May 8, 2026, [https://farmer-against-potatoes-idle.fandom.com/wiki/Farming](https://farmer-against-potatoes-idle.fandom.com/wiki/Farming)  
8. Dungeon | Farmer Against Potatoes Idle Wiki \- Fandom, accessed May 8, 2026, [https://farmer-against-potatoes-idle.fandom.com/wiki/Dungeon](https://farmer-against-potatoes-idle.fandom.com/wiki/Dungeon)  
9. Expeditions | Farmer Against Potatoes Idle Wiki \- Fandom, accessed May 8, 2026, [https://farmer-against-potatoes-idle.fandom.com/wiki/Expeditions](https://farmer-against-potatoes-idle.fandom.com/wiki/Expeditions)  
10. Most played Clicker Games Steam Charts \- SteamDB, accessed May 8, 2026, [https://steamdb.info/charts/?tagid=379975](https://steamdb.info/charts/?tagid=379975)  
11. How many items are in the game? : r/MelvorIdle \- Reddit, accessed May 8, 2026, [https://www.reddit.com/r/MelvorIdle/comments/p88x63/how\_many\_items\_are\_in\_the\_game/](https://www.reddit.com/r/MelvorIdle/comments/p88x63/how_many_items_are_in_the_game/)  
12. This Week In Melvor Idle \- Many Welps, accessed May 8, 2026, [https://manywelps.com/category/this-week-in-melvor-idle/](https://manywelps.com/category/this-week-in-melvor-idle/)  
13. Melvor idle \- Many Welps, accessed May 8, 2026, [https://manywelps.com/tag/melvor-idle/](https://manywelps.com/tag/melvor-idle/)  
14. Melvor Idle – Steam Stats – Video Game Insights \- Sensor Tower, accessed May 8, 2026, [https://app.sensortower.com/vgi/game/melvor-idle](https://app.sensortower.com/vgi/game/melvor-idle)  
15. Upgrades \- Cookie Clicker Wiki \- Fandom, accessed May 8, 2026, [https://cookieclicker.fandom.com/wiki/Upgrades](https://cookieclicker.fandom.com/wiki/Upgrades)  
16. Cookie Clicker \- Wikipedia, accessed May 8, 2026, [https://en.wikipedia.org/wiki/Cookie\_Clicker](https://en.wikipedia.org/wiki/Cookie_Clicker)  
17. Portal \- Cookie Clicker Wiki \- Fandom, accessed May 8, 2026, [https://cookieclicker.fandom.com/wiki/Portal](https://cookieclicker.fandom.com/wiki/Portal)  
18. Cookie Clicker – Steam Stats – Video Game Insights \- Sensor Tower, accessed May 8, 2026, [https://app.sensortower.com/vgi/game/cookie-clicker](https://app.sensortower.com/vgi/game/cookie-clicker)  
19. Antimatter Dimensions :: Achievements \- Steam Community, accessed May 8, 2026, [https://steamcommunity.com/stats/1399720/achievements/](https://steamcommunity.com/stats/1399720/achievements/)  
20. BubbaCow's Antimatter Dimensions Guide, accessed May 8, 2026, [https://antimatter-dimensions.fandom.com/wiki/BubbaCow%27s\_Antimatter\_Dimensions\_Guide](https://antimatter-dimensions.fandom.com/wiki/BubbaCow%27s_Antimatter_Dimensions_Guide)  
21. Antimatter Dimensions stats, graphs, and player estimates ..., accessed May 8, 2026, [https://playtracker.net/insight/game/81692](https://playtracker.net/insight/game/81692)  
22. Steam charts \- Antimatter Dimensions \- SteamDB, accessed May 8, 2026, [https://steamdb.info/app/1399720/charts/](https://steamdb.info/app/1399720/charts/)  
23. Maps | Trimps Wikia | Fandom, accessed May 8, 2026, [https://trimps.fandom.com/wiki/Maps](https://trimps.fandom.com/wiki/Maps)  
24. Category:Perks | Trimps Wikia | Fandom, accessed May 8, 2026, [https://trimps.fandom.com/wiki/Category:Perks](https://trimps.fandom.com/wiki/Category:Perks)  
25. Achievements | Trimps Wikia | Fandom, accessed May 8, 2026, [https://trimps.fandom.com/wiki/Achievements](https://trimps.fandom.com/wiki/Achievements)  
26. Most played Time Manipulation Games Steam Charts \- SteamDB, accessed May 8, 2026, [https://steamdb.info/charts/?tagid=6625](https://steamdb.info/charts/?tagid=6625)  
27. Idle Slayer \- Steam Achievements Guide, accessed May 8, 2026, [https://steamcommunity.com/sharedfiles/filedetails/?id=2981185240](https://steamcommunity.com/sharedfiles/filedetails/?id=2981185240)  
28. Ascension Tree Tier List \- Idle Slayer Wiki \- Fandom, accessed May 8, 2026, [https://idleslayer.fandom.com/wiki/Ascension\_Tree\_Tier\_List](https://idleslayer.fandom.com/wiki/Ascension_Tree_Tier_List)  
29. Upgrades \- Idle Slayer Wiki \- Fandom, accessed May 8, 2026, [https://idleslayer.fandom.com/wiki/Upgrades](https://idleslayer.fandom.com/wiki/Upgrades)  
30. Marine Dwellers | Chillquarium Wiki \- Fandom, accessed May 8, 2026, [https://chillquarium.fandom.com/wiki/Marine\_Dwellers](https://chillquarium.fandom.com/wiki/Marine_Dwellers)  
31. Freshwater Friends | Chillquarium Wiki \- Fandom, accessed May 8, 2026, [https://chillquarium.fandom.com/wiki/Freshwater\_Friends](https://chillquarium.fandom.com/wiki/Freshwater_Friends)  
32. Category:Fish images \- Chillquarium Wiki \- Fandom, accessed May 8, 2026, [https://chillquarium.fandom.com/wiki/Category:Fish\_images](https://chillquarium.fandom.com/wiki/Category:Fish_images)  
33. List of All Gifts \- Stardew Valley Wiki, accessed May 8, 2026, [https://stardewvalleywiki.com/List\_of\_All\_Gifts](https://stardewvalleywiki.com/List_of_All_Gifts)  
34. Comprehensive Cookie Clicker Upgrades | PDF \- Scribd, accessed May 8, 2026, [https://www.scribd.com/document/609551829/CookieClicker-Upgrades](https://www.scribd.com/document/609551829/CookieClicker-Upgrades)  
35. I finally got all 21 pet bonuses in one team.( until there's more ) :: Farmer Against Potatoes Idle Discussões gerais, accessed May 8, 2026, [https://steamcommunity.com/app/1535560/discussions/0/3881598799636209284/?l=brazilian\&ctp=1](https://steamcommunity.com/app/1535560/discussions/0/3881598799636209284/?l=brazilian&ctp=1)  
36. Guide \- Antimatter Dimensions Wiki \- Fandom, accessed May 8, 2026, [https://antimatter-dimensions.fandom.com/wiki/Guide](https://antimatter-dimensions.fandom.com/wiki/Guide)  
37. Counts as... : r/realmgrinder \- Reddit, accessed May 8, 2026, [https://www.reddit.com/r/realmgrinder/comments/kida1o/counts\_as/](https://www.reddit.com/r/realmgrinder/comments/kida1o/counts_as/)  
38. Research \- Realm Grinder Wikia \- Fandom, accessed May 8, 2026, [https://realm-grinder.fandom.com/wiki/Research](https://realm-grinder.fandom.com/wiki/Research)  
39. Gameplay | Chillquarium Wiki \- Fandom, accessed May 8, 2026, [https://chillquarium.fandom.com/wiki/Gameplay](https://chillquarium.fandom.com/wiki/Gameplay)  
40. Guide:From Zone 1 | Trimps Wikia | Fandom, accessed May 8, 2026, [https://trimps.fandom.com/wiki/Guide:From\_Zone\_1](https://trimps.fandom.com/wiki/Guide:From_Zone_1)  
41. Pet Ranks :: Farmer Against Potatoes Idle General Discussions \- Steam Community, accessed May 8, 2026, [https://steamcommunity.com/app/1535560/discussions/0/4696782945530333437/](https://steamcommunity.com/app/1535560/discussions/0/4696782945530333437/)

[image1]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAAAfCAYAAABgfwTIAAABjklEQVR4Xu2VW1HEQBBFxwEKcIADHOAACTjAARKQgAQsYAENKwJyILf2ptM9qVBb2Q/mVPVHJjOd24/ptHYMN5N9zfZk6++2zp5DuW/njyNEuCj2HA4CTpM9hrWrZaoCkQh6jS+uCYI+2kaWXto5ndjnZA+LHX2I3Hsmg/I9z4agrv+32W7nZ1Iqcd4HPWIjb0HQZfn4KFHehXVESpjEVhDxXlF8V/5XGfOsuDB9CCPdFfSEmnaPqGpU/OAZ8eHmQ291yOA8oqt9ykhsahfFuwVkB2c490OUTIfSurffbMphJUpZxLxM3UxVePmyZlfZVPLKOWu8Y6/3JlXp+U+RM25JNkvILGNEVKIUnLcG6PatSleh1Ga3EvhQFFuJAt1wzhCIZiJtkQWcgoNKEE5wHn+iPVHAOR+eW2NmQeyViCKNbIn6M6Qz1phe0O3TTc1M5dZzFdQuiD7OEkBQb3iKi2dKAw5hqrmM6Fe/gYSLivJ5VFmvFDS831Y9x4zvQv3Qsx5xryzezsFgMBj8K74BvOGsw2xPipAAAAAASUVORK5CYII=>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGcAAAAfCAYAAAD6MNNVAAACz0lEQVR4Xu2Yi60UMQxF0wEV0AEd0AEdUAId0AElUAIlvBZogRpeEbBHs1d4HceT+SzzhHykaKV8r+3EyWxrRVEURVEUjm+38tuUX7fy6aFHzktbxl3Nx7bo+NkWm77eyve22EPd1eBTacFnr23ROOTHvby/lXdtMUZB+mz6jfjS/va/GgXHF5yBbVdCYAgGGgWa0EegOnA+Az64eoIlwwjaCNoY/5aCgx5pwuiZDfYvYIOgCd9a5LsuU9lTYgNER9Vnxw7jbSCvhuCEu/ANIB95Pw39bB1LehI6bpSRsfSnzaaSWThxrD2Targ7bCrIOCM4z9KG8/ERYyzyXXdyOC3a/VYMAjWI0+WhnYuN3z3BAeZduwtm+ljOCA7MrDvTZwb8hi+nsWktytk4QCdtb3AgMzBrG6HgsOnYcBjNPNm9OSJbP2vbgu5If+enYKAiGgmwz9IjwQEZGtVFa2fIWH0KYDTzbHbAnUhHVLcFNJLidKVs0iVnjwxiF9r6o8EBDJaxR4xXcOxYtMqePXNaPUe0CQWHwiHoHgIjWFRP0Sgw4J+CZwQHMPoM4yP0tJ52hEO6nqENXVPzrqUAUoVPQWcFh1TEHHvuhzWUpvndix5AZyPf+VfcAza1CC596gXG+UKwtIDqokdEhl177+lhTemwnwWg4Gx6Fd2xevZqY7OPMpI0U8J5iZo/EYCYtVRw9OTI4KguFDvA/o3kN4fSmk/Ja0Q6oro17PekPyE2OB3acQzSRaWCUd3HkeNIcDJDs7YIXfzosdhvNt+Wka2ftUXoA5Ti/al65nzAfs+Mij+Ggnq9PNSXQFM3k5tnDJzpY2GHMsb2167tjE+YWXemj9B/kNHJRRttnc9eWh8MX0ZkY9dS4bP+ImE+dHG3ME6PDJ9KMp6ljc2MHgJBYPERwUXv6AD8l+hEcw91O/JiyFb26iiKoiiKoiiKoiiK6/gDR0gqOwRhunAAAAAASUVORK5CYII=>

[image3]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAAAfCAYAAABgfwTIAAABr0lEQVR4Xu2WYVFEMQyE6wAFOMABDnCABBzgAAlIQAIWsICGEwHvA5ZbQhr6HtwbfnRnMjfTS9NNsslda/vgerHDYhfh/GGxlw87D9+dHPft+LgTu7LzWzvfBV6RGzs/s/NHO98FVIdHIQcRgZaJFNX8F/D2obsU9BVBkhWOz+39Yg98hw/GHT4vv3jU4I1sAD5xt9hTO04BjpUIlaWXXYIeIUYbS0IuOBeiKoa5FgBVIaifKw7fVcCPAnQJATLT4z4FTsqzp//RV9Cdqu0IHlI/gmBk7oLrVUptqkghhwzchZDHoztD06ee80C8oIczrVWEpdsoBe5ksb4BJ4JnQUQ2C+T3HGo5xPBxI17V7rfLCkwGkRBQSytSmOD7qGel6EWKCSLbLIO1pFybPRsCFYIYF6Km1pL6U0gHmFdshBQ6+RX0eBS17y8Xrn71swlTq2J1V0PTFCvSW6ojy9P33SYoEOT8HyBLTaT8Ee2wrEWKk03tKmhk4x8wCT3uHCDt+B2dZVrbBCpBhhBhwfnk9bLGTz4i1Pt52Qwe156iAiN/5ll6+GMj/hMTExMTp8ArZRrAZEi9jXsAAAAASUVORK5CYII=>