import type { Howl, HowlOptions, HowlerGlobal } from "howler";

import { DEFAULT_USER_SETTINGS } from "../ui/settings";
import {
  AUDIO_ASSET_MANIFEST,
  type AudioAssetDefinition
} from "./audioAssetManifest";

export interface AudioEngineState {
  readonly initialized: boolean;
  readonly audioEnabled: boolean;
  readonly masterVolume: number;
  readonly musicVolume: number;
  readonly sfxVolume: number;
  readonly activeMusicStateId: "hub" | "planning" | "ceremony" | null;
  readonly activeAmbientLoopId: string | null;
}

type MusicStateId = NonNullable<AudioEngineState["activeMusicStateId"]>;

interface HowlerRuntime {
  readonly Howl: new (options: HowlOptions) => Howl;
  readonly Howler: HowlerGlobal;
}

const DEFAULT_STATE: AudioEngineState = {
  initialized: false,
  audioEnabled: DEFAULT_USER_SETTINGS.audioEnabled,
  masterVolume: DEFAULT_USER_SETTINGS.masterVolume,
  musicVolume: DEFAULT_USER_SETTINGS.musicVolume,
  sfxVolume: DEFAULT_USER_SETTINGS.sfxVolume,
  activeMusicStateId: null,
  activeAmbientLoopId: null
};

const MUSIC_STATE_ASSET_IDS: Readonly<Record<MusicStateId, string>> = {
  hub: "music_hub_rainline_base",
  planning: "music_gate_route_planning",
  ceremony: "music_watershed_atlas_reveal"
};

let state: AudioEngineState = DEFAULT_STATE;
let listenersRegistered = false;
let firstGestureHandled = false;
let visibilityHandler: (() => void) | null = null;
let pointerHandler: (() => void) | null = null;
let keyHandler: (() => void) | null = null;
let runtime: HowlerRuntime | null = null;
let runtimePromise: Promise<HowlerRuntime> | null = null;
let masterFadeTimer: number | null = null;
let musicDuckTimer: number | null = null;
let musicHowl: Howl | null = null;
let ambientHowl: Howl | null = null;
let activeStings: readonly Howl[] = [];
let missingAssetWarnings = new Set<string>();

export function initAudioEngine(): void {
  if (import.meta.env.MODE === "test") return;
  if (listenersRegistered || typeof document === "undefined") return;

  listenersRegistered = true;
  pointerHandler = () => {
    void handleFirstGesture();
  };
  keyHandler = () => {
    void handleFirstGesture();
  };
  visibilityHandler = handleVisibilityChange;

  document.addEventListener("pointerdown", pointerHandler, { once: true });
  document.addEventListener("keydown", keyHandler, { once: true });
  document.addEventListener("visibilitychange", visibilityHandler);
}

export function playAmbientLoop(assetId: string): void {
  if (state.activeAmbientLoopId === assetId) return;
  const previous = ambientHowl;
  state = { ...state, activeAmbientLoopId: assetId };
  if (!state.initialized || !state.audioEnabled) return;

  const definition = getAssetDefinition(assetId);
  if (!definition) {
    warnMissingAsset(assetId);
    return;
  }
  const next = createHowl(definition);
  if (!next) return;

  ambientHowl = next;
  fadeOutAndStop(previous, 1500);
  next.volume(0);
  next.play();
  next.fade(0, getBusVolume(definition), 1500);
}

export function stopAmbientLoop(): void {
  state = { ...state, activeAmbientLoopId: null };
  fadeOutAndStop(ambientHowl, 1500);
  ambientHowl = null;
}

export function playMusicLoop(stateId: MusicStateId): void {
  if (state.activeMusicStateId === stateId && musicHowl) return;
  const previous = musicHowl;
  state = { ...state, activeMusicStateId: stateId };
  if (!state.initialized || !state.audioEnabled) return;

  const assetId = MUSIC_STATE_ASSET_IDS[stateId];
  const definition = getAssetDefinition(assetId);
  if (!definition) {
    warnMissingAsset(assetId);
    return;
  }
  const next = createHowl(definition);
  if (!next) return;

  musicHowl = next;
  fadeOutAndStop(previous, 250);
  next.volume(0);
  next.play();
  next.fade(0, getBusVolume(definition), 250);
}

export function stopMusic(): void {
  state = { ...state, activeMusicStateId: null };
  fadeOutAndStop(musicHowl, 250);
  musicHowl = null;
}

