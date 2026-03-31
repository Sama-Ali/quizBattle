import { useState, useEffect } from "react";
import type { Question, TeamColor, GamePhase } from "../types/game";
import Timer from "./Timer";

interface SidebarProps {
  currentTeam: "blue" | "green";
  blueScore: number;
  greenScore: number;
  timerDuration: number;
  onTimerChange: (seconds: number) => void;
  onReset: () => void;
  /* Question / game flow */
  question: Question | null;
  phase: GamePhase;
  timerKey: number;
  onShowQuestion: () => void;
  onTimerEnd: () => void;
  onColorCell: (color: TeamColor) => void;
  onPassToOther: () => void;
}

const PRESET_DURATIONS = [60, 30, 15];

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
  onPassToOther,
}: SidebarProps) {
  const [customTimer, setCustomTimer] = useState("");
  const [answerVisible, setAnswerVisible] = useState(false);

  /* Reset answer visibility each time a new question loads */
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

  const questionRevealed = phase === "question_shown" || phase === "timeout" || phase === "coloring";
  const isIdle = phase === "idle";

  return (
    <div
      className="flex flex-col gap-4 bg-white rounded-3xl shadow-xl p-5 w-full max-w-[260px] min-w-[240px]"
      dir="rtl"
    >
      {/* ── Teams ── */}
      <div className="flex flex-col gap-2">
        <div
          className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
            currentTeam === "blue"
              ? "border-blue-500 bg-blue-50 blue-active-pulse"
              : "border-gray-200 bg-white"
          }`}
        >
          <span className="w-3 h-3 rounded-full bg-blue-500 inline-block flex-shrink-0" />
          <span className="font-bold text-blue-700 flex-1 text-sm">الفريق الأزرق</span>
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
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block flex-shrink-0" />
          <span className="font-bold text-green-700 flex-1 text-sm">الفريق الأخضر</span>
          <span className="font-bold text-green-700 text-sm bg-green-100 px-2 py-0.5 rounded-lg">
            {greenScore}
          </span>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* ── Question area ── */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold text-gray-400">السؤال</p>

        {/* Idle: waiting for cell selection */}
        {isIdle && (
          <div className="min-h-[64px] rounded-xl bg-gray-50 border border-dashed border-gray-200 p-3 flex items-center justify-center">
            <p className="text-gray-400 text-sm text-center">اختر رقماً من اللوحة</p>
          </div>
        )}

        {/* Question hidden: cell chosen, not yet revealed */}
        {phase === "question_hidden" && question && (
          <>
            <div className="min-h-[64px] rounded-xl bg-indigo-50 border border-indigo-100 p-3 flex items-center justify-center">
              <p className="text-indigo-400 text-sm text-center">السؤال #{question.id} — جاهز</p>
            </div>
            <button
              onClick={onShowQuestion}
              className="w-full py-3 rounded-xl font-bold text-base bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
            >
              إظهار السؤال
            </button>
          </>
        )}

        {/* Question revealed */}
        {questionRevealed && question && (
          <>
            {/* Question text */}
            <div
              className="rounded-xl bg-gray-50 border border-gray-100 p-3 text-sm font-bold text-gray-800 leading-relaxed text-center"
              dir="rtl"
            >
              {question.text}
            </div>

            {/* Answer reveal */}
            {answerVisible ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-center">
                <p className="text-xs text-emerald-500 font-semibold mb-0.5">الإجابة الصحيحة</p>
                <p className="text-emerald-700 font-bold text-sm">{question.answer}</p>
              </div>
            ) : (
              <button
                onClick={() => setAnswerVisible(true)}
                className="w-full py-2 rounded-xl text-xs font-bold text-emerald-600 border border-emerald-300 hover:bg-emerald-50 transition-colors"
              >
                إظهار الإجابة
              </button>
            )}
          </>
        )}

        {/* Timer — only while question_shown */}
        {phase === "question_shown" && (
          <div className="flex justify-center">
            <Timer
              key={timerKey}
              duration={timerDuration}
              running
              onEnd={onTimerEnd}
            />
          </div>
        )}

        {/* Timeout */}
        {phase === "timeout" && (
          <>
            <div className="text-center text-red-600 font-bold text-base animate-bounce">
              انتهى الوقت!
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onColorCell(currentTeam)}
                className={`flex-1 py-2.5 rounded-xl font-bold text-white text-sm transition-colors ${
                  currentTeam === "blue"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                أجاب الفريق
              </button>
              <button
                onClick={onPassToOther}
                className="flex-1 py-2.5 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 text-sm transition-colors"
              >
                تمرير
              </button>
            </div>
          </>
        )}

        {/* Coloring phase */}
        {phase === "coloring" && (
          <div className="flex flex-col gap-2">
            <p className="text-center text-gray-500 text-xs font-medium">من أجاب بشكل صحيح؟</p>
            <button
              onClick={() => onColorCell("blue")}
              className="w-full py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 text-sm transition-colors"
            >
              الفريق الأزرق
            </button>
            <button
              onClick={() => onColorCell("green")}
              className="w-full py-2.5 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 text-sm transition-colors"
            >
              الفريق الأخضر
            </button>
            <button
              onClick={() => onColorCell("white")}
              className="w-full py-2.5 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-sm transition-colors"
            >
              لا أحد
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100" />

      {/* ── Timer settings (only when idle) ── */}
      {isIdle && (
        <div>
          <div className="flex items-center gap-1 mb-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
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
      )}

      {/* ── Reset ── */}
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
