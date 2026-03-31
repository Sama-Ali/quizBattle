import { useCallback } from "react";

/* 
  Simple sound hook using the Web Audio API.
  No external files needed — all sounds are synthesized.
*/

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
  // Resume if suspended (browser autoplay policy)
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

export function useSound() {
  const playCorrect = useCallback(() => {
    // Rising arpeggio — happy
    playTone(523, "sine", 0.18, 0.3, 0);
    playTone(659, "sine", 0.18, 0.3, 0.1);
    playTone(784, "sine", 0.25, 0.3, 0.2);
    playTone(1047, "sine", 0.3, 0.25, 0.32);
  }, []);

  const playWrong = useCallback(() => {
    // Descending buzz — error
    playTone(220, "sawtooth", 0.15, 0.25, 0);
    playTone(180, "sawtooth", 0.15, 0.25, 0.1);
    playTone(140, "sawtooth", 0.2, 0.2, 0.2);
  }, []);

  const playTimerEnd = useCallback(() => {
    // Low alarm beep x3
    for (let i = 0; i < 3; i++) {
      playTone(440, "square", 0.12, 0.2, i * 0.18);
    }
  }, []);

  const playSelect = useCallback(() => {
    // Quick click
    playTone(880, "sine", 0.07, 0.15, 0);
  }, []);

  return { playCorrect, playWrong, playTimerEnd, playSelect };
}
