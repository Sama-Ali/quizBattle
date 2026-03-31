import type { Cell as CellType } from "../types/game";
import Cell from "./Cell";

interface GameBoardProps {
  cells: CellType[];
  selectedCellId: number | null;
  onCellClick: (id: number) => void;
  disabled: boolean;
  currentTeam?: "blue" | "green";
}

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
}: GameBoardProps) {
  const cellMap = new Map(cells.map((c) => [c.id, c]));

  return (
    /*
      Outer board: conic gradient background.
      Padding defines the gap between the grid and the board edge.
      The dark overlay uses the same negative values so it always
      exactly fills that gap — it's anchored to the grid, not the board.
    */
    <div
      className="relative flex items-center justify-center rounded-3xl shadow-2xl overflow-hidden"
      style={{
        padding: "52px 104px",
        background:
          "conic-gradient(from 0deg at 50% 50%, #2563eb 0deg 60deg, #16a34a 60deg 120deg, #2563eb 120deg 240deg, #16a34a 240deg 300deg, #2563eb 300deg 360deg)",
      }}
    >
      {/* Grid wrapper — naturally sized to the grid content */}
      <div className="relative">
        {/* Dark overlay: extends outward by exactly the board's padding */}
        <div
          className="absolute rounded-2xl pointer-events-none"
          style={{
            inset: "-52px -104px",
            background: "rgba(0,0,0,0.72)",
          }}
        />

        {/* Hex rows — on top of the overlay */}
        <div className="relative flex flex-col items-center">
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
    </div>
  );
}