export function playSting(stingId: string): void {
  if (!state.initialized || !state.audioEnabled) return;

  const definition = getAssetDefinition(stingId);
  if (!definition) {
    warnMissingAsset(stingId);
    return;
  }
  const sting = createHowl(definition);
  if (!sting) return;

  activeStings = [...activeStings, sting];
  const soundId = sting.play();
  sting.volume(getBusVolume(definition), soundId);
  duckMusic(definition.duckMusicDb ?? 3, Math.max(600, sting.duration() * 1000));
  sting.once("end", () => {
    activeStings = activeStings.filter((active) => active !== sting);
    sting.unload();
  });
}

export function setMasterVolume(pct: number): void {
  state = { ...state, masterVolume: clampVolume(pct) };
  applyMasterVolume();
}

export function setMusicVolume(pct: number): void {
  state = { ...state, musicVolume: clampVolume(pct) };
  updateLoopVolumes();
}

export function setSfxVolume(pct: number): void {
  state = { ...state, sfxVolume: clampVolume(pct) };
  updateLoopVolumes();
}

export function setAudioEnabled(enabled: boolean): void {
  state = { ...state, audioEnabled: enabled };
  if (!runtime) return;
  runtime.Howler.mute(!enabled);
  if (enabled) {
    applyMasterVolume();
    updateLoopVolumes();
  }
}

export function getAudioState(): AudioEngineState {
  return state;
}

export function destroyAudioEngine(): void {
  if (typeof document !== "undefined") {
    if (pointerHandler) document.removeEventListener("pointerdown", pointerHandler);
    if (keyHandler) document.removeEventListener("keydown", keyHandler);
    if (visibilityHandler) {
      document.removeEventListener("visibilitychange", visibilityHandler);
    }
  }
  clearMasterFade();
  if (musicDuckTimer !== null && typeof window !== "undefined") {
    window.clearTimeout(musicDuckTimer);
  }
  musicHowl?.unload();
  ambientHowl?.unload();
  for (const sting of activeStings) {
    sting.unload();
  }
  runtime?.Howler.mute(false);
  runtime?.Howler.volume(DEFAULT_STATE.masterVolume / 100);

  state = DEFAULT_STATE;
  listenersRegistered = false;
  firstGestureHandled = false;
  visibilityHandler = null;
  pointerHandler = null;
  keyHandler = null;
  musicDuckTimer = null;
  musicHowl = null;
  ambientHowl = null;
  activeStings = [];
  missingAssetWarnings = new Set<string>();
}

async function handleFirstGesture(): Promise<void> {
  if (firstGestureHandled) return;
  firstGestureHandled = true;
  if (typeof document !== "undefined") {
    if (pointerHandler) document.removeEventListener("pointerdown", pointerHandler);
    if (keyHandler) document.removeEventListener("keydown", keyHandler);
  }

  const nextRuntime = await loadHowlerRuntime();
  runtime = nextRuntime;
  if (nextRuntime.Howler.ctx?.state === "suspended") {
    await nextRuntime.Howler.ctx.resume();
  }
  nextRuntime.Howler.mute(!state.audioEnabled);
  nextRuntime.Howler.volume(0);
  state = { ...state, initialized: true };
  fadeMasterTo(state.masterVolume, 1500);
  resumeDesiredPlayback();
}

async function loadHowlerRuntime(): Promise<HowlerRuntime> {
  if (runtime) return runtime;
  runtimePromise ??= import("howler").then((module) => ({
    Howl: module.Howl,
    Howler: module.Howler
  }));
  return runtimePromise;
}

function handleVisibilityChange(): void {
  if (!state.initialized || !runtime || typeof document === "undefined") return;

  if (document.visibilityState === "hidden") {
    fadeMasterTo(0, 400, pausePlayback);
    return;
  }
  resumeDesiredPlayback();
  fadeMasterTo(state.masterVolume, 600);
}

function resumeDesiredPlayback(): void {
  if (!state.audioEnabled) return;
  const musicStateId = state.activeMusicStateId;
  const ambientLoopId = state.activeAmbientLoopId;
  if (musicStateId) {
    state = { ...state, activeMusicStateId: null };
    playMusicLoop(musicStateId);
  }
  if (ambientLoopId) {
    state = { ...state, activeAmbientLoopId: null };
    playAmbientLoop(ambientLoopId);
  }
}

