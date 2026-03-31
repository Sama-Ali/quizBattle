import type { Question } from "../types/game";
import type { TeamColor, GamePhase } from "../types/game";
import Timer from "./Timer";

interface QuestionModalProps {
  question: Question | null;
  phase: GamePhase;
  currentTeam: "blue" | "green";
  timerDuration: number;
  onShowQuestion: () => void;
  onTimerEnd: () => void;
  onColorCell: (color: TeamColor) => void;
  onPassToOther: () => void;
  timerKey: number;
}

const TEAM_LABEL: Record<string, string> = {
  blue: "الفريق الأزرق",
  green: "الفريق الأخضر",
};

const TEAM_COLOR_CLASS: Record<string, string> = {
  blue: "bg-blue-600 text-white",
  green: "bg-green-600 text-white",
};

export default function QuestionModal({
  question,
  phase,
  currentTeam,
  timerDuration,
  onShowQuestion,
  onTimerEnd,
  onColorCell,
  onPassToOther,
  timerKey,
}: QuestionModalProps) {
  if (!question) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="modal-animate bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-center justify-between ${TEAM_COLOR_CLASS[currentTeam]}`}
        >
          <span className="text-lg font-bold">{TEAM_LABEL[currentTeam]}</span>
          <span className="text-sm opacity-80">السؤال #{question.id}</span>
        </div>

        {/* Body */}
        <div className="px-8 py-6 flex flex-col items-center gap-6">
          {/* Question text (shown only after revealing) */}
          {phase === "question_hidden" || phase === "question_shown" || phase === "coloring" || phase === "timeout" ? (
            <div
              className="w-full min-h-[80px] flex items-center justify-center text-center text-2xl font-bold text-gray-800 leading-relaxed"
              dir="rtl"
            >
              {phase === "question_hidden" ? (
                <span className="text-gray-400 text-lg">اضغط على الزر لإظهار السؤال</span>
              ) : (
                question.text
              )}
            </div>
          ) : null}

          {/* Timer — only when question is shown and timer running */}
          {(phase === "question_shown") && (
            <Timer
              key={timerKey}
              duration={timerDuration}
              running={phase === "question_shown"}
              onEnd={onTimerEnd}
            />
          )}

          {/* Timeout message */}
          {phase === "timeout" && (
            <div className="text-center text-red-600 font-bold text-lg animate-bounce">
              انتهى الوقت!
            </div>
          )}

          {/* Actions */}
          <div className="w-full flex flex-col gap-3">
            {/* Show question button */}
            {phase === "question_hidden" && (
              <button
                onClick={onShowQuestion}
                className="w-full py-3 rounded-xl font-bold text-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                إظهار السؤال
              </button>
            )}

            {/* After timeout: pass to other team or color cell */}
            {phase === "timeout" && (
              <div className="flex gap-3">
                <button
                  onClick={() => onColorCell(currentTeam)}
                  className={`flex-1 py-3 rounded-xl font-bold text-white transition-colors ${
                    currentTeam === "blue"
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  الفريق الحالي أجاب
                </button>
                <button
                  onClick={onPassToOther}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  تمرير للفريق الآخر
                </button>
              </div>
            )}

            {/* Coloring phase: controller picks the winner */}
            {phase === "coloring" && (
              <div className="flex flex-col gap-2">
                <p className="text-center text-gray-600 text-sm font-medium" dir="rtl">
                  اختر الفريق الذي أجاب بشكل صحيح
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => onColorCell("blue")}
                    className="flex-1 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                  >
                    الفريق الأزرق
                  </button>
                  <button
                    onClick={() => onColorCell("green")}
                    className="flex-1 py-3 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 transition-colors"
                  >
                    الفريق الأخضر
                  </button>
                  <button
                    onClick={() => onColorCell("white")}
                    className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 transition-colors"
                  >
                    لا أحد
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
