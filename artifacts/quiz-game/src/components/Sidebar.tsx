import { useState, useEffect, useRef } from "react";
import type { Question, TeamColor, GamePhase } from "../types/game";
import Timer from "./Timer";
import QuestionAdminModal from "./QuestionAdminModal";

const toArabicNumerals = (n: number) =>
  String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

interface SidebarProps {
  currentTeam: "blue" | "green";
  blueScore: number;
  greenScore: number;
  blueName: string;
  greenName: string;
  onBlueNameChange: (name: string) => void;
  onGreenNameChange: (name: string) => void;
  timerDuration: number;
  onTimerChange: (seconds: number) => void;
  onReset: () => void;
  question: Question | null;
  phase: GamePhase;
  timerKey: number;
  onShowQuestion: () => void;
  onTimerEnd: () => void;
  onColorCell: (color: TeamColor) => void;
  muted: boolean;
  onToggleMute: () => void;
  questions: Question[];
  onAddQuestion: (q: Omit<Question, "id">) => void;
  onUpdateQuestion: (q: Question) => void;
  onDeleteQuestion: (id: number) => void;
  checkAdminPassword: (value: string) => boolean;
  playCategories: string[];
  activeCategoryFilter: string[];
  onTogglePlayCategory: (cat: string) => void;
  onClearPlayCategoryFilter: () => void;
}

const PRESET_DURATIONS = [60, 30, 15];

function EditableName({
  value,
  onChange,
  color,
}: {
  value: string;
  onChange: (v: string) => void;
  color: "blue" | "green";
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = () => {
    const trimmed = draft.trim();
    onChange(trimmed || value);
    setDraft(trimmed || value);
    setEditing(false);
  };

  const colorClass = color === "blue" ? "text-blue-700" : "text-green-700";

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setDraft(value);
            setEditing(false);
          }
        }}
        className={`flex-1 bg-transparent border-b-2 ${color === "blue" ? "border-blue-400" : "border-green-400"} ${colorClass} font-bold text-xl focus:outline-none`}
        dir="rtl"
      />
    );
  }

  return (
    <button
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      title="اضغط لتعديل الاسم"
      className={`flex-1 text-right font-bold text-xl ${colorClass} hover:opacity-70 transition-opacity truncate`}
    >
      {value}
    </button>
  );
}

