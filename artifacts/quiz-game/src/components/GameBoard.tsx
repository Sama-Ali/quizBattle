import type { Cell as CellType } from "../types/game";
import Cell from "./Cell";

interface GameBoardProps {
  cells: CellType[];
  selectedCellId: number | null;
  onCellClick: (id: number) => void;
  disabled: boolean;
  currentTeam: "blue" | "green";
}

/*
  Hexagonal staggered grid layout:
  Row 1: cells 1–5   (offset up)
  Row 2: cells 6–10  (offset down)
  Row 3: cells 11–15 (offset up)
  Row 4: cells 16–20 (offset down)
  Row 5: cells 21–25 (offset up)

  Achieved by alternating row vertical offsets.
*/

const ROWS = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10],
  [11, 12, 13, 14, 15],
  [16, 17, 18, 19, 20],
  [21, 22, 23, 24, 25],
];

export default function GameBoard({
  cells,
  selectedCellId,
  onCellClick,
  disabled,
  currentTeam,
}: GameBoardProps) {
  const cellMap = new Map(cells.map((c) => [c.id, c]));

  // Background gradient based on current team
  const bgGradient =
    currentTeam === "blue"
      ? "from-blue-900 via-blue-700 to-blue-500"
      : "from-green-900 via-green-700 to-green-500";

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-3xl p-6 bg-gradient-to-br ${bgGradient} shadow-2xl overflow-hidden`}
      style={{ minHeight: "400px" }}
    >
      {/* Corner triangle accents — mimic the reference image */}
      <div className="absolute top-0 left-0 w-0 h-0 border-l-[80px] border-l-transparent border-t-[80px] border-t-blue-900/40 rounded-tl-3xl" />
      <div className="absolute bottom-0 right-0 w-0 h-0 border-r-[80px] border-r-transparent border-b-[80px] border-b-green-900/40 rounded-br-3xl" />

      {/* Hex rows */}
      <div className="flex flex-col gap-0 items-center" style={{ gap: "-8px" }}>
        {ROWS.map((row, rowIdx) => {
          const isOffsetRow = rowIdx % 2 === 1;
          return (
            <div
              key={rowIdx}
              className="flex flex-row"
              style={{
                marginTop: rowIdx === 0 ? 0 : "-18px",
                transform: isOffsetRow ? "translateX(42px)" : "none",
                gap: "4px",
              }}
            >
              {row.map((cellId) => {
                const cell = cellMap.get(cellId)!;
                return (
                  <Cell
                    key={cellId}
                    cell={cell}
                    isSelected={selectedCellId === cellId}
                    onClick={onCellClick}
                    disabled={disabled}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
