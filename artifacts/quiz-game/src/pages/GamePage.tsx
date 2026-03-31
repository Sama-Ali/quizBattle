import { useState, useCallback, useRef } from "react";
import type { Cell, GamePhase, TeamColor } from "../types/game";
import { DEFAULT_QUESTIONS } from "../data/questions";
import GameBoard from "../components/GameBoard";
import QuestionModal from "../components/QuestionModal";
import Sidebar from "../components/Sidebar";
import { useSound } from "../hooks/useSound";

/* Build initial cell state */
function buildCells(): Cell[] {
  return Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    owner: "white",
    isAnimating: false,
  }));
}

export default function GamePage() {
  const [cells, setCells] = useState<Cell[]>(buildCells);
  const [currentTeam, setCurrentTeam] = useState<"blue" | "green">("blue");
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [selectedCellId, setSelectedCellId] = useState<number | null>(null);
  const [timerDuration, setTimerDuration] = useState(30);
  const [timerKey, setTimerKey] = useState(0);

  const { playCorrect, playWrong, playTimerEnd, playSelect } = useSound();

  /* Scores derived from cells */
  const blueScore = cells.filter((c) => c.owner === "blue").length;
  const greenScore = cells.filter((c) => c.owner === "green").length;

  const currentQuestion = selectedCellId
    ? DEFAULT_QUESTIONS.find((q) => q.id === selectedCellId) ?? null
    : null;

  /* ── Cell selected by the active team ── */
  const handleCellClick = useCallback(
    (id: number) => {
      if (phase !== "idle") return;
      playSelect();
      setSelectedCellId(id);
      setPhase("question_hidden");
    },
    [phase, playSelect]
  );

  /* ── Controller reveals question ── */
  const handleShowQuestion = useCallback(() => {
    setTimerKey((k) => k + 1); // reset timer
    setPhase("question_shown");
  }, []);

  /* ── Timer ran out ── */
  const handleTimerEnd = useCallback(() => {
    playTimerEnd();
    setPhase("timeout");
  }, [playTimerEnd]);

  /* ── Pass to other team (question was not answered) ── */
  const handlePassToOther = useCallback(() => {
    setPhase("coloring");
  }, []);

  /* ── Color the cell ── */
  const handleColorCell = useCallback(
    (color: TeamColor) => {
      if (selectedCellId === null) return;

      if (color !== "white") {
        playCorrect();
        setCells((prev) =>
          prev.map((c) => (c.id === selectedCellId ? { ...c, owner: color } : c))
        );
      } else {
        playWrong();
      }

      // Advance turn
      setCurrentTeam((prev) => (prev === "blue" ? "green" : "blue"));
      setSelectedCellId(null);
      setPhase("idle");
    },
    [selectedCellId, playCorrect, playWrong]
  );

  /* ── When timeout: color for current team OR pass ── 
     The QuestionModal handles both cases and calls handleColorCell or handlePassToOther */

  /* ── Reset ── */
  const handleReset = useCallback(() => {
    setCells(buildCells());
    setCurrentTeam("blue");
    setPhase("idle");
    setSelectedCellId(null);
    setTimerKey((k) => k + 1);
  }, []);

  const boardDisabled = phase !== "idle";

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-4"
      dir="rtl"
    >
      {/* Link Arabic font */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&display=swap');`}</style>

      <div className="flex flex-row-reverse items-center gap-6 w-full max-w-5xl">
        {/* Sidebar (left in RTL = visual right) */}
        <Sidebar
          currentTeam={currentTeam}
          blueScore={blueScore}
          greenScore={greenScore}
          timerDuration={timerDuration}
          onTimerChange={setTimerDuration}
          onReset={handleReset}
        />

        {/* Board */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 px-1">
            <h1 className="text-2xl font-black text-slate-800">لعبة المسابقة</h1>
            <div
              className={`px-4 py-1.5 rounded-full font-bold text-white text-sm shadow ${
                currentTeam === "blue" ? "bg-blue-600" : "bg-green-600"
              }`}
            >
              دور {currentTeam === "blue" ? "الفريق الأزرق" : "الفريق الأخضر"}
            </div>
          </div>

          <GameBoard
            cells={cells}
            selectedCellId={selectedCellId}
            onCellClick={handleCellClick}
            disabled={boardDisabled}
            currentTeam={currentTeam}
          />

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 mt-4 text-sm text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-blue-600 inline-block" />
              الفريق الأزرق
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-green-600 inline-block" />
              الفريق الأخضر
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-white border border-gray-300 inline-block" />
              غير محدد
            </span>
          </div>
        </div>
      </div>

      {/* Question Modal */}
      {phase !== "idle" && currentQuestion && (
        <QuestionModal
          question={currentQuestion}
          phase={phase}
          currentTeam={currentTeam}
          timerDuration={timerDuration}
          onShowQuestion={handleShowQuestion}
          onTimerEnd={handleTimerEnd}
          onColorCell={handleColorCell}
          onPassToOther={handlePassToOther}
          timerKey={timerKey}
        />
      )}
    </div>
  );
}