export default function Sidebar({
  currentTeam,
  blueScore,
  greenScore,
  blueName,
  greenName,
  onBlueNameChange,
  onGreenNameChange,
  timerDuration,
  onTimerChange,
  onReset,
  question,
  phase,
  timerKey,
  onShowQuestion,
  onTimerEnd,
  onColorCell,
  muted,
  onToggleMute,
  questions,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
  checkAdminPassword,
  playCategories,
  activeCategoryFilter,
  onTogglePlayCategory,
  onClearPlayCategoryFilter,
}: SidebarProps) {
  const [customTimer, setCustomTimer] = useState("");
  const [answerVisible, setAnswerVisible] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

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
      className="flex flex-col gap-4 bg-white rounded-3xl shadow-xl p-6 w-full max-w-[420px] min-w-[380px]"
      dir="rtl"
    >
      {/* ── Header row with mute button ── */}
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold text-gray-400">الفرق</span>
        <button
          onClick={onToggleMute}
          title={muted ? "تشغيل الصوت" : "كتم الصوت"}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
        >
          {muted ? (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="M11 5 6 9H2v6h4l5 4V5z" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>
      </div>

      {/* ── Teams ── */}
      <div className="flex flex-col gap-2">
        <div
          className={`flex items-center gap-2 p-5 rounded-xl border-2 transition-all ${
            currentTeam === "blue"
              ? "border-blue-500 bg-blue-50 blue-active-pulse"
              : "border-gray-200 bg-white"
          }`}
        >
          <span className="w-3 h-3 rounded-full bg-blue-500 inline-block flex-shrink-0" />
          <EditableName
            value={blueName}
            onChange={onBlueNameChange}
            color="blue"
          />
          <span className="font-bold text-blue-700 text-xl bg-blue-100 px-2 py-0.5 rounded-lg flex-shrink-0">
            {toArabicNumerals(blueScore)}
          </span>
        </div>
        <div
          className={`flex items-center gap-2 p-5 rounded-xl border-2 transition-all ${
            currentTeam === "green"
              ? "border-green-500 bg-green-50 green-active-pulse"
              : "border-gray-200 bg-white"
          }`}
        >
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block flex-shrink-0" />
          <EditableName
            value={greenName}
            onChange={onGreenNameChange}
            color="green"
          />
          <span className="font-bold text-green-700 text-xl bg-green-100 px-2 py-0.5 rounded-lg flex-shrink-0">
            {toArabicNumerals(greenScore)}
          </span>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {playCategories.length > 0 && (
        <div
          className={`flex flex-col gap-2 ${!isIdle ? "opacity-60 pointer-events-none" : ""}`}
        >
          <p className="text-base font-semibold text-gray-400">تصنيف الأسئلة</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onClearPlayCategoryFilter}
              className={`px-2.5 py-1 rounded-full border text-sm font-semibold transition-colors ${
                activeCategoryFilter.length === 0
                  ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                  : "border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              الكل
            </button>
            {playCategories.map((cat) => {
              const selected =
                activeCategoryFilter.length > 0 &&
                activeCategoryFilter.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onTogglePlayCategory(cat)}
                  className={`px-2.5 py-1 rounded-full border text-sm font-semibold transition-colors ${
                    selected
                      ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          {!isIdle && (
            <p className="text-xs text-gray-400">
              يُعدّل التصنيف في وضع الانتظار فقط
            </p>
          )}
        </div>
      )}

      <div className="border-t border-gray-100" />

      {/* ── Question area ── */}
      <div className="flex flex-col gap-3">
        <p className="text-base font-semibold text-gray-400">السؤال</p>

        {isIdle && (
          <div className="min-h-[100px] rounded-xl bg-gray-50 border border-dashed border-gray-200 p-5 flex items-center justify-center">
            <p className="text-gray-400 text-lg text-center">
              اختر رقماً من اللوحة
            </p>
          </div>
        )}

        {phase === "question_hidden" && question && (
          <>
            <div className="min-h-[64px] rounded-xl bg-indigo-50 border border-indigo-100 p-3 flex items-center justify-center">
              <p className="text-indigo-400 text-lg text-center">
                السؤال #{toArabicNumerals(question.id)}
              </p>
            </div>
            <button
              onClick={onShowQuestion}
              className="w-full py-3 rounded-xl font-bold text-2xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
            >
              إظهار السؤال
            </button>
          </>
        )}

        {questionRevealed && question && (
          <>
            <div
              className="rounded-xl bg-gray-50 border border-gray-100 p-3 text-3xl font-bold text-gray-800 leading-relaxed text-center"
              dir="rtl"
            >
              {question.text}
            </div>

            {answerVisible ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-center">
                <p className="text-base text-emerald-500 font-semibold mb-0.5">
                  الإجابة الصحيحة
                </p>
                <p className="text-emerald-700 font-bold text-lg">
                  {question.answer}
                </p>
              </div>
            ) : (
              <button
                onClick={() => setAnswerVisible(true)}
                className="w-full py-2 rounded-xl text-lg font-bold text-emerald-600 border border-emerald-300 hover:bg-emerald-50 transition-colors"
              >
                إظهار الإجابة
              </button>
            )}
          </>
        )}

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

        {phase === "timeout" && (
          <div className="text-center text-red-600 font-bold text-2xl animate-bounce">
            انتهى الوقت!
          </div>
        )}

        {!isIdle && question && (
          <div className="flex flex-col gap-2">
            <p className="text-center text-gray-500 text-base font-semibold">
              اختر لون الخلية
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => onColorCell("blue")}
                className="flex-1 py-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 text-lg transition-colors"
              >
                أزرق
              </button>
              <button
                onClick={() => onColorCell("green")}
                className="flex-1 py-4 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 text-lg transition-colors"
              >
                أخضر
              </button>
              <button
                onClick={() => onColorCell("white")}
                className="flex-1 py-4 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-lg transition-colors"
              >
                أبيض
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100" />

      {/* ── Timer settings (only when idle) ── */}
      {isIdle && (
        <div>
          <div className="flex items-center gap-1 mb-2">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <p className="text-base font-semibold text-gray-400">مدة المؤقت</p>
          </div>
          <div className="flex gap-1 mb-2">
            {PRESET_DURATIONS.map((d) => (
              <button
                key={d}
                onClick={() => onTimerChange(d)}
                className={`flex-1 py-3 rounded-lg text-lg font-bold border transition-colors ${
                  timerDuration === d
                    ? "bg-gray-800 text-white border-gray-800"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                }`}
              >
                {toArabicNumerals(d)}
              </button>
            ))}
          </div>
          <p className="text-base text-gray-400 text-center mb-1">
            أو أدخل وقت مخصص (5-300 ثانية)
          </p>
          <div className="flex gap-1">
            <input
              type="number"
              min={5}
              max={300}
              placeholder="30"
              value={customTimer}
              onChange={(e) => setCustomTimer(e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 px-2 py-3 text-lg text-center focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <button
              onClick={applyCustom}
              className="px-3 py-3 rounded-lg bg-red-500 hover:bg-red-600 text-white text-lg font-bold transition-colors"
            >
              تطبيق
            </button>
          </div>
        </div>
      )}

      {/* ── Reset ── */}
      <button
        onClick={onReset}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-lg transition-colors mt-auto"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        إعادة تعيين
      </button>

      <button
        onClick={() => setAdminOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-bold text-base transition-colors"
      >
        إدارة الأسئلة (مشرف)
      </button>

      <QuestionAdminModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        questions={questions}
        onAddQuestion={onAddQuestion}
        onUpdateQuestion={onUpdateQuestion}
        onDeleteQuestion={onDeleteQuestion}
        checkPassword={checkAdminPassword}
      />
    </div>
  );
}
