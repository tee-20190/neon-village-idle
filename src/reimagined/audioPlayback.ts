import { parseWorksAudioCueKey } from "./sim/audioHooks";

type BrowserAudioContext = AudioContext;

let audioContext: BrowserAudioContext | null = null;

export function playProceduralWorksAudioCue(cueKey: string): void {
  const cue = parseWorksAudioCueKey(cueKey);
  if (!cue || typeof window === "undefined") return;
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) return;
  audioContext ??= new AudioContextCtor();
  const context = audioContext;
  void context.resume();
  const now = context.currentTime + 0.01;

  if (cue.id === "manual_crank") {
    playTone(context, now, 170, 0.035, 0.08, "square");
    playTone(context, now + 0.025, 420, 0.025, 0.05, "triangle");
  } else if (cue.id === "route_return") {
    playTone(context, now, 220, 0.09, 0.08, "sawtooth");
    playTone(context, now + 0.08, 330, 0.12, 0.07, "triangle");
    playTone(context, now + 0.19, 520, 0.16, 0.045, "sine");
  } else if (cue.id === "project_complete") {
    playTone(context, now, 110, 0.12, 0.1, "square");
    playTone(context, now + 0.07, 260, 0.08, 0.07, "triangle");
  } else {
    playTone(context, now, 180, 0.14, 0.08, "sine");
    playTone(context, now + 0.11, 360, 0.18, 0.075, "triangle");
    playTone(context, now + 0.25, 720, 0.24, 0.06, "sine");
  }

  window.__WTA_LAST_AUDIO_CUE__ = cue.key;
}

function playTone(
  context: BrowserAudioContext,
  start: number,
  frequency: number,
  duration: number,
  peakGain: number,
  type: OscillatorType
): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
    __WTA_LAST_AUDIO_CUE__?: string;
  }
}
