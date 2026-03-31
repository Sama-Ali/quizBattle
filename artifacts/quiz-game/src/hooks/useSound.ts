import { useCallback } from "react";

function createCtx() {
  try {
    return new (window.AudioContext || (window as any).webkitAudioContext)();
  } catch {
    return null;
  }
}

let ctx: AudioContext | null = null;

function getCtx() {
  if (!ctx) ctx = createCtx();
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function playTone(
  frequency: number,
  type: OscillatorType,
  duration: number,
  gainValue: number,
  startDelay = 0
) {
  const audioCtx = getCtx();
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime + startDelay);
  gainNode.gain.setValueAtTime(gainValue, audioCtx.currentTime + startDelay);
  gainNode.gain.exponentialRampToValueAtTime(
    0.0001,
    audioCtx.currentTime + startDelay + duration
  );

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc.start(audioCtx.currentTime + startDelay);
  osc.stop(audioCtx.currentTime + startDelay + duration);
}

export function useSound(muted: boolean) {
  const playCorrect = useCallback(() => {
    if (muted) return;
    playTone(523, "sine", 0.18, 0.3, 0);
    playTone(659, "sine", 0.18, 0.3, 0.1);
    playTone(784, "sine", 0.25, 0.3, 0.2);
    playTone(1047, "sine", 0.3, 0.25, 0.32);
  }, [muted]);

  const playWrong = useCallback(() => {
    if (muted) return;
    playTone(220, "sawtooth", 0.15, 0.25, 0);
    playTone(180, "sawtooth", 0.15, 0.25, 0.1);
    playTone(140, "sawtooth", 0.2, 0.2, 0.2);
  }, [muted]);

  const playTimerEnd = useCallback(() => {
    if (muted) return;
    for (let i = 0; i < 3; i++) {
      playTone(440, "square", 0.12, 0.2, i * 0.18);
    }
  }, [muted]);

  const playSelect = useCallback(() => {
    if (muted) return;
    playTone(880, "sine", 0.07, 0.15, 0);
  }, [muted]);

  return { playCorrect, playWrong, playTimerEnd, playSelect };
}
