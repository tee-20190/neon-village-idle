export const SAVE_VERSION = 27;
export type SaveVersion = typeof SAVE_VERSION;

// v19 remains a supported bridge slot from the 0.13 -> 0.14 window; v20
// persists drops, v21 persists companions, v22 persists world evidence, v23
// persists active-route Signal Crew state, v24 persists the B1 Gearwell one-slot
// equipment proof, v25 persists Steam plus The Pumphouse state, v26 changes
// Light from a hard cap to a derived soft-cap bridge without adding save
// payload, and v27 introduces save-backed Charge with a deterministic v26 ->
// v27 migration.
export const SUPPORTED_SAVE_VERSIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
  19, 20, 21, 22, 23, 24, 25, 26, SAVE_VERSION
] as const;

export type SupportedSaveVersion = (typeof SUPPORTED_SAVE_VERSIONS)[number];
