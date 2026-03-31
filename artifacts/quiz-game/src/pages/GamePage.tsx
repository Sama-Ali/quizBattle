import { useState, useCallback } from "react";
import type { Cell, GamePhase, TeamColor } from "../types/game";
import { DEFAULT_QUESTIONS } from "../data/questions";
import GameBoard from "../components/GameBoard";
import Sidebar from "../components/Sidebar";
import { useSound } from "../hooks/useSound";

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

  const blueScore = cells.filter((c) => c.owner === "blue").length;
  const greenScore = cells.filter((c) => c.owner === "green").length;

  const currentQuestion = selectedCellId
    ? DEFAULT_QUESTIONS.find((q) => q.id === selectedCellId) ?? null
    : null;

  const handleCellClick = useCallback(
    (id: number) => {
      if (phase !== "idle") return;
      playSelect();
      setSelectedCellId(id);
      setPhase("question_hidden");
    },
    [phase, playSelect]
  );

  const handleShowQuestion = useCallback(() => {
    setTimerKey((k) => k + 1);
    setPhase("question_shown");
  }, []);

  const handleTimerEnd = useCallback(() => {
    playTimerEnd();
    setPhase("timeout");
  }, [playTimerEnd]);

  const handlePassToOther = useCallback(() => {
    setPhase("coloring");
  }, []);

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
      setCurrentTeam((prev) => (prev === "blue" ? "green" : "blue"));
      setSelectedCellId(null);
      setPhase("idle");
    },
    [selectedCellId, playCorrect, playWrong]
  );

  const handleReset = useCallback(() => {
    setCells(buildCells());
    setCurrentTeam("blue");
    setPhase("idle");
    setSelectedCellId(null);
    setTimerKey((k) => k + 1);
  }, []);

  return (
    <div
      className="h-screen overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col p-4 gap-3"
      dir="rtl"
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&display=swap');`}</style>

      {/* Title */}
      <h1 className="text-2xl font-black text-slate-800 text-center shrink-0">لعبة المسابقة</h1>

      {/* Main row — fills remaining height */}
      <div className="flex flex-row-reverse gap-4 flex-1 min-h-0">
        {/* Sidebar — scrollable if content overflows */}
        <div className="shrink-0 w-[250px] overflow-y-auto">
          <Sidebar
            currentTeam={currentTeam}
            blueScore={blueScore}
            greenScore={greenScore}
            timerDuration={timerDuration}
            onTimerChange={setTimerDuration}
            onReset={handleReset}
            question={currentQuestion}
            phase={phase}
            timerKey={timerKey}
            onShowQuestion={handleShowQuestion}
            onTimerEnd={handleTimerEnd}
            onColorCell={handleColorCell}
          />
        </div>

        {/* Board — fills remaining width, centers the board vertically */}
        <div className="flex-1 min-w-0 flex items-center">
          <GameBoard
            cells={cells}
            selectedCellId={selectedCellId}
            onCellClick={handleCellClick}
            disabled={phase !== "idle"}
            currentTeam={currentTeam}
          />
        </div>
      </div>
    </div>
  );
}
