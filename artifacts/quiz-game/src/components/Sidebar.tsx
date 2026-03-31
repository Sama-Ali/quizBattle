import { useState } from "react";

interface SidebarProps {
  currentTeam: "blue" | "green";
  blueScore: number;
  greenScore: number;
  timerDuration: number;
  onTimerChange: (seconds: number) => void;
  onReset: () => void;
}

const PRESET_DURATIONS = [60, 30, 15];

export default function Sidebar({
  currentTeam,
  blueScore,
  greenScore,
  timerDuration,
  onTimerChange,
  onReset,
}: SidebarProps) {
  const [customTimer, setCustomTimer] = useState("");

  const applyCustom = () => {
    const v = parseInt(customTimer, 10);
    if (v >= 5 && v <= 300) {
      onTimerChange(v);
      setCustomTimer("");
    }
  };

  return (
    <div
      className="flex flex-col gap-5 bg-white rounded-3xl shadow-xl p-5 w-full max-w-[220px] min-w-[200px]"
      dir="rtl"
    >
      {/* Current question display area */}
      <div>
        <p className="text-xs font-semibold text-gray-400 mb-1">السؤال</p>
        <div className="min-h-[60px] rounded-xl bg-gray-50 border border-gray-100 p-3 flex items-center justify-center">
          <p className="text-gray-500 text-sm text-center">—</p>
        </div>
      </div>

      {/* Teams */}
      <div className="flex flex-col gap-2">
        <div
          className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
            currentTeam === "blue"
              ? "border-blue-500 bg-blue-50 blue-active-pulse"
              : "border-gray-200 bg-white"
          }`}
        >
          <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />
          <span className="font-bold text-blue-700 flex-1">الفريق الأزرق</span>
          <span className="font-bold text-blue-700 text-sm bg-blue-100 px-2 py-0.5 rounded-lg">
            {blueScore}
          </span>
        </div>

        <div
          className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
            currentTeam === "green"
              ? "border-green-500 bg-green-50 green-active-pulse"
              : "border-gray-200 bg-white"
          }`}
        >
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
          <span className="font-bold text-green-700 flex-1">الفريق الأخضر</span>
          <span className="font-bold text-green-700 text-sm bg-green-100 px-2 py-0.5 rounded-lg">
            {greenScore}
          </span>
        </div>
      </div>

      {/* Timer settings */}
      <div>
        <div className="flex items-center gap-1 mb-2">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <p className="text-xs font-semibold text-gray-400">مدة المؤقت</p>
        </div>

        <div className="flex gap-1 mb-2">
          {PRESET_DURATIONS.map((d) => (
            <button
              key={d}
              onClick={() => onTimerChange(d)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-bold border transition-colors ${
                timerDuration === d
                  ? "bg-gray-800 text-white border-gray-800"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <p className="text-xs text-gray-400 text-center mb-1">أو أدخل وقت مخصص (5-300 ثانية)</p>
        <div className="flex gap-1">
          <input
            type="number"
            min={5}
            max={300}
            placeholder="30"
            value={customTimer}
            onChange={(e) => setCustomTimer(e.target.value)}
            className="flex-1 rounded-lg border border-gray-200 px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <button
            onClick={applyCustom}
            className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors"
          >
            تطبيق
          </button>
        </div>
      </div>

      {/* Reset */}
      <button
        onClick={onReset}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-sm transition-colors mt-auto"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        إعادة تعيين
      </button>
    </div>
  );
}
