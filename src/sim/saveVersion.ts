export const SAVE_VERSION = 19;
export type SaveVersion = typeof SAVE_VERSION;

export const SUPPORTED_SAVE_VERSIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, SAVE_VERSION
] as const;

export type SupportedSaveVersion = (typeof SUPPORTED_SAVE_VERSIONS)[number];
