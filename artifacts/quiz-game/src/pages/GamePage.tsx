import { useState, useCallback, useEffect } from "react";
import type { Cell, GamePhase, TeamColor } from "../types/game";
import { DEFAULT_QUESTIONS } from "../data/questions";
import GameBoard from "../components/GameBoard";
import Sidebar from "../components/Sidebar";
import { useSound } from "../hooks/useSound";

const STORAGE_KEY = "lwwn-msarak-v1";

function buildCells(): Cell[] {
  return Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    owner: "white",
    isAnimating: false,
  }));
}

function buildQuestionMap(): number[] {
  const indices = Array.from({ length: DEFAULT_QUESTIONS.length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

interface SavedState {
  cells: { id: number; owner: string }[];
  currentTeam: "blue" | "green";
  phase: GamePhase;
  selectedCellId: number | null;
  timerDuration: number;
  muted: boolean;
  blueName: string;
  greenName: string;
  questionMap: number[];
}

function loadSaved(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function hydrateCells(saved: { id: number; owner: string }[]): Cell[] {
  return saved.map((c) => ({ id: c.id, owner: c.owner as TeamColor, isAnimating: false }));
}

export default function GamePage() {
  const saved = loadSaved();

  const [cells, setCells] = useState<Cell[]>(() =>
    saved?.cells ? hydrateCells(saved.cells) : buildCells()
  );
  const [currentTeam, setCurrentTeam] = useState<"blue" | "green">(
    saved?.currentTeam ?? "blue"
  );
  // If the timer was actively running when they left, revert to question_hidden
  // so they can restart it cleanly. All other phases restore as-is.
  const [phase, setPhase] = useState<GamePhase>(() => {
    if (saved?.phase === "question_shown") return "question_hidden";
    return saved?.phase ?? "idle";
  });
  const [selectedCellId, setSelectedCellId] = useState<number | null>(
    saved?.selectedCellId ?? null
  );
  const [timerDuration, setTimerDuration] = useState(saved?.timerDuration ?? 30);
  const [timerKey, setTimerKey] = useState(0);
  const [muted, setMuted] = useState(saved?.muted ?? false);
  const [blueName, setBlueName] = useState(saved?.blueName ?? "الفريق الأزرق");
  const [greenName, setGreenName] = useState(saved?.greenName ?? "الفريق الأخضر");
  const [questionMap, setQuestionMap] = useState<number[]>(
    saved?.questionMap ?? buildQuestionMap()
  );

  const { playCorrect, playWrong, playTimerEnd, playSelect } = useSound(muted);

  // Persist state to localStorage on every meaningful change
  useEffect(() => {
    const state: SavedState = {
      cells: cells.map((c) => ({ id: c.id, owner: c.owner })),
      currentTeam,
      phase,
      selectedCellId,
      timerDuration,
      muted,
      blueName,
      greenName,
      questionMap,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [cells, currentTeam, phase, selectedCellId, timerDuration, muted, blueName, greenName, questionMap]);

  const blueScore = cells.filter((c) => c.owner === "blue").length;
  const greenScore = cells.filter((c) => c.owner === "green").length;

  const currentQuestion =
    selectedCellId !== null
      ? DEFAULT_QUESTIONS[questionMap[(selectedCellId - 1) % questionMap.length]] ?? null
      : null;

  const handleCellClick = useCallback(
    (id: number) => {
      playSelect();
      setSelectedCellId(id);
      setTimerKey((k) => k + 1);
      setPhase("question_hidden");
    },
    [playSelect]
  );

  const handleShowQuestion = useCallback(() => {
    setTimerKey((k) => k + 1);
    setPhase("question_shown");
  }, []);

  const handleTimerEnd = useCallback(() => {
    playTimerEnd();
    setPhase("timeout");
  }, [playTimerEnd]);

  const handleColorCell = useCallback(
    (color: TeamColor) => {
      if (selectedCellId === null) return;
      if (color === "white") {
        playWrong();
      } else {
        playCorrect();
      }
      setCells((prev) =>
        prev.map((c) => (c.id === selectedCellId ? { ...c, owner: color } : c))
      );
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
    setQuestionMap(buildQuestionMap());
  }, []);

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center gap-2 p-2 px-4"
      dir="rtl"
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&display=swap');`}</style>

      <h1 className="text-3xl font-black text-slate-800">لوّن مسارك</h1>

      <div className="flex flex-row-reverse items-stretch gap-6 w-full max-w-7xl">
        <Sidebar
          currentTeam={currentTeam}
          blueScore={blueScore}
          greenScore={greenScore}
          blueName={blueName}
          greenName={greenName}
          onBlueNameChange={setBlueName}
          onGreenNameChange={setGreenName}
          timerDuration={timerDuration}
          onTimerChange={setTimerDuration}
          onReset={handleReset}
          question={currentQuestion}
          phase={phase}
          timerKey={timerKey}
          onShowQuestion={handleShowQuestion}
          onTimerEnd={handleTimerEnd}
          onColorCell={handleColorCell}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
        />

        <div className="flex-1">
          <GameBoard
            cells={cells}
            selectedCellId={selectedCellId}
            onCellClick={handleCellClick}
            disabled={false}
            currentTeam={currentTeam}
          />
        </div>
      </div>
    </div>
  );
}
