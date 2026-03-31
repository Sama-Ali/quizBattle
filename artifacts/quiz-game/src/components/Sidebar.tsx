import { useState, useEffect } from "react";
import type { Question, TeamColor, GamePhase } from "../types/game";
import Timer from "./Timer";

const toArabicNumerals = (n: number) =>
  String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

interface SidebarProps {
  currentTeam: "blue" | "green";
  blueScore: number;
  greenScore: number;
  timerDuration: number;
  onTimerChange: (seconds: number) => void;
  onReset: () => void;
  question: Question | null;
  phase: GamePhase;
  timerKey: number;
  onShowQuestion: () => void;
  onTimerEnd: () => void;
  onColorCell: (color: TeamColor) => void;
}

const PRESET_DURATIONS = [15, 30, 60];

export default function Sidebar({
  currentTeam,
  blueScore,
  greenScore,
  timerDuration,
  onTimerChange,
  onReset,
  question,
  phase,
  timerKey,
  onShowQuestion,
  onTimerEnd,
  onColorCell,
}: SidebarProps) {
  const [customTimer, setCustomTimer] = useState("");
  const [answerVisible, setAnswerVisible] = useState(false);

  useEffect(() => {
    setAnswerVisible(false);
  }, [question?.id]);

  const applyCustom = () => {
    const v = parseInt(customTimer, 10);
    if (v >= 5 && v <= 300) {
      onTimerChange(v);
      setCustomTimer("");
    }
  };

  const questionRevealed =
    phase === "question_shown" || phase === "timeout" || phase === "coloring";
  const isIdle = phase === "idle";

  return (
    <div
      className="flex flex-col gap-5 bg-white rounded-3xl shadow-xl p-6 w-full max-w-[340px] min-w-[320px]"
      dir="rtl"
    >
      {/* ── Scores ── */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-bold text-gray-400 tracking-widest uppercase text-center">النتيجة</p>
        <div className="flex gap-3">
          {/* Blue team */}
          <div
            className={`flex-1 flex flex-col items-center gap-1 rounded-2xl py-4 border-2 transition-all ${
              currentTeam === "blue"
                ? "border-blue-500 bg-blue-50 shadow-md shadow-blue-100"
                : "border-gray-100 bg-gray-50"
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-blue-500 shadow" />
            <span className="text-xs font-bold text-blue-700 mt-1">الأزرق</span>
            <span className="text-4xl font-black text-blue-700 leading-none">
              {toArabicNumerals(blueScore)}
            </span>
            {currentTeam === "blue" && (
              <span className="text-[10px] font-bold text-blue-400 bg-blue-100 px-2 py-0.5 rounded-full mt-1">دوره</span>
            )}
          </div>
          {/* Green team */}
          <div
            className={`flex-1 flex flex-col items-center gap-1 rounded-2xl py-4 border-2 transition-all ${
              currentTeam === "green"
                ? "border-green-500 bg-green-50 shadow-md shadow-green-100"
                : "border-gray-100 bg-gray-50"
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-green-500 shadow" />
            <span className="text-xs font-bold text-green-700 mt-1">الأخضر</span>
            <span className="text-4xl font-black text-green-700 leading-none">
              {toArabicNumerals(greenScore)}
            </span>
            {currentTeam === "green" && (
              <span className="text-[10px] font-bold text-green-400 bg-green-100 px-2 py-0.5 rounded-full mt-1">دوره</span>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* ── Question area ── */}
      <div className="flex flex-col gap-3 flex-1">
        <p className="text-xs font-bold text-gray-400 tracking-widest uppercase text-center">السؤال</p>

        {/* Idle */}
        {isIdle && (
          <div className="flex-1 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 p-6 flex items-center justify-center">
            <p className="text-gray-400 text-base font-medium text-center leading-relaxed">
              اختر رقماً<br />من اللوحة
            </p>
          </div>
        )}

        {/* Hidden */}
        {phase === "question_hidden" && question && (
          <>
            <div className="rounded-2xl bg-indigo-50 border-2 border-indigo-100 p-5 flex items-center justify-center">
              <p className="text-indigo-500 text-lg font-bold text-center">
                السؤال رقم {toArabicNumerals(question.id)}
              </p>
            </div>
            <button
              onClick={onShowQuestion}
              className="w-full py-4 rounded-2xl font-black text-lg bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white transition-all shadow-lg shadow-indigo-200"
            >
              إظهار السؤال
            </button>
          </>
        )}

        {/* Revealed */}
        {questionRevealed && question && (
          <>
            <div
              className="rounded-2xl bg-slate-800 border border-slate-700 p-4 text-2xl font-bold text-white leading-relaxed text-center shadow-inner"
              dir="rtl"
            >
              {question.text}
            </div>

            {answerVisible ? (
              <div className="rounded-2xl bg-emerald-500 px-4 py-3 text-center shadow-lg shadow-emerald-100">
                <p className="text-emerald-100 text-xs font-bold mb-1">الإجابة الصحيحة</p>
                <p className="text-white font-black text-lg">{question.answer}</p>
              </div>
            ) : (
              <button
                onClick={() => setAnswerVisible(true)}
                className="w-full py-3 rounded-2xl font-black text-base text-emerald-700 bg-emerald-50 border-2 border-emerald-300 hover:bg-emerald-100 active:scale-95 transition-all"
              >
                إظهار الإجابة
              </button>
            )}
          </>
        )}

        {/* Timer */}
        {phase === "question_shown" && (
          <div className="flex justify-center">
            <Timer key={timerKey} duration={timerDuration} running onEnd={onTimerEnd} />
          </div>
        )}

        {/* Timeout */}
        {phase === "timeout" && (
          <div className="rounded-2xl bg-red-50 border-2 border-red-200 py-3 text-center text-red-600 font-black text-xl animate-bounce">
            انتهى الوقت!
          </div>
        )}

        {/* Color picker */}
        {!isIdle && question && (
          <div className="flex flex-col gap-2">
            <p className="text-center text-gray-400 text-xs font-bold tracking-wide">لوّن الخلية</p>
            <div className="flex gap-2">
              <button
                onClick={() => onColorCell("blue")}
                className="flex-1 py-3 rounded-2xl font-black text-white bg-blue-600 hover:bg-blue-700 active:scale-95 text-base transition-all shadow-md shadow-blue-100"
              >
                أزرق
              </button>
              <button
                onClick={() => onColorCell("green")}
                className="flex-1 py-3 rounded-2xl font-black text-white bg-green-600 hover:bg-green-700 active:scale-95 text-base transition-all shadow-md shadow-green-100"
              >
                أخضر
              </button>
              <button
                onClick={() => onColorCell("white")}
                className="flex-1 py-3 rounded-2xl font-black text-gray-600 bg-white hover:bg-gray-50 active:scale-95 border-2 border-gray-200 text-base transition-all"
              >
                أبيض
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100" />

      {/* ── Timer settings (idle only) ── */}
      {isIdle && (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-bold text-gray-400 tracking-widest uppercase text-center">مدة المؤقت</p>
          <div className="flex gap-2">
            {PRESET_DURATIONS.map((d) => (
              <button
                key={d}
                onClick={() => onTimerChange(d)}
                className={`flex-1 py-2.5 rounded-xl text-base font-black border-2 transition-all active:scale-95 ${
                  timerDuration === d
                    ? "bg-slate-800 text-white border-slate-800 shadow-md"
                    : "bg-white text-gray-500 border-gray-200 hover:border-gray-400"
                }`}
              >
                {toArabicNumerals(d)}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              min={5}
              max={300}
              placeholder="مخصص..."
              value={customTimer}
              onChange={(e) => setCustomTimer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyCustom()}
              className="flex-1 rounded-xl border-2 border-gray-200 px-3 py-2 text-sm text-center focus:outline-none focus:border-indigo-400 transition-colors"
            />
            <button
              onClick={applyCustom}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-black transition-all"
            >
              تطبيق
            </button>
          </div>
        </div>
      )}

      {/* ── Reset ── */}
      <button
        onClick={onReset}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gray-100 hover:bg-red-50 hover:text-red-600 hover:border-red-200 border-2 border-transparent text-gray-500 font-bold text-sm transition-all active:scale-95 mt-auto"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        إعادة تعيين
      </button>
    </div>
  );
}
