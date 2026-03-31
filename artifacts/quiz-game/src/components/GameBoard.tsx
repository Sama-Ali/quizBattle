import type { Cell as CellType } from "../types/game";
import Cell from "./Cell";

interface GameBoardProps {
  cells: CellType[];
  selectedCellId: number | null;
  onCellClick: (id: number) => void;
  disabled: boolean;
  currentTeam?: "blue" | "green";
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

  return (
    <div
      className="relative flex flex-col items-center justify-center rounded-3xl p-6 shadow-2xl overflow-hidden"
      style={{
        minHeight: "400px",
        /*
          Conic gradient from center:
          - Blue covers top (315°→45°) and bottom (135°→225°)
          - Green covers left (225°→315°) and right (45°→135°)
        */
        background:
          "conic-gradient(from 0deg at 50% 50%, #2563eb 0deg 65deg, #16a34a 65deg 115deg, #2563eb 115deg 245deg, #16a34a 245deg 295deg, #2563eb 295deg 360deg)",
      }}
    >
      {/* Semi-black rectangle behind the hex grid */}
      <div
        className="absolute rounded-2xl"
        style={{
          inset: "48px 100px",
          background: "rgba(0,0,0,0.72)",
        }}
      />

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
