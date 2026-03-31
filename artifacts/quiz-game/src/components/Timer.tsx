import { useEffect, useRef, useState } from "react";

const toArabicNumerals = (n: number) =>
  String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

interface TimerProps {
  duration: number;       // total seconds
  running: boolean;
  onEnd: () => void;
  key?: string | number;  // remount to reset
}

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ≈ 276.5

export default function Timer({ duration, running, onEnd }: TimerProps) {
  const [remaining, setRemaining] = useState(duration);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasEnded = useRef(false);

  useEffect(() => {
    setRemaining(duration);
    hasEnded.current = false;
  }, [duration]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    hasEnded.current = false;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          if (!hasEnded.current) {
            hasEnded.current = true;
            onEnd();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const progress = remaining / duration; // 1 → 0
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const color =
    progress > 0.5
      ? "#22c55e"   // green
      : progress > 0.25
      ? "#f59e0b"   // amber
      : "#ef4444";  // red

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-36 h-36">
        {/* Background ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r={RADIUS}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
          />
          {/* Progress ring */}
          <circle
            cx="50" cy="50" r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 0.9s linear, stroke 0.3s ease" }}
          />
        </svg>

        {/* Number display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-4xl font-bold tabular-nums"
            style={{ color, transition: "color 0.3s ease" }}
          >
            {toArabicNumerals(remaining)}
          </span>
        </div>
      </div>
      <span className="text-base text-gray-500 font-medium">ثانية</span>
    </div>
  );
}
