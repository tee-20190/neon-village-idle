import type { AchievementDefinition, AchievementId } from "../sim/types";

export const ACHIEVEMENT_ORDER = [
  "first_crew_home",
  "first_project_built",
  "first_major_expedition",
  "route_memory_learned",
  "first_archive_record",
  "first_rainline_condition",
  "all_rainline_conditions",
  "first_watershed",
  "first_watershed_mark_spent",
  "all_routes_logged",
  "causeway_signal",
  "greenline_postcard"
] as const satisfies AchievementId[];

export const ACHIEVEMENTS: Record<AchievementId, AchievementDefinition> = {
  first_crew_home: {
    id: "first_crew_home",
    steamKey: "FIRST_CREW_HOME",
    name: "Crew Home Dry",
    description: "Bring the first expedition crew back to Rainline Commons."
  },
  first_project_built: {
    id: "first_project_built",
    steamKey: "FIRST_PROJECT_BUILT",
    name: "Board Made Real",
    description: "Complete the first village project."
  },
  first_major_expedition: {
    id: "first_major_expedition",
    steamKey: "FIRST_MAJOR_EXPEDITION",
    name: "Past the Rainline",
    description: "Launch and return from the first Major Expedition."
  },
  route_memory_learned: {
    id: "route_memory_learned",
    steamKey: "ROUTE_MEMORY_LEARNED",
    name: "Remembered Habit",
    description: "Spend route memory on the first Memory Primer habit."
  },
  first_archive_record: {
    id: "first_archive_record",
    steamKey: "FIRST_ARCHIVE_RECORD",
    name: "Filed in the Dry",
    description: "File the first Signal Archive record."
  },
  first_rainline_condition: {
    id: "first_rainline_condition",
    steamKey: "FIRST_RAINLINE_CONDITION",
    name: "Constraint Survived",
    description: "Master the first Rainline Condition."
  },
  all_rainline_conditions: {
    id: "all_rainline_conditions",
    steamKey: "ALL_RAINLINE_CONDITIONS",
    name: "Bad Weather Ledger",
    description: "Master every Rainline Condition currently known."
  },
  first_watershed: {
    id: "first_watershed",
    steamKey: "FIRST_WATERSHED",
    name: "Mark That Stayed",
    description: "Hold the first Watershed Ceremony."
  },
  first_watershed_mark_spent: {
    id: "first_watershed_mark_spent",
    steamKey: "FIRST_WATERSHED_MARK_SPENT",
    name: "Gate Scar",
    description: "Spend the first Watershed Mark on a permanent seal."
  },
  all_routes_logged: {
    id: "all_routes_logged",
    steamKey: "ALL_ROUTES_LOGGED",
    name: "Every Road Knows Home",
    description: "Log at least one clear on every current expedition route."
  },
  causeway_signal: {
    id: "causeway_signal",
    steamKey: "CAUSEWAY_SIGNAL",
    name: "Causeway Signal",
    description: "Bring back the first Signal Lantern Causeway report."
  },
  greenline_postcard: {
    id: "greenline_postcard",
    steamKey: "GREENLINE_POSTCARD",
    name: "Postcard From Greenline",
    description: "Reveal the Greenline preview after the first Watershed."
  }
};