function pausePlayback(): void {
  musicHowl?.pause();
  ambientHowl?.pause();
  for (const sting of activeStings) {
    sting.pause();
  }
}

function applyMasterVolume(): void {
  if (!runtime || !state.initialized) return;
  runtime.Howler.volume(state.audioEnabled ? state.masterVolume / 100 : 0);
}

function fadeMasterTo(
  targetPct: number,
  durationMs: number,
  onComplete?: () => void
): void {
  if (!runtime || typeof window === "undefined") return;
  clearMasterFade();
  const start = runtime.Howler.volume();
  const target = state.audioEnabled ? clampVolume(targetPct) / 100 : 0;
  if (durationMs <= 0 || start === target) {
    runtime.Howler.volume(target);
    onComplete?.();
    return;
  }

  const startedAt = window.performance.now();
  masterFadeTimer = window.setInterval(() => {
    if (!runtime) return;
    const elapsed = window.performance.now() - startedAt;
    const pct = Math.min(1, elapsed / durationMs);
    runtime.Howler.volume(start + (target - start) * pct);
    if (pct >= 1) {
      clearMasterFade();
      onComplete?.();
    }
  }, 16);
}

function clearMasterFade(): void {
  if (masterFadeTimer !== null && typeof window !== "undefined") {
    window.clearInterval(masterFadeTimer);
  }
  masterFadeTimer = null;
}

function updateLoopVolumes(): void {
  const musicStateId = state.activeMusicStateId;
  if (musicHowl && musicStateId) {
    const definition = getAssetDefinition(MUSIC_STATE_ASSET_IDS[musicStateId]);
    if (definition) musicHowl.volume(getBusVolume(definition));
  }
  const ambientLoopId = state.activeAmbientLoopId;
  if (ambientHowl && ambientLoopId) {
    const definition = getAssetDefinition(ambientLoopId);
    if (definition) ambientHowl.volume(getBusVolume(definition));
  }
}

function duckMusic(duckDb: number, durationMs: number): void {
  if (!musicHowl || !state.activeMusicStateId || typeof window === "undefined") {
    return;
  }
  const definition = getAssetDefinition(MUSIC_STATE_ASSET_IDS[state.activeMusicStateId]);
  if (!definition) return;
  const normalVolume = getBusVolume(definition);
  const duckedVolume = normalVolume * dbToLinear(-Math.abs(duckDb));
  musicHowl.fade(normalVolume, duckedVolume, 80);
  if (musicDuckTimer !== null) {
    window.clearTimeout(musicDuckTimer);
  }
  musicDuckTimer = window.setTimeout(() => {
    musicHowl?.fade(duckedVolume, normalVolume, 600);
    musicDuckTimer = null;
  }, durationMs);
}

function createHowl(definition: AudioAssetDefinition): Howl | null {
  if (!runtime) return null;
  const howl = new runtime.Howl({
    src: [definition.path],
    loop: definition.loop,
    html5: false,
    preload: true,
    volume: getBusVolume(definition)
  });
  howl.once("loaderror", (_soundId: number, error: unknown) => {
    warnMissingAsset(definition.id, error);
    howl.unload();
  });
  return howl;
}

function fadeOutAndStop(howl: Howl | null, durationMs: number): void {
  if (!howl) return;
  const from = howl.volume();
  howl.fade(from, 0, durationMs);
  window.setTimeout(() => {
    howl.stop();
    howl.unload();
  }, durationMs);
}

function getBusVolume(definition: AudioAssetDefinition): number {
  const busVolume =
    definition.category === "music" ? state.musicVolume : state.sfxVolume;
  return (busVolume / 100) * dbToLinear(definition.baseVolumeDb);
}

function dbToLinear(db: number): number {
  return Math.pow(10, db / 20);
}

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function getAssetDefinition(_assetId: string): AudioAssetDefinition | null {
  return AUDIO_ASSET_MANIFEST[_assetId] ?? null;
}

function warnMissingAsset(assetId: string, error?: unknown): void {
  if (missingAssetWarnings.has(assetId)) return;
  missingAssetWarnings.add(assetId);
  if (error) {
    console.warn("[AudioEngine] asset missing, no-op:", assetId, error);
    return;
  }
  console.warn("[AudioEngine] asset missing, no-op:", assetId);
}
