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
  currentTeam,
}: GameBoardProps) {
  const cellMap = new Map(cells.map((c) => [c.id, c]));

  return (
    <div
      className="relative w-full flex flex-col items-center justify-center rounded-3xl p-6 shadow-2xl overflow-hidden"
      style={{
        height: "420px",
        background:
          "conic-gradient(from 0deg at 50% 50%, #2563eb 0deg 60deg, #16a34a 60deg 120deg, #2563eb 120deg 240deg, #16a34a 240deg 300deg, #2563eb 300deg 360deg)",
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

      {/* Hex rows — relative + z-index keeps cells above the dark overlay */}
      <div className="relative z-10 flex flex-col gap-0 items-center" style={{ gap: "-8px" }}>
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
